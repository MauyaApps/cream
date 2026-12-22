<div align="center">

<img src="docs/assets/logo.png" alt="Логотип Cream" width="140" />

# Cream

**Универсальный язык программирования — в 50 раз проще Python.**

Один чистый синтаксис для веба, данных, автоматизации и всего остального.

[![Версия](https://img.shields.io/badge/версия-0.2.2-2e9e5b)](CHANGELOG.md)
[![Лицензия: MIT](https://img.shields.io/badge/лицензия-MIT-blue)](LICENSE)
[![Сайт](https://img.shields.io/badge/сайт-creamlang.org-2f74e6)](https://creamlang.org)
[![VS Code](https://img.shields.io/badge/VS%20Code-расширение-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=MauyaApps.cream-language)
[![Последний релиз](https://img.shields.io/github/v/release/MauyaApps/cream?label=релиз)](https://github.com/MauyaApps/cream/releases/latest)

[English](README.md) · **Русский**

[Сайт](https://creamlang.org) ·
[Документация](https://creamlang.org/docs) ·
[Примеры](https://creamlang.org/examples) ·
[Скачать](https://creamlang.org/download) ·
[FAQ](https://creamlang.org/faq) ·
[Учебное пособие](https://creamlang.org/guide) ·
[Релизы](https://github.com/MauyaApps/cream/releases) ·
[Issues](https://github.com/MauyaApps/cream/issues)

</div>

---

## Содержание

- [О языке](#о-языке)
- [Быстрый старт](#быстрый-старт)
- [Установка](#установка)
- [Обзор языка](#обзор-языка)
- [Стандартная библиотека](#стандартная-библиотека)
- [Примеры](#примеры)
- [Инструменты: VS Code, Desktop IDE, Android IDE](#инструменты)
- [Учебное пособие](#учебное-пособие)
- [Структура проекта](#структура-проекта)
- [Планы развития](#планы-развития)
- [Участие в проекте](#участие-в-проекте)
- [Лицензия](#лицензия)

## О языке

Cream — это чистый и читаемый язык программирования: без скобок, без точек с запятой и без лишнего кода, только код с отступами. Интерпретатор — один файл, а в комплекте **450+ встроенных операций** (математика, строки, файлы, сеть, даты, кодирование и многое другое), поэтому большинству программ вообще не нужны импорты.

```cream
-- Привет, мир!
name = "Мир"
say "Привет, {name}!"

numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
result = numbers
    | filter(x -> x % 2 == 0)
    | map(x -> x * 3)
    | sum
say "Результат: {result}"
```

**Главное**

- **Читаемый синтаксис** — блоки на отступах и ключевые слова простыми словами (`say`, `action`, `repeat`, `for each`).
- **Пайплайны** — цепочки `filter`, `map`, `sum` и других операций через `|`.
- **Всё включено** — 450+ операций за несколькими универсальными командами.
- **Кроссплатформенность** — Windows, Linux, macOS и инструменты для Android.
- **Открытый код** — лицензия MIT.

## Быстрый старт

Создайте файл `hello.cream`:

```cream
name = "Мир"
say "Привет, {name}!"

repeat 3
    say "Cream — это просто!"
```

Запустите:

```bash
cream hello.cream            # готовый бинарник
python cream.py hello.cream  # или из исходников
```

Интерактивный REPL запускается командой `python cream.py` без аргументов.

## Установка

Подробные инструкции и выбор версии — на [странице загрузки](https://creamlang.org/download). Бинарные файлы публикуются в разделе [Releases](https://github.com/MauyaApps/cream/releases/latest), Python для них не нужен.

| Платформа | Шаги |
|-----------|------|
| 🪟 **Windows** | Скачайте `cream.exe` из [Releases](https://github.com/MauyaApps/cream/releases/latest) и запустите `cream.exe hello.cream` |
| 🐧 **Linux** | Скачайте `cream-linux`, затем `chmod +x cream-linux && ./cream-linux hello.cream` |
| 🍎 **macOS** | Скачайте `cream-macos`, затем `chmod +x cream-macos && ./cream-macos hello.cream` |
| 🐍 **Python 3.8+** | `git clone https://github.com/MauyaApps/cream.git && cd cream && python cream.py hello.cream` |
| 💻 **Любой ПК** (Windows / Linux / macOS) | Установите [расширение для VS Code](https://marketplace.visualstudio.com/items?itemName=MauyaApps.cream-language): подсветка синтаксиса, сниппеты и команда запуска для файлов `.cream` |
| 📱 **Android** | Установите наше приложение [Cream IDE для Android](https://github.com/MauyaApps/cream/releases/latest) (`cream-ide-android.apk`): пишите и запускайте код Cream прямо на телефоне или планшете |

Глобальная установка в Linux:

```bash
sudo mv cream-linux /usr/local/bin/cream
cream hello.cream
```

Если macOS блокирует запуск: **Системные настройки → Конфиденциальность и безопасность → разрешить**.

## Обзор языка

```cream
-- Переменные
name   = "Алиса"
age    = 25
active = yes

-- Условия
if age >= 18
    say "Взрослый"
else
    say "Несовершеннолетний"

-- Циклы
repeat 3
    say "Привет!"

for each x in [1, 2, 3, 4, 5]
    say x * 2

-- Функции
action greet(name, greeting = "Привет")
    return "{greeting}, {name}!"

say greet("Боб")

-- Структуры
struct Point
    x: number
    y: number

p = Point(10, 20)
say "Точка: {p.x}, {p.y}"

-- Пайплайн
[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    | filter(x -> x % 2 == 0)
    | map(x -> x * x)
    | sum

-- Обработка ошибок
try
    data = net("https://api.example.com", "json")
on error e
    say "Ошибка: {e.message}"
```

Полный справочник — в [документации](https://creamlang.org/docs) и в [`docs/syntax.md`](docs/syntax.md).

## Стандартная библиотека

450+ операций через универсальные команды:

| Команда | Операции |
|---------|----------|
| `math(x, op)` | sqrt, pow, sin, cos, prime, factorial, clamp, hex, binary… |
| `num(x, op)` | even, odd, between, format, positive, negative… |
| `rand(...)` | случайное число, кубик, монета, uuid, shuffle, sample… |
| `stats(lst, op)` | mean, median, std, variance, min, max, freq… |
| `convert(x, from, to)` | км↔мили, c↔f, кг↔фунты, байты↔МБ… |
| `str_(x, op)` | upper, lower, trim, reverse, repeat, slice, replace… |
| `text_(x, op)` | slug, palindrome, similarity, извлечение email и ссылок… |
| `regex(pat, txt, op)` | match, all, test, replace, split, groups… |
| `list(lst, op)` | add, remove, chunk, unique, flat, zip, shuffle… |
| `table(t, op)` | get, set, has, keys, values, merge… |
| `file(path, op)` | read, write, append, json, csv, info, copy… |
| `folder(path, op)` | list, create, delete, find, tree… |
| `net(url, op)` | GET, POST, JSON, download, status, headers… |
| `date(op)` | today, time, timestamp, format… |
| `encode(x, op)` | md5, sha256, base64, url, json, hex… |
| `sys_(op)` | запуск команд, переменные окружения, sleep, cwd, exit… |

Полный список: [`docs/stdlib.md`](docs/stdlib.md).

## Примеры

Смотрите на [странице примеров](https://creamlang.org/examples) или в папке [`examples/`](examples):

| Файл | Описание |
|------|----------|
| [`hello.cream`](examples/hello.cream) | Hello World |
| [`fibonacci.cream`](examples/fibonacci.cream) | Числа Фибоначчи |
| [`fizzbuzz.cream`](examples/fizzbuzz.cream) | FizzBuzz |
| [`calculator.cream`](examples/calculator.cream) | Калькулятор |
| [`todo.cream`](examples/todo.cream) | Список дел с хранением в файле |
| [`weather.cream`](examples/weather.cream) | Погода из API |
| [`data_processing.cream`](examples/data_processing.cream) | Анализ оценок студентов |
| [`strings.cream`](examples/strings.cream) | Работа со строками |
| [`main.cream`](examples/main.cream) + [`utils.cream`](examples/utils.cream) | Система `import` |

## Инструменты

### Расширение для VS Code

[Cream Language в Marketplace](https://marketplace.visualstudio.com/items?itemName=MauyaApps.cream-language) — работает на любом ПК (Windows, Linux, macOS). Нажмите `Ctrl+Shift+X`, найдите **Cream Language** от MauyaApps и установите.

- Подсветка синтаксиса файлов `.cream`
- Сниппеты (`if`, `action`, `repeat`, `pipe`…)
- Автозакрытие скобок и кавычек
- Комментирование через `--`

### Desktop IDE (Windows / Linux / macOS)

Скачайте `cream-ide-windows.exe`, `cream-ide-linux` или `cream-ide-macos` из [Releases](https://github.com/MauyaApps/cream/releases/latest).

Подсветка синтаксиса, номера строк, автоотступы, запуск по `F5`, отдельная панель вывода, тёмная тема, открытие и сохранение `.cream`-файлов, встроенный интерпретатор.

```bash
# запуск из исходников
pip install PyQt6
python cream_ide_standalone.py
```

### Android IDE (новое в v0.2.2)

Скачайте `cream-ide-android.apk` из [Releases](https://github.com/MauyaApps/cream/releases/latest). Нужен Android 7.0 (API 24) или новее; проверено на телефонах и планшетах с Android 11–15.

Подсветка синтаксиса, тёмная и светлая темы, 15 языков интерфейса, файловый менеджер, отдельное окно вывода, мини-интерпретатор Cream (переменные, `say`, `repeat`, `for each`), своя папка проектов. Исходники: [`cream_ide_android/`](cream_ide_android) (Flutter).

## YBox: безопасная песочница и пакеты

**YBox** запускает программу только с теми правами, которые вы выдали (файлы, сеть, оболочка, переменные окружения), с лимитами по времени, памяти и выводу, и упаковывает программы в проверяемые бандлы `.ybox`. Сейчас он встроен в Cream, а позже станет отдельным open-source проектом.

```bash
python3 cream.py ybox run script.cream --allow net:api.github.com,fs.write:./out
python3 cream.py ybox init myapp && python3 cream.py ybox pack myapp
```

Подробнее: [ybox/README.md](ybox/README.md)

## Учебное пособие

Полное PDF-пособие — 10 глав, на английском и русском, для любого уровня.
[Страница пособия](https://creamlang.org/guide) · [Скачать PDF](https://github.com/MauyaApps/cream/releases/latest/download/cream-guide-v2.pdf)

## Структура проекта

```
cream/
├── cream.py                  Интерпретатор (один файл)
├── cream_ide_standalone.py   Desktop IDE (PyQt6)
├── cream_ide_android/        Android IDE (Flutter)
├── vscode-extension/         Расширение для VS Code
├── examples/                 Примеры программ
├── docs/                     Сайт (creamlang.org) и справочник (*.md)
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Планы развития

- [x] Лексер, парсер, AST, интерпретатор
- [x] Стандартная библиотека (450+ операций)
- [x] Сборки для Windows / Linux / macOS
- [x] Расширение для VS Code
- [x] Desktop IDE (PyQt6)
- [x] Сайт — [creamlang.org](https://creamlang.org)
- [x] PDF-пособие (EN + RU)
- [x] Android IDE (Flutter) — v0.2.2
- [ ] Полный интерпретатор Cream в Android IDE
- [ ] Классы и наследование
- [ ] Менеджер пакетов (`cream install`)
- [ ] Компилятор в Python / JavaScript
- [ ] Онлайн-песочница

Что изменилось в каждом релизе — в [журнале изменений](CHANGELOG.md).

## Участие в проекте

Мы рады любому вкладу:

- сообщайте об ошибках и предлагайте идеи в [Issues](https://github.com/MauyaApps/cream/issues);
- присылайте исправления и улучшения через [pull request](https://github.com/MauyaApps/cream/pulls);
- добавляйте примеры в [`examples/`](examples) и документацию в [`docs/`](docs).

## Лицензия

Проект распространяется по [лицензии MIT](LICENSE).

<div align="center">

© 2026 [MauyaApps](https://github.com/MauyaApps) · [creamlang.org](https://creamlang.org)

</div>
