// Agints Lab: shared helpers for every experiment (camera, microphone, canvas, controls, saving, tracking models).
// Each experiment lives in ./<slug>.js and exports default function (lab).
const V = new URL(import.meta.url).search;
const page = document.querySelector('[data-lab]'); if (!page) throw new Error('no lab page');
const slug = page.dataset.lab, needs = page.dataset.needs;
const $ = (s) => page.querySelector(s);
const stage = $('[data-lxstage]'), controls = $('[data-lxcontrols]'), startBox = $('[data-lxstart]'), goBtn = $('[data-lxgo]'), msgEl = $('[data-lxmsg]'), shots = $('[data-lxshots]'), player = $('[data-lxplayer]');
const S = {}; page.querySelectorAll('[data-s]').forEach((e) => { S[e.dataset.s] = e.textContent; });
const str = (k, ...a) => { let s = S[k] || k; a.forEach((v, i) => { s = s.replace('{' + i + '}', v); }); return s; };
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDark = () => document.documentElement.dataset.theme === 'dark';

function msg(t) { msgEl.textContent = t || ''; msgEl.hidden = !t; }
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- canvas that fills the stage, keeping its aspect ratio, crisp on hi-DPI ---------- */
function canvas(w, h, opts = {}) {
  const c = el('canvas', 'lx-canvas'); c.width = w; c.height = h; c.style.aspectRatio = w + ' / ' + h; if (opts.label) c.setAttribute('aria-label', opts.label);
  stage.prepend(c); stage.style.setProperty('--ar', w / h);
  const pos = (e) => { const r = c.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * c.width; if (stage.classList.contains('mirror')) x = c.width - x; return { x, y: (e.clientY - r.top) / r.height * c.height }; };
  return { c, g: opts.gl ? (c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }) || null) : c.getContext('2d', opts.read ? { willReadFrequently: true } : undefined), pos, resize(nw, nh) { if (c.width !== nw || c.height !== nh) { c.width = nw; c.height = nh; c.style.aspectRatio = nw + ' / ' + nh; stage.style.setProperty('--ar', nw / nh); } } };
}

/* ---------- camera ---------- */
let stream = null, video = null;
function stopStreams() { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; }
function camera(opts = {}) {
  let facing = opts.facing || 'user';
  video = el('video'); video.playsInline = true; video.muted = true; video.setAttribute('playsinline', ''); video.hidden = true; stage.append(video);
  const api = { video, get facing() { return facing; }, ready: false, onStart: null };
  async function open() {
    stopStreams(); msg('');
    try { stream = await navigator.mediaDevices.getUserMedia({ video: Object.assign({ facingMode: facing, width: { ideal: opts.width || 1280 }, height: { ideal: opts.height || 720 } }, opts.frameRate ? { frameRate: { ideal: opts.frameRate } } : {}), audio: false }); }
    catch (e) { msg(e && e.name === 'NotAllowedError' ? str('camBlocked') : str('noCam')); startBox.hidden = false; return; }
    video.srcObject = stream; await video.play().catch(() => {});
    await new Promise((r) => { if (video.readyState >= 2 && video.videoWidth) r(); else video.addEventListener('loadeddata', r, { once: true }); });
    startBox.hidden = true; api.ready = true; stage.classList.toggle('mirror', facing === 'user'); if (api.onStart) api.onStart();
  }
  api.flip = () => { facing = facing === 'user' ? 'environment' : 'user'; open(); };
  api.stop = () => { stopStreams(); api.ready = false; };
  if (!navigator.mediaDevices?.getUserMedia) { msg(str('noMedia')); goBtn.disabled = true; }
  startBox.hidden = false; goBtn.addEventListener('click', open);
  document.addEventListener('visibilitychange', () => { if (document.hidden && api.ready) { api.stop(); startBox.hidden = false; } });
  cleanups.push(() => api.stop());
  return api;
}

/* ---------- microphone (Web Audio) ---------- */
function microphone() {
  const api = { ready: false, ctx: null, source: null, stream: null, onStart: null };
  async function open() {
    msg('');
    try { api.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }); }
    catch (e) { msg(str('micBlocked')); startBox.hidden = false; return; }
    stream = api.stream; api.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (api.ctx.state === 'suspended') await api.ctx.resume();
    api.source = api.ctx.createMediaStreamSource(api.stream); startBox.hidden = true; api.ready = true; if (api.onStart) api.onStart();
  }
  if (!navigator.mediaDevices?.getUserMedia) { msg(str('noMedia')); goBtn.disabled = true; }
  startBox.hidden = false; goBtn.addEventListener('click', open);
  cleanups.push(() => { stopStreams(); if (api.ctx) api.ctx.close().catch(() => {}); });
  return api;
}

