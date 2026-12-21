/* Cream website — page: home. Content is rendered by site.js. */
export const html = `
<section class="hero">
  <div class="plate" data-glass="">
  <div class="ver"><b></b><span data-en="v0.2.2 — stable" data-ru="v0.2.2 — стабильная">v0.2.2 — stable</span></div>
  <h1 class="hero-title"><span data-en="The" data-ru="Язык программирования">The</span> <span class="accent-word">Cream</span> <span data-en="Programming Language" data-ru="">Programming Language</span></h1>
  <p class="lead" data-en="50× simpler than Python. One syntax for web, data, automation, and everything in between." data-ru="В 50 раз проще Python. Один синтаксис для веба, данных, автоматизации и всего остального.">50× simpler than Python. One syntax for web, data, automation, and everything in between.</p>
  <div class="btns">
    <a class="apple-button" href="/download" data-en="Get Cream" data-ru="Скачать Cream">Get Cream</a>
    <a class="apple-button glass" data-glass="" style="--r:999px" href="/docs" data-en="Read Docs" data-ru="Документация">Read Docs</a>
    <a class="apple-button glass" data-glass="" style="--r:999px" href="/examples" data-en="Examples" data-ru="Примеры">Examples</a>
  </div>
  </div>

  <div class="codeblk" data-glass="">
    <div class="code-header"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span><span class="code-filename">hello.cream</span></div>
    <pre class="code-block"><code><span class="kw">--</span> <span class="cm">Hello from Cream!</span>
name = <span class="str">"World"</span>
<span class="fn">say</span> <span class="str">"Hello, {name}!"</span>

numbers = [<span class="num">1</span>, <span class="num">2</span>, <span class="num">3</span>, <span class="num">4</span>, <span class="num">5</span>]
result = numbers
    | <span class="fn">filter</span>(x → x % <span class="num">2</span> == <span class="num">0</span>)
    | <span class="fn">map</span>(x → x * <span class="num">3</span>)
    | <span class="fn">sum</span>
<span class="fn">say</span> <span class="str">"Result: {result}"</span></code></pre>
  </div>
</section>

<section class="bento">
  <div class="card w4" data-glass=""><div class="ico">⚡</div><h3 data-en="50× Simpler" data-ru="В 50× проще">50× Simpler</h3><p data-en="No brackets, no semicolons, no boilerplate. Just clean indented code." data-ru="Никаких скобок, точек с запятой и лишнего кода. Только чистые отступы.">No brackets, no semicolons, no boilerplate. Just clean indented code.</p></div>
  <div class="card w2" data-glass=""><div class="ico">🔗</div><h3 data-en="Pipeline Syntax" data-ru="Пайплайн синтаксис">Pipeline Syntax</h3><p data-en="Chain operations with | like a data flow. Filter, map, reduce — beautifully." data-ru="Цепочки операций через |. filter, map, reduce — красиво и читаемо.">Chain operations with | like a data flow. Filter, map, reduce — beautifully.</p></div>
  <div class="card w2" data-glass=""><div class="ico">🛠</div><h3 data-en="450+ Built-ins" data-ru="450+ встроенных">450+ Built-ins</h3><p data-en="math, net, file, str_, stats, convert — everything you need, zero imports." data-ru="math, net, file, str_, stats, convert — всё что нужно, без импортов.">math, net, file, str_, stats, convert — everything you need, zero imports.</p></div>
  <div class="card w4" data-glass=""><div class="ico">🌍</div><h3 data-en="Cross-Platform" data-ru="Кроссплатформенный">Cross-Platform</h3><p data-en="Windows, Linux, macOS. Run in browser too — no install needed." data-ru="Windows, Linux, macOS. Работает прямо в браузере без установки.">Windows, Linux, macOS. Run in browser too — no install needed.</p></div>
</section>

<section class="cta" data-glass="">
  <div><h2 data-en="Ready to try Cream?" data-ru="Готов попробовать Cream?">Ready to try Cream?</h2><p data-en="Open source. Free forever. Built by MauyaApps." data-ru="Открытый исходный код. Бесплатно. Создано MauyaApps.">Open source. Free forever. Built by MauyaApps.</p></div>
  <div class="btns"><a class="apple-button" href="https://github.com/MauyaApps/cream-lang" target="_blank" rel="noopener">GitHub →</a></div>
</section>
`;
