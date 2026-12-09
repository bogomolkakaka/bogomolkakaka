// Фотобудка в пожелании: те же фильтры и рамки, что в фотобудке студии (js/booth-gl.js, js/booth-strip.js).
// Одно фото (полароид или карточка) или лента из четырёх кадров; камера или фото с устройства.
import { FilterEngine, FILTERS, STAMPS, stampText } from '../js/booth-gl.js';
import { composeStrip, ensureFonts } from '../js/booth-strip.js';

const SAMPLE = '../assets/booth/sample.jpg';
const MODES = {
  single: { dim: [720, 720], shots: 1, frames: [['polaroid', 'Полароид'], ['card', 'Карточка']] },
  strip: { dim: [800, 600], shots: 4, frames: [['film', 'Плёнка'], ['scan', 'Скан плёнки'], ['choco', 'Шоколадка']] }
};
const CAPTION = 'с днём рождения!';
const ICO = {
  cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg>',
  flip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let thumbs = null;
function makeThumbs() {
  if (thumbs) return thumbs;
  thumbs = new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const out = {};
      const cv = document.createElement('canvas'); cv.width = cv.height = 160;
      const eng = new FilterEngine(cv);
      for (const f of FILTERS) { try { if (eng.render(img, f.id, { time: 1 })) out[f.id] = cv.toDataURL('image/jpeg', .85); } catch (e) { /* простое фото */ } }
      const lose = eng.gl && eng.gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      resolve(out);
    };
    img.onerror = () => resolve({});
    img.src = SAMPLE;
  });
  return thumbs;
}

