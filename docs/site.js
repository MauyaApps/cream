/*! apple-buttons 1.0.0 | MIT | https://github.com/millkivey/apple-buttons */
// Buttons that answer the finger. Put class="apple-button" on a button or a link, that is all.
// One listener serves the whole page, so buttons that are added later work too.
(() => {
  if (typeof document === 'undefined' || window.AppleButtons) return;

  /* ---- how they look. :where() weighs nothing, so any rule of yours wins ---- */
  const css = `
:where(.apple-button){--tint:#2f74e6;position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;min-height:50px;padding:0 26px;border:0;border-radius:999px;background:var(--tint);box-shadow:inset 0 .5px 0 rgb(215 240 255/.85),inset 0 -.5px 0 rgb(190 225 255/.45),inset 0 1.5px 1.5px -1px rgb(170 215 255/.4),0 1px 8px rgb(0 40 120/.1);color:#fff;font:600 17px/1.2 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;letter-spacing:-.02em;text-decoration:none;white-space:nowrap;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
:where(.apple-button.small){min-height:34px;padding:0 15px;font-size:15px}
:where(.apple-button.round){width:50px;padding:0}
:where(.apple-button.round.small){width:34px}
:where(.apple-button.tinted){box-shadow:none;background:color-mix(in srgb,var(--tint) 15%,transparent);color:var(--tint)}
:where(.apple-button.gray){box-shadow:none;background:rgb(120 120 128/.16);color:var(--tint)}
:where(.apple-button.glass){background:rgb(255 255 255/.28);color:#111;-webkit-backdrop-filter:blur(8px) saturate(1.8);backdrop-filter:blur(8px) saturate(1.8);box-shadow:inset .5px 1px .5px rgb(255 255 255/.8),inset -.5px -1px .5px rgb(255 255 255/.5),0 6px 22px rgb(0 0 0/.14)}
:where(.apple-button:disabled){opacity:.4;cursor:default}
:where(.apple-button:focus-visible){outline:3px solid color-mix(in srgb,var(--tint) 50%,transparent);outline-offset:3px}
.apple-button::after{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;opacity:var(--press,0);background:radial-gradient(circle 150px at var(--finger-x,50%) var(--finger-y,50%),rgb(255 255 255/.24),rgb(255 255 255/.14) 40%,rgb(255 255 255/.04) 75%,transparent)}
.apple-button:is(.tinted,.gray)::after{background:radial-gradient(circle 110px at var(--finger-x,50%) var(--finger-y,50%),rgb(255 255 255/.75),rgb(255 255 255/.2) 70%,transparent)}`;
  const sheet = document.createElement('style'); sheet.textContent = css; document.head.prepend(sheet);

  /* ---- a spring: it can be interrupted at any moment and carries on from where it is ---- */
  class Spring {
    at = 0; to = 0; speed = 0;
    /** The exact answer after `dt` seconds, so 60 Hz and 240 Hz screens show the same. `bounce`: 1 stops dead, less swings. */
    step(dt, tempo, bounce) {
      const k = bounce * tempo, w = tempo * Math.sqrt(1 - bounce * bounce), a = this.at - this.to, b = (this.speed + k * a) / w;
      const fade = Math.exp(-k * dt), c = Math.cos(w * dt), s = Math.sin(w * dt);
      this.at = this.to + fade * (a * c + b * s);
      this.speed = fade * ((b * w - a * k) * c - (a * w + b * k) * s);
    }
    get still() { return Math.abs(this.at - this.to) < 0.002 && Math.abs(this.speed) < 0.04; }
  }

  const settings = { grow: 10, lean: 8, speed: 1 };      // px on each side, px at most, 1 is as fast as it should be
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const all = new WeakMap(), held = new Map(), moving = new Set();
  let last = 0;

  const of = (el) => all.get(el) || (all.set(el, { el, press: new Spring(), x: new Spring(), y: new Spring() }), all.get(el));
  const wake = (b) => { if (!moving.size) { last = performance.now(); requestAnimationFrame(frame); } moving.add(b); };

  function down(el, id, e) {
    const b = of(el), box = el.getBoundingClientRect();
    b.box = box; b.from = e && [e.clientX, e.clientY]; b.press.to = 1; held.set(id, b);
    if (e) move(id, e); else { el.style.removeProperty('--finger-x'); el.style.removeProperty('--finger-y'); }
    wake(b);
  }
  function move(id, e) {
    const b = held.get(id); if (!b) return;
    const { x, y, width, height } = b.box, pull = (d) => settings.lean * Math.tanh(d / 90);      // the further, the less willingly
    b.el.style.setProperty('--finger-x', `${(((e.clientX - x) / width) * 100).toFixed(2)}%`); b.el.style.setProperty('--finger-y', `${(((e.clientY - y) / height) * 100).toFixed(2)}%`);
    b.x.to = pull(e.clientX - b.from[0]); b.y.to = pull(e.clientY - b.from[1]); wake(b);
  }
  function up(id) { const b = held.get(id); if (!b) return; held.delete(id); b.press.to = b.x.to = b.y.to = 0; wake(b); }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)) * settings.speed; last = now;
    for (const b of moving) {
      const { el, press, x, y } = b, on = press.to === 1;
      for (const s of [press, x, y]) s.step(dt, on ? 20 : 15, on ? 0.7 : 0.36);      // a firm push, a loose way back
      const rest = press.still && x.still && y.still;
      if (rest) moving.delete(b);
      if (rest && !on) { for (const p of ['translate', 'scale', '--press']) el.style.removeProperty(p); continue; }
      el.style.setProperty('--press', Math.max(0, Math.min(1, press.at)).toFixed(3));
      if (calm.matches) continue;
      // it grows by the same few pixels on each side, long or short; pulled aside it gets longer and by as much lower
      const w = el.offsetWidth, grow = 1 + Math.min(0.25, (settings.grow * 2) / w) * press.at, long = 1 + (1.2 * (Math.abs(x.at) - Math.abs(y.at))) / w;
      el.style.translate = `${x.at.toFixed(2)}px ${y.at.toFixed(2)}px`; el.style.scale = `${(grow * long).toFixed(4)} ${(grow / long).toFixed(4)}`;
    }
    if (moving.size) requestAnimationFrame(frame);
  }

  const button = (e) => { const el = e.target.closest?.('.apple-button'); return el && !el.disabled && el.getAttribute('aria-disabled') !== 'true' ? el : null; };
  addEventListener('pointerdown', (e) => { const el = !e.button && button(e); if (el) down(el, e.pointerId, e); }, { passive: true });
  addEventListener('pointermove', (e) => move(e.pointerId, e), { passive: true });
  addEventListener('pointerup', (e) => up(e.pointerId)); addEventListener('pointercancel', (e) => up(e.pointerId));
  addEventListener('keydown', (e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { const el = button(e); if (el && !held.has('key')) down(el, 'key'); } });
  addEventListener('keyup', () => up('key')); addEventListener('blur', () => [...held.keys()].forEach(up));

  window.AppleButtons = settings;
})();

