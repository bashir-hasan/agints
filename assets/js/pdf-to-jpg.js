// PDF to JPG/PNG: pdf.js draws each page in your browser. Nothing is uploaded.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
import { makeZip, kb, dropzone, saveLink } from '/assets/js/zip.js';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), list = $('[data-list]'), run = $('[data-run]');
let doc = null, base = 'page';
const outs = [];

export function parseRange(txt, n) {
  const t = (txt || '').trim(); if (!t) return Array.from({ length: n }, (_, i) => i + 1);
  const set = new Set();
  for (const part of t.split(',')) {
    const m = part.trim().match(/^(\d+)\s*(?:-\s*(\d+))?$/); if (!m) return null;
    let a = +m[1], b = m[2] ? +m[2] : a; if (a > b) [a, b] = [b, a];
    for (let i = Math.max(1, a); i <= Math.min(n, b); i++) set.add(i);
  }
  return [...set].sort((x, y) => x - y);
}

dropzone($('[data-pick]'), async ([f]) => {
  if (!f) return; doc = null; run.disabled = true; list.replaceChildren(); $('[data-allbar]').hidden = true;
  msg.textContent = 'Opening…';
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), ...OPTS }).promise;
    base = f.name.replace(/\.pdf$/i, '');
    msg.textContent = `${f.name} · ${kb(f.size)} · ${doc.numPages} page${doc.numPages > 1 ? 's' : ''}`; run.disabled = false;
  } catch (e) { msg.textContent = e && e.name === 'PasswordException' ? 'This PDF is password-protected. Unlock it first with the Unlock PDF tool.' : 'This file could not be opened as a PDF.'; }
});

run.addEventListener('click', async () => {
  if (!doc || !window.agintsAllow()) return;
  const pages = parseRange($('[data-range]').value, doc.numPages); if (!pages || !pages.length) { msg.textContent = 'Check the page numbers, for example 1-3, 5.'; return; }
  const type = $('[data-fmt]').value, ext = type === 'image/png' ? 'png' : 'jpg', scale = +$('[data-dpi]').value / 72;
  run.disabled = true; outs.length = 0; list.replaceChildren();
  for (const n of pages) {
    msg.textContent = `Drawing page ${n} of ${doc.numPages}…`;
    const page = await doc.getPage(n), vp = page.getViewport({ scale });
    if (vp.width * vp.height > 40e6) { msg.textContent = 'Pages are too big at this quality. Choose a lower DPI.'; break; }
    const cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const blob = await new Promise(r => cv.toBlob(r, type, 0.92)), name = `${base}-page-${n}.${ext}`;
    const li = document.createElement('li'), img = document.createElement('img'), a = saveLink(blob, name);
    img.className = 'hthumb'; img.alt = 'Page ' + n; img.src = a.href; li.append(img, a); list.append(li);
    outs.push({ name, data: blob }); page.cleanup();
  }
  run.disabled = false;
  if (outs.length) { msg.textContent = `Done: ${outs.length} image${outs.length > 1 ? 's' : ''}.`; $('[data-allbar]').hidden = outs.length < 2; if (outs.length === 1) list.querySelector('a').click(); }
});
$('[data-all]').addEventListener('click', async () => { const a = saveLink(await makeZip(outs), base + '-images.zip'); document.body.append(a); a.click(); a.remove(); });
