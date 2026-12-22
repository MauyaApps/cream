<div align="center">

<img src="docs/assets/logo.png" alt="Cream logo" width="140" />

# Cream

**A universal programming language — 50× simpler than Python.**

One clean syntax for web, data, automation, and everything in between.

[![Version](https://img.shields.io/badge/version-0.2.2-2e9e5b)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Website](https://img.shields.io/badge/website-creamlang.org-2f74e6)](https://creamlang.org)
[![VS Code](https://img.shields.io/badge/VS%20Code-extension-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=MauyaApps.cream-language)
[![Latest release](https://img.shields.io/github/v/release/MauyaApps/cream?label=release)](https://github.com/MauyaApps/cream/releases/latest)

**English** · [Русский](README.ru.md)

[Website](https://creamlang.org) ·
[Documentation](https://creamlang.org/docs) ·
[Examples](https://creamlang.org/examples) ·
[Download](https://creamlang.org/download) ·
[FAQ](https://creamlang.org/faq) ·
[Learning Guide](https://creamlang.org/guide) ·
[Releases](https://github.com/MauyaApps/cream/releases) ·
[Issues](https://github.com/MauyaApps/cream/issues)

</div>

---

## Contents

- [About](#about)
- [Quick start](#quick-start)
- [Installation](#installation)
- [Language overview](#language-overview)
- [Standard library](#standard-library)
- [Examples](#examples)
- [Tools: VS Code, Desktop IDE, Android IDE](#tools)
- [Learning guide](#learning-guide)
- [Project structure](#project-structure)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## About

Cream is a clean, readable programming language with no brackets, no semicolons and no boilerplate — just indented code. It ships as a single-file interpreter with **450+ built-in operations** (math, strings, files, networking, dates, encoding and more), so most programs need no imports at all.

```cream
-- Hello, World!
name = "World"
say "Hello, {name}!"

numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
result = numbers
    | filter(x -> x % 2 == 0)
    | map(x -> x * 3)
    | sum
say "Result: {result}"
```

**Highlights**

- **Readable syntax** — indentation-based blocks, plain-word keywords (`say`, `action`, `repeat`, `for each`).
- **Pipelines** — chain `filter`, `map`, `sum` and more with `|`.
- **Batteries included** — 450+ operations behind a few multi-purpose commands.
- **Cross-platform** — Windows, Linux, macOS, plus Android tooling.
- **Open source** — MIT licensed.

## Quick start

Create `hello.cream`:

```cream
name = "World"
say "Hello, {name}!"

repeat 3
    say "Cream is simple!"
```

Run it:

```bash
cream hello.cream          # standalone binary
python cream.py hello.cream  # or from source
```

Start the interactive REPL with `python cream.py` (no arguments).

## Installation

Full instructions and a download picker are on the [download page](https://creamlang.org/download). Binaries are published on the [Releases](https://github.com/MauyaApps/cream/releases/latest) page; no Python is required for them.

| Platform | Steps |
|----------|-------|
| 🪟 **Windows** | Download `cream.exe` from [Releases](https://github.com/MauyaApps/cream/releases/latest), then run `cream.exe hello.cream` |
| 🐧 **Linux** | Download `cream-linux`, then `chmod +x cream-linux && ./cream-linux hello.cream` |
| 🍎 **macOS** | Download `cream-macos`, then `chmod +x cream-macos && ./cream-macos hello.cream` |
| 🐍 **Python 3.8+** | `git clone https://github.com/MauyaApps/cream.git && cd cream && python cream.py hello.cream` |
| 💻 **Any PC** (Windows / Linux / macOS) | Install the [VS Code extension](https://marketplace.visualstudio.com/items?itemName=MauyaApps.cream-language): syntax highlighting, snippets and a run command for `.cream` files |
| 📱 **Android** | Install our own app, [Cream IDE for Android](https://github.com/MauyaApps/cream/releases/latest) (`cream-ide-android.apk`): write and run Cream code right on your phone or tablet |

Linux, global install:

```bash
sudo mv cream-linux /usr/local/bin/cream
cream hello.cream
```

On macOS, if the system blocks the binary: **System Settings → Privacy & Security → allow it**.

## Language overview

```cream
-- Variables
name   = "Alice"
age    = 25
active = yes

-- Conditions
if age >= 18
    say "Adult"
else
    say "Minor"

-- Loops
repeat 3
    say "Hello!"

for each x in [1, 2, 3, 4, 5]
    say x * 2

-- Functions
action greet(name, greeting = "Hello")
    return "{greeting}, {name}!"

say greet("Bob")

-- Structs
struct Point
    x: number
    y: number

p = Point(10, 20)
say "Point: {p.x}, {p.y}"

-- Pipeline
[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    | filter(x -> x % 2 == 0)
    | map(x -> x * x)
    | sum

-- Error handling
try
    data = net("https://api.example.com", "json")
on error e
    say "Failed: {e.message}"
```

The complete reference lives in the [documentation](https://creamlang.org/docs) and in [`docs/syntax.md`](docs/syntax.md).

## Standard library

450+ operations through multi-purpose commands:

| Command | Operations |
|---------|------------|
| `math(x, op)` | sqrt, pow, sin, cos, prime, factorial, clamp, hex, binary… |
| `num(x, op)` | even, odd, between, format, positive, negative… |
| `rand(...)` | random number, dice, coin, uuid, shuffle, sample… |
| `stats(lst, op)` | mean, median, std, variance, min, max, freq… |
| `convert(x, from, to)` | km↔miles, c↔f, kg↔lbs, bytes↔mb… |
| `str_(x, op)` | upper, lower, trim, reverse, repeat, slice, replace… |
| `text_(x, op)` | slug, palindrome, similarity, extract emails/urls… |
| `regex(pat, txt, op)` | match, all, test, replace, split, groups… |
| `list(lst, op)` | add, remove, chunk, unique, flat, zip, shuffle… |
| `table(t, op)` | get, set, has, keys, values, merge… |
| `file(path, op)` | read, write, append, json, csv, info, copy… |
| `folder(path, op)` | list, create, delete, find, tree… |
| `net(url, op)` | GET, POST, JSON, download, status, headers… |
| `date(op)` | today, time, timestamp, format… |
| `encode(x, op)` | md5, sha256, base64, url, json, hex… |
| `sys_(op)` | run commands, env vars, sleep, cwd, exit… |

Full list: [`docs/stdlib.md`](docs/stdlib.md).

## Examples

Browse them on the [examples page](https://creamlang.org/examples) or in the [`examples/`](examples) folder:

| File | Description |
|------|-------------|
| [`hello.cream`](examples/hello.cream) | Hello World |
| [`fibonacci.cream`](examples/fibonacci.cream) | Fibonacci sequence |
| [`fizzbuzz.cream`](examples/fizzbuzz.cream) | FizzBuzz |
| [`calculator.cream`](examples/calculator.cream) | Calculator |
| [`todo.cream`](examples/todo.cream) | Todo list with file storage |
| [`weather.cream`](examples/weather.cream) | Live weather from an API |
| [`data_processing.cream`](examples/data_processing.cream) | Student grades analysis |
| [`strings.cream`](examples/strings.cream) | String manipulation |
| [`main.cream`](examples/main.cream) + [`utils.cream`](examples/utils.cream) | The `import` system |

## Tools

### VS Code extension

[Cream Language on the Marketplace](https://marketplace.visualstudio.com/items?itemName=MauyaApps.cream-language) — works on any PC (Windows, Linux, macOS). Press `Ctrl+Shift+X`, search **Cream Language** by MauyaApps, install.

- Syntax highlighting for `.cream` files
- Snippets (`if`, `action`, `repeat`, `pipe`…)
- Auto-closing brackets and quotes
- Comment toggling with `--`

### Desktop IDE (Windows / Linux / macOS)

Download `cream-ide-windows.exe`, `cream-ide-linux` or `cream-ide-macos` from [Releases](https://github.com/MauyaApps/cream/releases/latest).

Syntax highlighting, line numbers, auto-indent, `F5` to run, separate output panel, dark theme, open/save `.cream` files, built-in interpreter.

```bash
# run from source
pip install PyQt6
python cream_ide_standalone.py
```

### Android IDE (new in v0.2.2)

Download `cream-ide-android.apk` from [Releases](https://github.com/MauyaApps/cream/releases/latest). Requires Android 7.0 (API 24) or newer; tested on Android 11–15 phones and tablets.

Syntax highlighting, dark and light themes, 15 interface languages, file manager, separate output window, mini Cream interpreter (variables, `say`, `repeat`, `for each`), custom project folder. Source: [`cream_ide_android/`](cream_ide_android) (Flutter).

## YBox: safe sandbox and packages

**YBox** runs a program with only the permissions you give it (files, network, shell, environment), under time, memory and output limits, and packs programs into verifiable `.ybox` bundles. It is built into Cream now and will become a standalone open-source project.

```bash
python3 cream.py ybox run script.cream --allow net:api.github.com,fs.write:./out
python3 cream.py ybox init myapp && python3 cream.py ybox pack myapp
```

Details: [ybox/README.md](ybox/README.md)

## Learning guide

A complete PDF guide — 10 chapters, English and Russian, for all levels.
[Open the guide page](https://creamlang.org/guide) · [Download PDF](https://github.com/MauyaApps/cream/releases/latest/download/cream-guide-v2.pdf)

## Project structure

```
cream/
├── cream.py                  Interpreter (single file)
├── cream_ide_standalone.py   Desktop IDE (PyQt6)
├── cream_ide_android/        Android IDE (Flutter)
├── vscode-extension/         VS Code extension
├── examples/                 Example programs
├── docs/                     Website (creamlang.org) and reference (*.md)
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Roadmap

- [x] Lexer, parser, AST, interpreter
- [x] Standard library (450+ operations)
- [x] Windows / Linux / macOS builds
- [x] VS Code extension
- [x] Desktop IDE (PyQt6)
- [x] Website — [creamlang.org](https://creamlang.org)
- [x] PDF learning guide (EN + RU)
- [x] Android IDE (Flutter) — v0.2.2
- [ ] Full Cream interpreter in the Android IDE
- [ ] Classes and inheritance
- [ ] Package manager (`cream install`)
- [ ] Compiler to Python / JavaScript
- [ ] Online playground

See the [changelog](CHANGELOG.md) for what changed in each release.

## Contributing

Contributions are welcome:

- report bugs and request features in [Issues](https://github.com/MauyaApps/cream/issues);
- send fixes and improvements as [pull requests](https://github.com/MauyaApps/cream/pulls);
- add examples to [`examples/`](examples) and documentation to [`docs/`](docs).

## License

Released under the [MIT License](LICENSE).

<div align="center">

© 2026 [MauyaApps](https://github.com/MauyaApps) · [creamlang.org](https://creamlang.org)

</div>