/* ============================================================
   Cream website — settings, language, liquid glass, navigation
   ============================================================ */
function creamStart() {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- settings (saved in this browser, shared by every page) ---------- */
const KEY = 'cream-site-v3';
const mq = matchMedia('(prefers-color-scheme:dark)');
const detectLang = () => {
  try { const l = localStorage.getItem('cream-lang'); if (l === 'en' || l === 'ru') return l; } catch (e) {}
  return /^ru|^uk|^be|^kk/i.test(navigator.language || '') ? 'ru' : 'en';
};
const DEF = {
  theme: 'auto', lang: detectLang(), accent: '#2e9e5b',
  glass: 1, refraction: 1, blur: 16, depth: 16, bezel: 16, tint: .3, sat: 1.5, shine: .5, profile: 'soft',
  grow: 10, lean: 8, motion: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1
};
let S = { ...DEF };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (S.lang !== 'en' && S.lang !== 'ru') S.lang = 'en';

const ACC = [['Leaf', 'Лист', '#2e9e5b'], ['Sky', 'Небо', '#2f74e6'], ['Blossom', 'Сакура', '#ff5f9e'], ['Sun', 'Солнце', '#e8920a'], ['Lilac', 'Сирень', '#8f6bff']];
const PRE = {
  readable: { blur: 16, depth: 16, tint: .3, sat: 1.5, shine: .5, bezel: 16, profile: 'soft' },
  clear: { blur: 6, depth: 26, tint: .12, sat: 1.5, shine: .7, bezel: 22, profile: 'round' },
  frosted: { blur: 22, depth: 10, tint: .42, sat: 1.7, shine: .35, bezel: 14, profile: 'soft' },
  crystal: { blur: 10, depth: 30, tint: .18, sat: 1.8, shine: 1, bezel: 28, profile: 'lip' }
};
const T = {
  en: {
    title: 'Settings', sub: 'Saved in this browser. They stay the same on every page.',
    theme: 'Theme', auto: 'Auto', light: 'Light', dark: 'Dark', language: 'Language', accent: 'Accent colour',
    glass: 'Liquid glass', refr: 'Edge refraction', on: 'On', off: 'Off', presets: 'Glass presets',
    readable: 'Readable', clear: 'Clear', frosted: 'Frosted', crystal: 'Crystal',
    blur: 'Blur', depth: 'Refraction', bezel: 'Edge width', tint: 'Frost tint', sat: 'Saturation', shine: 'Rim light', grow: 'Button grow', lean: 'Button lean',
    profile: 'Edge profile', round: 'round', soft: 'soft', drop: 'drop', lip: 'lip', motion: 'Moving background', reset: 'Reset all',
    tTheme: 'Switch light and dark theme', tLang: 'Switch language', tSet: 'Site settings'
  },
  ru: {
    title: 'Настройки', sub: 'Сохраняются в этом браузере и одинаковы на всех страницах.',
    theme: 'Тема', auto: 'Авто', light: 'Светлая', dark: 'Тёмная', language: 'Язык', accent: 'Цвет акцента',
    glass: 'Жидкое стекло', refr: 'Преломление по краям', on: 'Вкл', off: 'Выкл', presets: 'Пресеты стекла',
    readable: 'Читаемое', clear: 'Прозрачное', frosted: 'Матовое', crystal: 'Кристалл',
    blur: 'Размытие', depth: 'Преломление', bezel: 'Ширина края', tint: 'Матовость', sat: 'Насыщенность', shine: 'Блик по краю', grow: 'Рост кнопок', lean: 'Наклон кнопок',
    profile: 'Профиль края', round: 'круглый', soft: 'мягкий', drop: 'капля', lip: 'уступ', motion: 'Живой фон', reset: 'Сбросить всё',
    tTheme: 'Переключить светлую и тёмную тему', tLang: 'Сменить язык', tSet: 'Настройки сайта'
  }
};
const tt = k => (T[S.lang] || T.en)[k] || T.en[k];
const SL = [['blur', 0, 28, 1], ['depth', 0, 60, 1], ['bezel', 6, 48, 1], ['tint', 0, .8, .01], ['sat', 1, 2.6, .05], ['shine', 0, 1, .05], ['grow', 0, 16, 1], ['lean', 0, 16, 1]];

const seg = (k, vals) => `<div class="seg" data-k="${k}">${vals.map(v => `<button type="button" data-v="${v[0]}">${v[1]}</button>`).join('')}</div>`;
const onoff = () => [[1, tt('on')], [0, tt('off')]];
const P = document.createElement('aside');
P.id = 'panel'; P.setAttribute('data-glass', ''); P.setAttribute('aria-label', 'Site settings');
document.body.appendChild(P);

function buildPanel() {
  P.setAttribute('aria-label', tt('tSet'));
  P.innerHTML = `<h3>${tt('title')}</h3><p class="sm">${tt('sub')}</p>
<div class="grp">${tt('theme')}</div>${seg('theme', [['auto', tt('auto')], ['light', tt('light')], ['dark', tt('dark')]])}
<div class="grp">${tt('language')}</div>${seg('lang', [['en', 'English'], ['ru', 'Русский']])}
<div class="grp">${tt('accent')}</div><div class="dots">${ACC.map(a => `<button type="button" class="swatch" data-c="${a[2]}" style="background:${a[2]}" aria-label="${S.lang === 'ru' ? a[1] : a[0]}"></button>`).join('')}</div>
<div class="grp">${tt('glass')}</div>${seg('glass', onoff())}
<div class="grp">${tt('refr')}</div>${seg('refraction', onoff())}
<div class="grp">${tt('presets')}</div><div class="seg" id="pre">${Object.keys(PRE).map(k => `<button type="button" data-p="${k}">${tt(k)}</button>`).join('')}</div>
${SL.map(s => `<label class="rg">${tt(s[0])}<output></output><input type="range" data-k="${s[0]}" min="${s[1]}" max="${s[2]}" step="${s[3]}"></label>`).join('')}
<div class="grp">${tt('profile')}</div>${seg('profile', ['round', 'soft', 'drop', 'lip'].map(x => [x, tt(x)]))}
<div class="grp">${tt('motion')}</div>${seg('motion', onoff())}
<div class="grp"><button type="button" class="apple-button small gray" id="reset">${tt('reset')}</button></div>`;
  syncUI();
}
function syncUI() {
  $$('.seg[data-k]', P).forEach(g => [...g.children].forEach(b => b.classList.toggle('on', String(S[g.dataset.k]) === b.dataset.v)));
  $$('.swatch', P).forEach(d => d.classList.toggle('on', d.dataset.c === S.accent));
  $$('input[data-k]', P).forEach(i => { i.value = S[i.dataset.k]; i.previousElementSibling.textContent = S[i.dataset.k]; });
  const lb = $('#lang .lbl'); if (lb) lb.textContent = S.lang === 'ru' ? 'EN' : 'RU';
  const th = $('#theme'), lg = $('#lang'), gr = $('#gear');
  if (th) th.setAttribute('aria-label', tt('tTheme'));
  if (lg) lg.setAttribute('aria-label', tt('tLang'));
  if (gr) gr.setAttribute('aria-label', tt('tSet'));
}

/* ---------- language: text carried in data-en / data-ru ---------- */
function translate() {
  const L = S.lang;
  $$('[data-en]').forEach(el => {
    const v = el.dataset[L] != null ? el.dataset[L] : el.dataset.en;
    if (el.textContent !== v) el.textContent = v;
  });
  document.documentElement.lang = L;
}
const Cream = window.Cream = { t: (en, ru) => (S.lang === 'ru' && ru != null ? ru : en), get lang() { return S.lang; } };

/* ---------- apply ---------- */
let lastLang = S.lang;
function apply() {
  const d = document.documentElement, dark = S.theme === 'dark' || (S.theme === 'auto' && mq.matches);
  d.dataset.theme = dark ? 'dark' : 'light';
  [['accent', S.accent], ['g-blur', S.blur], ['g-tint', S.tint], ['g-sat', S.sat], ['g-shine', S.shine]].forEach(a => d.style.setProperty('--' + a[0], a[1]));
  d.classList.toggle('nog', !S.glass); d.classList.toggle('still', !S.motion);
  try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem('cream-lang', S.lang); } catch (e) {}
  if (window.AppleButtons) { AppleButtons.grow = S.grow; AppleButtons.lean = S.lean; }
  const langChanged = S.lang !== lastLang;
  if (langChanged) { lastLang = S.lang; buildPanel(); }
  translate(); syncUI(); layoutAll(); placeDrop(false);
  if (langChanged) document.dispatchEvent(new CustomEvent('cream:lang', { detail: S.lang }));
}
P.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c) S.accent = b.dataset.c;
  else if (b.dataset.p) Object.assign(S, PRE[b.dataset.p]);
  else if (b.id === 'reset') S = { ...DEF, lang: S.lang };
  else if (b.parentNode.dataset.k) { const k = b.parentNode.dataset.k, v = b.dataset.v; S[k] = isNaN(v) ? v : +v; }
  else return;
  apply();
});
P.addEventListener('input', e => { const i = e.target; if (i.dataset.k) { S[i.dataset.k] = +i.value; apply(); } });
const gear = $('#gear'), themeBtn = $('#theme'), langBtn = $('#lang');
const closePanel = () => { P.classList.remove('open'); gear && gear.setAttribute('aria-expanded', 'false'); };
if (gear) gear.onclick = () => { const o = P.classList.toggle('open'); gear.setAttribute('aria-expanded', o); };
document.addEventListener('pointerdown', e => { if (P.classList.contains('open') && !P.contains(e.target) && !(gear && gear.contains(e.target))) { P.classList.remove('open'); if (gear) gear.setAttribute('aria-expanded', 'false'); } });
if (themeBtn) themeBtn.onclick = () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; apply(); };
if (langBtn) langBtn.onclick = () => { S.lang = S.lang === 'ru' ? 'en' : 'ru'; apply(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
document.addEventListener('pointerdown', e => { if (P.classList.contains('open') && !P.contains(e.target) && !(gear && gear.contains(e.target))) closePanel(); });
mq.addEventListener('change', () => S.theme === 'auto' && apply());

/* ---------- liquid glass: refraction map + SVG filter ----------
   Only Chromium can bend a backdrop with an SVG filter; everywhere else the
   glass is still frosted and tinted, just without the edge bending.
   To keep text readable:
   - big reading panels get a gentler, narrower rim (and very large ones none),
   - the middle of every map is neutral, so nothing is bent away from the edge,
   - panels carry a tint floor and a minimum blur (see site.css). */
let defs = $('#defs');
if (!defs) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute'; s.setAttribute('aria-hidden', 'true'); defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); defs.id = 'defs'; s.appendChild(defs); document.body.prepend(s); }
const GM = new Map(); let gid = 0, q;
const canRefract = /Chrome\//.test(navigator.userAgent);
const prof = (p, t) => p === 'round' ? Math.sqrt(1 - t * t) : p === 'drop' ? Math.pow(1 - t, 1.5) : p === 'lip' ? Math.sin(Math.PI * (1 - t)) : Math.pow(1 - t, 2);
function buildMap(w, h, r, B, z, D) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
    const dist = r - (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0));
    let dx = 0, dy = 0;
    if (dist >= 0 && dist < B) {
      const m = prof(S.profile, dist / B); let nx, ny;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy); nx = Math.sign(px) * qx / l; ny = Math.sign(py) * qy / l; }
      else if (qx > qy) { nx = Math.sign(px); ny = 0; } else { nx = 0; ny = Math.sign(py); }
      dx = -nx * m; dy = -ny * m;
    }
    if (z && dist >= 0) { dx = Math.max(-1, Math.min(1, dx - px * z / D)); dy = Math.max(-1, Math.min(1, dy - py * z / D)); }
    const k = (j * w + i) * 4; d[k] = 128 + dx * 127; d[k + 1] = 128 + dy * 127; d[k + 2] = 128; d[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c.toDataURL();
}
const TOUCH = matchMedia('(pointer:coarse),(max-width:700px)').matches;
function lay(el) {
  let g = GM.get(el);
  if (!g) {
    g = { id: 'lg' + gid++ }; GM.set(el, g);
    defs.insertAdjacentHTML('beforeend', `<filter id="${g.id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feImage x="0" y="0" result="m" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G"/></filter>`);
    g.f = defs.lastElementChild; ro.observe(el);
  }
  const w = el.offsetWidth, h = el.offsetHeight, area = w * h;
  if (!S.glass || !S.refraction || !canRefract || !S.depth || w < 4 || h < 4 || area > (TOUCH ? 70000 : 560000) || h > 1000) { el.style.removeProperty('--bf'); return; }
  const cs = getComputedStyle(el).borderTopLeftRadius;
  let r = cs.includes('%') ? Math.min(w, h) * parseFloat(cs) / 100 : parseFloat(cs) || 0; r = Math.min(r, w / 2, h / 2);
  const big = area > 120000;
  const k = el.dataset.k != null ? +el.dataset.k : (big ? .4 : .8);
  const dep = S.depth * k;
  if (dep < .01) { el.style.removeProperty('--bf'); return; }
  const bz = Math.min(el.dataset.bz != null ? +el.dataset.bz : (big ? Math.min(S.bezel, 14) : S.bezel), Math.min(w, h) / 2);
  const key = [w, h, r, dep, bz, S.profile, el.dataset.z].join();
  if (g.key !== key) {
    g.key = key; const im = g.f.firstElementChild;
    im.setAttribute('width', w); im.setAttribute('height', h);
    im.setAttribute('href', buildMap(w, h, r, bz, +el.dataset.z || 0, dep));
    g.f.lastElementChild.setAttribute('scale', dep * 2);
  }
  el.style.setProperty('--bf', `url(#${g.id})`);
}
const pend = new Set(); let pt = 0;
const ro = new ResizeObserver(es => {   // wait until a resize (e.g. an opening FAQ item) settles, then rebuild once
  es.forEach(e => pend.add(e.target)); clearTimeout(pt);
  pt = setTimeout(() => { pend.forEach(lay); pend.clear(); }, 120);
});
function layoutAll() { cancelAnimationFrame(q); q = requestAnimationFrame(() => $$('[data-glass]').forEach(lay)); }
addEventListener('load', layoutAll);
document.addEventListener('pointermove', e => {
  if (TOUCH) return;
  const g = e.target.closest && e.target.closest('[data-glass]');
  if (g) { const r = g.getBoundingClientRect(); g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px'); }
});
addEventListener('pointermove', e => {
  if (!S.motion || TOUCH) return; const b = $('.bg'); if (!b) return;
  b.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3)); b.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(3));
}, { passive: true });

