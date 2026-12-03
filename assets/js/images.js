// Compress image / Resize image. Photos are decoded and re-encoded by your browser's canvas. Nothing is uploaded.
import { makeZip, kb, dropzone, saveLink } from '/assets/js/zip.js';

const $ = (s) => document.querySelector(s);
const mode = document.querySelector('[data-mode]').getAttribute('data-mode'); // 'compress' | 'resize'
const list = $('[data-list]'), msg = $('[data-msg]'), fmt = $('[data-fmt]'), q = $('[data-q]');
let files = [];
const outs = [];

if (q) q.addEventListener('input', () => { $('[data-qv]').textContent = q.value + '%'; });
document.querySelectorAll('[name=cmode]').forEach(r => r.addEventListener('change', () => {
  const t = $('[name=cmode]:checked').value === 'size'; $('[data-sizebox]').hidden = !t; $('[data-qbox]').hidden = t;
}));
document.querySelectorAll('[name=rmode]').forEach(r => r.addEventListener('change', () => {
  const v = $('[name=rmode]:checked').value; $('[data-pxbox]').hidden = v !== 'px'; $('[data-pctbox]').hidden = v !== 'pct';
}));
const preset = $('[data-preset]');
if (preset) preset.addEventListener('change', () => { if (!preset.value) return; const [w, h] = preset.value.split('x'); $('[data-w]').value = w; $('[data-h]').value = h; $('[data-keep]').checked = false; });

const extOf = (t) => t === 'image/png' ? 'png' : t === 'image/webp' ? 'webp' : 'jpg';
function outType(f) { const v = fmt.value; return v === 'same' ? (['image/png', 'image/webp', 'image/jpeg'].includes(f.type) ? f.type : 'image/jpeg') : v; }
function draw(bmp, w, h, type) {
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h));
  const ctx = cv.getContext('2d'); ctx.imageSmoothingQuality = 'high';
  if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.drawImage(bmp, 0, 0, cv.width, cv.height); return cv;
}
const toBlob = (cv, type, quality) => new Promise((r, j) => cv.toBlob(b => b ? r(b) : j(new Error('encode')), type, quality));

async function compress(f, bmp) {
  const type = outType(f); let w = bmp.width, h = bmp.height;
  const max = +($('[data-max]')?.value || 0); if (max && Math.max(w, h) > max) { const s = max / Math.max(w, h); w *= s; h *= s; }
  if ($('[name=cmode]:checked').value === 'quality') return toBlob(draw(bmp, w, h, type), type, +q.value / 100);
  const target = +$('[data-kb]').value * 1024; if (!(target > 0)) throw new Error('size');
  if (type === 'image/png') { // PNG has no quality setting: shrink the dimensions until it fits
    for (let i = 0; i < 12; i++) { const b = await toBlob(draw(bmp, w, h, type), type); if (b.size <= target) return b; w *= 0.85; h *= 0.85; }
    throw new Error('size');
  }
  for (let round = 0; round < 8; round++) {
    const cv = draw(bmp, w, h, type); let lo = 0.3, hi = 0.95, best = null;
    for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2, b = await toBlob(cv, type, mid); if (b.size <= target) { best = b; lo = mid; } else hi = mid; }
    if (best) return best;
    w *= 0.82; h *= 0.82;
  }
  throw new Error('size');
}
async function resize(f, bmp) {
  const type = outType(f), quality = +q.value / 100; let w, h;
  if ($('[name=rmode]:checked').value === 'pct') { const p = +$('[data-pct]').value / 100; if (!(p > 0)) throw new Error('px'); w = bmp.width * p; h = bmp.height * p; }
  else {
    const W = +$('[data-w]').value, H = +$('[data-h]').value, keep = $('[data-keep]').checked;
    if (!W && !H) throw new Error('px');
    if (keep) { const s = Math.min(W ? W / bmp.width : Infinity, H ? H / bmp.height : Infinity); w = bmp.width * s; h = bmp.height * s; }
    else if ($('[data-crop]')?.checked && W && H) { // fill exactly, cropping the edges
      const s = Math.max(W / bmp.width, H / bmp.height), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d'); ctx.imageSmoothingQuality = 'high'; if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
      ctx.drawImage(bmp, (W - bmp.width * s) / 2, (H - bmp.height * s) / 2, bmp.width * s, bmp.height * s);
      return { blob: await toBlob(cv, type, quality), w: W, h: H };
    } else { w = W || bmp.width * (H / bmp.height); h = H || bmp.height * (W / bmp.width); }
  }
  if (w > 16000 || h > 16000) throw new Error('big');
  return { blob: await toBlob(draw(bmp, w, h, type), type, quality), w: Math.round(w), h: Math.round(h) };
}

