/* Cream website — page: download. Content is rendered by site.js. */
export const html = `
<div class="dl-wrap">
    <div class="head-plate" data-glass=""><h1 data-en="Download Cream" data-ru="Скачать Cream">Download Cream</h1>
    <div class="version-badge" data-en="latest stable — v0.2.2" data-ru="последняя стабильная — v0.2.2">latest stable — v0.2.2</div></div>

    <div class="dl-panel" data-glass="">
    <div class="dl-picker">
      <!-- OS -->
      <div>
        <div class="dl-group-label" data-en="Operating System" data-ru="Операционная система">Operating System</div>
        <div class="dl-options">
          <label class="dl-option selected" id="os-windows">
            <input type="radio" name="os" value="windows" checked/>
            <span class="dl-option-icon">🪟</span>
            <div><div class="dl-option-text">Windows</div><div class="dl-option-sub">x64 · .exe</div></div>
          </label>
          <label class="dl-option" id="os-linux">
            <input type="radio" name="os" value="linux"/>
            <span class="dl-option-icon">🐧</span>
            <div><div class="dl-option-text">Linux</div><div class="dl-option-sub" data-en="x64 · binary" data-ru="x64 · бинарник">x64 · binary</div></div>
          </label>
          <label class="dl-option" id="os-macos">
            <input type="radio" name="os" value="macos"/>
            <span class="dl-option-icon">🍎</span>
            <div><div class="dl-option-text">macOS</div><div class="dl-option-sub">x64 / ARM</div></div>
          </label>
          <label class="dl-option" id="os-android">
            <input type="radio" name="os" value="android"/>
            <span class="dl-option-icon">🤖</span>
            <div><div class="dl-option-text">Android</div><div class="dl-option-sub">API 24+ · .apk</div></div>
          </label>
        </div>
      </div>

      <!-- Version -->
      <div>
        <div class="dl-group-label" data-en="Version" data-ru="Версия">Version</div>
        <div class="dl-options">
          <label class="dl-option selected">
            <input type="radio" name="ver" value="0.2.2" checked/>
            <span class="dl-option-icon">⭐</span>
            <div><div class="dl-option-text">v0.2.2</div><div class="dl-option-sub" data-en="Latest stable" data-ru="Последняя стабильная">Latest stable</div></div>
          </label>
          <label class="dl-option">
            <input type="radio" name="ver" value="0.2.1"/>
            <span class="dl-option-icon">📦</span>
            <div><div class="dl-option-text">v0.2.1</div><div class="dl-option-sub" data-en="Previous release" data-ru="Предыдущий релиз">Previous release</div></div>
          </label>
          <label class="dl-option">
            <input type="radio" name="ver" value="0.1.1"/>
            <span class="dl-option-icon">🗂</span>
            <div><div class="dl-option-text">v0.1.1</div><div class="dl-option-sub" data-en="Archive" data-ru="Архив">Archive</div></div>
          </label>
          <label class="dl-option">
            <input type="radio" name="ver" value="0.1.0"/>
            <span class="dl-option-icon">🗂</span>
            <div><div class="dl-option-text">v0.1.0</div><div class="dl-option-sub" data-en="Archive · Windows only" data-ru="Архив · только Windows">Archive · Windows only</div></div>
          </label>
        </div>

        <div class="dl-group-label" style="margin-top:1.5rem" data-en="Include" data-ru="Включить">Include</div>
        <div class="dl-options">
          <label class="dl-option selected">
            <input type="checkbox" id="chk-ide" checked/>
            <span class="dl-option-icon">🖥</span>
            <div><div class="dl-option-text">Cream IDE</div><div class="dl-option-sub" data-en="PyQt6 desktop IDE" data-ru="десктопная IDE на PyQt6">PyQt6 desktop IDE</div></div>
          </label>
          <label class="dl-option selected">
            <input type="checkbox" id="chk-stdlib" checked/>
            <span class="dl-option-icon">📚</span>
            <div><div class="dl-option-text" data-en="Standard Library" data-ru="Стандартная библиотека">Standard Library</div><div class="dl-option-sub" data-en="450+ ops" data-ru="450+ операций">450+ ops</div></div>
          </label>
        </div>
      </div>
    </div>

    <div class="dl-btn-wrap">
      <button id="dl-btn" class="apple-button">
        ↓ <span id="dl-label">Download cream-0.2.2-windows.exe</span>
      </button>
      <div class="dl-status" id="dl-status"></div>
    </div>

    </div>

    <div class="dl-panel" data-glass="" style="margin-top:16px">
    <div class="dl-extra-title" data-en="VS Code Extension" data-ru="Расширение VS Code">VS Code Extension</div>
    <pre class="pre-inline"><code>ext install MauyaApps.cream-language</code></pre>
    <a href="https://marketplace.visualstudio.com/items?itemName=MauyaApps.cream-language" class="apple-button glass" data-glass="" style="--r:999px" target="_blank" data-en="Open Marketplace →" data-ru="Marketplace →">Open Marketplace →</a>
    <hr class="dl-divider"/>
    <div class="dl-extra-title" data-en="All Releases on GitHub" data-ru="Все релизы на GitHub">All Releases on GitHub</div>
    <p class="download-note" style="margin-bottom:1.2rem" data-en="Browse all versions, changelogs and source archives." data-ru="Все версии, описания изменений и архивы исходников.">Browse all versions, changelogs and source archives.</p>
    <a href="https://github.com/MauyaApps/cream-lang/releases" class="apple-button" target="_blank"><span data-en="All Releases" data-ru="Все релизы">All Releases</span> →</a>
  </div>
  </div>
`;

