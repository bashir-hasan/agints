// Organize PDF pages: pdf.js draws thumbnails, pdf-lib copies pages into the new order. Nothing is uploaded.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };

const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), thumbs = $('[data-thumbs]'), out = $('[data-out]'), msg = $('[data-msg]');
const sources = []; let pages = [], baseName = 'document';
const note = (el, t) => { el.innerHTML = ''; if (t) { const p = document.createElement('p'); p.className = 'flash'; p.textContent = t; el.append(p); } };

async function addFiles(files) {
  note(msg, '');
  for (const f of files) {
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) continue;
    const bytes = new Uint8Array(await f.arrayBuffer());
    let doc; try { doc = await pdfjs.getDocument({ data: bytes.slice(), ...OPTS }).promise; } catch (e) { note(msg, f.name + ' could not be opened (it may have a password).'); continue; }
    if (!sources.length) baseName = f.name.replace(/\.pdf$/i, '');
    const s = sources.push({ bytes, doc, name: f.name }) - 1;
    for (let i = 0; i < doc.numPages; i++) pages.push({ id: s + ':' + i, s, i, rot: 0, sel: false });
  }
  if (!pages.length) return;
  $('[data-start]').classList.add('hidden'); $('[data-work]').classList.remove('hidden');
  draw();
}

const cache = new Map();
async function thumb(p) {
  if (cache.has(p.id)) return cache.get(p.id);
  const page = await sources[p.s].doc.getPage(p.i + 1), vp0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 220 / Math.max(vp0.width, vp0.height) });
  const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
  await page.render({ canvasContext: cv.getContext('2d'), canvas: cv, viewport: vp }).promise;
  const url = cv.toDataURL('image/jpeg', 0.8); cache.set(p.id, url); return url;
}

let dragFrom = null;
function draw() {
  thumbs.innerHTML = '';
  pages.forEach((p, n) => {
    const card = document.createElement('div'); card.className = 'th' + (p.sel ? ' sel' : ''); card.draggable = true; card.dataset.n = n;
    card.setAttribute('role', 'checkbox'); card.setAttribute('aria-checked', String(p.sel)); card.tabIndex = 0;
    card.setAttribute('aria-label', `Page ${n + 1}` + (sources.length > 1 ? ` (from ${sources[p.s].name}, page ${p.i + 1})` : ''));
    const box = document.createElement('div'); box.className = 'thimg'; const img = document.createElement('img'); img.alt = ''; img.style.transform = `rotate(${p.rot}deg)`;
    thumb(p).then(u => img.src = u); box.append(img);
    const bar = document.createElement('div'); bar.className = 'thbar';
    const btn = (t, label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', label); b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); bar.append(b); };
    btn('←', 'Move earlier', () => { if (n > 0) { [pages[n - 1], pages[n]] = [pages[n], pages[n - 1]]; draw(); } });
    btn('↻', 'Rotate', () => { p.rot = (p.rot + 90) % 360; draw(); });
    btn('✕', 'Delete page', () => { pages.splice(n, 1); draw(); });
    btn('→', 'Move later', () => { if (n < pages.length - 1) { [pages[n + 1], pages[n]] = [pages[n], pages[n + 1]]; draw(); } });
    const num = document.createElement('span'); num.className = 'thnum'; num.textContent = n + 1;
    card.append(box, num, bar);
    const toggle = () => { p.sel = !p.sel; card.classList.toggle('sel', p.sel); card.setAttribute('aria-checked', String(p.sel)); count(); };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
    card.addEventListener('dragstart', (e) => { dragFrom = n; e.dataTransfer.effectAllowed = 'move'; card.classList.add('dragging'); });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    card.addEventListener('dragover', (e) => { e.preventDefault(); card.classList.add('over'); });
    card.addEventListener('dragleave', () => card.classList.remove('over'));
    card.addEventListener('drop', (e) => { e.preventDefault(); if (dragFrom === null || dragFrom === n) return; const [m] = pages.splice(dragFrom, 1); pages.splice(n, 0, m); dragFrom = null; draw(); });
    thumbs.append(card);
  });
  count();
}
function count() { const s = pages.filter(p => p.sel).length; $('[data-count]').textContent = `${pages.length} page${pages.length === 1 ? '' : 's'}` + (s ? ` · ${s} selected` : ''); $('[data-all]').textContent = s === pages.length && s ? 'Select none' : 'Select all'; }

$('[data-all]').addEventListener('click', () => { const all = pages.every(p => p.sel); pages.forEach(p => p.sel = !all); draw(); });
$('[data-rotsel]').addEventListener('click', () => { pages.forEach(p => { if (p.sel) p.rot = (p.rot + 90) % 360; }); draw(); });
$('[data-delsel]').addEventListener('click', () => { if (!pages.some(p => p.sel)) return; pages = pages.filter(p => !p.sel); draw(); });
$('[data-addmore]').addEventListener('click', () => input.click());

/* ---------- Writing ---------- */
const libDocs = [];
async function make(list) {
  const out = await PDFLib.PDFDocument.create();
  for (const p of list) {
    libDocs[p.s] ||= await PDFLib.PDFDocument.load(sources[p.s].bytes, { ignoreEncryption: true });
    const [cp] = await out.copyPages(libDocs[p.s], [p.i]);
    if (p.rot) cp.setRotation(PDFLib.degrees((cp.getRotation().angle + p.rot) % 360));
    out.addPage(cp);
  }
  return new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
}
const link = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.className = 'btn sm'; a.textContent = `${name} (${Math.max(1, Math.round(blob.size / 1024))} KB)`; return a; };
async function go(btn, fn) { btn.disabled = true; out.innerHTML = ''; try { await fn(); } catch (e) { note(out, 'Could not create the PDF. If it is locked against changes, save an unlocked copy first.'); } btn.disabled = false; }

$('[data-save]').addEventListener('click', (e) => go(e.currentTarget, async () => {
  if (!pages.length) return note(out, 'There are no pages left.');
  const a = link(await make(pages), baseName + '-organized.pdf'); out.append(a); a.click();
}));
$('[data-extract]').addEventListener('click', (e) => go(e.currentTarget, async () => {
  const sel = pages.filter(p => p.sel); if (!sel.length) return note(out, 'Tap the pages you want first.');
  const a = link(await make(sel), baseName + '-pages.pdf'); out.append(a); a.click();
}));
$('[data-split]').addEventListener('click', (e) => go(e.currentTarget, async () => {
  const k = Math.max(1, parseInt($('[data-every]').value, 10) || 1), parts = [];
  for (let i = 0; i < pages.length; i += k) parts.push(pages.slice(i, i + k));
  if (parts.length > 60) return note(out, 'That would make more than 60 files. Choose a bigger number.');
  const wrap = document.createElement('div'); wrap.className = 'sbtns'; out.append(wrap);
  for (let i = 0; i < parts.length; i++) {
    const from = i * k + 1, to = from + parts[i].length - 1;
    wrap.append(link(await make(parts[i]), `${baseName}-${from === to ? 'page-' + from : 'pages-' + from + '-' + to}.pdf`));
  }
  const p = document.createElement('p'); p.className = 'small muted'; p.textContent = `${parts.length} files ready. Tap each one to save it.`; out.prepend(p);
  window.agintsUsed && window.agintsUsed();
}));

pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { addFiles([...input.files]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => addFiles([...e.dataTransfer.files]));
