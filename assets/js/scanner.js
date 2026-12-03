// Document scanner: finds the page in a photo, straightens it, cleans it up and makes a PDF. All on your device. Nothing is uploaded.
import { kb, dropzone, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), edit = $('[data-edit]'), stage = $('[data-stage]'), pagesEl = $('[data-pages]'), out = $('[data-out]');
let img = null, corners = null, drag = -1;
const pages = []; // { blob, url, w, h }
const ctx = stage.getContext('2d');

dropzone($('[data-pick]'), async (fs) => { for (const f of fs.filter(f => /^image\//.test(f.type))) { await load(f); break; } });

async function load(f) {
  try {
    const bmp = await createImageBitmap(f), s = Math.min(1, 2400 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    img = cv; corners = detect(cv); edit.hidden = false; draw();
    msg.textContent = 'Drag the four corners onto the edges of the page, then add it.';
    edit.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  } catch (e) { msg.textContent = 'This photo could not be opened. Try a JPG or PNG.'; }
}

// Find the paper: the largest bright area, then its four extreme corners.
function detect(cv) {
  const s = Math.min(1, 320 / Math.max(cv.width, cv.height)), w = Math.max(2, Math.round(cv.width * s)), h = Math.max(2, Math.round(cv.height * s));
  const t = document.createElement('canvas'); t.width = w; t.height = h; const c = t.getContext('2d'); c.drawImage(cv, 0, 0, w, h);
  const d = c.getImageData(0, 0, w, h).data, L = new Uint8Array(w * h), hist = new Array(256).fill(0);
  for (let i = 0; i < w * h; i++) { const v = Math.round(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]); L[i] = v; hist[v]++; }
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, th = 128; for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = w * h - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; th = i; } }
  const lab = new Int32Array(w * h).fill(-1); let bestId = -1, bestSize = 0; const stack = [];
  for (let i = 0; i < w * h; i++) {
    if (L[i] <= th || lab[i] !== -1) continue;
    let size = 0; stack.push(i); lab[i] = i;
    while (stack.length) { const p = stack.pop(); size++; const x = p % w, y = (p / w) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (q >= 0 && lab[q] === -1 && L[q] > th) { lab[q] = i; stack.push(q); } }
    if (size > bestSize) { bestSize = size; bestId = i; }
  }
  const inset = [[0.06, 0.06], [0.94, 0.06], [0.94, 0.94], [0.06, 0.94]].map(([x, y]) => [x * cv.width, y * cv.height]);
  if (bestId < 0 || bestSize < w * h * 0.12 || bestSize > w * h * 0.97) return inset;
  let tl = [0, 0, Infinity], tr = [0, 0, -Infinity], br = [0, 0, -Infinity], bl = [0, 0, Infinity];
  for (let i = 0; i < w * h; i++) if (lab[i] === bestId) { const x = i % w, y = (i / w) | 0;
    if (x + y < tl[2]) tl = [x, y, x + y]; if (x + y > br[2]) br = [x, y, x + y]; if (x - y > tr[2]) tr = [x, y, x - y]; if (x - y < bl[2]) bl = [x, y, x - y]; }
  return [tl, tr, br, bl].map(([x, y]) => [(x + 0.5) / s, (y + 0.5) / s]);
}

function draw() {
  const box = stage.parentElement.clientWidth || 600, sc = Math.min(1, box / img.width, 560 / img.height);
  stage.width = Math.round(img.width * sc); stage.height = Math.round(img.height * sc); stage.dataset.sc = sc;
  ctx.drawImage(img, 0, 0, stage.width, stage.height);
  const p = corners.map(([x, y]) => [x * sc, y * sc]);
  ctx.fillStyle = 'rgba(255,91,46,.18)'; ctx.strokeStyle = '#ff5b2e'; ctx.lineWidth = 3;
  ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); ctx.stroke();
  p.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); });
}
const pos = (e) => { const r = stage.getBoundingClientRect(), sc = +stage.dataset.sc; return [(e.clientX - r.left) * (stage.width / r.width) / sc, (e.clientY - r.top) * (stage.height / r.height) / sc]; };
stage.addEventListener('pointerdown', (e) => { if (!corners) return; const [x, y] = pos(e), sc = +stage.dataset.sc; let m = 1e9; corners.forEach(([cx, cy], i) => { const d = Math.hypot(cx - x, cy - y) * sc; if (d < m) { m = d; drag = i; } }); if (m > 40) drag = -1; else { stage.setPointerCapture(e.pointerId); e.preventDefault(); } });
stage.addEventListener('pointermove', (e) => { if (drag < 0) return; const [x, y] = pos(e); corners[drag] = [Math.max(0, Math.min(img.width, x)), Math.max(0, Math.min(img.height, y))]; draw(); });
stage.addEventListener('pointerup', () => { drag = -1; });
// keyboard: pick a corner, then arrow keys move it
let kc = 0; const cname = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
stage.addEventListener('keydown', (e) => {
  if (!corners) return; const step = e.shiftKey ? 20 : 4;
  if (e.key === 'Tab' && !e.shiftKey && kc < 3) { kc++; e.preventDefault(); } else if (e.key === 'Tab' && e.shiftKey && kc > 0) { kc--; e.preventDefault(); }
  const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (mv) { e.preventDefault(); corners[kc] = [corners[kc][0] + mv[0] / (+stage.dataset.sc), corners[kc][1] + mv[1] / (+stage.dataset.sc)]; draw(); }
  $('[data-kc]').textContent = 'Moving the ' + cname[kc] + ' corner';
});
window.addEventListener('resize', () => img && draw());
$('[data-reset]').addEventListener('click', () => { corners = [[0, 0], [img.width, 0], [img.width, img.height], [0, img.height]]; draw(); });

