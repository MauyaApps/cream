#!/usr/bin/env python3
"""Regenerate the thin page shells in docs/ (index.html, docs.html, ... 404.html).

The real content lives in docs/pages/<name>.js and is rendered by docs/site.js.
Run this after changing site.css, site.js or any docs/pages/*.js: it stamps a
content hash (?v=...) on the asset URLs so browsers never use a stale copy.
"""
import hashlib, pathlib

DOCS = pathlib.Path(__file__).resolve().parent.parent / 'docs'

# file, page module, English title, Russian title, description
ROUTES = [
    ('index',    'home',     'Cream — The Programming Language', 'Cream — язык программирования',
     'Cream is a clean, readable programming language — 50× simpler than Python. One syntax for web, data and automation.'),
    ('docs',     'docs',     'Documentation — Cream Language',   'Документация — язык Cream',
     'Cream language documentation: syntax, standard library and examples.'),
    ('examples', 'examples', 'Examples — Cream Language',        'Примеры — язык Cream',
     'Example programs in the Cream programming language.'),
    ('download', 'download', 'Download — Cream Language',        'Скачать — язык Cream',
     'Download Cream for Windows, Linux, macOS and Android.'),
    ('faq',      'faq',      'FAQ — Cream Language',             'FAQ — язык Cream',
     'Frequently asked questions about the Cream programming language.'),
    ('guide',    'guide',    'Guide PDF — Cream Language',       'Гайд PDF — язык Cream',
     'A complete PDF learning guide for Cream: 10 chapters, English and Russian.'),
    ('404',      'notfound', 'Page not found — Cream Language',  'Страница не найдена — язык Cream',
     'Page not found.'),
]

def version():
    h = hashlib.sha1()
    for p in [DOCS / 'site.css', DOCS / 'site.js', *sorted((DOCS / 'pages').glob('*.js'))]:
        h.update(p.name.encode()); h.update(p.read_bytes())
    return h.hexdigest()[:10]

SHELL = '''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="theme-color" content="#0b0e24" media="(prefers-color-scheme:dark)"/>
  <meta name="theme-color" content="#e8f3e6" media="(prefers-color-scheme:light)"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"/>
  <title data-en="{en}" data-ru="{ru}">{en}</title>
  <meta name="description" content="{desc}"/>
  <link rel="icon" type="image/x-icon" href="/favicon.ico"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/site.css?v={v}"/>
  <link rel="modulepreload" href="/pages/{page}.js?v={v}"/>
  <script>if(/\\.html$/.test(location.pathname))history.replaceState(null,'',location.pathname.replace(/index\\.html$/,'').replace(/\\.html$/,'')+location.search+location.hash)</script>
  <script>try{{var s=JSON.parse(localStorage.getItem('cream-site-v3')||'{{}}'),d=document.documentElement,m=matchMedia('(prefers-color-scheme:dark)').matches;d.dataset.theme=(s.theme==='dark'||((s.theme||'auto')==='auto'&&m))?'dark':'light'}}catch(e){{}}</script>
  <script src="/site.js?v={v}" defer></script>
</head>
<body data-page="{page}">
<noscript>Cream needs JavaScript to show this page. / Для работы страницы нужен JavaScript.</noscript>
</body>
</html>
'''

if __name__ == '__main__':
    v = version()
    for name, page, en, ru, desc in ROUTES:
        (DOCS / f'{name}.html').write_text(SHELL.format(en=en, ru=ru, desc=desc, page=page, v=v), encoding='utf-8')
    print('shells written, version', v)