/* Download picker */
const RELEASE_BASE = 'https://github.com/MauyaApps/cream-lang/releases/download';
const EXT = { windows: '.exe', linux: '', macos: '', android: '.apk' };

// Versions that only support Windows
// version availability handled in updateBtn

function getOS() { return document.querySelector('input[name="os"]:checked')?.value || 'windows'; }
function getVer() { return document.querySelector('input[name="ver"]:checked')?.value || '0.2.2'; }

function updateBtn() {
  const ver = getVer();
  const winOnly = ver === '0.1.0';
  const androidAvail = ver === '0.2.2';

  // IDE checkbox — only available for 0.2.1 and 0.2.2
  const ideLabel = document.getElementById('chk-ide')?.closest('label');
  const ideAvailCheck = (ver === '0.2.1' || ver === '0.2.2');
  if (ideLabel) {
    ideLabel.style.opacity = ideAvailCheck ? '' : '0.35';
    ideLabel.style.pointerEvents = ideAvailCheck ? '' : 'none';
    ideLabel.title = ideAvailCheck ? '' : Cream.t('IDE available from v0.2.1', 'IDE доступна с v0.2.1');
  }

  // Linux and macOS — unavailable for 0.1.0 only
  ['linux', 'macos'].forEach(os => {
    const label = document.getElementById('os-' + os);
    if (!label) return;
    const input = label.querySelector('input');
    if (winOnly) {
      label.style.opacity = '0.35';
      label.style.pointerEvents = 'none';
      label.title = Cream.t('Not available for this version', 'Недоступно для этой версии');
      if (input && input.checked) {
        document.querySelector('input[name="os"][value="windows"]').checked = true;
      }
    } else {
      label.style.opacity = '';
      label.style.pointerEvents = '';
      label.title = '';
    }
  });

  // Android — only available for 0.2.2
  const androidLabel = document.getElementById('os-android');
  if (androidLabel) {
    const androidInput = androidLabel.querySelector('input');
    androidLabel.style.opacity = androidAvail ? '' : '0.35';
    androidLabel.style.pointerEvents = androidAvail ? '' : 'none';
    androidLabel.title = androidAvail ? '' : Cream.t('Android available in v0.2.2+ only', 'Android доступен только с v0.2.2');
    if (!androidAvail && androidInput && androidInput.checked) {
      document.querySelector('input[name="os"][value="windows"]').checked = true;
    }
  }

  const os = getOS();
  document.getElementById('dl-label').textContent = `${Cream.t('Download', 'Скачать')} ${getFileName(os, ver)}`;
  document.getElementById('dl-status').textContent = '';

  // Highlight selected options
  document.querySelectorAll('.dl-option').forEach(el => {
    const inp = el.querySelector('input');
    if (inp) el.classList.toggle('selected', !!inp.checked);
  });
}

function getFileName(os, ver) {
  if (os === 'android') return 'app-release.apk';
  // IDE only available in 0.2.1 and 0.2.2
  const ideAvail = (ver === '0.2.1' || ver === '0.2.2');
  const ide = ideAvail && document.getElementById('chk-ide')?.checked;
  // 0.1.0: only cream.exe, Windows only
  if (ver === '0.1.0') return 'cream.exe';
  // Windows filename differs: 0.2.2 uses cream.exe, others use cream-windows.exe
  if (os === 'windows') {
    if (ide) return 'cream-ide-windows.exe';
    return ver === '0.2.2' ? 'cream.exe' : 'cream-windows.exe';
  }
  if (os === 'linux')  return ide ? 'cream-ide-linux' : 'cream-linux';
  if (os === 'macos')  return ide ? 'cream-ide-macos' : 'cream-macos';
  return `cream-${os}`;
}

function doDownload() {
  const os = getOS(), ver = getVer();
  const fname = getFileName(os, ver);
  const url = `${RELEASE_BASE}/${ver}/${fname}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = fname;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  document.getElementById('dl-status').textContent = `↓ ${Cream.t('Downloading', 'Скачивание')} ${fname}…`;
  setTimeout(() => { document.getElementById('dl-status').textContent = ''; }, 4000);
}

export function init(app) {
  updateBtn();
  app.addEventListener('change', e => { if (e.target.closest('.dl-picker')) updateBtn(); });
  app.querySelector('#dl-btn').addEventListener('click', doDownload);
  document.addEventListener('cream:lang', updateBtn);
}
