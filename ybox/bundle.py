"""The .ybox bundle: a zip with a manifest (ybox.json) and content hashes.

    {
      "format": 1,
      "name": "hello", "version": "1.0.0", "runtime": "cream", "entry": "main.cream",
      "description": "...", "permissions": ["net:api.example.com"],
      "limits": {"timeout": 5, "memory_mb": 128, "output_kb": 64},
      "files": {"main.cream": "<sha256>", ...}
    }

``permissions`` are *requests*. Nothing is granted until the person running the
bundle agrees to it.
"""
import hashlib
import json
import os
import re
import shutil
import tempfile
import zipfile

MANIFEST = "ybox.json"
FORMAT = 1
MAX_FILES, MAX_TOTAL = 2000, 64 * 1024 * 1024
_NAME = re.compile(r"^[a-z0-9][a-z0-9._-]{0,63}$")
SKIP_DIRS = {".git", "__pycache__", "node_modules", ".venv"}


class BundleError(Exception):
    pass


class Manifest(dict):
    @property
    def entry(self):
        return self["entry"]

    @property
    def runtime(self):
        return self["runtime"]

    @property
    def permissions(self):
        return list(self.get("permissions", []))

    @property
    def limits(self):
        return dict(self.get("limits", {}))


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def digest(files):
    """One hash for the whole bundle (stable, order independent)."""
    h = hashlib.sha256()
    for name in sorted(files):
        h.update(f"{name}\0{files[name]}\n".encode())
    return h.hexdigest()


def validate(m):
    from .policy import parse_permission
    if not isinstance(m, dict):
        raise BundleError("manifest must be an object")
    if m.get("format") != FORMAT:
        raise BundleError(f"unsupported bundle format {m.get('format')!r} (this YBox reads {FORMAT})")
    for key in ("name", "version", "runtime", "entry"):
        if not isinstance(m.get(key), str) or not m[key]:
            raise BundleError(f"manifest field '{key}' is required")
    if not _NAME.match(m["name"]):
        raise BundleError("name: use lowercase letters, digits, '.', '_' or '-'")
    _check_member(m["entry"])
    if not isinstance(m.get("files", {}), dict) or m["entry"] not in m.get("files", {}):
        raise BundleError("entry is not listed in files")
    for p in m.get("permissions", []):
        try:
            parse_permission(p)
        except ValueError as e:
            raise BundleError(str(e))
    for k, v in m.get("limits", {}).items():
        if k not in ("timeout", "memory_mb", "output_kb", "cpu") or not isinstance(v, (int, float)) or v <= 0:
            raise BundleError(f"bad limit {k!r}")
    return Manifest(m)


def _check_member(name):
    norm = os.path.normpath(name.replace("\\", "/"))
    if name.startswith(("/", "\\")) or norm.startswith("..") or os.path.isabs(norm) \
            or ":" in name.split("/")[0] or norm in (".", ""):
        raise BundleError(f"unsafe path in bundle: {name!r}")


def _walk(folder):
    for root, dirs, names in os.walk(folder):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for n in sorted(names):
            full = os.path.join(root, n)
            if os.path.islink(full) or n.endswith(".ybox"):
                continue
            yield os.path.relpath(full, folder).replace(os.sep, "/"), full


def pack(folder, out=None):
    """Build a bundle from a folder containing ybox.json (without the files table)."""
    mpath = os.path.join(folder, MANIFEST)
    if not os.path.isfile(mpath):
        raise BundleError(f"{MANIFEST} not found in {folder}")
    with open(mpath, encoding="utf-8") as f:
        m = json.load(f)
    m["format"] = FORMAT
    files = {}
    for rel, full in _walk(folder):
        if rel != MANIFEST:
            files[rel] = sha256_file(full)
    if len(files) > MAX_FILES:
        raise BundleError("too many files")
    m["files"] = files
    validate(m)
    out = out or os.path.join(os.path.dirname(os.path.abspath(folder)), f"{m['name']}-{m['version']}.ybox")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(MANIFEST, json.dumps(m, indent=2, ensure_ascii=False, sort_keys=True))
        for rel in files:
            z.write(os.path.join(folder, rel), rel)
    return out, Manifest(m), digest(files)


def load_bundle(path, dest=None):
    """Verify a .ybox and extract it. Returns (folder, manifest, digest, tempdir_or_None)."""
    if not zipfile.is_zipfile(path):
        raise BundleError("not a .ybox file")
    tmp = None
    with zipfile.ZipFile(path) as z:
        try:
            m = validate(json.loads(z.read(MANIFEST).decode("utf-8")))
        except KeyError:
            raise BundleError(f"{MANIFEST} is missing")
        except ValueError:
            raise BundleError(f"{MANIFEST} is not valid JSON")
        names = [i.filename for i in z.infolist() if not i.is_dir()]
        if len(names) > MAX_FILES + 1 or sum(i.file_size for i in z.infolist()) > MAX_TOTAL:
            raise BundleError("bundle is too large")
        extra = set(names) - set(m["files"]) - {MANIFEST}
        missing = set(m["files"]) - set(names)
        if extra or missing:
            raise BundleError(f"file list mismatch (extra: {sorted(extra)[:3]}, missing: {sorted(missing)[:3]})")
        for n in names:
            _check_member(n)
        if dest is None:
            tmp = dest = tempfile.mkdtemp(prefix="ybox-")
        try:
            for n in m["files"]:
                target = os.path.join(dest, *n.split("/"))
                os.makedirs(os.path.dirname(target), exist_ok=True)
                h = hashlib.sha256()
                with z.open(n) as src, open(target, "wb") as dst:
                    for chunk in iter(lambda: src.read(1 << 20), b""):
                        h.update(chunk); dst.write(chunk)
                if h.hexdigest() != m["files"][n]:
                    raise BundleError(f"hash mismatch: {n} (the bundle was modified)")
        except Exception:
            if tmp:
                shutil.rmtree(tmp, ignore_errors=True)
            raise
    return dest, m, digest(m["files"]), tmp


def verify_dir(folder, manifest):
    for rel, h in manifest["files"].items():
        p = os.path.join(folder, *rel.split("/"))
        if not os.path.isfile(p) or sha256_file(p) != h:
            raise BundleError(f"hash mismatch: {rel}")
    return True