/* ---------- nav: a drop of glass under the current tab ---------- */
const tabsEl = $('#tabs'), drop = $('#drop');
function placeDrop(animate) {
  if (!tabsEl || !drop) return;
  const on = $('.tab.on', tabsEl); if (!on) { drop.hidden = true; return; }
  drop.hidden = false;
  drop.classList.toggle('go', !!animate);
  drop.style.setProperty('--dw', on.offsetWidth + 'px'); drop.style.setProperty('--dx', on.offsetLeft + 'px');
  if (tabsEl.scrollWidth > tabsEl.clientWidth) tabsEl.scrollLeft = on.offsetLeft - (tabsEl.clientWidth - on.offsetWidth) / 2;
  layoutAll();
}
function initDrop() {
  const tabs = $$('.tab', tabsEl || document), on = $('.tab.on', tabsEl || document); if (!on) return;
  let prev = -1; try { prev = +sessionStorage.getItem('cream-tab'); if (sessionStorage.getItem('cream-tab') == null) prev = -1; } catch (e) {}
  const cur = tabs.indexOf(on);
  if (prev >= 0 && prev !== cur && tabs[prev] && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    drop.style.setProperty('--dw', tabs[prev].offsetWidth + 'px'); drop.style.setProperty('--dx', tabs[prev].offsetLeft + 'px');
    requestAnimationFrame(() => requestAnimationFrame(() => placeDrop(true)));
  } else placeDrop(false);
  try { sessionStorage.setItem('cream-tab', cur); } catch (e) {}
}
addEventListener('resize', () => placeDrop(false));
document.fonts && document.fonts.ready.then(() => placeDrop(false));

