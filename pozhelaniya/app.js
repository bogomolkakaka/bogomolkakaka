// Доска пожеланий на день рождения. Пожелания хранит сервер на REG.RU (server/otkrytki/wishes/),
// гости видят только те, что хозяйка одобрила. Модерация — по адресу …/pozhelaniya/?admin
const HER = 'Настя', HER_GEN = 'Насти', HER_DAT = 'Насте'; // как зовут именинницу на доске
const DAY_LABEL = '6 января';
const OPEN_AT = Date.parse('2027-01-06T00:00:00+03:00'); // то же время, что W_OPEN_AT в config.php сервера
const PROD_API = 'https://otkrytki.bogomolka.art/wishes/api.php';

const q = new URLSearchParams(location.search);
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const API = (LOCAL && q.get('api')) || PROD_API;
const EMBED = q.has('embed');
const PREVIEW = q.has('preview');
const ADMIN = q.has('admin') || location.hash === '#admin';
const TEXT_MAX = 1000, SECRET_MAX = 1000, NAME_MAX = 40, GIF_MAX_MB = 6;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const plural = (n, a, b, c) => { const m = n % 10, mm = n % 100; return m === 1 && mm !== 11 ? a : m >= 2 && m <= 4 && (mm < 12 || mm > 14) ? b : c; };

const ICON = {
  photo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg>',
  card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M13 9h5M13 12h5M13 15h3"/><rect x="5.5" y="8" width="5" height="6" rx=".6"/></svg>',
  gif: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M9.6 10.2H7.8a1.6 1.6 0 0 0-1.6 1.6v.4a1.6 1.6 0 0 0 1.6 1.6h.4a1.4 1.4 0 0 0 1.4-1.4v-.4H8.4M12.3 10.2v3.6M15 13.8v-3.6h2.6M15 12h2"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.3" r="1.2"/></svg>'
};

class ApiError extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
async function api(a, fields = {}) {
  let r;
  try {
    if (a === 'list' || a === 'state') {
      r = await fetch(`${API}?a=${a}${a === 'list' && PREVIEW ? '&preview=1' : ''}`, { cache: 'no-store' });
    } else {
      const fd = new FormData();
      fd.append('a', a);
      for (const [k, v] of Object.entries(fields)) {
        if (v == null || v === '') continue;
        if (v instanceof Blob) fd.append(k, v, v.name || (k === 'gif' ? 'wish.gif' : k + '.jpg'));
        else fd.append(k, String(v));
      }
      r = await fetch(API, { method: 'POST', body: fd });
    }
  } catch (e) { throw new ApiError('network', 0); }
  let j = {};
  try { j = await r.json(); } catch (e) { if (r.status === 413) j = { error: 'too big' }; }
  if (!r.ok || j.error) throw new ApiError(j.error || 'http', r.status);
  return j;
}
function errText(e) {
  const c = (e && e.code) || '';
  if (c === 'network') return 'Нет связи с доской. Проверь интернет и попробуй ещё раз.';
  if (c === 'not open') return `Доска откроется ${DAY_LABEL} — приходи в этот день!`;
  if (c === 'closed') return 'Пожелания больше не принимаются. Спасибо!';
  if (c === 'too many') return 'Слишком много пожеланий подряд. Подожди немного и попробуй снова.';
  if (c === 'daily limit') return 'Сегодня доска переполнена. Попробуй завтра.';
  if (c === 'name') return 'Напиши, как тебя подписать.';
  if (c === 'text') return 'Напиши хотя бы пару слов.';
  if (/too big/.test(c)) return 'Файл слишком тяжёлый. Возьми поменьше.';
  if (/bad image/.test(c)) return 'Не получилось прочитать картинку. Попробуй другую.';
  if (c === 'gif link') return 'Гифку ссылкой можно взять с Giphy или Tenor. Или сохрани её и прикрепи файлом.';
  if (c === 'wrong') return 'Пароль не подошёл.';
  if (c === 'exists') return 'Пароль уже задан — войди с ним.';
  if (c === 'password') return 'Пароль — не меньше 8 знаков.';
  return 'Что-то пошло не так. Попробуй ещё раз.';
}

