/* Cream website — page: examples. Content is rendered by site.js. */
export const html = `
<div class="page-header" data-glass="">
    <h1 data-en="Code Examples" data-ru="Примеры кода">Code Examples</h1>
    <p data-en="Real Cream programs to get you started." data-ru="Настоящие программы на Cream для быстрого старта.">Real Cream programs to get you started.</p>
  </div>

  <div class="examples-grid">
    <div class="example-card" data-glass="">
      <div class="example-title" data-en="Hello World" data-ru="Hello World">Hello World</div>
      <pre><code><span class="kw">--</span> <span class="cm">Hello World in Cream</span>
name = <span class="str">"World"</span>
<span class="fn">say</span> <span class="str">"Hello, {name}!"</span></code></pre>
    </div>

    <div class="example-card" data-glass="">
      <div class="example-title">FizzBuzz</div>
      <pre><code><span class="kw">for each</span> n <span class="kw">in</span> <span class="fn">range</span>(1, 101)
    <span class="kw">if</span> n % 15 == 0
        <span class="fn">say</span> <span class="str">"FizzBuzz"</span>
    <span class="kw">or if</span> n % 3 == 0
        <span class="fn">say</span> <span class="str">"Fizz"</span>
    <span class="kw">or if</span> n % 5 == 0
        <span class="fn">say</span> <span class="str">"Buzz"</span>
    <span class="kw">else</span>
        <span class="fn">say</span> n</code></pre>
    </div>

    <div class="example-card" data-glass="">
      <div class="example-title" data-en="Pipeline" data-ru="Пайплайн">Pipeline</div>
      <pre><code><span class="kw">--</span> <span class="cm">Filter evens, square, sum</span>
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
result = numbers
    | <span class="fn">filter</span>(x → x % 2 == 0)
    | <span class="fn">map</span>(x → x * x)
    | <span class="fn">sum</span>
<span class="fn">say</span> <span class="str">"Result: {result}"</span></code></pre>
    </div>

    <div class="example-card" data-glass="">
      <div class="example-title" data-en="Functions" data-ru="Функции">Functions</div>
      <pre><code><span class="kw">action</span> <span class="fn">greet</span>(name, greeting = <span class="str">"Hello"</span>)
    <span class="kw">return</span> <span class="str">"{greeting}, {name}!"</span>

<span class="fn">say</span> <span class="fn">greet</span>(<span class="str">"Mauya"</span>)
<span class="fn">say</span> <span class="fn">greet</span>(<span class="str">"World"</span>, <span class="str">"Hi"</span>)</code></pre>
    </div>

    <div class="example-card" data-glass="">
      <div class="example-title" data-en="Repeat Loop" data-ru="Цикл repeat">Repeat Loop</div>
      <pre><code><span class="kw">repeat</span> <span class="num">3</span>
    <span class="fn">say</span> <span class="str">"Cream is simple!"</span>

<span class="kw">--</span> <span class="cm">Countdown</span>
count = <span class="num">5</span>
<span class="kw">repeat</span> <span class="num">5</span>
    <span class="fn">say</span> count
    count = count - <span class="num">1</span></code></pre>
    </div>

    <div class="example-card" data-glass="">
      <div class="example-title" data-en="Struct" data-ru="Структура">Struct</div>
      <pre><code><span class="kw">struct</span> Point
    x: number
    y: number

p = <span class="fn">Point</span>(<span class="num">10</span>, <span class="num">20</span>)
<span class="fn">say</span> <span class="str">"Point: {p.x}, {p.y}"</span></code></pre>
    </div>

    <div class="example-card" data-glass="">
      <div class="example-title" data-en="Error Handling" data-ru="Обработка ошибок">Error Handling</div>
      <pre><code><span class="kw">try</span>
    data = <span class="fn">net</span>(<span class="str">"https://api.example.com"</span>, <span class="str">"json"</span>)
    <span class="fn">say</span> data
<span class="kw">on error</span> e
    <span class="fn">say</span> <span class="str">"Failed: {e.message}"</span></code></pre>
    </div>

    <div class="example-card" data-glass="">
      <div class="example-title" data-en="String Operations" data-ru="Строки">String Operations</div>
      <pre><code>s = <span class="str">"cream language"</span>
<span class="fn">say</span> <span class="fn">str_</span>(s, <span class="str">"upper"</span>)
<span class="fn">say</span> <span class="fn">str_</span>(s, <span class="str">"reverse"</span>)
<span class="fn">say</span> <span class="fn">str_</span>(s, <span class="str">"repeat"</span>, <span class="num">2</span>)</code></pre>
    </div>
  </div>
`;
