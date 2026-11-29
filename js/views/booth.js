import { CONFIG } from '../config.js';
import { $, $$, esc, h, ICON, sound, toast, sleep, clamp, todayKey, fmtDay, download, resizeToBlob, fileToImage, rand, reducedMotion, plural } from '../util.js';
import { FilterEngine, FILTERS, STAMPS, stampText } from '../booth-gl.js';
import { FRAMES, geometry, composeStrip, ensureFonts } from '../booth-strip.js';
import { stickerURL } from '../stickers.js';
import { earned } from '../progress.js';
import { wall, upload, config, stickers as stickerStore, state as storeState } from '../store.js';
import { WORLD } from '../wallmini.js';
import { TEXT_STICKERS, SHAPES, stickerData } from '../booth-stickers.js';

// shot size: a strip has landscape 4:3 shots, one photo is square
const DIM = { strip: [800, 600], single: [720, 720] };
// filter previews: the studio owner's photo run through each real filter, made once per visit
const SAMPLE = 'assets/booth/sample.jpg';
const THUMBS = {}, FRAME_THUMBS = {};
let samplePending = null, thumbsPending = null, frameThumbsPending = null;
const loadSample = () => samplePending || (samplePending = new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = SAMPLE; }));
function makeThumbs() {
  if (thumbsPending) return thumbsPending;
  thumbsPending = loadSample().then(img => {
    if (!img) return THUMBS;
    const cv = document.createElement('canvas'); cv.width = cv.height = 192;
    const eng = new FilterEngine(cv);
    for (const f of FILTERS) { try { if (eng.render(img, f.id, { time: 1 })) THUMBS[f.id] = cv.toDataURL('image/jpeg', .86); } catch (e) { /* keep the plain photo */ } }
    const lose = eng.gl && eng.gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    return THUMBS;
  });
  return thumbsPending;
}
// frame previews: a strip of four sample shots in each frame, lying at a slight angle in a square
function makeFrameThumbs(opts) {
  if (frameThumbsPending) return frameThumbsPending;
  frameThumbsPending = loadSample().then(async img => {
    if (!img) return FRAME_THUMBS;
    const shot = document.createElement('canvas'); shot.width = 400; shot.height = 300;
    const side = Math.min(img.naturalWidth, img.naturalHeight), ch = side * .75;
    shot.getContext('2d').drawImage(img, 0, (img.naturalHeight - ch) * .45, side, ch, 0, 0, 400, 300);
    const tall = document.createElement('canvas'); tall.width = tall.height = 320; // square shot for the single frames
    tall.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 320, 320);
    await ensureFonts();
    const T = 264;
    for (const f of FRAMES) {
      try {
        const s0 = f.shots === 1 ? tall : shot;
        const strip = await composeStrip([s0, s0, s0, s0], f.id, { ...opts, overlay: [] }, .35);
        const cv = document.createElement('canvas'); cv.width = cv.height = T;
        const c = cv.getContext('2d');
        c.fillStyle = '#E9EBF2'; c.fillRect(0, 0, T, T);
        if (Math.abs(strip.width / strip.height - 1) < .05) { c.drawImage(strip, 0, 0, T, T); FRAME_THUMBS[f.id] = cv.toDataURL('image/jpeg', .86); continue; }
        const wide = strip.width > strip.height;
        const w = wide ? T * .84 : T * .56, h = w * strip.height / strip.width;
        c.save();
        c.translate(T / 2, wide ? T / 2 : T * .1 + h / 2);
        c.rotate(wide ? -.06 : -.12);
        c.shadowColor = 'rgba(20, 24, 40, .28)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
        c.drawImage(strip, -w / 2, -h / 2, w, h);
        c.restore();
        FRAME_THUMBS[f.id] = cv.toDataURL('image/jpeg', .86);
      } catch (e) { /* the chip keeps its plain square */ }
    }
    return FRAME_THUMBS;
  });
  return frameThumbsPending;
}
const frameChips = (list, current, attr, disabled = false) => list.map(f => `<button class="fchip" type="button" role="radio" aria-checked="${current === f.id}" ${attr}="${f.id}" ${disabled ? 'disabled' : ''}><span class="fchip__img">${FRAME_THUMBS[f.id] ? `<img src="${FRAME_THUMBS[f.id]}"` : '<img'} data-fthumb="${f.id}" alt="" draggable="false"></span><span class="fchip__name">${esc(f.name)}</span></button>`).join('');
const filterChips = (current, attr, disabled = false) => FILTERS.map(f => `<button class="fchip" type="button" role="radio" aria-checked="${current === f.id}" ${attr}="${f.id}" ${disabled ? 'disabled' : ''}><span class="fchip__img"><img src="${THUMBS[f.id] || SAMPLE}" data-thumb="${f.id}" alt="" draggable="false"></span><span class="fchip__name">${esc(f.name)}</span></button>`).join('');
const STEPS = ['Снимки', 'Оформление', 'Готово'];
const steps = n => STEPS.map((t, i) => `<li${i === n ? ' aria-current="step"' : ''}>${t}</li>`).join('');
const PRIVACY = 'Фото остаются в браузере. Ничего не покидает устройство, пока ты сама не повесишь ленту на стену.';

