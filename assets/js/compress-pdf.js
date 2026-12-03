// Compress a PDF on this device. "Smaller" mode redraws each page as a JPEG (pdf.js) and rebuilds the file (pdf-lib),
// stepping quality down until it fits the target. "Keep text" re-saves the original structure more compactly.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };

const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), info = $('[data-info]'), run = $('[data-run]'), out = $('[data-out]');
const prog = $('[data-prog]'), bar = $('[data-bar]'), ptext = $('[data-ptext]');
let bytes = null, name = 'document.pdf';
const kb = (n) => n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const say = (t) => { out.innerHTML = ''; if (t) { const p = document.createElement('p'); p.className = 'flash'; p.textContent = t; out.append(p); } };
const step = (p, t) => { prog.classList.remove('hidden'); bar.style.width = Math.round(p * 100) + '%'; ptext.textContent = t; };

async function take(f) {
  if (!f) return; say('');
  if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { say('Please choose a PDF file.'); return; }
  bytes = new Uint8Array(await f.arrayBuffer()); name = f.name;
  try { const d = await pdfjs.getDocument({ data: bytes.slice(), ...OPTS }).promise; info.textContent = `${f.name} · ${kb(f.size)} · ${d.numPages} page${d.numPages > 1 ? 's' : ''}`; info.classList.remove('hidden'); run.disabled = false; }
  catch (e) { bytes = null; run.disabled = true; say(e && e.name === 'PasswordException' ? 'This PDF has a password. Save an unlocked copy first.' : 'That file could not be opened as a PDF.'); }
}

// Render every page once at a given scale, then encode at different qualities without re-rendering.
async function renderPages(scale, gray) {
  const doc = await pdfjs.getDocument({ data: bytes.slice(), ...OPTS }).promise, pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale });
    const cv = document.createElement('canvas'); cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: ctx, canvas: cv, viewport: vp }).promise;
    if (gray) { const d = ctx.getImageData(0, 0, cv.width, cv.height), p = d.data; for (let k = 0; k < p.length; k += 4) { const y = p[k] * .299 + p[k + 1] * .587 + p[k + 2] * .114; p[k] = p[k + 1] = p[k + 2] = y; } ctx.putImageData(d, 0, 0); }
    pages.push({ cv, w: vp1.width, h: vp1.height });
    step(i / doc.numPages * 0.5, `Preparing page ${i} of ${doc.numPages}…`);
    page.cleanup();
  }
  return pages;
}
async function build(pages, q) {
  const out = await PDFLib.PDFDocument.create();
  for (const p of pages) {
    const blob = await new Promise(r => p.cv.toBlob(r, 'image/jpeg', q));
    const img = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
    out.addPage([p.w, p.h]).drawImage(img, { x: 0, y: 0, width: p.w, height: p.h });
  }
  out.setProducer('Agints (agints.tech)'); out.setCreator('Agints Compress PDF');
  return out.save({ useObjectStreams: true });
}

run.addEventListener('click', async () => {
  if (!bytes) return;
  if (window.agintsAllow && !window.agintsAllow()) return;
  run.disabled = true; say('');
  const target = $('[data-target]').value, gray = $('[data-color]').value === 'gray';
  let result;
  try {
    if (target === 'keep') {
      step(0.3, 'Re-saving compactly…');
      const d = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
      result = await d.save({ useObjectStreams: true });
    } else {
      const limit = +target * 1048576;
      // Try sharper first; fall back to lower resolution and quality until it fits.
      const plans = [[2, [0.8, 0.65, 0.5]], [1.5, [0.6, 0.45, 0.35]], [1.1, [0.5, 0.35, 0.25]], [0.85, [0.35, 0.25]]];
      for (const [scale, qs] of plans) {
        const pages = await renderPages(scale, gray);
        for (const q of qs) {
          step(0.5 + 0.5 * (qs.indexOf(q) + 1) / qs.length, `Trying quality ${Math.round(q * 100)}%…`);
          result = await build(pages, q);
          if (limit && result.length <= limit) break;
          if (!limit && q === qs[1]) break; // "as small as possible, readable": a balanced setting
        }
        pages.forEach(p => { p.cv.width = p.cv.height = 0; });
        if (!limit || result.length <= limit) break;
      }
    }
    const blob = new Blob([result], { type: 'application/pdf' }), outName = name.replace(/\.pdf$/i, '') + '-small.pdf';
    const smaller = blob.size < bytes.length;
    const a = document.createElement('a'); a.href = URL.createObjectURL(smaller ? blob : new Blob([bytes], { type: 'application/pdf' })); a.download = smaller ? outName : name; a.className = 'btn sm';
    a.textContent = smaller ? `Download ${outName} (${kb(blob.size)})` : 'Download the original';
    const p = document.createElement('p'); p.className = 'small ' + (smaller ? 'okt' : 'bad');
    const lim = +target ? +target * 1048576 : 0;
    p.textContent = smaller ? `${kb(bytes.length)} → ${kb(blob.size)} (${Math.round(100 - blob.size / bytes.length * 100)}% smaller).` + (lim && blob.size > lim ? ' It could not get under the limit; try black and white, or remove pages with Organize PDF.' : '')
      : 'This PDF is already as small as it can be with these settings. Your original is the smallest version.';
    out.innerHTML = ''; out.append(p, a); if (smaller) a.click();
    step(1, 'Done.');
  } catch (e) { say('Something went wrong while compressing. If the PDF is locked against changes, save an unlocked copy first.'); prog.classList.add('hidden'); }
  run.disabled = false;
});

pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { take(input.files[0]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