function row(f) {
  const li = document.createElement('li'), name = document.createElement('span'), st = document.createElement('span');
  name.textContent = f.name; st.className = 'small muted'; st.textContent = kb(f.size); li.append(name, st); list.append(li); return li;
}
function render() {
  list.replaceChildren(); files.forEach(row);
  $('[data-run]').disabled = !files.length;
  msg.textContent = files.length ? files.length + ' photo' + (files.length > 1 ? 's' : '') + ' ready.' : '';
}
dropzone($('[data-pick]'), (fs) => { const imgs = fs.filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name)); if (imgs.length < fs.length) msg.textContent = 'Some files were skipped because they are not photos.'; if (!window.agintsBatch(files.length + imgs.length)) return; files = files.concat(imgs); outs.length = 0; render(); });
$('[data-clear]')?.addEventListener('click', () => { files = []; outs.length = 0; render(); $('[data-allbar]').hidden = true; });

$('[data-run]').addEventListener('click', async () => {
  if (!files.length || !window.agintsAllow() || !window.agintsBatch(files.length)) return;
  const btn = $('[data-run]'); btn.disabled = true; outs.length = 0; list.replaceChildren();
  let saved = 0, before = 0, after = 0;
  for (const f of files) {
    const li = row(f), st = li.lastChild; st.textContent = 'Working…';
    try {
      const bmp = await createImageBitmap(f);
      let blob, dims = '';
      if (mode === 'compress') { blob = await compress(f, bmp); }
      else { const r = await resize(f, bmp); blob = r.blob; dims = ' · ' + r.w + '×' + r.h; }
      bmp.close && bmp.close();
      const base = f.name.replace(/\.[^.]+$/, ''), name = base + (mode === 'compress' ? '-small' : '-resized') + '.' + extOf(blob.type);
      const img = document.createElement('img'); img.className = 'hthumb'; img.alt = '';
      const a = saveLink(blob, name); img.src = a.href;
      const info = document.createElement('span'); info.className = 'small muted'; info.textContent = kb(f.size) + ' → ' + kb(blob.size) + dims;
      li.replaceChildren(img, info, a); outs.push({ name, data: blob }); before += f.size; after += blob.size; saved++;
    } catch (e) {
      st.className = 'small bad';
      st.textContent = e.message === 'size' ? 'Could not get it that small. Try a bigger size.' : e.message === 'px' ? 'Enter a width, height or percentage.' : e.message === 'big' ? 'That would be too big (max 16,000 pixels).' : 'This photo could not be opened. Try JPG, PNG or WebP.';
    }
  }
  btn.disabled = false;
  if (saved) {
    msg.textContent = mode === 'compress' ? `Done: ${kb(before)} → ${kb(after)} (${Math.max(0, Math.round((1 - after / before) * 100))}% smaller).` : `Done: ${saved} photo${saved > 1 ? 's' : ''} resized.`;
    $('[data-allbar]').hidden = saved < 2;
  }
});
$('[data-all]')?.addEventListener('click', async () => {
  const z = await makeZip(outs.map(o => ({ name: o.name, data: o.data })));
  const a = saveLink(z, (mode === 'compress' ? 'compressed' : 'resized') + '-photos.zip'); document.body.append(a); a.click(); a.remove();
});