/* ---------- MediaPipe (served from this site, loaded only when needed) ---------- */
const MP = '/assets/vendor/mediapipe/';
let visionP = null;
function vision() { return visionP || (visionP = (async () => { const m = await import(MP + 'vision_bundle.mjs'); const files = await m.FilesetResolver.forVisionTasks(MP + 'wasm'); return { m, files }; })()); }
async function model(kind, opts = {}) {
  msg(str('loadingModel'));
  try {
    const { m, files } = await vision();
    const make = (delegate) => {
      const base = { baseOptions: { modelAssetPath: MP + opts.file, delegate }, runningMode: 'VIDEO' };
      return m[kind].createFromOptions(files, Object.assign(base, opts.extra || {}));
    };
    let x; try { x = await make('GPU'); } catch (e) { x = await make('CPU'); }
    msg(''); return x;
  } catch (e) { console.error(e); msg(str('modelFail')); return null; }
}

/* ---------- controls ---------- */
function row(label) { const r = el('div', 'lx-row'); if (label) r.append(el('span', 'lx-lab', label)); controls.append(r); return r; }
function group(label, items, value, onChange) {
  const r = row(label), g = el('div', 'lx-seg'); g.setAttribute('role', 'group'); if (label) g.setAttribute('aria-label', label);
  const btns = items.map(([k, t]) => { const b = el('button', null, t); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', k === value ? 'true' : 'false'); b.addEventListener('click', () => { set(k); onChange(k); }); g.append(b); return b; });
  const set = (k) => btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'));
  r.append(g); return { set, el: r };
}
function button(label, fn, o = {}) { const b = el('button', 'btn sm' + (o.primary ? ' coral' : ' ghost'), label); b.type = 'button'; if (o.icon) b.prepend(el('span', 'lx-bi', o.icon)); b.addEventListener('click', fn); (o.row || actions()).append(b); return b; }
let actRow = null; function actions() { if (!actRow) { actRow = el('div', 'lx-row lx-acts'); controls.append(actRow); } return actRow; }
function slider(label, min, max, step, value, onInput) {
  const r = row(label), id = 'lx-' + Math.random().toString(36).slice(2, 8), i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = value; i.id = id;
  r.querySelector('.lx-lab').setAttribute('id', id + 'l'); i.setAttribute('aria-labelledby', id + 'l'); i.addEventListener('input', () => onInput(+i.value)); r.append(i); return i;
}
function swatches(label, colors, value, onPick) {
  const r = row(label), g = el('div', 'lx-sw'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
  const btns = colors.map(([c, name]) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', name || c); b.title = name || c; b.setAttribute('aria-pressed', c === value ? 'true' : 'false'); b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); onPick(c); }); g.append(b); return b; });
  r.append(g); return r;
}

/* ---------- save a picture or a clip ---------- */
function keep(blob, name, kind = 'img') {
  const url = URL.createObjectURL(blob), a = el('a', 'btn sm', str('save')); a.href = url; a.download = name;
  const card = el('div', 'lx-shot'); let media;
  if (kind === 'img') { media = el('img'); media.src = url; media.alt = ''; } else { media = el('audio'); media.controls = true; media.src = url; }
  card.append(media, a); shots.prepend(card); shots.hidden = false; return a;
}
function savePNG(c, name, mirror = false) {
  const out = document.createElement('canvas'); out.width = c.width; out.height = c.height; const o = out.getContext('2d');
  if (mirror) { o.translate(out.width, 0); o.scale(-1, 1); } o.drawImage(c, 0, 0);
  out.toBlob((b) => { const a = keep(b, 'agints-' + name + '-' + Date.now() + '.png'); a.click(); }, 'image/png');
  if (!reduce) c.animate([{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], { duration: 240 });
}

/* ---------- loop, keys, cleanup ---------- */
const cleanups = [];
function loop(fn) {
  let id = 0, last = performance.now(), alive = true;
  const step = (t) => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (!document.hidden) fn(dt, t); id = requestAnimationFrame(step); };
  id = requestAnimationFrame(step); cleanups.push(() => { alive = false; cancelAnimationFrame(id); });
}
function onKey(fn) { const h = (e) => { const t = (e.target.tagName || '').toLowerCase(); if (t === 'input' || t === 'textarea' || t === 'select') return; fn(e); }; window.addEventListener('keydown', h); cleanups.push(() => window.removeEventListener('keydown', h)); }

/* full screen (with a CSS fallback for iPhone Safari, which can't full-screen a div) */
const fsBtn = $('[data-lxfs]');
fsBtn.addEventListener('click', () => {
  if (document.fullscreenElement) { document.exitFullscreen(); return; }
  if (player.requestFullscreen) player.requestFullscreen().catch(() => player.classList.toggle('lx-max')); else player.classList.toggle('lx-max');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') player.classList.remove('lx-max'); });

const lab = { v: V, slug, stage, controls, str, msg, el, canvas, camera, microphone, model, group, button, slider, swatches, row, keep, savePNG, loop, onKey, reduce, isDark, later: (f) => cleanups.push(f) };
if (needs === 'none') startBox.hidden = true;
try { const mod = await import('./' + slug + '.js' + V); await mod.default(lab); } catch (e) { console.error(e); msg('Something went wrong. Please reload the page.'); }
window.addEventListener('pagehide', () => cleanups.forEach((f) => { try { f(); } catch (e) {} }));
