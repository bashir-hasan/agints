// Passport & visa photo maker: MediaPipe face detection finds the face, the photo is cropped to the official size,
// and the selfie segmenter can whiten the background. Everything runs in the browser.
const MP = '/assets/vendor/mediapipe/';
const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), view = $('[data-view]'), busy = $('[data-busy]'), msg = $('[data-msg]');
const sizeSel = $('[data-size]'), white = $('[data-white]'), zoom = $('[data-zoom]'), up = $('[data-up]'), lr = $('[data-lr]');
let lib, files, det, seg, img, face, maskC = null;
const DPI = 300, mm = (v) => Math.round(v / 25.4 * DPI);

const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
let libP = null;
function load() { return libP || (libP = (async () => { lib = await import(MP + 'vision_bundle.mjs'); files = await lib.FilesetResolver.forVisionTasks(MP + 'wasm'); })().catch((e) => { libP = null; throw e; })); }
async function detector() { await load(); if (det) return det; const o = (d) => lib.FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: MP + 'blaze_face_short_range.tflite', delegate: d }, runningMode: 'IMAGE', minDetectionConfidence: 0.5 }); try { det = await within(o('GPU'), 15000); } catch (e) { det = await within(o('CPU'), 60000); } return det; }
async function segmenter() { await load(); if (seg) return seg; const o = (d) => lib.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: MP + 'selfie_segmenter.tflite', delegate: d }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false }); try { seg = await within(o('GPU'), 15000); } catch (e) { seg = await within(o('CPU'), 60000); } return seg; }
const spec = () => { const [w, h, hmin, hmax] = sizeSel.value.split('x').map(parseFloat); return { w, h, head: (hmin + hmax) / 2, hmin, hmax }; };

