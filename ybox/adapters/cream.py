"""YBox adapter for the Cream language."""
import importlib.util
import os
import sys

from ..policy import Denied
from .. import netguard

FILE_READ_OPS = {"exists", "size", "lines", "info"}
FILE_WRITE_OPS = {"append", "delete"}
PURE = {"ext", "name", "dir"}


def _load_cream():
    path = os.environ.get("YBOX_CREAM") or os.path.join(os.path.dirname(__file__), "..", "..", "cream.py")
    path = os.path.abspath(path)
    spec = importlib.util.spec_from_file_location("cream", path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules["cream"] = mod
    spec.loader.exec_module(mod)
    return mod


def install_guard(interp, cream, policy):
    """Wrap every Cream builtin that reaches outside the interpreter."""
    err = cream.CreamRuntimeError
    code = getattr(cream.ErrorCode, "PERMISSION_DENIED", None)
    env = interp.global_env

    def guarded(fn):
        def inner(args):
            try:
                return fn(args)
            except Denied as d:
                raise err(str(d), code=code)
        return inner

    def patch(name, check):
        b = env.get(name)
        orig = b.fn

        def fn(args):
            check(args)
            return orig(args)
        b.fn = guarded(fn)

    def p(args, i):
        return str(args[i]) if len(args) > i else ""

    def check_file(args):
        if not args:
            return
        path = str(args[0])
        if len(args) == 1:
            return policy.check_read(path)
        op = args[1]
        if not isinstance(op, str) or op not in {"append", "delete", "exists", "size", "copy", "move",
                                                 "rename", "lines", "json", "csv", "info", *PURE}:
            return policy.check_write(path)                     # file(path, "text") writes
        if op in PURE:
            return
        if op in FILE_READ_OPS:
            return policy.check_read(path)
        if op in FILE_WRITE_OPS:
            return policy.check_write(path)
        if op == "copy":
            policy.check_read(path); policy.check_write(p(args, 2))
        elif op in ("move", "rename"):
            policy.check_write(path); policy.check_write(p(args, 2))
        elif op in ("json", "csv"):
            (policy.check_write if len(args) > 2 else policy.check_read)(path)

    def check_folder(args):
        if not args:
            return
        path = str(args[0])
        if path in ("current", "home"):
            return
        if len(args) == 1:
            return policy.check_read(path)
        op = str(args[1])
        if op in ("create", "delete"):
            policy.check_write(path)
        elif op == "copy":
            policy.check_read(path); policy.check_write(p(args, 2))
        elif op == "move":
            policy.check_write(path); policy.check_write(p(args, 2))
        else:
            policy.check_read(path)

    def check_sys(args):
        op = str(args[0]) if args else "os"
        if op == "run":
            policy.check_exec(p(args, 1))
        elif op == "env":
            policy.check_env(p(args, 1))
        elif op == "cd":
            policy.check_read(p(args, 1))

    def check_net(args):
        if not args:
            return
        url = str(args[0])
        if url == "encode":
            return
        if url == "ip":
            return policy.check_net("api.ipify.org")
        policy.check_net(url)
        if len(args) > 2 and str(args[1]) == "download":
            policy.check_write(str(args[2]))

    patch("file", check_file)
    patch("folder", check_folder)
    patch("sys_", check_sys)
    patch("sys", check_sys)
    patch("net", check_net)
    patch("pkg", lambda args: policy.check_pkg())
    patch("input", lambda args: policy.check_stdin())

    orig_import = interp._exec_import

    def exec_import(path, e):
        full = path if os.path.isabs(path) else os.path.join(getattr(interp, "_base_dir", os.getcwd()), path)
        if not full.endswith(".cream"):
            full += ".cream"
        if os.path.exists(full):
            policy.check_read(full)
        else:
            policy.check_pkg()
        return orig_import(path, e)

    def guarded_import(path, e):
        try:
            return exec_import(path, e)
        except Denied as d:
            raise err(str(d), code=code)
    interp._exec_import = guarded_import


def run(entry, policy):
    cream = _load_cream()
    netguard.install(policy)
    interp = cream.Interpreter()
    install_guard(interp, cream, policy)
    with open(entry, encoding="utf-8") as f:
        source = f.read()
    try:
        interp.run(source, base_dir=os.path.dirname(os.path.abspath(entry)))
    except (cream.LexerError, cream.ParseError, cream.CreamRuntimeError) as e:
        print(e, file=sys.stderr)
        return 1
    return 0
