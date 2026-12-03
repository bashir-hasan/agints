// Signature from a photo: turns a photo of your signature on paper into a clean, see-through PNG, on your device. Nothing is uploaded.
import { dropzone, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const view = $('[data-view]'), msg = $('[data-msg]'), out = $('[data-out]'), ctl = $('[data-controls]');
let src = null, result = null;
const COLORS = { black: [20, 20, 24], blue: [16, 42, 140] };

dropzone($('[data-pick]'), async ([f]) => {
  if (!f) return;
  try {
    const bmp = await createImageBitmap(f), s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    src = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height); ctl.hidden = false; process();
  } catch (e) { msg.textContent = 'This photo could not be opened. Try a JPG or PNG.'; }
});
['[data-k]', '[data-color]', '[data-thick]'].forEach(s => $(s).addEventListener('input', () => src && process()));

function process() {
  const { width: w, height: h, data } = src, k = +$('[data-k]').value / 100, color = $('[data-color]').value;
  const lum = new Float32Array(w * h); for (let i = 0; i < w * h; i++) lum[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  // local background brightness via an integral image, so shadows and uneven light don't become ink
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += lum[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
  const r = Math.max(8, Math.round(Math.max(w, h) / 24)), alpha = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(w, x + r + 1), y1 = Math.min(h, y + r + 1);
    const mean = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const t = mean * (1 - k), v = (t - lum[y * w + x]) / Math.max(8, mean * 0.12);
    alpha[y * w + x] = v <= 0 ? 0 : Math.min(255, v * 255);
  }
  if ($('[data-thick]').checked) { const a2 = alpha.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; a2[i] = Math.max(alpha[i], alpha[i - 1], alpha[i + 1], alpha[i - w], alpha[i + w]); } alpha.set(a2); }
  // bounding box, ignoring rows/columns with only a few specks
  const minInk = 2; let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) { let c = 0; for (let x = 0; x < w; x++) if (alpha[y * w + x] > 90) c++; if (c >= minInk) { y0 = Math.min(y0, y); y1 = y; } }
  for (let x = 0; x < w; x++) { let c = 0; for (let y = 0; y < h; y++) if (alpha[y * w + x] > 90) c++; if (c >= minInk) { x0 = Math.min(x0, x); x1 = x; } }
  if (x1 < 0 || y1 < 0) { msg.textContent = 'No signature found. Use dark ink on white paper, or move the slider.'; view.replaceChildren(); out.replaceChildren(); result = null; return; }
  const pad = 8; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const si = (y + y0) * w + x + x0, di = (y * cw + x) * 4, c = COLORS[color] || [data[si * 4], data[si * 4 + 1], data[si * 4 + 2]];
    img.data[di] = c[0]; img.data[di + 1] = c[1]; img.data[di + 2] = c[2]; img.data[di + 3] = alpha[si];
  }
  ctx.putImageData(img, 0, 0); cv.className = 'sigprev'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your signature, cleaned');
  view.replaceChildren(cv); result = cv; msg.textContent = 'Looks right? Save it, or use it straight away to sign a PDF.';
  out.replaceChildren();
  const save = document.createElement('button'); save.type = 'button'; save.className = 'btn coral'; save.textContent = 'Save as PNG'; save.addEventListener('click', savePng);
  const use = document.createElement('button'); use.type = 'button'; use.className = 'btn'; use.textContent = 'Use it to sign a PDF'; use.addEventListener('click', useIt);
  out.append(save, use);
}
async function savePng() {
  if (!result || !window.agintsAllow()) return;
  const blob = await new Promise(r => result.toBlob(r, 'image/png')), a = saveLink(blob, 'signature.png'); document.body.append(a); a.click(); a.remove();
}
function useIt() {
  if (!result) return;
  try { localStorage.setItem('agints.signature', JSON.stringify({ url: result.toDataURL('image/png'), w: result.width, h: result.height })); } catch (e) { msg.textContent = 'Your browser blocked saving the signature. Save it as PNG instead.'; return; }
  location.href = '/sign-pdf';
}