/* ---------- картинки ---------- */
function loadImg(src, noRef) {
  return new Promise((res, rej) => {
    const i = new Image(); if (noRef) i.referrerPolicy = 'no-referrer';
    const t = setTimeout(() => rej(new Error('timeout')), 15000);
    i.onload = () => { clearTimeout(t); res(i); }; i.onerror = () => { clearTimeout(t); rej(new Error('image')); };
    i.src = src;
  });
}
async function fileImg(f) { const u = URL.createObjectURL(f); try { return await loadImg(u); } finally { setTimeout(() => URL.revokeObjectURL(u), 3000); } }
async function toJpeg(img, max, quality = .86) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const s = Math.min(1, max / Math.max(w, h));
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * s)); cv.height = Math.max(1, Math.round(h * s));
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, cv.width, cv.height);
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', quality));
  if (!blob) throw new Error('encode');
  return { blob, w: cv.width, h: cv.height, url: cv.width <= 360 ? cv.toDataURL('image/jpeg', .7) : null };
}
// ссылку на страницу Giphy или Tenor превращаем в адрес самой гифки
function gifLink(raw) {
  const m = String(raw || '').match(/https?:\/\/[^\s<>"']+/i);
  if (!m) return null;
  let u; try { u = new URL(m[0].replace(/^http:/i, 'https:')); } catch (e) { return null; }
  const host = u.hostname.replace(/^www\./, ''), path = u.pathname.replace(/\/+$/, '');
  if (host === 'giphy.com') {
    const g = path.match(/^\/(?:gifs|stickers|embed|clips)\/(?:[\w-]*-)?([A-Za-z0-9]+)(?:\/.*)?$/);
    if (g) return `https://i.giphy.com/${g[1]}.gif`;
  }
  if (host === 'tenor.com' && !/\.gif$/i.test(path)) {
    const t = path.match(/^(?:\/[a-z]{2,3}(?:-[A-Za-z]{2,4})?)?\/view\/([\w-]+)$/);
    if (t) return `https://tenor.com/view/${t[1]}.gif`;
    if (/^\/[A-Za-z0-9]+$/.test(path)) return `https://tenor.com${path}.gif`;
  }
  if (/(^|\.)giphy\.com$/.test(u.hostname) && /\/media\/[^/]+\/[^/]+\.(webp|mp4)$/i.test(path)) return `https://${u.hostname}${path.replace(/\/[^/]+\.(webp|mp4)$/i, '/giphy.gif')}`;
  return u.href;
}
const gifHostOk = src => { try { const u = new URL(src); return u.protocol === 'https:' && /(^|\.)(giphy|tenor)\.com$/.test(u.hostname) && /\.gif$/i.test(u.pathname); } catch (e) { return false; } };

/* ---------- окна ---------- */
let lastFocus = null;
function openLayer(html, cls, label, onClose) {
  lastFocus = document.activeElement;
  const el = document.createElement('div');
  el.className = 'layer ' + cls;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', label);
  el.innerHTML = html;
  document.body.appendChild(el);
  document.documentElement.classList.add('is-locked');
  requestAnimationFrame(() => el.classList.add('is-in'));
  const close = () => {
    if (!el.isConnected) return;
    el.remove();
    if (onClose) onClose();
    if (!$('.layer')) document.documentElement.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-close]')) close(); });
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') { // фокус не уходит из окна
      const f = $$('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])', el).filter(x => !x.disabled && x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  return { el, close };
}
function zoom(src, alt, noRef) {
  const l = openLayer(`<figure class="lb__fig"><img src="${esc(src)}" alt="${esc(alt)}" ${noRef ? 'referrerpolicy="no-referrer"' : ''}></figure>
    <button class="lb__x round" type="button" data-close aria-label="Закрыть">${ICON.x}</button>`, 'lb', alt);
  $('.lb__x', l.el).focus();
}

/* ---------- карточка пожелания ---------- */
const TAPES = ['yellow', 'pink', 'sky', 'yellow', 'sky'];
function media(w) {
  const by = w.name ? ` от ${w.name}` : '';
  let out = '';
  if (w.photo) out += `<button class="w-photo${w.photo.h / w.photo.w > 1.6 ? ' w-photo--strip' : ''}" type="button" data-zoom="${esc(w.photo.src)}" data-alt="Фото${esc(by)}"><img src="${esc(w.photo.src)}" alt="Фото${esc(by)}" width="${w.photo.w || 4}" height="${w.photo.h || 3}" loading="lazy"></button>`;
  if (w.gif) out += `<button class="w-gif" type="button" data-zoom="${esc(w.gif.src)}" data-alt="Гифка${esc(by)}" data-noref="1"><img src="${esc(w.gif.src)}" alt="Гифка${esc(by)}" width="${w.gif.w || 4}" height="${w.gif.h || 3}" loading="lazy" referrerpolicy="no-referrer"><span class="chip">GIF</span></button>`;
  return out;
}
function cardHTML(w, extra = {}) {
  const hsh = hash(w.id || w.created || w.text);
  const rot = ((hsh % 7) - 3) * .55;
  const tape = TAPES[hsh % TAPES.length];
  const by = w.name ? ` от ${w.name}` : '';
  const pc = w.card ? `<button class="w-pc" type="button" data-zoom="${esc(w.card.src)}" data-alt="Открытка${esc(by)}" style="--r:${(-rot * 1.6).toFixed(2)}deg">
      <img src="${esc(w.card.src)}" alt="Открытка${esc(by)}" width="${w.card.w || 3}" height="${w.card.h || 2}" loading="lazy"><span class="w-pc__stamp" aria-hidden="true">открытка</span></button>` : '';
  return `<article class="wish${extra.cls ? ' ' + extra.cls : ''}" style="--rot:${rot.toFixed(2)}deg" data-id="${esc(w.id || '')}">
    <span class="tape tape--${tape}" aria-hidden="true"></span>
    ${extra.badge || ''}
    ${media(w)}
    ${w.text ? `<p class="w-text">${esc(w.text)}</p>` : ''}
    <p class="w-sign">— ${esc(w.name)}</p>
    ${w.secret ? `<div class="w-secret"><p class="w-secret__k">${ICON.lock}Секретное сообщение — только тебе</p><p class="w-secret__t">${esc(w.secret)}</p></div>` : ''}
    ${w.hasSecret ? `<p class="w-secret-note">${ICON.lock}и секретное сообщение — его прочитает только ${HER}</p>` : ''}
    ${pc}
    ${extra.actions || ''}
  </article>`;
}
// раскладка в колонки: каждая карточка уходит в самую короткую колонку, поэтому новые идут слева направо
function estimate(w, cw) {
  const inner = cw - 36, ar = m => (m && m.w && m.h ? m.h / m.w : .75);
  let h = 76;
  if (w.photo) h += inner * (ar(w.photo) > 1.6 ? .64 : 1) * ar(w.photo) + 14;
  if (w.gif) h += inner * ar(w.gif) + 14;
  const perLine = Math.max(12, inner / 8.8);
  h += String(w.text || '').split('\n').reduce((n, p) => n + Math.max(1, Math.ceil(p.length / perLine)), 0) * 25.5;
  if (w.card) h += inner * .88 * ar(w.card) + 44;
  if (w.secret) h += 60 + Math.ceil(String(w.secret).length / perLine) * 24;
  return h;
}
let lastLayout = null;
function layout(board, items, extraH = 0) {
  const cs = getComputedStyle(board);
  const W = board.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const gap = W > 900 ? 32 : 22;
  const n = Math.max(1, Math.min(4, Math.floor((W + gap) / (300 + gap))));
  const cw = (W - gap * (n - 1)) / n;
  const cols = Array.from({ length: n }, () => ({ h: 0, html: '' }));
  for (const it of items) {
    const c = cols.reduce((a, b) => (b.h < a.h - 1 ? b : a));
    c.html += it.html; c.h += estimate(it.w, cw) + extraH;
  }
  lastLayout = { n, redo: () => layoutInto(board, items, extraH) };
  return `<div class="cols" style="--n:${n}">${cols.map(c => `<div class="col">${c.html}</div>`).join('')}</div>`;
}
function layoutInto(board, items, extraH) { const g = $('.cols', board); if (g) g.outerHTML = layout(board, items, extraH); }
let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    if (!lastLayout) return;
    const board = $('#board'); if (!board) return;
    const cs = getComputedStyle(board), W = board.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), gap = W > 900 ? 32 : 22;
    if (Math.max(1, Math.min(4, Math.floor((W + gap) / (300 + gap)))) !== lastLayout.n) lastLayout.redo();
  }, 150);
});
function bindZoom(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-zoom]');
    if (b && root.contains(b)) zoom(b.dataset.zoom, b.dataset.alt || '', !!b.dataset.noref);
  });
}

