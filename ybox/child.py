"""Entry point inside the sandbox process (started by runner.py)."""
import json
import os
import sys


def main():
    cfg = json.loads(os.environ.pop("YBOX_CONFIG"))
    os.environ.pop("YBOX_ROOT", None)
    from .policy import Policy, Denied
    from . import adapters
    policy = Policy(cfg["permissions"], base_dir=cfg["base_dir"], limits=cfg["limits"])
    adapter = adapters.get(cfg["runtime"])
    try:
        rc = adapter.run(cfg["entry"], policy)
    except Denied as d:
        print(d, file=sys.stderr); rc = 1
    except MemoryError:
        print("YBox: memory limit reached", file=sys.stderr); rc = 1
    sys.stdout.flush()
    for kind, target, hint in policy.denials:
        print(f"YBOX-DENIED\t{kind}\t{target}\t{hint}", file=sys.stderr)
    return rc
