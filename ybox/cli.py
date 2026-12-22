"""Command line: ybox run | pack | inspect | verify | init"""
import argparse
import json
import os
import shutil
import sys

from . import __version__, runner
from .bundle import BundleError, MANIFEST, load_bundle, pack
from .policy import Policy, parse_permission

HELP_PERMS = "fs.read[:PATH] fs.write[:PATH] net[:HOST] exec env[:NAME] stdin pkg"


def _perms(values):
    out = []
    for v in values or []:
        for part in v.split(","):
            if part.strip():
                parse_permission(part)          # validate early
                out.append(part.strip())
    return out


def _limits(a):
    lim = {"timeout": a.timeout, "memory_mb": a.memory, "output_kb": a.output}
    return {k: v for k, v in lim.items() if v is not None}


def cmd_run(a):
    target = a.target
    tmp = None
    requested, limits = [], {}
    try:
        if target.endswith(".ybox"):
            folder, m, dig, tmp = load_bundle(target)
            requested, limits, runtime = m.permissions, m.limits, m.runtime
            entry = os.path.join(folder, *m.entry.split("/"))
            print(f"[ybox] {m['name']} {m['version']}  sha256:{dig[:12]}", file=sys.stderr)
        else:
            if not os.path.isfile(target):
                print(f"ybox: file not found: {target}", file=sys.stderr)
                return 2
            folder = os.path.dirname(os.path.abspath(target))
            entry = os.path.abspath(target)
            runtime = a.runtime or {".cream": "cream"}.get(os.path.splitext(target)[1])
            if not runtime:
                print("ybox: unknown file type, pass --runtime", file=sys.stderr)
                return 2
        granted = _perms(a.allow)
        if requested:
            missing = [p for p in requested if p not in granted]
            if a.yes:
                granted += missing
            elif missing:
                print("[ybox] this bundle asks for permissions:", file=sys.stderr)
                for p in missing:
                    print(f"         {p}", file=sys.stderr)
                if sys.stdin.isatty() and sys.stderr.isatty():
                    if input("[ybox] allow all of them? [y/N] ").strip().lower() in ("y", "yes", "д", "да"):
                        granted += missing
                else:
                    print("[ybox] not granted (use -y or --allow to grant)", file=sys.stderr)
        limits.update(_limits(a))
        policy = Policy(granted, base_dir=folder, limits=limits)
        if a.verbose:
            print(f"[ybox] granted: {', '.join(policy.describe()) or 'nothing'}", file=sys.stderr)
        rc, denials = runner.run(runtime, entry, policy)
        for kind, what, hint in dict.fromkeys(denials):
            print(f"[ybox] denied {kind} -> {what}   (allow: --allow {hint})", file=sys.stderr)
        if rc == runner.EXIT_TIMEOUT:
            print(f"[ybox] stopped: time limit ({policy.limits['timeout']}s)", file=sys.stderr)
        elif rc == runner.EXIT_OUTPUT:
            print(f"[ybox] stopped: output limit ({policy.limits['output_kb']} KB)", file=sys.stderr)
        return rc
    except (BundleError, ValueError) as e:
        print(f"ybox: {e}", file=sys.stderr)
        return 2
    finally:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)


def cmd_pack(a):
    try:
        out, m, dig = pack(a.folder, a.output)
    except (BundleError, ValueError, json.JSONDecodeError) as e:
        print(f"ybox: {e}", file=sys.stderr)
        return 2
    print(f"packed {out}\n  {m['name']} {m['version']}  files: {len(m['files'])}  sha256:{dig}")
    return 0


def cmd_inspect(a):
    try:
        folder, m, dig, tmp = load_bundle(a.bundle)
    except BundleError as e:
        print(f"ybox: {e}", file=sys.stderr)
        return 2
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"{m['name']} {m['version']}  ({m['runtime']}, entry {m['entry']})")
    if m.get("description"):
        print(f"  {m['description']}")
    print(f"  sha256:{dig}")
    print("  permissions requested: " + (", ".join(m.permissions) or "none"))
    if m.limits:
        print("  limits: " + ", ".join(f"{k}={v}" for k, v in m.limits.items()))
    for f in sorted(m["files"]):
        print(f"    {f}")
    return 0


def cmd_verify(a):
    try:
        folder, m, dig, tmp = load_bundle(a.bundle)
    except BundleError as e:
        print(f"FAILED: {e}", file=sys.stderr)
        return 1
    shutil.rmtree(tmp, ignore_errors=True)
    if a.digest and a.digest.removeprefix("sha256:") != dig:
        print(f"FAILED: digest is {dig}", file=sys.stderr)
        return 1
    print(f"OK  sha256:{dig}")
    return 0


def cmd_init(a):
    os.makedirs(a.folder, exist_ok=True)
    name = os.path.basename(os.path.abspath(a.folder)).lower().replace(" ", "-")
    mp = os.path.join(a.folder, MANIFEST)
    if os.path.exists(mp):
        print(f"ybox: {mp} already exists", file=sys.stderr)
        return 2
    with open(mp, "w", encoding="utf-8") as f:
        json.dump({"format": 1, "name": name, "version": "0.1.0", "runtime": "cream",
                   "entry": "main.cream", "description": "", "permissions": [],
                   "limits": {"timeout": 10}}, f, indent=2)
    main_file = os.path.join(a.folder, "main.cream")
    if not os.path.exists(main_file):
        with open(main_file, "w", encoding="utf-8") as f:
            f.write('say "Hello from YBox!"\n')
    print(f"created {mp} and main.cream")
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(prog="ybox", description="YBox - run programs with only the permissions you give them.")
    ap.add_argument("--version", action="version", version=f"ybox {__version__}")
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run", help="run a .cream file or a .ybox bundle in the sandbox",
                       epilog="permissions: " + HELP_PERMS)
    r.add_argument("target")
    r.add_argument("--allow", "-a", action="append", metavar="PERM", help="grant a permission (repeatable or comma separated)")
    r.add_argument("-y", "--yes", action="store_true", help="grant everything the bundle asks for")
    r.add_argument("--timeout", type=float, help="wall-clock limit in seconds (default 10)")
    r.add_argument("--memory", type=int, help="memory limit in MB (default 256)")
    r.add_argument("--output", type=int, help="output limit in KB (default 256)")
    r.add_argument("--runtime", help="language adapter (default: from the file type)")
    r.add_argument("-v", "--verbose", action="store_true")
    r.set_defaults(fn=cmd_run)
    p = sub.add_parser("pack", help="build a .ybox bundle from a folder with ybox.json")
    p.add_argument("folder")
    p.add_argument("-o", "--output")
    p.set_defaults(fn=cmd_pack)
    i = sub.add_parser("inspect", help="show what a bundle contains and asks for")
    i.add_argument("bundle")
    i.set_defaults(fn=cmd_inspect)
    v = sub.add_parser("verify", help="check bundle integrity (optionally against a known sha256)")
    v.add_argument("bundle")
    v.add_argument("--digest")
    v.set_defaults(fn=cmd_verify)
    n = sub.add_parser("init", help="create a starter project")
    n.add_argument("folder")
    n.set_defaults(fn=cmd_init)
    a = ap.parse_args(argv)
    return a.fn(a)


if __name__ == "__main__":
    sys.exit(main())
