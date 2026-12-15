// Background remover: MediaPipe image segmentation in the browser. People: selfie segmenter. Anything else: tap it (interactive segmenter).
// Models are served from this site; the photo is never uploaded.
const MP = '/assets/vendor/mediapipe/';
const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), view = $('[data-view]'), busy = $('[data-busy]'), msg = $('[data-msg]'), tip = $('[data-tip]');
const bgSel = $('[data-bg]'), col = $('[data-col]'), edge = $('[data-edge]'), save = $('[data-save]');
const cmp = $('[data-compare]'); let sweepT = 0;
let img = null, mask = null, mode = 'person', lib = null, files = null, seg = { person: null, tap: null }, name = 'photo', lastTap = null;

const status = (t) => { busy.textContent = t; };
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
let libP = null;
// Load the engine once (about 15 MB the first time, then cached). Started early so it is ready when a photo arrives.
function loadLib() { return libP || (libP = (async () => { lib = await import(MP + 'vision_bundle.mjs'); files = await lib.FilesetResolver.forVisionTasks(MP + 'wasm'); })().catch((e) => { libP = null; throw e; })); }
async function engine(kind) {
  if (!lib) { status('Loading the cut-out engine (first time only)…'); await within(loadLib(), 120000); }
  if (seg[kind]) return seg[kind];
  status('Starting the cut-out engine…');
  const make = (delegate) => kind === 'person'
    ? lib.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: MP + 'selfie_segmenter.tflite', delegate }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false })
    : (lib.InteractiveSegmenterLegacy || lib.InteractiveSegmenter).createFromOptions(files, { baseOptions: { modelAssetPath: MP + 'magic_touch.tflite', delegate }, outputConfidenceMasks: true, outputCategoryMask: false });
  // The graphics chip is fastest, but some drivers hang or fail: fall back to the processor after 15 seconds.
  try { seg[kind] = await within(make('GPU'), 15000); } catch (e) { seg[kind] = await within(make('CPU'), 60000); }
  return seg[kind];
}
// Copy the subject mask out (MediaPipe reuses its buffers). With one mask it is the person; with two, the last one is.
function takeMask(res) {
  const ms = res.confidenceMasks || []; if (!ms.length) return null;
  const m = ms[ms.length - 1], out = { data: Float32Array.from(m.getAsFloat32Array()), w: m.width, h: m.height };
  ms.forEach(x => x.close && x.close()); return out;
}
// The photo at a working size (big enough to look sharp, small enough to be quick on phones).
function work() { const s = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }

