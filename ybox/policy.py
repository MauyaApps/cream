"""Capability policy: what a sandboxed program is allowed to touch.

Permission strings (the same text is used on the command line and in manifests):

    fs.read[:PATH]    read files below PATH          (default PATH = program folder)
    fs.write[:PATH]   create/change/delete below PATH
    net[:HOST]        network access; HOST may be "*", "example.com", "*.example.com"
    exec              run shell commands
    env[:NAME]        read/set environment variable NAME ("*" for any)
    stdin             read from the terminal
    pkg               use the package manager

Everything that is not granted is denied.
"""
import fnmatch
import os
from urllib.parse import urlparse

KINDS = ("fs.read", "fs.write", "net", "exec", "env", "stdin", "pkg")
DEFAULT_LIMITS = {"timeout": 10.0, "memory_mb": 256, "output_kb": 256, "cpu": None}


class Denied(Exception):
    """Raised when a program tries something its policy does not allow."""

    def __init__(self, kind, target, hint):
        self.kind, self.target, self.hint = kind, target, hint
        super().__init__(f"YBox: {kind} denied for {target!r} (allow with: --allow {hint})")


def parse_permission(text):
    """'net:api.x.com' -> ('net', 'api.x.com'); 'exec' -> ('exec', None)."""
    text = text.strip()
    kind, _, arg = text.partition(":")
    if kind not in KINDS:
        raise ValueError(f"unknown permission '{text}' (known: {', '.join(KINDS)})")
    if kind in ("exec", "stdin", "pkg") and arg:
        raise ValueError(f"permission '{kind}' takes no argument")
    return kind, (arg or None)


def _real(path, base):
    p = os.path.expanduser(str(path))
    if not os.path.isabs(p):
        p = os.path.join(base, p)
    return os.path.realpath(p)


def _inside(path, root):
    try:
        return os.path.commonpath([path, root]) == root
    except ValueError:          # different drives / mixed absolute+relative
        return False


class Policy:
    def __init__(self, permissions=(), base_dir=None, limits=None):
        self.base_dir = os.path.realpath(base_dir or os.getcwd())
        self.read, self.write, self.net, self.env = [], [], [], []
        self.exec = self.stdin = self.pkg = False
        self.limits = dict(DEFAULT_LIMITS)
        self.limits.update({k: v for k, v in (limits or {}).items() if v is not None})
        self.denials = []
        for perm in permissions:
            self.grant(perm)

    # ---- granting -------------------------------------------------------
    def grant(self, perm):
        kind, arg = parse_permission(perm)
        if kind == "fs.read":
            self.read.append(_real(arg or ".", self.base_dir))
        elif kind == "fs.write":
            self.write.append(_real(arg or ".", self.base_dir))
        elif kind == "net":
            self.net.append((arg or "*").lower())
        elif kind == "env":
            self.env.append(arg or "*")
        elif kind == "exec":
            self.exec = True
        elif kind == "stdin":
            self.stdin = True
        elif kind == "pkg":
            self.pkg = True

    def describe(self):
        out = [f"fs.read:{p}" for p in self.read] + [f"fs.write:{p}" for p in self.write]
        out += [f"net:{h}" for h in self.net] + [f"env:{e}" for e in self.env]
        out += [k for k in ("exec", "stdin", "pkg") if getattr(self, k)]
        return out

    # ---- checks ---------------------------------------------------------
    def _deny(self, kind, target, hint):
        self.denials.append((kind, str(target), hint))
        raise Denied(kind, str(target), hint)

    def check_read(self, path):
        p = _real(path, os.getcwd())
        # the program's own folder is always readable (imports, bundled data)
        if _inside(p, self.base_dir) or any(_inside(p, r) for r in self.read) \
                or any(_inside(p, r) for r in self.write):
            return p
        self._deny("fs.read", path, f"fs.read:{os.path.dirname(p) or p}")

    def check_write(self, path):
        p = _real(path, os.getcwd())
        if any(_inside(p, r) for r in self.write):
            return p
        self._deny("fs.write", path, f"fs.write:{os.path.dirname(p) or p}")

    def host_allowed(self, host):
        host = (host or "").lower().rstrip(".")
        return any(pat == "*" or fnmatch.fnmatch(host, pat) or host == pat for pat in self.net)

    def check_net(self, url_or_host):
        s = str(url_or_host)
        host = urlparse(s).hostname if "://" in s else s.split(":")[0]
        if not self.host_allowed(host):
            self._deny("net", host or s, f"net:{host or '*'}")
        return host

    def check_exec(self, what=""):
        if not self.exec:
            self._deny("exec", what or "shell", "exec")

    def check_env(self, name):
        if not any(p == "*" or p == name for p in self.env):
            self._deny("env", name, f"env:{name}")

    def check_stdin(self):
        if not self.stdin:
            self._deny("stdin", "terminal", "stdin")

    def check_pkg(self):
        if not self.pkg:
            self._deny("pkg", "package manager", "pkg")
