"""YBox - a capability sandbox and portable package format for small programs.

The core (policy, bundle, runner) knows nothing about any one language.
Language support lives in ``ybox.adapters``; Cream is the first adapter.
"""
from .policy import Policy, Denied, parse_permission
from .bundle import Manifest, pack, load_bundle, verify_dir, BundleError

__version__ = "0.1.0"
__all__ = ["Policy", "Denied", "parse_permission", "Manifest", "pack",
           "load_bundle", "verify_dir", "BundleError", "__version__"]
