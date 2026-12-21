"""Regression tests for the Cream interpreter. Run: python3 -m unittest discover -s tests"""
import io, os, sys, unittest, contextlib
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import cream


def run(src):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        cream.Interpreter().run(src)
    return buf.getvalue().strip().splitlines()


class Core(unittest.TestCase):
    def test_function_args(self):
        self.assertEqual(run("action add(a, b)\n    return a + b\nsay add(2, 3)"), ["5"])

    def test_default_arg(self):
        self.assertEqual(run("action hi(n, g = \"Hi\")\n    return \"{g} {n}\"\nsay hi(\"Bob\")"), ["Hi Bob"])

    def test_missing_arg_is_error(self):
        with self.assertRaises(Exception):
            run("action f(a)\n    return a\nsay f()")

    def test_break_continue(self):
        src = "for each i in range(0, 10)\n    if i == 1\n        continue\n    if i == 4\n        break\n    say i"
        self.assertEqual(run(src), ["0", "2", "3"])

    def test_interpolation_expressions(self):
        src = 't = { a: 7 }\nl = [1, 2]\nsay "{t.a} {l[1] + 1} {length(l)}"'
        self.assertEqual(run(src), ["7 3 2"])

    def test_nested_quotes_in_interpolation(self):
        self.assertEqual(run('t = { k: "v" }\nsay "x {t.k} y"'), ["x v y"])

    def test_multiline_list_and_call(self):
        src = "xs = [\n    1,\n    2,\n]\nsay length(xs)\nsay max(\n    3,\n    9\n)"
        self.assertEqual(run(src), ["2", "9"])

    def test_assign_field_and_index(self):
        self.assertEqual(run("t = { a: 1 }\nt.a = 5\nl = [1, 2]\nl[0] = 9\nsay \"{t.a} {l[0]}\""), ["5 9"])

    def test_text_is_a_normal_name(self):
        self.assertEqual(run('text = "ok"\nsay text'), ["ok"])


class Examples(unittest.TestCase):
    OFFLINE = ["calculator", "data_processing", "fibonacci", "fizzbuzz", "hello", "main", "strings", "utils"]

    def test_examples_run(self):
        base = os.path.join(os.path.dirname(__file__), "..", "examples")
        cwd = os.getcwd(); os.chdir(base)
        try:
            for name in self.OFFLINE:
                with self.subTest(example=name):
                    src = open(name + ".cream", encoding="utf-8").read()
                    out = run(src)
                    self.assertTrue(out, name + " printed nothing")
                    self.assertFalse(any("Error]" in l for l in out), name)
        finally:
            os.chdir(cwd)


if __name__ == "__main__":
    unittest.main()
