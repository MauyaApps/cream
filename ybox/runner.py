"""Runs a program in a child process with limits, then reports what was denied."""
import json
import os
import signal
import subprocess
import sys
import threading
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXIT_TIMEOUT, EXIT_OUTPUT, EXIT_DENIED = 124, 125, 77
BOOT = "import sys,os;sys.path.insert(0,os.environ['YBOX_ROOT']);from ybox import child;sys.exit(child.main())"


def _limits_fn(limits):
    try:
        import resource
    except ImportError:             # Windows: only the wall-clock timeout applies
        return None

    def apply():
        os.setsid()
        mem = int(limits["memory_mb"]) * 1024 * 1024
        for res, val in ((resource.RLIMIT_AS, mem),
                         (resource.RLIMIT_FSIZE, max(1, int(limits["output_kb"])) * 1024 * 256),
                         (resource.RLIMIT_CORE, 0)):
            try:
                resource.setrlimit(res, (val, val))
            except (ValueError, OSError):
                pass
        cpu = limits.get("cpu") or int(limits["timeout"]) + 1
        try:
            resource.setrlimit(resource.RLIMIT_CPU, (int(cpu), int(cpu) + 1))
        except (ValueError, OSError):
            pass
    return apply


def run(runtime, entry, policy, out=None, err=None):
    """Returns (exit_code, denials). Output is streamed to ``out``/``err`` (default: our own)."""
    out = out or sys.stdout
    err = err or sys.stderr
    lim = policy.limits
    cfg = {"runtime": runtime, "entry": os.path.abspath(entry), "base_dir": policy.base_dir,
           "permissions": policy.describe(), "limits": lim}
    env = {k: os.environ[k] for k in ("PATH", "LANG", "LC_ALL", "SYSTEMROOT", "TEMP", "TMP") if k in os.environ}
    env.update({"PYTHONIOENCODING": "utf-8", "PYTHONDONTWRITEBYTECODE": "1",
                "YBOX_ROOT": ROOT, "YBOX_CONFIG": json.dumps(cfg)})
    if "YBOX_CREAM" in os.environ:
        env["YBOX_CREAM"] = os.environ["YBOX_CREAM"]
    for name in policy.env:
        if name != "*" and name in os.environ:
            env[name] = os.environ[name]
        elif name == "*":
            env.update(os.environ)
    kw = {"preexec_fn": _limits_fn(lim)} if os.name == "posix" else {}
    proc = subprocess.Popen([sys.executable, "-I", "-c", BOOT], cwd=policy.base_dir, env=env,
                            stdin=None if policy.stdin else subprocess.DEVNULL,
                            stdout=subprocess.PIPE, stderr=subprocess.PIPE, **kw)
    state = {"bytes": 0, "over": False}
    cap = int(lim["output_kb"]) * 1024
    lock = threading.Lock()
    denials = []

    def kill():
        try:
            if os.name == "posix":
                os.killpg(proc.pid, signal.SIGKILL)
            else:
                proc.kill()
        except (ProcessLookupError, PermissionError, OSError):
            pass

    def pump(stream, sink, is_err):
        for raw in iter(lambda: stream.readline(), b""):
            line = raw.decode("utf-8", "replace")
            if is_err and line.startswith("YBOX-DENIED\t"):
                _, kind, target, hint = line.rstrip("\n").split("\t", 3)
                denials.append((kind, target, hint)); continue
            with lock:
                state["bytes"] += len(raw)
                if state["bytes"] > cap:
                    state["over"] = True; kill(); return
            sink.write(line); sink.flush()

    threads = [threading.Thread(target=pump, args=(proc.stdout, out, False), daemon=True),
               threading.Thread(target=pump, args=(proc.stderr, err, True), daemon=True)]
    for t in threads:
        t.start()
    deadline = time.monotonic() + float(lim["timeout"])
    timed_out = False
    while proc.poll() is None:
        if state["over"]:
            break
        if time.monotonic() > deadline:
            timed_out = True; kill(); break
        time.sleep(0.01)
    kill() if (timed_out or state["over"]) else None
    proc.wait()
    for t in threads:
        t.join(timeout=2)
    if timed_out:
        return EXIT_TIMEOUT, denials
    if state["over"]:
        return EXIT_OUTPUT, denials
    rc = proc.returncode
    if rc is not None and rc < 0:               # killed by a signal: memory/cpu limit
        return 128 - rc, denials
    return (EXIT_DENIED if denials and rc == 0 else rc), denials