/* ---------- доска для гостей ---------- */
const S = { list: null, mine: lsGet('wishes.mine', []), token: lsGet('wishes.t', '') };
const saveMine = () => { if (!lsSet('wishes.mine', S.mine)) { S.mine.forEach(m => { delete m.photo; delete m.card; }); lsSet('wishes.mine', S.mine); } };

function daysLeft(now, at) { return Math.max(1, Math.ceil((at - now) / 86400000)); }

function renderClosed(now, at) {
  const n = daysLeft(now, at);
  $('#app').innerHTML = `<section class="hero hero--closed">
      <p class="kicker"><span class="sticker sticker--cobalt">${DAY_LABEL}</span></p>
      <h1 class="title">Доска пожеланий</h1>
      <p class="sub">Откроется ${DAY_LABEL} — в день рождения ${HER_GEN}.</p>
      <p class="count-down"><b>${n}</b> ${plural(n, 'день', 'дня', 'дней')} до открытия</p>
    </section>`;
}

function render() {
  const L = S.list || { wishes: [], accepting: true, open: false };
  const can = L.accepting && (L.open || PREVIEW);
  $('#app').innerHTML = `
    ${PREVIEW && !L.open ? `<p class="banner">Предпросмотр: гости увидят доску ${DAY_LABEL}. До этого дня писать может только хозяйка, вошедшая в модерацию, — это будут тестовые пожелания.</p>` : ''}
    <section class="hero">
      <div class="hero__deco" aria-hidden="true"><span class="stamp">С&nbsp;ДР!</span><i class="dot d1"></i><i class="dot d2"></i><i class="dot d3"></i><i class="dot d4"></i></div>
      <p class="kicker"><span class="sticker">${DAY_LABEL}</span><span class="sticker sticker--pink">день рождения ${HER_GEN}</span></p>
      <h1 class="title">Доска пожеланий</h1>
      <p class="sub">Оставь ${HER_DAT} пару тёплых слов — и, если хочется, снимок из фотобудки, открытку или гифку.</p>
      ${can ? `<button class="btn btn--primary btn--big" type="button" data-write>${ICON.plus}Оставить пожелание</button>
      <p class="hint">На доске пожелание появится, когда ${HER} его прочитает.</p>`
      : `<p class="hint hint--big">Пожелания больше не принимаются — спасибо всем, кто написал!</p>`}
    </section>
    <section class="board" id="board" tabindex="-1" aria-label="Пожелания"></section>
    ${can ? `<div class="dock" id="dock"><button class="btn btn--primary btn--big" type="button" data-write>${ICON.plus}Оставить пожелание</button></div>` : ''}`;
  renderBoard();
  $$('[data-write]').forEach(b => b.addEventListener('click', () => openForm()));
  bindZoom($('#board'));
  $('#board').addEventListener('click', e => { const b = e.target.closest('[data-unsend]'); if (b) unsend(b); });
  const heroBtn = $('.hero [data-write]'), dock = $('#dock');
  if (heroBtn && dock && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => dock.classList.toggle('is-on', !en.isIntersecting), { threshold: 0 }).observe(heroBtn);
  }
}