export async function mount(root, params, { go }) {
  const B = { stage: 'idle', stream: null, facing: 'user', mirror: true, filter: 'digicam', frame: FRAMES[0].id, mode: 'strip', lastFrame: {}, raw: [], times: [], overlay: [], outMirror: false, allF: false, etab: 'frame', shape: 0, done: false, doneURL: '', caption: '', seed: Math.floor(Math.random() * 1e6), sel: -1, cams: 0, busy: false, custom: [], framesOff: [] };
  let raf = 0, alive = true, composeToken = 0;

  root.innerHTML = `<div class="page booth-page">
    <div class="page-head">
      <div><a class="back" href="#/">${ICON.back}На рабочий стол</a>
        <h1 class="page-title">Фотобудка</h1>
        <p class="page-sub">четыре кадра, одна лента, ноль ретуши</p></div>
      <p class="booth-privacy">${PRIVACY}</p>
    </div>
    <div class="booth">
      <ol class="steps" aria-label="Шаги">${steps(0)}</ol>
      <div class="booth__body">
        <div class="booth__screen-col">
          <div class="screen" id="screen">
            <canvas id="live" width="${DIM.strip[0]}" height="${DIM.strip[1]}" aria-label="Изображение с камеры"></canvas>
            <video id="video" playsinline muted autoplay></video>
            <div class="datestamp" id="datestamp" hidden></div>
            <div class="screen__idle" id="idle"></div>
            <div class="countdown" id="countdown" aria-live="assertive"></div>
            <div class="flash" id="flash"></div>
            <button class="screen__flip" type="button" data-act="flip" aria-label="Другая камера" hidden>${ICON.redo}</button>
            <button class="screen__shutter" type="button" data-act="shoot" aria-label="Сделать фото" hidden><span aria-hidden="true"></span></button>
          </div>
          <ol class="slots" id="slots" aria-label="Твои четыре кадра">${[0, 1, 2, 3].map(i => `<li class="slot"><span>${i + 1}</span></li>`).join('')}</ol>
        </div>
        <div class="panel" id="panel"></div>
      </div>
      <div class="mgo" id="mgo"></div>
    </div>
    <div class="editor" id="editor" hidden></div>
    <p class="booth-note">${PRIVACY}</p>
    <div class="polaroids" aria-hidden="true">
      <figure class="pola pola--1"><img src="assets/objects/pug-1.jpg" alt=""><figcaption>мопс понедельника</figcaption></figure>
    </div>
  </div>`;

  const live = $('#live', root), video = $('#video', root);
  const engine = new FilterEngine(live);
  const workCanvas = document.createElement('canvas'); workCanvas.width = DIM.strip[0]; workCanvas.height = DIM.strip[1];
  const worker = new FilterEngine(workCanvas);
  const today = (() => { const [y, m, d] = todayKey().split('-').map(Number); return new Date(y, m - 1, d); })();
  let stampShown = '';
  function showStamp() {
    const kind = STAMPS[B.filter] || '', ds = $('#datestamp', root);
    if (kind === stampShown) return;
    stampShown = kind; ds.hidden = !kind;
    if (kind) { ds.textContent = stampText(kind, today); ds.className = 'datestamp datestamp--' + kind; }
  }
  makeThumbs().then(t => { if (alive) $$('img[data-thumb]', root).forEach(i => { if (t[i.dataset.thumb]) i.src = t[i.dataset.thumb]; }); });
  makeFrameThumbs({ caption: '', dayKey: todayKey(), date: fmtDay(todayKey(), { day: 'numeric', month: 'long', year: 'numeric' }), site: CONFIG.SITE_NAME, seed: 7 })
    .then(t => { if (alive) $$('img[data-fthumb]', root).forEach(i => { if (t[i.dataset.fthumb]) i.src = t[i.dataset.fthumb]; }); });

  try {
    const [cfg, custom] = await Promise.all([config.all(), stickerStore.list()]);
    B.framesOff = Array.isArray(cfg.frames_off) ? cfg.frames_off : [];
    B.custom = custom;
  } catch (e) { /* defaults */ }
  // two formats: a strip of four shots, or one photo; each has its own frames
  const isSingle = () => B.mode === 'single';
  const fw = () => DIM[B.mode][0], fh = () => DIM[B.mode][1];
  function setDims() {
    for (const c of [live, workCanvas]) if (c.width !== fw() || c.height !== fh()) { c.width = fw(); c.height = fh(); }
  }
  const framesFor = mode => FRAMES.filter(f => !B.framesOff.includes(f.id) && (f.shots === 1) === (mode === 'single'));
  const frames = () => framesFor(B.mode);
  if (!frames().some(f => f.id === B.frame)) B.frame = (frames()[0] || FRAMES[0]).id;
  const captionLabel = () => ({ choco: 'Название шоколадки', film: 'Надпись на краю плёнки', polaroid: 'Надпись маркером', card: 'Подпись на карточке' })[B.frame] || 'Подпись';
  const captionHint = () => ({ choco: 'Например, Настёнка', polaroid: 'фото дня' })[B.frame] || 'пара слов';
  const word = () => isSingle() ? { it: 'фото', acc: 'фото', gen: 'фото', made: 'Фото сохранено', hangs: 'Твоё фото висит' } : { it: 'лента', acc: 'ленту', gen: 'ленты', made: 'Лента сохранена', hangs: 'Твоя лента висит' };

  /* ---------- panel ---------- */
  // Wide screens: everything in the side panel. Phones: the same groups become cards in steps,
  // with one big button at the bottom (see css/booth.css).
  function renderPanel() {
    const shooting = B.stage === 'shooting';
    // keep the preview rows where they were scrolled when the panel is redrawn
    const keep = { f: $('#filters', root)?.scrollLeft || 0, fr: $('#panel .frames', root)?.scrollLeft || 0 };
    requestAnimationFrame(() => { const a = $('#filters', root), c = $('#panel .frames', root); if (a) a.scrollLeft = keep.f; if (c) c.scrollLeft = keep.fr; });
    const both = framesFor('strip').length && framesFor('single').length;
    $('#panel', root).innerHTML = `
      ${both ? `<div class="panel__group panel__group--mode">
        <h2 class="panel__title" id="m-title">Формат</h2>
        <div class="seg seg--mode" role="radiogroup" aria-labelledby="m-title"><button type="button" class="chip" role="radio" aria-checked="${!isSingle()}" data-mode="strip" ${shooting ? 'disabled' : ''}>Лента · 4 кадра</button><button type="button" class="chip" role="radio" aria-checked="${isSingle()}" data-mode="single" ${shooting ? 'disabled' : ''}>Одно фото</button></div>
      </div>` : ''}
      <div class="panel__group panel__group--filter">
        <div class="panel__head"><h2 class="panel__title" id="f-title">Фильтр</h2>
          <button class="panel__more" type="button" data-act="allfilters" aria-expanded="${B.allF}" aria-controls="filters">${B.allF ? 'Свернуть' : `Все ${FILTERS.length}`}<span aria-hidden="true" class="panel__chev"></span></button></div>
        <div class="filters${B.allF ? ' is-all' : ''}" id="filters" role="radiogroup" aria-labelledby="f-title">${filterChips(B.filter, 'data-filter', shooting)}</div>
      </div>
      <div class="panel__group panel__group--frames">
        <h2 class="panel__title" id="fr-title">Рамка</h2>
        <div class="frames" role="radiogroup" aria-labelledby="fr-title">${frameChips(frames(), B.frame, 'data-frame', shooting)}</div>
      </div>
      <div class="panel__row">
        <label class="switch"><input type="checkbox" id="mirror" ${B.mirror ? 'checked' : ''} ${shooting ? 'disabled' : ''}><span aria-hidden="true"></span>Зеркально</label>
        ${B.cams > 1 && B.stream ? `<button class="btn btn--ghost btn--small" type="button" data-act="flip" ${shooting ? 'disabled' : ''}>${ICON.redo}Другая камера</button>` : ''}
      </div>
      ${B.stream ? `<div class="panel__go">
        <button class="arcade arcade--red" type="button" data-act="shoot" ${shooting ? 'disabled' : ''}><span>${shooting ? 'Улыбку!' : 'Снимать'}</span></button>
        <label class="btn btn--text upload-link">${ICON.upload}${isSingle() ? 'Или загрузить фото' : 'Или загрузить 1–4 фото'}<input type="file" id="upload" accept="image/*" ${isSingle() ? '' : 'multiple'} hidden></label>
      </div>` : ''}`;
    // with the camera off, «Включить камеру» and «Загрузить фото» live only on the screen
    $('#upload', root)?.addEventListener('change', e => { const files = [...e.target.files]; e.target.value = ''; if (files.length) fromFiles(files); });
    $('#mirror', root).addEventListener('change', e => { B.mirror = e.target.checked; sound.play('click'); });
    // phones: both «Включить камеру» and the round shutter live on the camera screen; under the booth only the upload
    const sh = $('.screen__shutter', root);
    sh.hidden = !B.stream; sh.disabled = shooting; sh.classList.toggle('is-shooting', shooting);
    sh.setAttribute('aria-label', isSingle() ? 'Сделать фото' : 'Снять 4 кадра');
    $('#mgo', root).innerHTML = `<label class="bigbtn bigbtn--line${shooting ? ' is-off' : ''}">${ICON.upload}Загрузить фото<input type="file" class="m-upload" accept="image/*" ${isSingle() ? '' : 'multiple'} hidden ${shooting ? 'disabled' : ''}></label>`;
    $('.m-upload', root).addEventListener('change', e => { const files = [...e.target.files]; e.target.value = ''; if (files.length && B.stage !== 'shooting') fromFiles(files); });
    const fl = $('.screen__flip', root); fl.hidden = !(B.cams > 1 && B.stream); fl.disabled = shooting;
  }
  function renderIdle(msg = '') {
    const idle = $('#idle', root);
    idle.hidden = !!B.stream;
    $('#screen', root).classList.toggle('is-idle', !B.stream);
    if (B.stream) return;
    idle.innerHTML = `<div><p class="idle__big">Улыбнись, ты в интернете</p>
      ${msg ? `<p class="idle__err" role="alert">${msg}</p>` : `<p class="idle__small">Нажми <b>Включить камеру</b> и разреши доступ. Картинка остаётся на этом устройстве.</p>`}
      <div class="idle__btns"><button class="btn btn--yellow idle__cam" type="button" data-act="camera">Включить камеру</button>
      <label class="btn btn--ghost btn--onblue">${ICON.upload}Загрузить фото<input type="file" accept="image/*" multiple hidden class="idle-upload"></label></div></div>`;
    $('.idle-upload', idle).addEventListener('change', e => { const files = [...e.target.files]; e.target.value = ''; if (files.length) fromFiles(files); });
  }
  function renderSlots() {
    $('#slots', root).hidden = isSingle();
    $('.booth', root).classList.toggle('is-single', isSingle());
    $$('.slot', root).forEach((li, i) => {
      li.innerHTML = '';
      const f = B.raw[i];
      if (f) { const c = document.createElement('canvas'); c.width = 160; c.height = 120; worker.render(f, B.filter, { time: B.times[i] || 1 }); c.getContext('2d').drawImage(workCanvas, 0, 0, 160, 120); li.appendChild(c); li.classList.add('is-full'); }
      else { li.innerHTML = `<span>${i + 1}</span>`; li.classList.remove('is-full'); }
    });
  }

  /* ---------- camera ---------- */
  async function startCamera() {
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      renderIdle('Этот браузер не может открыть камеру здесь. Открой сайт по https в Chrome, Safari или Firefox — или загрузи фото.');
      return;
    }
    stopCamera();
    $('#idle', root).innerHTML = '<div><p class="idle__big">Будим камеру…</p></div>';
    try {
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: B.facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }); }
      catch (e) { if (e.name === 'OverconstrainedError') stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); else throw e; }
      if (!alive) { stream.getTracks().forEach(t => t.stop()); return; }
      B.stream = stream;
      video.srcObject = stream;
      await video.play().catch(() => {});
      try { B.cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput').length; } catch (e) { B.cams = 1; }
      B.stage = 'live';
      sound.play('open');
      renderIdle(); renderPanel();
      // phones: bring the sign with the shutter and the preview to the top of the screen
      if (matchMedia('(max-width: 899px)').matches) $('.booth', root).scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      loop();
    } catch (e) {
      const msg = {
        NotAllowedError: 'Доступ к камере запрещён. Разреши его в адресной строке (значок камеры) и снова нажми «Включить камеру». Или загрузи фото.',
        SecurityError: 'На этой странице камера заблокирована. Загрузи фото.',
        NotFoundError: 'На этом устройстве нет камеры. Загрузи фото.',
        NotReadableError: 'Камера занята другим приложением. Закрой его и попробуй снова — или загрузи фото.'
      }[e.name] || 'Камера не включилась. Попробуй ещё раз или загрузи фото.';
      B.stream = null; renderIdle(msg); renderPanel();
    }
  }
  function stopCamera() {
    if (B.stream) { B.stream.getTracks().forEach(t => t.stop()); B.stream = null; }
    cancelAnimationFrame(raf);
  }
  function loop() {
    cancelAnimationFrame(raf);
    const step = () => {
      if (!alive || !B.stream) return;
      if (video.readyState >= 2) engine.render(video, B.filter, { mirror: B.mirror });
      showStamp();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  /* ---------- capture ---------- */
  function grabRaw(source, mirror) {
    const FW = fw(), FH = fh();
    const c = document.createElement('canvas'); c.width = FW; c.height = FH;
    const g = c.getContext('2d');
    const sw = source.videoWidth || source.naturalWidth || source.width, sh = source.videoHeight || source.naturalHeight || source.height;
    const outA = FW / FH, inA = sw / sh;
    let sx = 0, sy = 0, cw = sw, ch = sh;
    if (inA > outA) { cw = sh * outA; sx = (sw - cw) / 2; } else { ch = sw / outA; sy = (sh - ch) / 2; }
    if (mirror) { g.translate(FW, 0); g.scale(-1, 1); }
    g.drawImage(source, sx, sy, cw, ch, 0, 0, FW, FH);
    return c;
  }
  async function countdown(n) {
    const el = $('#countdown', root);
    for (let i = n; i > 0; i--) {
      if (!alive) return;
      el.innerHTML = `<span class="cd">${i}</span>`; sound.play('tick');
      await sleep(760);
    }
    el.innerHTML = '';
  }
  function flash() {
    const f = $('#flash', root);
    f.classList.remove('is-on'); void f.offsetWidth; f.classList.add('is-on');
    sound.play('shutter');
  }
  async function shoot() {
    if (!B.stream || B.stage === 'shooting') return;
    B.stage = 'shooting'; B.raw = []; B.times = []; B.outMirror = B.mirror; renderSlots(); renderPanel();
    $('#screen', root).classList.add('is-shooting');
    await countdown(3);
    const n = isSingle() ? 1 : 4;
    for (let i = 0; i < n && alive; i++) {
      if (i > 0) { $('#countdown', root).innerHTML = `<span class="cd cd--small">${i + 1} / ${n}</span>`; await sleep(reducedMotion() ? 500 : 1100); $('#countdown', root).innerHTML = ''; }
      flash();
      B.raw.push(grabRaw(video, B.mirror)); B.times.push(performance.now() / 1000);
      renderSlots();
    }
    $('#screen', root).classList.remove('is-shooting');
    if (!alive) return;
    B.stage = 'edit';
    await sleep(350);
    openEditor();
  }
  async function fromFiles(files) {
    const imgs = [];
    for (const f of files.slice(0, 4)) {
      try { imgs.push(await fileToImage(f)); } catch (e) { /* skip */ }
    }
    if (!imgs.length) { toast('Браузер не может прочитать эти файлы как картинки. Попробуй JPEG или PNG.', true); return; }
    B.raw = (isSingle() ? [0] : [0, 1, 2, 3]).map(i => grabRaw(imgs[i % imgs.length], false));
    B.outMirror = false;
    B.times = B.raw.map((_, i) => i + 1);
    B.stage = 'edit';
    renderSlots();
    if (!isSingle() && imgs.length < 4) toast(`${imgs.length} ${plural(imgs.length, ['фото', 'фото', 'фото'])}: повторю, чтобы заполнить четыре кадра.`);
    openEditor();
  }

  /* ---------- editor ---------- */
  function filtered() {
    return B.raw.map((r, i) => {
      const FW = r.width, FH = r.height;
      if (workCanvas.width !== FW || workCanvas.height !== FH) { workCanvas.width = FW; workCanvas.height = FH; }
      worker.render(r, B.filter, { time: B.times[i] || 1 });
      const c = document.createElement('canvas'); c.width = FW; c.height = FH;
      const g = c.getContext('2d'); g.drawImage(workCanvas, 0, 0);
      const kind = STAMPS[B.filter];
      if (kind) {
        g.save();
        g.font = `bold ${kind === 'side' ? 24 : 30}px "Press Start 2P", "Courier New", monospace`;
        g.shadowColor = 'rgba(255,120,0,.9)'; g.shadowBlur = 10; g.fillStyle = '#FF9A2E';
        if (kind === 'side') { g.translate(46, FH * .52); g.rotate(Math.PI / 2); g.textAlign = 'left'; g.fillText(stampText(kind, today), 0, 0); }
        else { g.textAlign = 'right'; g.fillText(stampText(kind, today), FW - 34, FH - 34); }
        g.restore();
      }
      return c;
    });
  }
  const stripOpts = () => ({ caption: B.caption, dayKey: todayKey(), date: fmtDay(todayKey(), { day: 'numeric', month: 'long', year: 'numeric' }), site: CONFIG.SITE_NAME, seed: B.seed, overlay: B.overlay });
  async function recompose() {
    const tok = ++composeToken;
    await ensureFonts();
    const cv = await composeStrip(filtered(), B.frame, { ...stripOpts(), overlay: [] }, 1);
    if (tok !== composeToken || !alive) return;
    const holder = $('#strip-canvas', root);
    if (!holder) return;
    holder.width = cv.width; holder.height = cv.height;
    holder.getContext('2d').drawImage(cv, 0, 0);
    const stage = $('#strip-stage', root);
    stage.style.aspectRatio = `${cv.width} / ${cv.height}`;
    stage.classList.toggle('is-wide', cv.width >= cv.height * .9);
    $('#ed-grid', root)?.classList.toggle('is-one', isSingle());
    sizeOverlay();
  }
  function flipCanvas(c) {
    const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
    const g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0);
    return o;
  }
  const goEdit = () => `<button class="bigbtn bigbtn--yellow" type="button" data-act="done">Готово</button>
    <button class="bigbtn bigbtn--line" type="button" data-act="retake">Переснять</button>`;
  const goDone = () => isSingle() ? `<button class="bigbtn bigbtn--yellow" type="button" data-act="download">${ICON.download}Скачать фото</button>
    <button class="bigbtn bigbtn--line" type="button" data-act="publish">Повесить на стену</button>
    <div class="mgo__links mgo__links--center"><button class="linkbtn" type="button" data-act="edit">${ICON.back}Изменить оформление</button>${navigator.canShare ? `<button class="linkbtn" type="button" data-act="share">${ICON.share}Поделиться</button>` : ''}</div>` : `<button class="bigbtn bigbtn--yellow" type="button" data-act="download">${ICON.download}Скачать PNG</button>
    ${navigator.canShare ? `<button class="bigbtn bigbtn--line" type="button" data-act="share">${ICON.share}Поделиться</button>` : ''}
    <button class="bigbtn bigbtn--line" type="button" data-act="publish">${ICON.plus}Повесить на стену дня</button>
    <div class="mgo__links"><button class="linkbtn" type="button" data-act="edit">${ICON.back}К оформлению</button><button class="linkbtn" type="button" data-act="retake">${ICON.redo}Снять заново</button></div>`;
  function setCtext(open) {
    const pane = $('#pane-stickers', root), btn = $('[data-act="ctext"]', root);
    if (!pane || !btn) return;
    pane.classList.toggle('is-ctext', open); btn.setAttribute('aria-expanded', String(open));
    if (open) $('#t-text', root).focus();
  }
  function setTab(id, focus) {
    B.etab = id;
    $$('[data-etab]', root).forEach(b => { const on = b.dataset.etab === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    $$('.edpane', root).forEach(p => p.classList.toggle('is-off', p.dataset.pane !== id));
  }
  function openEditor() {
    stopCamera(); B.stage = 'edit'; B.done = false;
    $('.booth', root).hidden = true;
    const ed = $('#editor', root);
    ed.hidden = false;
    // the original vector set is no longer offered here: text stickers, game rewards and the owner's own stickers only
    const stickerBtns = earned().reverse().map(s => ({ id: s.id, src: stickerURL(s.id), name: s.name })).concat( B.custom.map(s => ({ id: '', src: s.url, name: s.name || 'Стикер' })));
    const tab = (id, label) => `<button type="button" role="tab" id="tab-${id}" aria-controls="pane-${id}" aria-selected="${B.etab === id}" tabindex="${B.etab === id ? 0 : -1}" data-etab="${id}">${label}</button>`;
    ed.innerHTML = `<ol class="steps" id="ed-steps" aria-label="Шаги">${steps(1)}</ol>
      <div class="editor__grid" id="ed-grid">
      <div class="editor__preview">
        <div class="strip-stage" id="strip-stage"><canvas id="strip-canvas" aria-label="${isSingle() ? 'Твоё фото' : 'Твоя фотолента'}"></canvas><div class="overlay" id="overlay" aria-label="Стикеры на ${isSingle() ? 'фото' : 'ленте'}"></div></div>
      </div>
      <div class="edcard">
      <div class="edtabs" role="tablist" aria-label="Оформление">${tab('frame', 'Рамка')}${tab('stickers', 'Стикеры')}</div>
      <div class="editor__tools">
        <h2 class="editor__title">Укрась ${word().acc}</h2>
        <p class="editor__hint">Двигай стикеры и надписи. Круглые ручки поворачивают и меняют размер. Фильтр и рамку можно сменить в любой момент.</p>
        <section class="edpane${B.etab === 'frame' ? '' : ' is-off'}" data-pane="frame" id="pane-frame" role="tabpanel" aria-labelledby="tab-frame">
          <div class="panel__group"><h3 class="panel__title" id="efr-title">Рамка</h3>
            <div class="frames frames--list" role="radiogroup" aria-labelledby="efr-title">${frameChips(frames(), B.frame, 'data-eframe')}</div></div>
          <div class="field"><label for="caption">${captionLabel()}</label><input id="caption" maxlength="28" placeholder="${captionHint()}" value="${esc(B.caption)}"></div>
          <label class="switch switch--row"><input type="checkbox" id="e-mirror" ${B.outMirror ? 'checked' : ''}><span aria-hidden="true"></span>Зеркально</label>
          <div class="panel__group"><h3 class="panel__title">Фильтр</h3>
            <div class="filters filters--small" role="radiogroup" aria-label="Фильтр">${filterChips(B.filter, 'data-efilter')}</div></div>
        </section>
        <section class="edpane${B.etab === 'stickers' ? '' : ' is-off'}" data-pane="stickers" id="pane-stickers" role="tabpanel" aria-labelledby="tab-stickers">
          <div class="panel__group"><h3 class="panel__title panel__title--st">Стикеры</h3>
            <div class="tray" id="tray" role="list">${TEXT_STICKERS.map(s => `<button class="tray__s tray__s--text" type="button" role="listitem" data-tsticker="${s.id}" aria-label="Добавить стикер: ${esc(s.name)}" title="${esc(s.name)}"><img data-tsimg="${s.id}" alt=""></button>`).join('')}${stickerBtns.map(s => `<button class="tray__s" type="button" role="listitem" data-sticker="${esc(s.id)}" data-src="${esc(s.id ? '' : s.src)}" aria-label="Добавить стикер: ${esc(s.name)}" title="${esc(s.name)}"><img src="${esc(s.src)}" alt="" ${/^https?:/.test(s.src) ? 'crossorigin="anonymous"' : ''}></button>`).join('')}</div></div>
          <button class="ctext-open" type="button" data-act="ctext" aria-expanded="false" aria-controls="ctext">${ICON.plus}Свой текст</button>
          <div class="panel__group ctext" id="ctext"><label class="panel__title" for="t-text">Свой текст</label>
            <input class="input" id="t-text" maxlength="30" placeholder="суббота">
            <div class="shapes" role="radiogroup" aria-label="Форма стикера">${SHAPES.map((sh, n) => `<button type="button" role="radio" class="shape" data-shape="${n}" aria-checked="${n === B.shape}" aria-label="${esc(sh.name)}"><img data-shapeimg="${n}" alt=""></button>`).join('')}</div>
            <button class="btn btn--blueline" type="button" data-act="addtext">${ICON.plus}Добавить</button></div>
        </section>
        <div class="editor__actions">
          <button class="btn btn--primary btn--big" type="button" data-act="download">${ICON.download}Скачать PNG</button>
          ${navigator.canShare ? `<button class="btn btn--ghost" type="button" data-act="share">${ICON.share}Поделиться</button>` : ''}
          <button class="btn btn--yellow" type="button" data-act="publish">${ICON.plus}Повесить на стену дня</button>
          <button class="btn btn--ghost" type="button" data-act="retake">${ICON.redo}Переснять</button>
        </div>
        <p class="editor__note">Кнопка «Повесить на стену дня» загружает уменьшенную копию ${word().gen}, чтобы её увидели другие гости — сегодня и потом в архиве.</p>
      </div></div></div>
      <div class="eddone" id="ed-done" hidden></div>
      <div class="mgo" id="ed-go">${goEdit()}</div>`;
    $('#caption', ed).addEventListener('input', e => { B.caption = e.target.value; clearTimeout(B.capT); B.capT = setTimeout(recompose, 250); });
    $('#t-text', ed).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addText(); } });
    $('#e-mirror', ed).addEventListener('change', e => {
      B.outMirror = e.target.checked; B.raw = B.raw.map(flipCanvas); sound.play('click'); renderSlots(); recompose();
    });
    TEXT_STICKERS.forEach(sp => stickerData(sp, 300).then(u => { const im = $(`img[data-tsimg="${sp.id}"]`, root); if (im) im.src = u; }));
    SHAPES.forEach((sh, n) => stickerData({ ...sh, text: '' }, 120).then(u => { const im = $(`img[data-shapeimg="${n}"]`, root); if (im) im.src = u; }));
    recompose().then(() => { renderOverlay(); ed.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }); });
    sound.play('open');
  }
  // phones: the third step — the finished picture with download, share and the wall
  async function showDone() {
    B.done = true; B.sel = -1; renderOverlay();
    $('#ed-steps', root).innerHTML = steps(2);
    $('#ed-grid', root).hidden = true;
    const box = $('#ed-done', root); box.hidden = false;
    box.innerHTML = `<h2 class="eddone__title">${isSingle() ? 'Фото готово' : 'Готово!'}</h2><div class="eddone__img"><p class="eddone__wait">Собираю ${word().acc}…</p></div>
      ${isSingle() ? '' : '<p class="eddone__hint">Скачай, поделись или повесь на стену дня — её увидят другие гости.</p>'}`;
    $('#ed-go', root).innerHTML = goDone();
    $('#editor', root).scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    sound.play('win');
    try {
      const { blob } = await finalStrip(1, 'image/png');
      if (!B.done || !alive || !blob) return;
      if (B.doneURL) URL.revokeObjectURL(B.doneURL);
      B.doneURL = URL.createObjectURL(blob);
      $('.eddone__img', box).innerHTML = `<img src="${B.doneURL}" alt="${isSingle() ? 'Твоё готовое фото' : 'Твоя готовая фотолента'}">`;
    } catch (e) { $('.eddone__img', box).innerHTML = '<p class="eddone__wait">Превью не собралось, но скачать всё равно можно.</p>'; }
  }
  function backToEdit() {
    B.done = false;
    $('#ed-steps', root).innerHTML = steps(1);
    $('#ed-done', root).hidden = true; $('#ed-grid', root).hidden = false;
    $('#ed-go', root).innerHTML = goEdit();
    requestAnimationFrame(sizeOverlay);
    $('#editor', root).scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }
  function sizeOverlay() {
    const ov = $('#overlay', root);
    if (!ov) return;
    const r = ov.getBoundingClientRect();
    ov.style.setProperty('--cw', Math.min(r.width, r.height) + 'px');
  }
  function renderOverlay() {
    const ov = $('#overlay', root);
    if (!ov) return;
    sizeOverlay();
    ov.innerHTML = B.overlay.map((o, i) => `<div class="ov ov--${o.type === 'text' ? 'text' : 'img'}${B.sel === i ? ' is-sel' : ''}" tabindex="0" data-i="${i}" role="button" aria-label="${o.type === 'text' ? 'Надпись: ' + esc(o.text) : 'Стикер'}. Стрелки двигают, плюс и минус меняют размер, Delete удаляет."
        style="left:${o.x * 100}%;top:${o.y * 100}%;--s:${o.size};transform:translate(-50%,-50%) rotate(${o.rot}deg)">
        ${o.type === 'text' ? `<span class="ov__t ov__t--${o.font}" style="color:${esc(o.color)}">${esc(o.text)}</span>` : `<img src="${esc(o.src || stickerURL(o.id))}" alt="" draggable="false">`}
        <button type="button" class="ovh ovh--del" data-h="del" aria-label="Удалить">${ICON.close}</button>
        <span class="ovh ovh--rot" data-h="rot" aria-hidden="true">${ICON.rotate}</span>
        <span class="ovh ovh--size" data-h="size" aria-hidden="true">${ICON.resize}</span>
      </div>`).join('');
  }
  function addSticker(id, src) {
    B.overlay.push({ type: 'sticker', id, src, x: clamp(.5 + rand(-.18, .18), .15, .85), y: clamp(.25 + rand(0, .5), .1, .9), size: .3, rot: rand(-14, 14) });
    B.sel = B.overlay.length - 1; renderOverlay(); sound.play('pop');
  }
  // «Свой текст»: the words become a sticker in the chosen shape
  async function addText() {
    const inp = $('#t-text', root); const text = inp.value.trim();
    if (!text) { inp.focus(); toast('Сначала напиши слово.'); return; }
    const url = await stickerData({ ...SHAPES[B.shape], text }, 300);
    inp.value = '';
    addSticker('', url);
    // keep the new sticker at the front of the tray, so it can be added again
    $$('.tray__s.is-new', root).forEach(x => x.classList.remove('is-new'));
    const tb = h(`<button class="tray__s tray__s--text is-new" type="button" role="listitem" data-sticker="" data-src="${esc(url)}" aria-label="Добавить стикер: ${esc(text)}" title="${esc(text)}"><img src="${esc(url)}" alt=""></button>`);
    const tray = $('#tray', root); tray.prepend(tb); tray.scrollLeft = 0;
    setCtext(false);
  }

  // overlay pointer handling: move / rotate / scale
  let drag = null;
  root.addEventListener('pointerdown', e => {
    const item = e.target.closest('.ov');
    if (!item) { if (B.sel >= 0 && e.target.closest('.overlay')) { B.sel = -1; renderOverlay(); } return; }
    const i = +item.dataset.i, o = B.overlay[i];
    const handle = e.target.closest('[data-h]');
    if (handle && handle.dataset.h === 'del') return;
    e.preventDefault();
    const box = $('#overlay', root).getBoundingClientRect();
    const cx = box.left + o.x * box.width, cy = box.top + o.y * box.height;
    drag = { i, mode: handle ? handle.dataset.h : 'move', box, x0: e.clientX, y0: e.clientY, ox: o.x, oy: o.y, size0: o.size, rot0: o.rot, cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx), d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, id: e.pointerId };
    if (B.sel !== i) { B.sel = i; renderOverlay(); }
    const el = $(`.ov[data-i="${i}"]`, root); el.focus({ preventScroll: true });
    try { el.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
  });
  const onMove = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const o = B.overlay[drag.i];
    if (drag.mode === 'move') { o.x = clamp(drag.ox + (e.clientX - drag.x0) / drag.box.width, 0, 1); o.y = clamp(drag.oy + (e.clientY - drag.y0) / drag.box.height, 0, 1); }
    if (drag.mode === 'rot') { o.rot = drag.rot0 + (Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) - drag.a0) * 180 / Math.PI; }
    if (drag.mode === 'size') { o.size = clamp(drag.size0 * Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / drag.d0, .03, 1.2); }
    const el = $(`.ov[data-i="${drag.i}"]`, root);
    if (el) { el.style.left = o.x * 100 + '%'; el.style.top = o.y * 100 + '%'; el.style.setProperty('--s', o.size); el.style.transform = `translate(-50%,-50%) rotate(${o.rot}deg)`; }
  };
  const onUp = e => { if (drag && e.pointerId === drag.id) drag = null; };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  root.addEventListener('keydown', e => {
    const item = e.target.closest && e.target.closest('.ov');
    if (!item) return;
    const i = +item.dataset.i, o = B.overlay[i];
    const step = e.shiftKey ? .05 : .01;
    const k = e.key;
    if (k === 'ArrowLeft') o.x = clamp(o.x - step, 0, 1); else if (k === 'ArrowRight') o.x = clamp(o.x + step, 0, 1);
    else if (k === 'ArrowUp') o.y = clamp(o.y - step, 0, 1); else if (k === 'ArrowDown') o.y = clamp(o.y + step, 0, 1);
    else if (k === '+' || k === '=') o.size = clamp(o.size * 1.1, .03, 1.2); else if (k === '-') o.size = clamp(o.size / 1.1, .03, 1.2);
    else if (k === '[') o.rot -= 8; else if (k === ']') o.rot += 8;
    else if (k === 'Delete' || k === 'Backspace') { B.overlay.splice(i, 1); B.sel = -1; renderOverlay(); return; }
    else return;
    e.preventDefault(); B.sel = i; renderOverlay(); $(`.ov[data-i="${i}"]`, root).focus();
  });

  async function finalStrip(scale, type, quality) {
    await ensureFonts();
    const cv = await composeStrip(filtered(), B.frame, stripOpts(), scale);
    return new Promise(r => cv.toBlob(b => r({ blob: b, w: cv.width, h: cv.height }), type, quality));
  }
  async function doDownload() {
    if (B.busy) return; B.busy = true;
    try {
      const { blob } = await finalStrip(1.5, 'image/png');
      if (!blob) throw new Error('png');
      download(blob, `${CONFIG.SITE_NAME}-${isSingle() ? 'photo' : 'strip'}-${todayKey()}.png`);
      sound.play('win'); toast(`${word().made} в PNG`);
    } catch (e) { toast(`Не получилось сохранить ${word().acc}. Попробуй ещё раз или убери свои стикеры.`, true); }
    B.busy = false;
  }
  async function doShare() {
    try {
      const { blob } = await finalStrip(1.5, 'image/png');
      const file = new File([blob], `${CONFIG.SITE_NAME}-${isSingle() ? 'photo' : 'strip'}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: isSingle() ? 'Моё фото' : 'Моя фотолента' });
      else doDownload();
    } catch (e) { if (e && e.name !== 'AbortError') toast('Поделиться отсюда не вышло. Нажми «Скачать PNG».', true); }
  }
  async function doPublish(btn) {
    if (B.busy) return; B.busy = true; btn.disabled = true; const label = btn.innerHTML; btn.textContent = 'Вешаю…';
    try {
      const { blob, w, h: hh } = await finalStrip(.6, 'image/jpeg', .84);
      const url = await upload('wall', blob, 'jpg');
      const ww = isSingle() ? 300 : 230, wh = Math.round(ww * hh / w);
      await wall.add({ day: todayKey(), kind: 'strip', x: rand(300, WORLD.w - ww - 300), y: rand(120, Math.max(130, WORLD.h - wh - 80)), w: ww, h: wh, rot: rand(-7, 7), z: Math.floor(Date.now() / 1000) % 1e9, data: { src: url } });
      sound.play('win');
      btn.textContent = 'На стене ✓';
      toast(`${word().hangs} на стене дня`);
      const a = h(`<a class="btn btn--ink" href="#/wall">Посмотреть на стене</a>`); btn.after(a);
      B.busy = false; return;
    } catch (e) { toast(e.message || 'Повесить не получилось. Попробуй ещё раз.', true); btn.innerHTML = label; btn.disabled = false; }
    B.busy = false;
  }

  root.addEventListener('click', e => {
    const t = e.target;
    // picking a filter only moves the selection: the row of previews stays where it was scrolled
    const f = t.closest('[data-filter]'); if (f) { B.filter = f.dataset.filter; $$('[data-filter]', root).forEach(b => b.setAttribute('aria-checked', String(b === f))); sound.play('click'); if (B.raw.length) renderSlots(); return; }
    const md = t.closest('[data-mode]'); if (md) {
      if (B.stage === 'shooting' || md.dataset.mode === B.mode) return;
      B.lastFrame[B.mode] = B.frame; B.mode = md.dataset.mode;
      const list = frames(); B.frame = list.some(f => f.id === B.lastFrame[B.mode]) ? B.lastFrame[B.mode] : (list[0] || FRAMES[0]).id;
      B.raw = []; B.times = []; setDims(); sound.play('click'); renderPanel(); renderSlots(); return;
    }
    const fr = t.closest('[data-frame]'); if (fr) { B.frame = fr.dataset.frame; $$('[data-frame]', root).forEach(b => b.setAttribute('aria-checked', String(b === fr))); sound.play('click'); return; }
    const ef = t.closest('[data-efilter]'); if (ef) { B.filter = ef.dataset.efilter; $$('[data-efilter]', root).forEach(b => b.setAttribute('aria-checked', String(b === ef))); sound.play('click'); recompose(); renderSlots(); return; }
    const efr = t.closest('[data-eframe]'); if (efr) {
      B.frame = efr.dataset.eframe; $$('[data-eframe]', root).forEach(b => b.setAttribute('aria-checked', String(b === efr)));
      const lab = $('label[for="caption"]', root); if (lab) lab.textContent = captionLabel(); const inp = $('#caption', root); if (inp) inp.placeholder = captionHint();
      sound.play('click'); recompose(); return;
    }
    const st = t.closest('[data-sticker]'); if (st) { addSticker(st.dataset.sticker, st.dataset.src || ''); return; }
    const ts = t.closest('[data-tsticker]'); if (ts) { const sp = TEXT_STICKERS.find(x => x.id === ts.dataset.tsticker); if (sp) stickerData(sp, 300).then(u => addSticker('', u)); return; }
    const sh = t.closest('[data-shape]'); if (sh) { B.shape = +sh.dataset.shape; $$('[data-shape]', root).forEach(b => b.setAttribute('aria-checked', String(b === sh))); sound.play('click'); return; }
    const et = t.closest('[data-etab]'); if (et) { setTab(et.dataset.etab); sound.play('click'); return; }
    const hd = t.closest('[data-h="del"]'); if (hd) { const i = +hd.closest('.ov').dataset.i; B.overlay.splice(i, 1); B.sel = -1; renderOverlay(); sound.play('paper'); return; }
    const a = t.closest('[data-act]'); if (!a) return;
    switch (a.dataset.act) {
      case 'camera': startCamera(); break;
      case 'shoot': shoot(); break;
      case 'flip': B.facing = B.facing === 'user' ? 'environment' : 'user'; B.mirror = B.facing === 'user'; startCamera(); break;
      case 'addtext': addText(); break;
      case 'allfilters': B.allF = !B.allF; renderPanel(); $('[data-act="allfilters"]', root).focus(); break;
      case 'done': showDone(); break;
      case 'ctext': setCtext(!$('#pane-stickers', root).classList.contains('is-ctext')); break;
      case 'edit': backToEdit(); break;
      case 'download': doDownload(); break;
      case 'share': doShare(); break;
      case 'publish': doPublish(a); break;
      case 'retake':
        B.raw = []; B.overlay = []; B.sel = -1; B.stage = 'idle'; B.done = false;
        if (B.doneURL) { URL.revokeObjectURL(B.doneURL); B.doneURL = ''; }
        $('#editor', root).hidden = true; $('.booth', root).hidden = false; renderSlots(); renderPanel(); renderIdle();
        startCamera(); break;
    }
  });
  // arrow keys move between the two editor tabs
  root.addEventListener('keydown', e => {
    const tb = e.target.closest && e.target.closest('[role="tab"]');
    if (!tb || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); setTab(tb.dataset.etab === 'frame' ? 'stickers' : 'frame', true);
  });
  const onResize = () => sizeOverlay();
  window.addEventListener('resize', onResize);

  renderPanel(); renderIdle(); renderSlots();
  if (!engine.ok) toast('В этом браузере нет WebGL, поэтому фильтры упрощены.');

  return () => {
    alive = false; stopCamera();
    if (B.doneURL) URL.revokeObjectURL(B.doneURL);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    window.removeEventListener('resize', onResize);
  };
}