/* ---------- docs sidebar: highlight the section being read ---------- */
function initSpy() {
  const links = $$('.sidebar-link[href^="#"]'); if (!links.length) return;
  const items = links.map(a => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(x => x[1]);
  let tick = 0;
  const run = () => {
    tick = 0; let cur = items[0];
    items.forEach(it => { if (it[1].getBoundingClientRect().top < 140) cur = it; });
    links.forEach(a => a.classList.toggle('active', cur && a === cur[0]));
  };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(run); }, { passive: true }); run();
}

/* ---------- start ---------- */
buildPanel(); apply(); initDrop(); initSpy();
}

/* ============================================================
   Page assembly: every page is a JS module in pages/<name>.js
   (export const html, optional export function init(app)).
   The .html files are thin shells that only name their page.
   ============================================================ */
(function () {
  const self = document.currentScript, v = new URL(self.src).searchParams.get('v');
  const key = document.body.dataset.page || 'home';
  const mod = import(new URL('pages/' + key + '.js' + (v ? '?v=' + v : ''), self.src).href);   // start downloading right away

  const TABS = [['home', '/', 'Home', 'Главная'], ['docs', '/docs', 'Docs', 'Документация'], ['examples', '/examples', 'Examples', 'Примеры'],
    ['download', '/download', 'Download', 'Скачать'], ['faq', '/faq', 'FAQ', ''], ['guide', '/guide', 'Guide PDF', 'Гайд PDF']];
  const tab = t => `<a class="tab${t[0] === key ? ' on' : ''}" href="${t[1]}"${t[0] === key ? ' aria-current="page"' : ''}${t[3] ? ` data-en="${t[2]}" data-ru="${t[3]}"` : ''}>${t[2]}</a>`;
  const CHROME = `<div class="bg"><div class="ph day"></div><div class="ph night"></div><div class="veil"></div><div class="rays"></div></div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs id="defs"></defs></svg>
<nav id="nav" data-glass="" data-k=".7" data-bz="18">
  <a class="logo" href="/"><i></i>cream</a>
  <div class="tabs" id="tabs">
    ${TABS.map(tab).join('\n    ')}
    <span class="drop" id="drop" data-glass="" data-k=".55" data-bz="16" hidden></span>
  </div>
  <button type="button" class="apple-button gray ib" id="lang" aria-label="Switch language"><span class="lbl">RU</span></button>
  <button type="button" class="apple-button gray ib" id="theme" aria-label="Switch light and dark theme"><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></button>
  <button type="button" class="apple-button gray ib" id="gear" aria-label="Site settings" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></button>
</nav>`;
  const FOOTER = '<span>© 2026 MauyaApps</span><span>·</span><a href="https://github.com/MauyaApps/cream-lang" target="_blank" rel="noopener">GitHub</a>';

  mod.then(m => {
    document.body.insertAdjacentHTML('afterbegin', CHROME);
    document.body.insertAdjacentHTML('beforeend', `<main class="wrap" id="app">${m.html}</main><footer>${FOOTER}</footer>`);
    creamStart();
    if (m.init) m.init(document.getElementById('app'));
  }).catch(e => {
    console.error('Cream: could not load page', key, e);
    document.body.innerHTML = '<p style="padding:40px;font:16px system-ui">Could not load this page. Please reload.</p>';
  });
})();
