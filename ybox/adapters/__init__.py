"""Language adapters. An adapter is a module with ``run(entry_path, policy) -> int``."""
import importlib

KNOWN = ("cream",)


def get(runtime):
    if runtime not in KNOWN:
        raise ValueError(f"no YBox adapter for runtime '{runtime}' (known: {', '.join(KNOWN)})")
    return importlib.import_module(f"ybox.adapters.{runtime}")