async function run(point) {
  busy.hidden = false; msg.textContent = ''; status('Working…');
  if (!mask) { const s = Math.min(1, 1200 / Math.max(img.width, img.height)); view.width = Math.round(img.width * s); view.height = Math.round(img.height * s); view.getContext('2d').drawImage(img, 0, 0, view.width, view.height); }
  try {
    const src = work();
    if (mode === 'person') {
      const s = await engine('person'); status('Cutting out…'); await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0))); const r = s.segment(src); mask = takeMask(r); sweep();
    } else {
      if (!point) { busy.hidden = true; tip.hidden = false; tip.textContent = 'Tap the thing you want to keep.'; draw(); return; }
      const s = await engine('tap'); status('Cutting out…'); await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0))); const r = s.segment(src, { keypoint: { x: point.x, y: point.y } });
      const ms = r.confidenceMasks || [];
      const px = (m) => Math.min(m.width * m.height - 1, Math.floor(point.y * m.height) * m.width + Math.floor(point.x * m.width));
      let best = null, bv = -1; ms.forEach(m => { const a = m.getAsFloat32Array(), v = a[px(m)]; if (v > bv) { bv = v; best = { data: Float32Array.from(a), w: m.width, h: m.height }; } }); ms.forEach(m => m.close && m.close());
      mask = best; sweep();
    }
    draw();
    tip.hidden = false; tip.textContent = mode === 'person' ? 'Not right? Switch to "Any object" and tap what you want to keep.' : 'Tap somewhere else to pick a different object.';
  } catch (e) { console.error(e); msg.textContent = e && e.message === 'timeout' ? 'The cut-out engine is taking too long to load. Check your connection and choose the photo again.' : 'The cut-out engine could not start on this browser. Try an up-to-date Chrome, Edge, Firefox or Safari.'; }
  busy.hidden = true;
}
function maskCanvas(w, h) {
  const m = document.createElement('canvas'); m.width = mask.w; m.height = mask.h; const ctx = m.getContext('2d'), id = ctx.createImageData(mask.w, mask.h);
  for (let i = 0; i < mask.data.length; i++) { const v = mask.data[i], a = v < 0.35 ? 0 : v > 0.65 ? 255 : Math.round((v - 0.35) / 0.3 * 255); id.data[i * 4 + 3] = a; }
  ctx.putImageData(id, 0, 0);
  const out = document.createElement('canvas'); out.width = w; out.height = h; const o = out.getContext('2d'); const soft = +edge.value;
  if (soft) o.filter = `blur(${soft * Math.max(w, h) / 1600}px)`; o.drawImage(m, 0, 0, w, h); return out;
}
function compose(w, h, forSave) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  if (mask) { ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(maskCanvas(w, h), 0, 0); ctx.globalCompositeOperation = 'source-over'; }
  const bg = bgSel.value === 'custom' ? col.value : bgSel.value;
  if (bg !== 'none' && mask) { const f = document.createElement('canvas'); f.width = w; f.height = h; const fx = f.getContext('2d'); fx.fillStyle = bg; fx.fillRect(0, 0, w, h); fx.drawImage(c, 0, 0); return f; }
  if (!forSave && mask) { const f = document.createElement('canvas'); f.width = w; f.height = h; const fx = f.getContext('2d'); const s = 16; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { fx.fillStyle = ((x + y) / s) % 2 ? '#e9e5de' : '#ffffff'; fx.fillRect(x, y, s, s); } fx.drawImage(c, 0, 0); return f; }
  return c;
}
function draw() {
  const s = Math.min(1, 1200 / Math.max(img.width, img.height)), w = Math.round(img.width * s), h = Math.round(img.height * s);
  view.width = w; view.height = h; view.getContext('2d').drawImage(compose(w, h, false), 0, 0);
  const split = mask ? +cmp.value / 100 : 0;
  if (split > 0) { const x = view.getContext('2d'); x.save(); x.beginPath(); x.rect(0, 0, w * split, h); x.clip(); x.drawImage(img, 0, 0, w, h); x.restore(); x.fillStyle = '#fff'; x.fillRect(Math.round(w * split) - 1.5, 0, 3, h); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 10; x.beginPath(); x.arc(w * split, h / 2, Math.max(12, w / 40), 0, 7); x.fill(); x.shadowBlur = 0; }
  $('[data-cmpbox]').hidden = !mask; $('[data-cmp-l]').hidden = $('[data-cmp-r]').hidden = !(mask && split > 0);
  if (lastTap && mode === 'tap') { const x = view.getContext('2d'); x.fillStyle = 'rgba(255,91,46,.9)'; x.beginPath(); x.arc(lastTap.x * w, lastTap.y * h, Math.max(6, w / 90), 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); }
  if (mask) {
    const out = compose(img.width, img.height, true), png = bgSel.value === 'none';
    out.toBlob((b) => { if (save.href) URL.revokeObjectURL(save.href); save.href = URL.createObjectURL(b); save.download = name + (png ? '-no-background.png' : '-new-background.jpg'); save.removeAttribute('data-counted'); $('[data-actions]').hidden = false; }, png ? 'image/png' : 'image/jpeg', 0.93);
  }
}
async function load(f) {
  if (!f || !/^image\//.test(f.type)) { msg.textContent = 'Please choose a photo (JPG, PNG or WebP).'; return; }
  name = f.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'photo';
  img = await createImageBitmap(f); mask = null; lastTap = null;
  ['[data-modes]', '[data-stage]', '[data-opts]', '[data-edgebox]'].forEach(s => { $(s).hidden = false; }); pick.hidden = true; $('[data-actions]').hidden = true;
  run(null);
}
// Keyboard: arrow keys move the target point, Enter cuts out what is under it.
view.tabIndex = 0;
view.addEventListener('keydown', (e) => {
  if (!img) return; const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (d) { e.preventDefault(); lastTap = lastTap || { x: 0.5, y: 0.5 }; const st = e.shiftKey ? 0.1 : 0.03; lastTap = { x: Math.min(0.99, Math.max(0.01, lastTap.x + d[0] * st)), y: Math.min(0.99, Math.max(0.01, lastTap.y + d[1] * st)) }; if (mode !== 'tap') { mode = 'tap'; document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === 'tap'))); } draw(); tip.hidden = false; tip.textContent = 'Point at ' + Math.round(lastTap.x * 100) + '% across, ' + Math.round(lastTap.y * 100) + '% down. Press Enter to keep the object there.'; return; }
  if ((e.key === 'Enter' || e.key === ' ') && lastTap) { e.preventDefault(); run(lastTap); }
});
view.addEventListener('click', (e) => {
  if (!img) return; const r = view.getBoundingClientRect(); lastTap = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  if (mode !== 'tap') { mode = 'tap'; document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === 'tap'))); }
  run(lastTap);
});
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; document.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); mask = null; lastTap = null; $('[data-actions]').hidden = true; if (img) run(null); }));
bgSel.addEventListener('change', () => { col.disabled = bgSel.value !== 'custom'; if (img) draw(); });
col.addEventListener('input', () => { if (img) draw(); });
edge.addEventListener('input', () => { $('[data-ev]').textContent = edge.value; if (img && mask) draw(); });
$('[data-clear]').addEventListener('click', () => { img = mask = null; pick.hidden = false; ['[data-modes]', '[data-stage]', '[data-opts]', '[data-edgebox]', '[data-actions]', '[data-tip]'].forEach(s => { $(s).hidden = true; }); msg.textContent = ''; });
pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { load(input.files[0]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => load(e.dataTransfer.files[0]));
window.addEventListener('agints-file', (e) => { e.preventDefault(); load(e.detail); }); // from the browser extension

// Start downloading the engine in the background so it is ready when a photo is chosen.
// After a cut-out, the original slides away to reveal the result, then the compare slider is yours.
function sweep() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still')) { cmp.value = 0; return; }
  const t0 = performance.now(); cancelAnimationFrame(sweepT);
  const step = (t) => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); cmp.value = Math.round(100 * (1 - e)); if (img && mask) draw(); if (k < 1) sweepT = requestAnimationFrame(step); };
  cmp.value = 100; sweepT = requestAnimationFrame(step);
}
cmp.addEventListener('input', () => { cancelAnimationFrame(sweepT); if (img && mask) draw(); });
const warm = () => loadLib().catch(() => {});
if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 }); else setTimeout(warm, 1500);