function renderBoard() {
  const board = $('#board'); if (!board) return;
  const L = S.list || { wishes: [] };
  const onBoard = new Set(L.wishes.map(w => w.id));
  const mine = S.mine.filter(m => !onBoard.has(m.id));
  const wishes = [...L.wishes].reverse();
  const mineItems = mine.map(m => {
    const w = { ...m, photo: m.photo ? { src: m.photo, w: m.pw, h: m.ph } : null, card: m.card ? { src: m.card, w: m.cw, h: m.ch } : null, gif: m.gif ? { src: m.gif, w: m.gw, h: m.gh } : null };
    return { w, html: cardHTML(w, {
      cls: 'wish--mine', badge: '<span class="badge">ждёт, пока ' + HER + ' прочитает · видишь только ты</span>',
      actions: `<button class="linkbtn" type="button" data-unsend="${esc(m.id)}">Передумал(а) — убрать</button>`
    }) };
  });
  if (!wishes.length && !mineItems.length) {
    board.innerHTML = `<div class="empty"><p class="empty__t">Здесь пока пусто</p><p>Твоё пожелание может стать первым.</p></div>`;
    return;
  }
  const items = [...mineItems, ...wishes.map(w => ({ w, html: cardHTML(w) }))];
  board.innerHTML = `${layout(board, items)}
    ${wishes.length ? `<p class="total">${wishes.length} ${plural(wishes.length, 'пожелание', 'пожелания', 'пожеланий')} для ${HER_GEN}</p>` : ''}`;
}

async function unsend(b) {
  if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Точно убрать? Нажми ещё раз'; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = 'Передумал(а) — убрать'; } }, 4000); return; }
  const m = S.mine.find(x => x.id === b.dataset.unsend); if (!m) return;
  b.disabled = true;
  try { await api('remove', { id: m.id, key: m.key }); }
  catch (e) { if (e.code !== 'id') { b.disabled = false; b.textContent = errText(e); return; } }
  S.mine = S.mine.filter(x => x.id !== m.id); saveMine(); renderBoard();
}

async function refreshMine() {
  if (!S.mine.length) return;
  try {
    const { statuses } = await api('mine', { items: JSON.stringify(S.mine.map(m => ({ id: m.id, key: m.key }))) });
    // одобренные уже на доске, отклонённые и удалённые больше не показываем
    S.mine = S.mine.filter(m => (statuses[m.id] || 'pending') === 'pending');
    saveMine();
  } catch (e) { /* без связи оставляем как есть */ }
}