async function personMask() {
  if (maskC) return maskC;
  const s = Math.min(1, 1024 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const r = (await segmenter()).segment(c), ms = r.confidenceMasks, m = ms[ms.length - 1], a = m.getAsFloat32Array();
  const mc = document.createElement('canvas'); mc.width = m.width; mc.height = m.height; const ctx = mc.getContext('2d'), id = ctx.createImageData(m.width, m.height);
  for (let i = 0; i < a.length; i++) id.data[i * 4 + 3] = a[i] < 0.3 ? 0 : a[i] > 0.7 ? 255 : Math.round((a[i] - 0.3) / 0.4 * 255);
  ctx.putImageData(id, 0, 0); ms.forEach(x => x.close && x.close()); maskC = mc; return mc;
}
// The photo with a white background (person kept, everything else white), at full size.
async function source() {
  if (!white.checked) return img;
  const m = await personMask(), c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d');
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'destination-in'; x.filter = `blur(${Math.max(1, img.width / 900)}px)`; x.drawImage(m, 0, 0, img.width, img.height); x.filter = 'none';
  x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return c;
}
// Crop box in source pixels: head (crown to chin) sized to the spec, face centred.
function crop() {
  const S = spec(), b = face.boundingBox, headPx = b.height * 1.42 * (100 / +zoom.value); // the detector box runs roughly brow to chin
  const pxPerMm = headPx / S.head, W = S.w * pxPerMm, H = S.h * pxPerMm;
  const chin = b.originY + b.height * 1.02, crown = chin - headPx, cx = b.originX + b.width / 2;
  const topGap = (H - headPx) * 0.42; // a little more space below the chin than above the head
  return { x: cx - W / 2 - (+lr.value / 100) * W, y: crown - topGap + (+up.value / 100) * H, w: W, h: H, S };
}
async function render() {
  if (!face) return;
  const k = crop(), outW = mm(k.S.w), outH = mm(k.S.h), src = await source();
  const out = document.createElement('canvas'); out.width = outW; out.height = outH; const o = out.getContext('2d'); o.fillStyle = '#fff'; o.fillRect(0, 0, outW, outH);
  o.drawImage(src, k.x, k.y, k.w, k.h, 0, 0, outW, outH);
  // preview with guide lines
  const pw = Math.min(360, outW), ph = Math.round(outH * pw / outW); view.width = pw; view.height = ph; const v = view.getContext('2d'); v.drawImage(out, 0, 0, pw, ph);
  const top = (k.S.h - k.S.head) * 0.42 / k.S.h * ph, chinY = top + k.S.head / k.S.h * ph;
  v.setLineDash([6, 5]); v.strokeStyle = 'rgba(255,91,46,.9)'; v.lineWidth = 2; [top, chinY].forEach(y => { v.beginPath(); v.moveTo(0, y); v.lineTo(pw, y); v.stroke(); });
  v.setLineDash([]); v.strokeStyle = 'rgba(0,0,0,.25)'; v.beginPath(); v.moveTo(pw / 2, 0); v.lineTo(pw / 2, ph); v.stroke();
  // single photo
  out.toBlob(b => { const a = $('[data-single]'); if (a.href) URL.revokeObjectURL(a.href); a.href = URL.createObjectURL(b); a.download = `passport-photo-${Math.round(k.S.w)}x${Math.round(k.S.h)}mm.jpg`; a.removeAttribute('data-counted'); }, 'image/jpeg', 0.95);
  // 4x6 inch print sheet with cut lines
  const sw = 6 * DPI, sh = 4 * DPI, gap = 0, cols = Math.max(1, Math.floor((sw - gap) / (outW + gap))), rows = Math.max(1, Math.floor((sh - gap) / (outH + gap)));
  const sheet = document.createElement('canvas'); sheet.width = sw; sheet.height = sh; const sx = sheet.getContext('2d'); sx.fillStyle = '#fff'; sx.fillRect(0, 0, sw, sh);
  const ox = (sw - cols * outW - (cols - 1) * gap) / 2, oy = (sh - rows * outH - (rows - 1) * gap) / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = ox + c * (outW + gap), y = oy + r * (outH + gap); sx.drawImage(out, x, y); sx.strokeStyle = '#c8c8c8'; sx.lineWidth = 1; sx.strokeRect(x + 0.5, y + 0.5, outW - 1, outH - 1); }
  sheet.toBlob(b => { const a = $('[data-sheet]'); if (a.href) URL.revokeObjectURL(a.href); a.href = URL.createObjectURL(b); a.textContent = `Save 4×6 print sheet (${rows * cols} photos)`; a.removeAttribute('data-counted'); $('[data-actions]').hidden = false; }, 'image/jpeg', 0.95);
}
async function take(f) {
  if (!f || !/^image\//.test(f.type)) { msg.textContent = 'Please choose a photo (JPG, PNG or WebP).'; return; }
  msg.textContent = ''; img = await createImageBitmap(f); maskC = null; face = null; pick.hidden = true; $('[data-stage]').hidden = false; busy.hidden = false;
  try {
    const s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const r = (await detector()).detect(c), d = (r.detections || []).sort((a, b) => b.boundingBox.width * b.boundingBox.height - a.boundingBox.width * a.boundingBox.height)[0];
    if (!d) { busy.hidden = true; msg.textContent = 'No face found. Use a photo where you face the camera, with your whole head visible and good light.'; pick.hidden = false; $('[data-stage]').hidden = true; return; }
    const bb = d.boundingBox; face = { boundingBox: { originX: bb.originX / s, originY: bb.originY / s, width: bb.width / s, height: bb.height / s } };
    if ((r.detections || []).length > 1) msg.textContent = 'More than one face found; using the biggest. A passport photo should show only you.';
    $('[data-adjust]').hidden = false; await render();
  } catch (e) { msg.textContent = 'The photo engine could not start on this browser. Try an up-to-date Chrome, Edge, Firefox or Safari.'; }
  busy.hidden = true;
}
let t; const later = () => { clearTimeout(t); t = setTimeout(render, 60); };
[zoom, up, lr].forEach(i => i.addEventListener('input', later)); white.addEventListener('change', render); sizeSel.addEventListener('change', render);
$('[data-clear]').addEventListener('click', () => { img = face = null; pick.hidden = false; ['[data-stage]', '[data-adjust]', '[data-actions]'].forEach(s => { $(s).hidden = true; }); msg.textContent = ''; zoom.value = 100; up.value = lr.value = 0; });
pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { take(input.files[0]); input.value = ''; });
['dragover', 'dragenter'].forEach(e2 => pick.addEventListener(e2, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(e2 => pick.addEventListener(e2, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
window.addEventListener('agints-file', (e) => { e.preventDefault(); take(e.detail); });

// Start downloading the engine early so it is ready when a photo is chosen.
if ('requestIdleCallback' in window) requestIdleCallback(() => load().catch(() => {}), { timeout: 4000 }); else setTimeout(() => load().catch(() => {}), 1500);
