// Text stickers for the photo booth: glitter circles and flowers, lined paper, leopard and stripes.
// Each one is drawn on a canvas once and kept as PNG data, so it can be dragged around and baked into the strip.
import { ensureFonts } from './booth-strip.js';

export const TEXT_STICKERS = [
  { id: 't-vot', name: 'Вот это кадр!', shape: 'circle', tone: 'blue', text: 'Вот это\nкадр!' },
  { id: 't-den', name: 'День удался', shape: 'paper', text: 'день удался', stars: true },
  { id: 't-idet', name: 'Мне идёт', shape: 'flower', tone: 'green', text: 'мне\nидёт' },
  { id: 't-veselo', name: 'Было весело', shape: 'flower', tone: 'pink', text: 'было\nвесело' },
  { id: 't-privet', name: 'Ну привет!', shape: 'leopard', text: 'Ну\nпривет!' },
  { id: 't-oivse', name: 'Ой, всё', shape: 'stripes', text: 'ОЙ,\nВСЁ' }
];
// shapes for «Свой текст»
export const SHAPES = [
  { shape: 'circle', tone: 'blue', name: 'Синий кружок' },
  { shape: 'flower', tone: 'pink', name: 'Розовый цветок' },
  { shape: 'paper', name: 'Листок в линейку' }
];
const TONES = { blue: ['#2347C8', '#5C82F5', '#0E1F6E'], green: ['#2FA13B', '#79D96A', '#156020'], pink: ['#E4467E', '#FF97BB', '#A51D4E'] };

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
function hashStr(t) { let h = 2166136261; for (const ch of t) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// splits a phrase into 1–3 balanced lines
export function splitLines(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return [text.trim()];
  const total = text.trim().length;
  const n = Math.min(words.length, total > 18 ? 3 : total > 7 ? 2 : 1);
  if (n === 1) return [words.join(' ')];
  let best = null, bestW = Infinity;
  const tryCut = cuts => {
    const parts = []; let a = 0;
    for (const c of [...cuts, words.length]) { parts.push(words.slice(a, c).join(' ')); a = c; }
    const w = Math.max(...parts.map(p => p.length));
    if (w < bestW) { bestW = w; best = parts; }
  };
  for (let i = 1; i < words.length; i++) {
    if (n === 2) tryCut([i]);
    else for (let j = i + 1; j < words.length; j++) tryCut([i, j]);
  }
  return best;
}

function shapePath(ctx, shape, S) {
  const c = S / 2, r = S * .45;
  ctx.beginPath();
  if (shape === 'flower') {
    const pr = r * .47, d = r * .53;
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 3, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d;
      ctx.moveTo(x + pr, y); ctx.arc(x, y, pr, 0, Math.PI * 2);
    }
    ctx.moveTo(c + r * .62, c); ctx.arc(c, c, r * .62, 0, Math.PI * 2);
  } else ctx.arc(c, c, r, 0, Math.PI * 2);
}