// Solve the 3x3 homography mapping the output rectangle to the four corners.
function homography(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
  return [...b.map((v, i) => v / A[i][i]), 1];
}
function warp() {
  const [tl, tr, br, bl] = corners, d = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);
  let W = Math.round(Math.max(d(tl, tr), d(bl, br))), H = Math.round(Math.max(d(tl, bl), d(tr, br)));
  const s = Math.min(1, 2200 / Math.max(W, H)); W = Math.max(10, Math.round(W * s)); H = Math.max(10, Math.round(H * s));
  const m = homography([[0, 0], [W, 0], [W, H], [0, H]], corners), sd = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, sw = img.width, sh = img.height;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), o = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const z = m[6] * x + m[7] * y + m[8], u = (m[0] * x + m[1] * y + m[2]) / z, v = (m[3] * x + m[4] * y + m[5]) / z;
    const x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0, di = (y * W + x) * 4;
    if (x0 < 0 || y0 < 0 || x0 >= sw - 1 || y0 >= sh - 1) { o.data[di] = o.data[di + 1] = o.data[di + 2] = o.data[di + 3] = 255; continue; }
    for (let k = 0; k < 3; k++) { const i = (y0 * sw + x0) * 4 + k; o.data[di + k] = (sd[i] * (1 - fx) + sd[i + 4] * fx) * (1 - fy) + (sd[i + sw * 4] * (1 - fx) + sd[i + sw * 4 + 4] * fx) * fy; }
    o.data[di + 3] = 255;
  }
  filter(o, $('[data-filter]').value); c.putImageData(o, 0, 0); return cv;
}
function filter(o, kind) {
  const d = o.data, n = d.length / 4; if (kind === 'color') return;
  const L = new Float32Array(n); for (let i = 0; i < n; i++) L[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  if (kind === 'enhance') { for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.max(0, Math.min(255, (d[i * 4 + k] - 128) * 1.25 + 140)); return; }
  if (kind === 'gray') { for (let i = 0; i < n; i++) { const v = Math.max(0, Math.min(255, (L[i] - 128) * 1.3 + 150)); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; } return; }
  // black & white: adaptive threshold against the local background
  const w = o.width, h = o.height, I = new Float64Array((w + 1) * (h + 1)), r = Math.max(10, Math.round(Math.max(w, h) / 40));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += L[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(w, x + r + 1), y1 = Math.min(h, y + r + 1);
    const mean = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const v = L[y * w + x] < mean * 0.86 ? 0 : 255, i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = v;
  }
}

$('[data-add]').addEventListener('click', async () => {
  if (!img) return; const btn = $('[data-add]'); btn.disabled = true; msg.textContent = 'Straightening…';
  await new Promise(r => setTimeout(r, 30));
  const cv = warp(), blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.88));
  pages.push({ blob, url: URL.createObjectURL(blob), w: cv.width, h: cv.height }); btn.disabled = false;
  img = null; corners = null; edit.hidden = true; renderPages();
  msg.textContent = `Page ${pages.length} added. Add another page, or make the PDF.`;
});
function renderPages() {
  pagesEl.replaceChildren();
  pages.forEach((p, i) => {
    const li = document.createElement('li'), im = document.createElement('img'), t = document.createElement('span'), rm = document.createElement('button');
    im.src = p.url; im.alt = 'Page ' + (i + 1); im.className = 'hthumb'; t.textContent = 'Page ' + (i + 1); t.style.flex = '1';
    rm.type = 'button'; rm.className = 'btn sm ghost'; rm.textContent = 'Remove'; rm.setAttribute('aria-label', 'Remove page ' + (i + 1));
    rm.addEventListener('click', () => { URL.revokeObjectURL(p.url); pages.splice(i, 1); renderPages(); });
    li.append(im, t, rm); pagesEl.append(li);
  });
  $('[data-done]').hidden = !pages.length;
}
$('[data-pdf]').addEventListener('click', async () => {
  if (!pages.length || !window.agintsAllow()) return;
  const pdf = await PDFLib.PDFDocument.create(), size = $('[data-size]').value;
  for (const p of pages) {
    const im = await pdf.embedJpg(new Uint8Array(await p.blob.arrayBuffer()));
    let [W, H] = size === 'a4' ? [595.28, 841.89] : size === 'letter' ? [612, 792] : [p.w * 0.5, p.h * 0.5]; if (size !== 'fit' && p.w > p.h) [W, H] = [H, W];
    const s = Math.min(W / p.w, H / p.h), page = pdf.addPage([W, H]); page.drawImage(im, { x: (W - p.w * s) / 2, y: (H - p.h * s) / 2, width: p.w * s, height: p.h * s });
  }
  pdf.setProducer('Agints (agints.tech)'); pdf.setCreator('Agints scanner');
  const blob = new Blob([await pdf.save()], { type: 'application/pdf' }), a = saveLink(blob, 'scan.pdf'); a.classList.add('coral'); out.replaceChildren(a); a.click();
  msg.textContent = `Saved scan.pdf: ${pages.length} page${pages.length > 1 ? 's' : ''}, ${kb(blob.size)}.`;
});
$('[data-jpg]').addEventListener('click', () => { if (!pages.length) return; out.replaceChildren(...pages.map((p, i) => saveLink(p.blob, `scan-page-${i + 1}.jpg`))); });
