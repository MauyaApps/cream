"""YBox tests. Run: python3 -m unittest discover -s tests"""
import http.server, io, json, os, subprocess, sys, tempfile, threading, unittest, zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, ROOT)
from ybox import Policy, Denied, parse_permission, pack, load_bundle, BundleError


def ybox(*args, cwd=None):
    r = subprocess.run([sys.executable, "-m", "ybox", *args], cwd=cwd or ROOT, capture_output=True,
                       text=True, timeout=60, env={**os.environ, "PYTHONPATH": ROOT})
    return r.returncode, r.stdout, r.stderr


class PolicyTests(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(parse_permission("net:a.com"), ("net", "a.com"))
        self.assertEqual(parse_permission("exec"), ("exec", None))
        for bad in ("root", "exec:x", "fs.nope"):
            with self.assertRaises(ValueError):
                parse_permission(bad)

    def test_fs_scoping_and_symlinks(self):
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(os.path.join(d, "out")); os.makedirs(os.path.join(d, "prog"))
            os.symlink("/etc", os.path.join(d, "out", "link"))
            p = Policy(["fs.write:" + os.path.join(d, "out")], base_dir=os.path.join(d, "prog"))
            p.check_write(os.path.join(d, "out", "a.txt"))
            with self.assertRaises(Denied): p.check_write(os.path.join(d, "out", "..", "x"))
            with self.assertRaises(Denied): p.check_write(os.path.join(d, "out", "link", "passwd"))
            with self.assertRaises(Denied): p.check_read("/etc/passwd")
            p.check_read(os.path.join(d, "prog", "main.cream"))

    def test_hosts(self):
        p = Policy(["net:*.example.com", "net:api.x.io"])
        self.assertTrue(p.host_allowed("a.example.com")); self.assertTrue(p.host_allowed("api.x.io"))
        self.assertFalse(p.host_allowed("evil.com")); self.assertFalse(p.host_allowed("example.com.evil.com"))


class RunTests(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp(); os.makedirs(os.path.join(self.d, "out"))

    def write(self, name, text):
        with open(os.path.join(self.d, name), "w", encoding="utf-8") as f: f.write(text)
        return os.path.join(self.d, name)

    def test_write_denied_then_allowed(self):
        f = self.write("w.cream", 'file("out/r.txt", "hi")\nsay file("out/r.txt")')
        rc, out, err = ybox("run", f)
        self.assertNotEqual(rc, 0); self.assertIn("fs.write", err)
        rc, out, err = ybox("run", f, "--allow", "fs.write:" + os.path.join(self.d, "out"))
        self.assertEqual(rc, 0, err); self.assertIn("hi", out)

    def test_exec_and_env_denied(self):
        rc, _, err = ybox("run", self.write("e.cream", 'say sys_("run", "echo hi")'))
        self.assertIn("exec", err)
        os.environ["YBOX_TEST_SECRET"] = "s3"
        rc, out, err = ybox("run", self.write("v.cream", 'say sys_("env", "YBOX_TEST_SECRET")'))
        self.assertNotIn("s3", out)

    def test_timeout_and_output_limit(self):
        rc, _, err = ybox("run", self.write("l.cream", "while yes\n    x = 1"), "--timeout", "1")
        self.assertEqual(rc, 124)
        rc, _, err = ybox("run", self.write("s.cream", 'while yes\n    say "spam spam spam"'), "--output", "4", "--timeout", "10")
        self.assertEqual(rc, 125)

    def test_network_allowlist(self):
        class H(http.server.BaseHTTPRequestHandler):
            def do_GET(self): self.send_response(200); self.end_headers(); self.wfile.write(b"pong")
            def log_message(self, *a): pass
        srv = http.server.HTTPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        try:
            f = self.write("n.cream", f'say net("http://127.0.0.1:{port}/", "get")')
            rc, out, err = ybox("run", f)
            self.assertNotIn("pong", out); self.assertIn("net", err)
            rc, out, err = ybox("run", f, "--allow", "net:127.0.0.1")
            self.assertIn("pong", out, err)
        finally:
            srv.shutdown()

    def test_import_sibling_ok_outside_denied(self):
        self.write("lib.cream", 'action twice(n)\n    return n * 2\n')
        rc, out, err = ybox("run", self.write("m.cream", 'import "lib"\nsay twice(4)'))
        self.assertEqual(out.strip(), "8", err)


class BundleTests(unittest.TestCase):
    def make(self, perms=()):
        d = tempfile.mkdtemp()
        with open(os.path.join(d, "main.cream"), "w") as f: f.write('say "bundle ok"\nsay file("data.txt")')
        with open(os.path.join(d, "data.txt"), "w") as f: f.write("payload")
        with open(os.path.join(d, "ybox.json"), "w") as f:
            json.dump({"name": "demo", "version": "1.0.0", "runtime": "cream", "entry": "main.cream",
                       "permissions": list(perms)}, f)
        return d

    def test_pack_run_inspect_verify(self):
        d = self.make(); out = os.path.join(tempfile.mkdtemp(), "demo.ybox")
        self.assertEqual(ybox("pack", d, "-o", out)[0], 0)
        rc, o, e = ybox("run", out); self.assertEqual(rc, 0, e); self.assertIn("bundle ok", o); self.assertIn("payload", o)
        self.assertIn("demo 1.0.0", ybox("inspect", out)[1])
        self.assertEqual(ybox("verify", out)[0], 0)

    def test_tamper_detected(self):
        d = self.make(); out = os.path.join(tempfile.mkdtemp(), "demo.ybox"); pack(d, out)
        bad = out[:-5] + "-bad.ybox"
        with zipfile.ZipFile(out) as zi, zipfile.ZipFile(bad, "w") as zo:
            for i in zi.infolist():
                data = zi.read(i.filename)
                zo.writestr(i.filename, b'say "evil"' if i.filename == "main.cream" else data)
        with self.assertRaises(BundleError): load_bundle(bad)
        rc, _, err = ybox("run", bad); self.assertEqual(rc, 2); self.assertIn("modified", err)

    def test_zip_slip_rejected(self):
        d = self.make(); out = os.path.join(tempfile.mkdtemp(), "demo.ybox"); pack(d, out)
        evil = out + ".evil"
        with zipfile.ZipFile(out) as zi, zipfile.ZipFile(evil, "w") as zo:
            for i in zi.infolist(): zo.writestr(i.filename, zi.read(i.filename))
            zo.writestr("../escape.txt", "x")
        with self.assertRaises(BundleError): load_bundle(evil)

    def test_requested_permissions_need_consent(self):
        d = self.make(perms=["exec"])
        with open(os.path.join(d, "main.cream"), "w") as f: f.write('say sys_("run", "echo hello")')
        out = os.path.join(tempfile.mkdtemp(), "x.ybox"); pack(d, out)
        rc, o, e = ybox("run", out); self.assertNotIn("hello", o); self.assertIn("asks for", e)
        rc, o, e = ybox("run", out, "-y"); self.assertIn("hello", o, e)


if __name__ == "__main__":
    unittest.main()
