# YBox

**Run any small program with only the permissions you give it.**
YBox is a capability sandbox plus a portable package format (`.ybox`).
It starts life inside the [Cream](../README.md) language and is designed to be split out
as a standalone open-source project: the core knows nothing about Cream, and every language
plugs in through a small adapter.

```
python3 cream.py ybox run program.cream                       # nothing but its own folder
python3 cream.py ybox run program.cream --allow net:api.github.com,fs.write:./out
python3 cream.py ybox init myapp && python3 cream.py ybox pack myapp
python3 cream.py ybox run myapp-0.1.0.ybox                    # shows what it asks for first
```

## What it gives you

| | |
|---|---|
| **Deny by default** | files, network, shell, environment, terminal input and the package manager are all off until granted |
| **Scoped grants** | `fs.read:./data`, `fs.write:./out`, `net:*.example.com`, `env:HOME`, `exec`, `stdin`, `pkg` |
| **Hard limits** | wall-clock timeout, memory, CPU time and output size; the process is killed when exceeded |
| **Honest bundles** | `.ybox` = zip + manifest + SHA-256 of every file; any change is rejected; one digest identifies a release |
| **Consent** | a bundle can only *request* permissions; you approve them (or pass `-y`) |
| **Clear errors** | a denial says what was blocked and the exact `--allow` that would permit it |

Exit codes: `124` time limit, `125` output limit, `77` something was denied, `2` bad bundle / usage.

## How it works

1. The program runs in a **separate process** (isolated Python, scrubbed environment, no inherited stdin).
2. POSIX resource limits (`RLIMIT_AS`, `RLIMIT_CPU`, `RLIMIT_FSIZE`) and a watchdog enforce the budgets.
3. The language adapter wraps every builtin that reaches outside the interpreter. Paths are resolved with
   `realpath` first, so `..` and symlinks cannot escape a granted folder.
4. The network is checked at the **socket layer**, so redirects and downloads obey the allow-list too.

> **Security note.** YBox 0.1 is a language-level sandbox with process limits. It is a strong guard against
> accidents and casual misuse and a good way to run scripts you half-trust, but it is not an OS-level
> boundary. For hostile native code, run YBox inside a container or VM. Kernel-level backends
> (seccomp, Landlock, Windows job objects) are on the roadmap.

## Manifest

```json
{
  "format": 1, "name": "hello", "version": "1.0.0", "runtime": "cream", "entry": "main.cream",
  "description": "optional", "permissions": ["net:api.github.com"],
  "limits": { "timeout": 5, "memory_mb": 128, "output_kb": 64 }
}
```
`ybox pack` fills in `files` (path → sha256). Names: lowercase letters, digits, `.` `_` `-`.

## Adding a language

An adapter is one module in `ybox/adapters/` with `run(entry_path, policy) -> exit_code`.
Use `policy.check_read / check_write / check_net / check_exec / check_env` before touching the outside world,
call `ybox.netguard.install(policy)` for the network, and register the name in `adapters.KNOWN`.
`ybox/adapters/cream.py` is about 150 lines.

## Roadmap

- v0.2: `ybox audit` (record what a program tried, generate a minimal manifest), signed bundles
- v0.3: kernel backends (Linux Landlock + seccomp), Windows job objects
- v0.4: Python and JavaScript adapters
- v1.0: standalone repository `MauyaApps/ybox`, spec freeze

Tests: `python3 -m unittest discover -s tests`
