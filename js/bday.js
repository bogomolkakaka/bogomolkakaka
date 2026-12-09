// День рождения: 6 января 2027 года (по Москве) поверх студии открывается доска пожеланий (pozhelaniya/).
// Закрыть можно крестиком или Esc — тогда до конца визита остаётся кнопка «Доска пожеланий».
// Чтобы посмотреть в любой другой день, добавь к адресу ?dr (например https://bogomolka.art/?dr).
const DAY = '2027-01-06';
const KEY = 'bday.closed';

function moscowDay() {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  catch (e) { return ''; }
}
const ssGet = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* приватный режим */ } };

let layer = null, pillEl = null;

function open(preview) {
  if (layer) return;
  if (pillEl) { pillEl.remove(); pillEl = null; }
  const before = document.activeElement;
  layer = document.createElement('div');
  layer.className = 'bday';
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-modal', 'true');
  layer.setAttribute('aria-label', 'Доска пожеланий на день рождения');
  layer.innerHTML = `<iframe src="pozhelaniya/?embed${preview ? '&preview' : ''}" title="Доска пожеланий" allow="camera"></iframe>`;
  document.body.appendChild(layer);
  document.documentElement.classList.add('bday-on');
  const frame = layer.querySelector('iframe');
  frame.addEventListener('load', () => { try { frame.contentWindow.focus(); } catch (e) {} }, { once: true });
  const onMsg = e => { if (e.origin === location.origin && e.source === frame.contentWindow && e.data === 'bday:close') close(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  window.addEventListener('message', onMsg);
  document.addEventListener('keydown', onKey);
  function close() {
    if (!layer) return;
    layer.remove(); layer = null;
    document.documentElement.classList.remove('bday-on');
    window.removeEventListener('message', onMsg);
    document.removeEventListener('keydown', onKey);
    ssSet(KEY, '1');
    pill(preview);
    if (before && before.focus) before.focus();
  }
}

function pill(preview) {
  if (pillEl) return;
  pillEl = document.createElement('button');
  pillEl.type = 'button';
  pillEl.className = 'bday-pill';
  pillEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 15.5c1.3 0 1.3 1 2.7 1s1.3-1 2.6-1 1.4 1 2.7 1 1.3-1 2.7-1 1.3 1 2.6 1 1.4-1 2.7-1M12 11V7.5"/><path d="M12 3.5c.9 1 1.3 1.7 1.3 2.3a1.3 1.3 0 0 1-2.6 0c0-.6.4-1.3 1.3-2.3z"/></svg>Доска пожеланий';
  pillEl.addEventListener('click', () => open(preview));
  document.body.appendChild(pillEl);
}

export function initBday() {
  const force = /[?&]dr(=|&|$)/.test(location.search);
  if (!force && moscowDay() !== DAY) return;
  // ?dr до 6 января показывает доску в предпросмотре, иначе она была бы ещё закрыта
  if (!force && ssGet(KEY) === '1') pill(); else open(force && moscowDay() < DAY);
}