// el — окно, куда рисуется будка; onDone({ blob, w, h, preview }) — готовая картинка; close() — закрыть окно
export function mountBooth(el, { onDone, close }) {
  const B = { mode: 'single', filter: 'digicam', frame: 'polaroid', stream: null, facing: 'user', cams: 0, raw: [], times: [], stage: 'shoot', busy: false, caption: CAPTION };
  let raf = 0, alive = true;
  const today = new Date();
  const dateLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(today).replace(/\s?г\.$/, '');
  const M = () => MODES[B.mode];
  const $ = s => el.querySelector(s);

  el.querySelector('.sheet__card').innerHTML = `
    <button class="sheet__x round" type="button" data-close aria-label="Закрыть фотобудку">${ICO.x}</button>
    <h2 class="sheet__t">Фотобудка</h2>
    <div class="bk" id="bk"></div>`;
  const filterChips = th => FILTERS.map(f => `<button class="fchip" type="button" role="radio" aria-checked="${B.filter === f.id}" data-filter="${f.id}">
      <span class="fchip__img"><img src="${th[f.id] || SAMPLE}" alt=""></span><span class="fchip__name">${esc(f.name)}</span></button>`).join('');

  /* ---------- съёмка ---------- */
  function renderShoot() {
    B.stage = 'shoot';
    const [w, h] = M().dim;
    $('#bk').innerHTML = `
      <div class="bmode" role="radiogroup" aria-label="Сколько кадров">
        <button type="button" role="radio" aria-checked="${B.mode === 'single'}" data-mode="single">Одно фото</button>
        <button type="button" role="radio" aria-checked="${B.mode === 'strip'}" data-mode="strip">Лента · 4 кадра</button>
      </div>
      <div class="bscreen bscreen--${B.mode}">
        <canvas id="b-live" width="${w}" height="${h}" aria-label="Изображение с камеры"></canvas>
        <video id="b-video" playsinline muted autoplay hidden></video>
        <span class="bstamp" id="b-stamp" aria-hidden="true"></span>
        <div class="bidle" id="b-idle">
          <button class="btn btn--primary" type="button" id="b-on">${ICO.cam}Включить камеру</button>
          <p class="bidle__err" id="b-err" role="alert"></p>
        </div>
        <div class="bcount" id="b-count" aria-live="assertive"></div>
        <div class="bflash" id="b-flash"></div>
        <button class="bshutter" type="button" id="b-shot" hidden aria-label="${B.mode === 'single' ? 'Сделать фото' : 'Сделать четыре кадра'}"></button>
        <button class="bflip round" type="button" id="b-flip" hidden aria-label="Другая камера">${ICO.flip}</button>
      </div>
      <div class="brow" role="radiogroup" aria-label="Фильтр" id="b-filters">${filterChips({})}</div>
      <label class="btn btn--small bup">${ICO.up}Загрузить фото с устройства<input type="file" accept="image/*" ${B.mode === 'strip' ? 'multiple' : ''} id="b-file" hidden></label>`;
    makeThumbs().then(th => { const r = $('#b-filters'); if (r && B.stage === 'shoot') { const left = r.scrollLeft; r.innerHTML = filterChips(th); r.scrollLeft = left; } });
    setStamp();
    if (B.stream) startLive();
  }
  function setStamp() {
    const s = $('#b-stamp'); if (!s) return;
    const kind = STAMPS[B.filter] || '';
    s.textContent = kind && B.stream ? stampText(kind, today) : '';
    s.className = 'bstamp' + (kind ? ' bstamp--' + kind : '');
  }

  async function camOn() {
    const err = $('#b-err'), btn = $('#b-on');
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { err.textContent = 'Этот браузер не даёт включить камеру. Загрузи фото с устройства.'; return; }
    btn.disabled = true; err.textContent = '';
    try {
      let s;
      try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: B.facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }); }
      catch (e) { if (e.name === 'OverconstrainedError') s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); else throw e; }
      if (!alive) { s.getTracks().forEach(t => t.stop()); return; }
      stopCam(); B.stream = s;
      try { B.cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput').length; } catch (e) { B.cams = 1; }
      startLive();
    } catch (e) {
      btn.disabled = false;
      err.textContent = e && e.name === 'NotAllowedError' ? 'Нет доступа к камере. Разреши его в настройках браузера или загрузи фото.' : 'Камера не включилась. Загрузи фото с устройства.';
    }
  }
  function stopCam() { if (B.stream) B.stream.getTracks().forEach(t => t.stop()); B.stream = null; cancelAnimationFrame(raf); }
  function startLive() {
    const v = $('#b-video'), live = $('#b-live'); if (!v || !live) return;
    v.srcObject = B.stream; v.play().catch(() => {});
    $('#b-idle').hidden = true; $('#b-shot').hidden = false; $('#b-flip').hidden = B.cams < 2;
    setStamp();
    const eng = new FilterEngine(live);
    cancelAnimationFrame(raf);
    const tick = () => { if (!alive || B.stage !== 'shoot' || !live.isConnected) return; if (v.readyState >= 2) eng.render(v, B.filter, { mirror: B.facing === 'user' }); raf = requestAnimationFrame(tick); };
    tick();
  }
  // кадр без фильтра нужного размера (фильтр накладывается потом, его можно поменять)
  function grab(src, mirror) {
    const [w, h] = M().dim;
    const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    const s = Math.max(w / sw, h / sh), dw = sw * s, dh = sh * s;
    if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
    g.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
    return c;
  }
  async function shoot() {
    if (B.busy) return; B.busy = true;
    const v = $('#b-video'), count = $('#b-count'), flash = $('#b-flash');
    $('#b-shot').disabled = true;
    const n = M().shots; B.raw = []; B.times = [];
    for (let k = 3; k > 0; k--) { count.innerHTML = `<span>${k}</span>`; await sleep(calm() ? 350 : 800); if (!alive) return; }
    count.innerHTML = '';
    for (let i = 0; i < n; i++) {
      if (i > 0) { count.innerHTML = `<span class="small">${i + 1} / ${n}</span>`; await sleep(calm() ? 500 : 1100); count.innerHTML = ''; if (!alive) return; }
      B.raw.push(grab(v, B.facing === 'user')); B.times.push(i + 1 + Math.random());
      flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on');
      await sleep(calm() ? 60 : 160);
    }
    B.busy = false;
    renderResult();
  }
  async function fromFiles(files) {
    const imgs = [];
    for (const f of [...files].slice(0, 4)) {
      const u = URL.createObjectURL(f);
      try { imgs.push(await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; })); } catch (e) { /* пропускаем */ }
      setTimeout(() => URL.revokeObjectURL(u), 3000);
    }
    if (!imgs.length) { const e = $('#b-err'); if (e) e.textContent = 'Не получилось открыть картинку. Попробуй JPEG или PNG.'; $('#b-idle').hidden = false; return; }
    const n = M().shots;
    B.raw = Array.from({ length: n }, (_, i) => grab(imgs[i % imgs.length], false));
    B.times = B.raw.map((_, i) => i + 1);
    renderResult();
  }

  /* ---------- результат ---------- */
  let worker = null, workCv = null, token = 0;
  function filtered() {
    if (!worker) { workCv = document.createElement('canvas'); worker = new FilterEngine(workCv); }
    return B.raw.map((r, i) => {
      if (workCv.width !== r.width || workCv.height !== r.height) { workCv.width = r.width; workCv.height = r.height; }
      worker.render(r, B.filter, { time: B.times[i] || 1 });
      const c = document.createElement('canvas'); c.width = r.width; c.height = r.height;
      const g = c.getContext('2d'); g.drawImage(workCv, 0, 0);
      const kind = STAMPS[B.filter];
      if (kind) {
        g.save();
        g.font = `bold ${kind === 'side' ? 24 : 30}px "Press Start 2P", "Courier New", monospace`;
        g.shadowColor = 'rgba(255,120,0,.9)'; g.shadowBlur = 10; g.fillStyle = '#FF9A2E';
        if (kind === 'side') { g.translate(46, r.height * .52); g.rotate(Math.PI / 2); g.textAlign = 'left'; g.fillText(stampText(kind, today), 0, 0); }
        else { g.textAlign = 'right'; g.fillText(stampText(kind, today), r.width - 34, r.height - 34); }
        g.restore();
      }
      return c;
    });
  }
  async function compose() {
    await ensureFonts();
    return composeStrip(filtered(), B.frame, { caption: B.caption.trim(), date: dateLabel, site: 'bogomolka', seed: 6011, overlay: [] }, 1);
  }
  async function redraw() {
    const t = ++token;
    const cv = await compose();
    if (t !== token || !alive) return;
    const holder = $('#b-out'); if (!holder) return;
    holder.width = cv.width; holder.height = cv.height;
    holder.getContext('2d').drawImage(cv, 0, 0);
    holder.parentElement.classList.toggle('is-tall', cv.height / cv.width > 1.6);
  }
  function renderResult() {
    B.stage = 'result';
    cancelAnimationFrame(raf);
    if (!M().frames.some(f => f[0] === B.frame)) B.frame = M().frames[0][0];
    $('#bk').innerHTML = `
      <div class="bout"><canvas id="b-out" role="img" aria-label="Готовое фото"></canvas></div>
      <p class="blabel">Рамка</p>
      <div class="bframes" role="radiogroup" aria-label="Рамка">${M().frames.map(([id, n]) => `<button type="button" role="radio" aria-checked="${B.frame === id}" data-frame="${id}">${n}</button>`).join('')}</div>
      <div class="fld bcap"><label for="b-cap">Надпись на рамке</label><input id="b-cap" maxlength="28" value="${esc(B.caption)}" placeholder="${CAPTION}"></div>
      <p class="blabel">Фильтр</p>
      <div class="brow" role="radiogroup" aria-label="Фильтр" id="b-filters">${filterChips({})}</div>
      <div class="bacts">
        <button class="btn" type="button" id="b-again">Переснять</button>
        <button class="btn btn--primary" type="button" id="b-use">Прикрепить к пожеланию</button>
      </div>`;
    makeThumbs().then(th => { const r = $('#b-filters'); if (r && B.stage === 'result') { const left = r.scrollLeft; r.innerHTML = filterChips(th); r.scrollLeft = left; } });
    redraw();
    $('#b-use').focus();
  }
  async function use() {
    const b = $('#b-use'); b.disabled = true; b.textContent = 'Прикрепляю…';
    const cv = await compose();
    // большие ленты (шоколадка) уменьшаем, чтобы файл был лёгким
    const s = Math.min(1, 2000 / Math.max(cv.width, cv.height));
    const out = document.createElement('canvas'); out.width = Math.round(cv.width * s); out.height = Math.round(cv.height * s);
    const g = out.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, out.width, out.height); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, out.width, out.height);
    const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', .88));
    const th = document.createElement('canvas'); const ts = 320 / Math.max(out.width, out.height);
    th.width = Math.round(out.width * ts); th.height = Math.round(out.height * ts);
    th.getContext('2d').drawImage(out, 0, 0, th.width, th.height);
    if (!blob) { b.disabled = false; b.textContent = 'Прикрепить к пожеланию'; return; }
    onDone({ blob, w: out.width, h: out.height, preview: th.toDataURL('image/jpeg', .75) });
    close();
  }

  /* ---------- события ---------- */
  el.addEventListener('click', e => {
    const t = e.target;
    const mode = t.closest('[data-mode]');
    if (mode && !B.busy && mode.dataset.mode !== B.mode) { B.mode = mode.dataset.mode; B.frame = M().frames[0][0]; renderShoot(); return; }
    const f = t.closest('[data-filter]');
    if (f) {
      B.filter = f.dataset.filter;
      el.querySelectorAll('[data-filter]').forEach(x => x.setAttribute('aria-checked', String(x === f)));
      setStamp(); if (B.stage === 'result') redraw(); return;
    }
    const fr = t.closest('[data-frame]');
    if (fr) { B.frame = fr.dataset.frame; el.querySelectorAll('[data-frame]').forEach(x => x.setAttribute('aria-checked', String(x === fr))); redraw(); return; }
    if (t.closest('#b-on')) { camOn(); return; }
    if (t.closest('#b-shot')) { shoot(); return; }
    if (t.closest('#b-flip')) { B.facing = B.facing === 'user' ? 'environment' : 'user'; stopCam(); camOn(); return; }
    if (t.closest('#b-again')) { renderShoot(); return; }
    if (t.closest('#b-use')) { use(); }
  });
  el.addEventListener('change', e => { if (e.target.id === 'b-file') { const fl = e.target.files; if (fl && fl.length) fromFiles(fl); e.target.value = ''; } });
  el.addEventListener('input', e => { if (e.target.id === 'b-cap') { B.caption = e.target.value; clearTimeout(B.capT); B.capT = setTimeout(redraw, 250); } });

  renderShoot();
  return () => { alive = false; stopCam(); };
}