async function loadList() {
  S.list = await api('list');
  return S.list;
}

/* ---------- форма ---------- */
function openForm() {
  const att = { photo: null, card: null, gif: null };
  const l = openLayer(`<div class="sheet__card">
      <button class="sheet__x round" type="button" data-close aria-label="Закрыть">${ICON.x}</button>
      <h2 class="sheet__t" id="f-t">Твоё пожелание</h2>
      <form id="wf" novalidate>
        <div class="fld"><label for="f-name">Подпись</label><input id="f-name" maxlength="${NAME_MAX}" autocomplete="name" placeholder="Как тебя подписать" required value="${esc(lsGet('wishes.name', ''))}"></div>
        <div class="fld"><label for="f-text">Пожелание на доску</label><textarea id="f-text" maxlength="${TEXT_MAX}" rows="5" placeholder="${HER}, желаю…"></textarea><span class="fld__count" id="f-count" aria-live="polite">0 / ${TEXT_MAX}</span></div>
        <button class="secret-tg" type="button" id="s-tg" aria-expanded="false" aria-controls="s-box">${ICON.lock}<span>Добавить секретное сообщение для ${HER_GEN}</span></button>
        <div class="fld secret-box" id="s-box" hidden><label for="f-secret">Секретное сообщение</label>
          <textarea id="f-secret" maxlength="${SECRET_MAX}" rows="4" placeholder="Это прочитает только ${HER}…"></textarea>
          <p class="secret-box__hint">Его увидит только ${HER}. На доску оно не попадёт, даже вместе с пожеланием. Можно оставить только секретное сообщение — тогда на доске не будет ничего.</p></div>
        <fieldset class="att"><legend>Прикрепить, если хочется</legend>
          <div class="att__row" id="tiles"></div>
          <div class="gifbox" id="gifbox" hidden>
            <label for="g-url">Ссылка на гифку с Giphy или Tenor</label>
            <div class="gifbox__row"><input id="g-url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://giphy.com/gifs/…"><button class="btn btn--small" type="button" id="g-go">Готово</button></div>
            <label class="linkbtn">или выбрать файл .gif с устройства<input type="file" accept="image/gif" id="g-file" hidden></label>
          </div>
        </fieldset>
        <p class="err" id="f-err" role="alert"></p>
        <button class="btn btn--primary btn--big btn--wide" type="submit" id="f-go">Отправить</button>
        <p class="small">Пожелание появится на доске, когда ${HER} его прочитает. Увидят его все, кто откроет доску.</p>
      </form>
    </div>`, 'sheet', 'Твоё пожелание');
  const el = l.el, err = $('#f-err', el);
  const say = (t, ok) => { err.textContent = t || ''; err.classList.toggle('is-ok', !!ok); };
  const tilesEl = $('#tiles', el), gifbox = $('#gifbox', el);
  const LABEL = { photo: 'Фотобудка', card: 'Открытка', gif: 'GIF' };
  const drawTiles = () => {
    tilesEl.innerHTML = ['photo', 'card', 'gif'].map(k => {
      const a = att[k];
      if (a) return `<div class="tile is-full"><img src="${esc(a.preview)}" alt="" ${k === 'gif' ? 'referrerpolicy="no-referrer"' : ''}><span class="tile__k">${LABEL[k]}</span>
        <button class="tile__rm round" type="button" data-rm="${k}" aria-label="Убрать: ${LABEL[k].toLowerCase()}">${ICON.x}</button></div>`;
      if (k === 'gif') return `<button class="tile" type="button" id="t-gif" aria-expanded="${!gifbox.hidden}" aria-controls="gifbox">${ICON.gif}<span>GIF</span></button>`;
      if (k === 'photo') return `<button class="tile" type="button" id="t-booth">${ICON.photo}<span>Фотобудка</span></button>`;
      return `<label class="tile">${ICON[k]}<span>${LABEL[k]}</span><input type="file" accept="image/*" data-file="${k}" hidden></label>`;
    }).join('');
  };
  drawTiles();
  const setAtt = (k, v) => { if (att[k] && att[k].revoke) URL.revokeObjectURL(att[k].preview); att[k] = v; if (k === 'gif') gifbox.hidden = true; drawTiles(); };

  // фото к пожеланию снимается в фотобудке — с фильтрами и рамками, как в студии
  async function openBooth() {
    let stop = () => {};
    let mod;
    try { mod = await import('./booth.js?v=2'); } catch (e) { say('Фотобудка не открылась. Обнови страницу и попробуй ещё раз.'); return; }
    const b = openLayer('<div class="sheet__card booth-card"></div>', 'sheet booth', 'Фотобудка', () => stop());
    stop = mod.mountBooth(b.el, { close: b.close, onDone: r => setAtt('photo', { blob: r.blob, w: r.w, h: r.h, preview: r.preview, thumb: r.preview }) });
  }
  async function takeImage(k, f) {
    if (!f) return;
    if (f.size > 30 * 1024 * 1024) { say('Картинка слишком большая. Выбери поменьше.'); return; }
    say('Готовлю открытку…', true);
    try {
      const img = await fileImg(f);
      const big = await toJpeg(img, 1400, .85);
      const th = await toJpeg(img, 320, .7);
      setAtt(k, { blob: big.blob, w: big.w, h: big.h, preview: th.url, thumb: th.url });
      say('');
    } catch (e) { say('Не получилось открыть картинку. Попробуй JPEG или PNG.'); }
  }
  async function takeGifFile(f) {
    if (!f) return;
    if (!(/gif/i.test(f.type) || /\.gif$/i.test(f.name || ''))) { say('Это не гифка. Обычную картинку прикрепи как фото или открытку.'); return; }
    if (f.size > GIF_MAX_MB * 1024 * 1024) { say(`Гифка тяжеловата: можно до ${GIF_MAX_MB} МБ. Возьми поменьше или прикрепи ссылкой.`); return; }
    try {
      const url = URL.createObjectURL(f);
      const img = await loadImg(url);
      setAtt('gif', { file: f, w: img.naturalWidth, h: img.naturalHeight, preview: url, revoke: true });
      say('');
    } catch (e) { say('Не получилось открыть гифку. Попробуй другой файл.'); }
  }
  async function takeGifLink() {
    const inp = $('#g-url', el), raw = inp.value.trim();
    if (!raw) { inp.focus(); return; }
    const src = gifLink(raw);
    if (!src) { say('Это не похоже на ссылку. Скопируй адрес целиком, вместе с https://'); return; }
    if (!gifHostOk(src)) { say('Гифку ссылкой можно взять с Giphy или Tenor. С других сайтов — сохрани и выбери файлом.'); return; }
    say('Ищу гифку…', true);
    try {
      const img = await loadImg(src, true);
      setAtt('gif', { url: src, w: img.naturalWidth, h: img.naturalHeight, preview: src });
      say('');
    } catch (e) { say('По этой ссылке не нашлась сама гифка. Сохрани её на устройство и выбери файлом.'); }
  }

  tilesEl.addEventListener('change', e => { const i = e.target.closest('[data-file]'); if (i) { const f = i.files[0]; i.value = ''; takeImage(i.dataset.file, f); } });
  tilesEl.addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]'); if (rm) { setAtt(rm.dataset.rm, null); return; }
    if (e.target.closest('#t-gif')) { gifbox.hidden = !gifbox.hidden; drawTiles(); if (!gifbox.hidden) $('#g-url', el).focus(); }
    if (e.target.closest('#t-booth')) openBooth();
  });
  $('#g-go', el).addEventListener('click', takeGifLink);
  $('#g-url', el).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); takeGifLink(); } });
  $('#g-file', el).addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; takeGifFile(f); });
  el.addEventListener('paste', e => { // скопированная картинка или гифка
    const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => x.type.startsWith('image/'));
    if (!f) return;
    e.preventDefault();
    if (/gif/i.test(f.type)) takeGifFile(f); else takeImage('card', f);
  });

  const ta = $('#f-text', el), cnt = $('#f-count', el), sec = $('#f-secret', el);
  $('#s-tg', el).addEventListener('click', e => {
    const box = $('#s-box', el), open = box.hidden;
    box.hidden = !open; e.currentTarget.setAttribute('aria-expanded', String(open));
    if (open) sec.focus();
  });
  ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length} / ${TEXT_MAX}`; });
  setTimeout(() => ($('#f-name', el).value ? ta : $('#f-name', el)).focus(), 60);

  $('#wf', el).addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('#f-name', el).value.trim(), text = ta.value.trim(), secret = $('#s-box', el).hidden ? '' : sec.value.trim();
    if (!name) { say('Напиши, как тебя подписать.'); $('#f-name', el).focus(); return; }
    if (text.length < 2 && secret.length < 2) { say('Напиши хотя бы пару слов.'); ta.focus(); return; }
    const go = $('#f-go', el); go.disabled = true; go.textContent = 'Отправляю…'; say('');
    const fields = { name, text: text.length < 2 ? '' : text, secret, t: S.token || '' };
    if (att.photo) fields.photo = att.photo.blob;
    if (att.card) fields.card = att.card.blob;
    if (att.gif && att.gif.file) fields.gif = att.gif.file;
    if (att.gif && att.gif.url) Object.assign(fields, { gif_url: att.gif.url, gif_w: att.gif.w, gif_h: att.gif.h });
    try {
      const r = await api('add', fields);
      lsSet('wishes.name', name);
      const onlySecret = r.status === 'private';
      // своё пожелание гость видит у себя, пока оно ждёт; секретное только отмечаем — его текст не храним
      if (!onlySecret) S.mine.unshift({ id: r.id, key: r.key, name, text, created: Date.now(), hasSecret: !!secret,
        photo: att.photo && att.photo.thumb, pw: att.photo && att.photo.w, ph: att.photo && att.photo.h,
        card: att.card && att.card.thumb, cw: att.card && att.card.w, ch: att.card && att.card.h,
        gif: att.gif && att.gif.url, gw: att.gif && att.gif.w, gh: att.gif && att.gif.h });
      saveMine();
      $('.sheet__card', el).innerHTML = `<div class="thanks">
          <p class="thanks__big" aria-hidden="true">♥</p>
          <h2 class="sheet__t">Спасибо!</h2>
          <p>${onlySecret ? `Секретное сообщение уже у ${HER_GEN}. Его прочитает только она.`
            : `Пожелание уже у ${HER_GEN}. На доске оно появится, когда ${HER} его прочитает.${secret ? ' Секретное сообщение увидит только она.' : ''}`}</p>
          <button class="btn btn--primary btn--big btn--wide" type="button" data-close>Хорошо</button>
        </div>`;
      $('[data-close]', el).focus();
      renderBoard();
    } catch (er) {
      go.disabled = false; go.textContent = 'Отправить'; say(errText(er));
    }
  });
}

/* ---------- модерация ---------- */
const A = { tab: 'pending', data: null };
const setToken = t => { S.token = t; lsSet('wishes.t', t); };

async function adminStart() {
  document.title = 'Модерация · Доска пожеланий';
  if (S.token) { try { await adminLoad(); return; } catch (e) { if (e.status !== 401) { adminError(e); return; } setToken(''); } }
  let st; try { st = await api('state'); } catch (e) { adminError(e); return; }
  const first = !st.hasAdmin;
  $('#app').innerHTML = `<section class="hero hero--admin"><h1 class="title title--small">Модерация пожеланий</h1></section>
    <form class="panel login" id="lf">
      <h2>${first ? 'Придумай пароль' : 'Вход для ' + HER_GEN}</h2>
      ${first ? `<p>С ним ты будешь проверять пожелания, прежде чем они появятся на доске. Его знаешь только ты — не меньше 8 знаков.</p>` : ''}
      <div class="fld"><label for="l-pass">Пароль</label><input id="l-pass" type="password" autocomplete="${first ? 'new-password' : 'current-password'}" required minlength="8"></div>
      ${first ? `<div class="fld"><label for="l-pass2">Ещё раз</label><input id="l-pass2" type="password" autocomplete="new-password" required minlength="8"></div>` : ''}
      <p class="err" id="l-err" role="alert"></p>
      <button class="btn btn--primary btn--big btn--wide" type="submit">${first ? 'Сохранить и войти' : 'Войти'}</button>
    </form>`;
  $('#l-pass').focus();
  $('#lf').addEventListener('submit', async e => {
    e.preventDefault();
    const p = $('#l-pass').value, err = $('#l-err');
    if (p.length < 8) { err.textContent = 'Пароль — не меньше 8 знаков.'; return; }
    if (first && p !== $('#l-pass2').value) { err.textContent = 'Пароли не совпали.'; return; }
    const b = $('#lf button[type=submit]'); b.disabled = true; err.textContent = '';
    try { const r = await api(first ? 'setup' : 'login', { password: p }); setToken(r.token); await adminLoad(); }
    catch (er) { b.disabled = false; err.textContent = er.code === 'too many' ? 'Слишком много попыток. Подожди час.' : errText(er); }
  });
}
function adminError(e) { $('#app').innerHTML = `<div class="panel"><p>${esc(errText(e))}</p><button class="btn" type="button" onclick="location.reload()">Обновить</button></div>`; }

async function adminLoad() {
  A.data = await api('admin', { t: S.token });
  adminRender();
}
function adminRender() {
  const all = A.data.wishes;
  const by = st => all.filter(w => (st === 'secret' ? !!w.secret : w.status === st));
  const tabs = [['pending', 'Новые'], ['approved', 'На доске'], ['secret', 'Секретные'], ['rejected', 'Отклонённые']];
  const list = by(A.tab).slice().reverse();
  const acts = w => {
    const b = (act, label, cls = '') => `<button class="btn btn--small ${cls}" type="button" data-act="${act}" data-id="${esc(w.id)}">${label}</button>`;
    if (w.status === 'private') return b('delete', 'Удалить', 'btn--danger');
    if (w.status === 'pending') return b('approved', 'На доску', 'btn--primary') + b('rejected', 'Отклонить');
    if (w.status === 'approved') return b('pending', 'Убрать с доски') + b('delete', 'Удалить', 'btn--danger');
    return b('approved', 'Всё-таки на доску') + b('delete', 'Удалить', 'btn--danger');
  };
  const time = w => new Date(w.created * 1000).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' });
  $('#app').innerHTML = `<section class="hero hero--admin">
      <h1 class="title title--small">Модерация пожеланий</h1>
      <div class="adm-bar">
        <label class="switch"><input type="checkbox" id="acc" ${A.data.accepting ? 'checked' : ''}><span class="switch__ui" aria-hidden="true"></span>Принимать пожелания</label>
        <a class="btn btn--small" href="./${A.data.open ? '' : '?preview'}">Открыть доску</a>
        <button class="btn btn--small" type="button" id="out">Выйти</button>
      </div>
      ${A.data.open ? '' : `<p class="banner banner--inline">Гости смогут писать с ${DAY_LABEL}. До этого можешь отправить тестовое пожелание с <a href="./?preview">доски в предпросмотре</a> — оно придёт сюда, потом его можно удалить.</p>`}
    </section>
    <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" type="button" aria-selected="${A.tab === k}" data-tab="${k}">${n} <b>${by(k).length}</b></button>`).join('')}</div>
    <section class="board board--admin" id="board">
    </section>`;
  const board = $('#board');
  board.innerHTML = list.length ? layout(board, list.map(w => ({ w, html: cardHTML(w, { badge: `<span class="badge badge--time">${esc(time(w))}${w.test ? ' · тест' : ''}${A.tab === 'secret' ? ' · ' + ({ pending: 'ждёт проверки', approved: 'на доске', rejected: 'отклонено', private: 'только секрет' }[w.status] || '') : ''}</span>`, actions: `<div class="w-acts">${acts(w)}</div>` }) })), 90)
    : `<div class="empty"><p class="empty__t">${A.tab === 'pending' ? 'Новых пожеланий нет' : 'Пусто'}</p></div>`;
  bindZoom($('#board'));
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => { A.tab = b.dataset.tab; adminRender(); }));
  $('#out').addEventListener('click', async () => { try { await api('logout', { t: S.token }); } catch (e) {} setToken(''); adminStart(); });
  $('#acc').addEventListener('change', async e => {
    try { const r = await api('settings', { t: S.token, accepting: e.target.checked ? '1' : '0' }); A.data.accepting = r.accepting; }
    catch (er) { e.target.checked = A.data.accepting; if (er.status === 401) { setToken(''); adminStart(); } }
  });
  $('#board').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, id = b.dataset.id;
    if (act === 'delete' && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Удалить насовсем?'; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = 'Удалить'; } }, 4000); return; }
    b.disabled = true;
    try {
      if (act === 'delete') await api('delete', { t: S.token, id });
      else await api('moderate', { t: S.token, id, status: act });
      await adminLoad();
    } catch (er) { if (er.status === 401) { setToken(''); adminStart(); return; } b.disabled = false; b.textContent = errText(er); }
  });
}

/* ---------- запуск ---------- */
async function start() {
  if (EMBED) {
    document.documentElement.classList.add('is-embed');
    $('#brand').hidden = true;
    const c = $('#close'); c.hidden = false;
    const bye = () => parent.postMessage('bday:close', location.origin);
    c.addEventListener('click', bye);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.layer')) bye(); });
  }
  if (ADMIN) { adminStart(); return; }
  try {
    await Promise.all([loadList(), refreshMine()]);
  } catch (e) {
    if (Date.now() < OPEN_AT && !PREVIEW) { renderClosed(Date.now(), OPEN_AT); return; }
    $('#app').innerHTML = `<div class="panel"><p>${esc(errText(e))}</p><button class="btn" type="button" onclick="location.reload()">Обновить</button></div>`;
    return;
  }
  if (!S.list.open && !PREVIEW) { renderClosed(S.list.now * 1000, S.list.openAt * 1000); return; }
  render();
  // новые одобренные пожелания подтягиваются сами
  setInterval(async () => {
    if (document.hidden || $('.layer')) return;
    try { await Promise.all([loadList(), refreshMine()]); renderBoard(); } catch (e) {}
  }, 90000);
}
start();