function glitter(ctx, W, H, tone, rnd) {
  const [base, light, dark] = TONES[tone] || TONES.blue;
  const g = ctx.createRadialGradient(W * .36, H * .3, W * .04, W * .5, H * .5, W * .6);
  g.addColorStop(0, light); g.addColorStop(.5, base); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const n = Math.round(W * H / 9);
  for (let i = 0; i < n; i++) {
    const v = rnd(), d = .8 + rnd() * 2.2;
    ctx.fillStyle = v < .42 ? `rgba(255,255,255,${.06 + rnd() * .3})` : v < .82 ? `rgba(0,0,25,${.08 + rnd() * .22})` : v < .93 ? light : dark;
    ctx.fillRect(rnd() * W, rnd() * H, d, d);
  }
  for (let i = 0; i < W / 10; i++) { ctx.fillStyle = `rgba(255,255,255,${.55 + rnd() * .45})`; const d = 1.4 + rnd() * 2.2; ctx.fillRect(rnd() * W, rnd() * H, d, d); }
}
function leopard(ctx, W, H, rnd) {
  const g = ctx.createRadialGradient(W * .4, H * .35, W * .05, W * .5, H * .5, W * .6);
  g.addColorStop(0, '#DDB07A'); g.addColorStop(1, '#A8743F');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rosettes on a loose grid, so the pattern stays even
  const step = W / 7.5;
  for (let gy = -1; gy < 9; gy++) for (let gx = -1; gx < 9; gx++) {
    const x = (gx + (gy % 2) * .5) * step + (rnd() - .5) * step * .45, y = gy * step * .9 + (rnd() - .5) * step * .4, r = step * (.24 + rnd() * .1);
    ctx.fillStyle = '#93602F'; ctx.beginPath(); ctx.ellipse(x, y, r * .78, r * .6, rnd() * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2B170A';
    const n = 4 + Math.floor(rnd() * 3), a0 = rnd() * 6.28;
    for (let k = 0; k < n; k++) {
      const a = a0 + k * 6.28 / n + (rnd() - .5) * .4;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .34, r * .2, a + 1.57, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function stripes(ctx, W, H) {
  const w = W / 11;
  for (let i = 0; i * w < W; i++) { ctx.fillStyle = i % 2 ? '#F5F8FF' : '#8DB6EC'; ctx.fillRect(i * w, 0, w + 1, H); }
  const g = ctx.createRadialGradient(W * .38, H * .3, W * .05, W * .5, H * .5, W * .6);
  g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(20,50,120,.25)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// draws lines of text centred at (cx, cy), shrinking until they fit
function fitText(ctx, lines, o) {
  const fontAt = s => o.display ? `${s}px "Dela Gothic One", "Arial Black", sans-serif` : `700 ${s}px "Caveat", cursive`;
  const k = o.condense || 1;
  let s = o.maxH / (lines.length * o.lh);
  ctx.font = fontAt(s);
  while (s > 8 && Math.max(...lines.map(l => ctx.measureText(l).width)) * k > o.maxW) { s -= 1; ctx.font = fontAt(s); }
  ctx.save(); ctx.translate(o.cx, o.cy); ctx.rotate(o.rot || 0); ctx.scale(k, 1);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((l, i) => {
    const y = (i - (lines.length - 1) / 2) * s * o.lh;
    if (o.stroke) { ctx.lineWidth = s * o.strokeW; ctx.strokeStyle = o.stroke; ctx.strokeText(l, 0, y); }
    if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = s * .08; ctx.shadowOffsetY = s * .04; }
    ctx.fillStyle = o.fill; ctx.fillText(l, 0, y);
    ctx.shadowColor = 'transparent';
  });
  ctx.restore();
  return s;
}

export async function makeSticker(spec, S = 300) {
  await ensureFonts();
  const paper = spec.shape === 'paper';
  const W = S, H = paper ? Math.round(S * .78) : S;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const rnd = rng(hashStr((spec.text || '') + spec.shape + (spec.tone || '')));
  const text = (spec.text || '').trim();
  const lines = !text ? [] : text.includes('\n') ? text.split('\n') : spec.stars ? [text] : splitLines(text);

  if (paper) {
    const m = S * .045;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = S * .03; ctx.shadowOffsetY = S * .012;
    ctx.fillStyle = '#F7F5EF'; ctx.fillRect(m, m, W - 2 * m, H - 2 * m); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(m, m, W - 2 * m, H - 2 * m); ctx.clip();
    for (let i = 0; i < W * H / 30; i++) { ctx.fillStyle = `rgba(120,110,90,${rnd() * .06})`; ctx.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); }
    ctx.strokeStyle = 'rgba(110,140,205,.5)'; ctx.lineWidth = Math.max(1, S * .005);
    for (let y = m + H * .17; y < H - m; y += H * .125) { ctx.beginPath(); ctx.moveTo(m, y); ctx.lineTo(W - m, y); ctx.stroke(); }
    ctx.restore();
    if (lines.length) {
      const withStars = !!spec.stars;
      fitText(ctx, lines, { cx: W / 2, cy: withStars ? H * .4 : H / 2, maxW: W * .78, maxH: withStars ? H * .34 : H * .62, lh: 1, fill: '#24242A', rot: -.04 });
      if (withStars) {
        const s = H * .17; ctx.font = `${s}px "Golos Text", Arial, sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
        const sw = ctx.measureText('★').width; let x = W / 2 - sw * 2.5;
        for (let k = 0; k < 5; k++) {
          if (!k) { ctx.lineWidth = s * .08; ctx.strokeStyle = '#1a1a1a'; ctx.strokeText('★', x, H * .7); ctx.fillStyle = '#FFD84A'; }
          else ctx.fillStyle = '#1a1a1a';
          ctx.fillText('★', x, H * .7); x += sw;
        }
      }
    }
    return cv.toDataURL('image/png');
  }

  // shadow, then the texture clipped to the shape, then a soft rim
  const shape = spec.shape === 'flower' ? 'flower' : 'circle';
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.32)'; ctx.shadowBlur = S * .035; ctx.shadowOffsetY = S * .016;
  shapePath(ctx, shape, S); ctx.fillStyle = '#333'; ctx.fill(); ctx.restore();
  ctx.save(); shapePath(ctx, shape, S); ctx.clip();
  if (spec.shape === 'leopard') leopard(ctx, W, H, rnd);
  else if (spec.shape === 'stripes') stripes(ctx, W, H);
  else glitter(ctx, W, H, spec.tone, rnd);
  ctx.restore();
  if (shape === 'circle') { shapePath(ctx, shape, S); ctx.lineWidth = S * .008; ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.stroke(); }

  if (lines.length) {
    const flower = shape === 'flower';
    const box = { cx: S / 2, cy: S / 2, maxW: S * (flower ? .6 : .66), maxH: S * (flower ? .48 : .5), lh: .95 };
    if (spec.shape === 'leopard') fitText(ctx, lines, { ...box, fill: '#FF5FA2', stroke: '#2B1608', strokeW: .14, rot: -.14 });
    else if (spec.shape === 'stripes') fitText(ctx, lines, { ...box, maxH: S * .52, lh: 1.02, display: true, condense: .74, fill: '#1B2A78', rot: -.06 });
    else fitText(ctx, lines, { ...box, fill: '#fff', shadow: 'rgba(0,0,0,.45)', rot: -.16 });
  }
  return cv.toDataURL('image/png');
}

const cache = new Map();
export function stickerData(spec, S = 300) {
  const key = `${spec.shape}|${spec.tone || ''}|${spec.text || ''}|${spec.stars ? 1 : 0}|${S}`;
  if (!cache.has(key)) cache.set(key, makeSticker(spec, S));
  return cache.get(key);
}
