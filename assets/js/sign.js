// Sign & fill a PDF. pdf.js draws the pages, pdf-lib writes the result. Everything stays on this device.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';

pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const PDFJS_OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/',
  wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false, enableXfa: false };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const start = $('[data-start]'), signer = $('[data-signer]'), pagesEl = $('[data-pages]'), msg = $('[data-msg]');
const input = $('input[type=file]', start), pick = $('[data-pick]', start);
const SIG_KEY = 'agints.signature';

let bytes = null, fileName = 'document.pdf', pdf = null, pages = [], items = [], mode = null, signature = null, fieldInputs = [];

const note = (el, text, cls = 'flash') => { el.innerHTML = ''; if (!text) return; const p = document.createElement('p'); p.className = cls; p.textContent = text; el.append(p); };
const today = () => new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

/* ---------- Open a PDF ---------- */
async function open(buf, name) {
  note(msg, '');
  bytes = new Uint8Array(buf); fileName = name || 'document.pdf';
  try { pdf = await pdfjs.getDocument({ data: bytes.slice(), ...PDFJS_OPTS }).promise; }
  catch (e) { note(msg, e && e.name === 'PasswordException' ? 'This PDF is protected by a password. Open it in your PDF reader, save an unlocked copy, then try again.' : 'That file could not be opened as a PDF.'); return; }
  items = []; pages = []; pagesEl.innerHTML = '';
  start.classList.add('hidden'); signer.classList.remove('hidden');
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i), vp1 = page.getViewport({ scale: 1 });
    const wrap = document.createElement('div'); wrap.className = 'pg'; wrap.style.aspectRatio = vp1.width + ' / ' + vp1.height;
    wrap.dataset.i = i - 1; wrap.setAttribute('aria-label', 'Page ' + i);
    const cv = document.createElement('canvas'); wrap.append(cv);
    const num = document.createElement('span'); num.className = 'pgnum'; num.textContent = i + ' / ' + pdf.numPages; wrap.append(num);
    pagesEl.append(wrap);
    pages.push({ page, vp1, wrap, cv, drawnAt: 0 });
  }
  drawAll();
  await loadFields();
}

async function drawAll() {
  for (const p of pages) {
    const w = p.wrap.clientWidth; if (!w || Math.abs(p.drawnAt - w) < 2) continue;
    p.drawnAt = w;
    const scale = (w / p.vp1.width) * Math.min(window.devicePixelRatio || 1, 2);
    const vp = p.page.getViewport({ scale });
    p.cv.width = Math.round(vp.width); p.cv.height = Math.round(vp.height);
    try { await p.page.render({ canvasContext: p.cv.getContext('2d'), canvas: p.cv, viewport: vp }).promise; } catch (e) {}
  }
}
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawAll, 200); });

/* ---------- Fillable form fields (AcroForm) ---------- */
async function loadFields() {
  const box = $('[data-fields]'), list = $('[data-fieldlist]'); list.innerHTML = ''; fieldInputs = [];
  let form; try { form = (await PDFLib.PDFDocument.load(bytes, { updateMetadata: false })).getForm(); } catch (e) { box.classList.add('hidden'); return; }
  const fields = form.getFields();
  box.classList.toggle('hidden', !fields.length);
  fields.forEach((f, n) => {
    const name = f.getName(), id = 'fld' + n, L = PDFLib;
    const type = f instanceof L.PDFTextField ? 'PDFTextField' : f instanceof L.PDFCheckBox ? 'PDFCheckBox' : f instanceof L.PDFDropdown ? 'PDFDropdown'
      : f instanceof L.PDFOptionList ? 'PDFOptionList' : f instanceof L.PDFRadioGroup ? 'PDFRadioGroup' : 'other';
    const wrap = document.createElement('div'); wrap.className = 'field';
    const label = document.createElement('label'); label.htmlFor = id; label.textContent = name.replace(/[._]+/g, ' ');
    let el;
    if (type === 'PDFTextField') {
      el = document.createElement(f.isMultiline() ? 'textarea' : 'input'); el.value = f.getText() || ''; if (el.tagName === 'TEXTAREA') el.style.minHeight = '80px';
    } else if (type === 'PDFCheckBox') {
      el = document.createElement('input'); el.type = 'checkbox'; el.checked = f.isChecked();
      label.style.cssText = 'display:flex;gap:8px;align-items:center;font-weight:500'; el.id = id; label.prepend(el); wrap.append(label);
      list.append(wrap); fieldInputs.push({ name, type, el }); return;
    } else if (type === 'PDFDropdown' || type === 'PDFOptionList' || type === 'PDFRadioGroup') {
      el = document.createElement('select');
      const blank = document.createElement('option'); blank.value = ''; blank.textContent = 'Choose…'; el.append(blank);
      f.getOptions().forEach(o => { const op = document.createElement('option'); op.value = op.textContent = o; el.append(op); });
      const sel = type === 'PDFRadioGroup' ? f.getSelected() : (f.getSelected() || [])[0]; if (sel) el.value = sel;
    } else return; // buttons and signature fields are skipped
    if (f.isReadOnly && f.isReadOnly()) el.disabled = true;
    el.id = id; wrap.append(label, el); list.append(wrap); fieldInputs.push({ name, type, el });
  });
}

/* ---------- Placing things on the page ---------- */
const hint = $('[data-hint]');
function setMode(m) {
  mode = mode === m ? null : m;
  $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  signer.classList.toggle('placing', !!mode);
  hint.textContent = mode ? 'Now tap the page where it should go.' : 'Pick what to add, then tap the page.';
}
$$('[data-mode]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.mode === 'sign' && !signature) { openPad(() => setMode('sign')); return; }
  setMode(b.dataset.mode);
}));

pagesEl.addEventListener('click', (ev) => {
  if (!mode || ev.target.closest('.it')) return;
  const wrap = ev.target.closest('.pg'); if (!wrap) return;
  const r = wrap.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
  const page = +wrap.dataset.i, ratio = r.height / r.width;
  if (mode === 'text' || mode === 'date') addItem({ kind: 'text', page, x, y: y - 0.012, w: 0.4, h: 0.03, text: mode === 'date' ? today() : '', font: 0.022 });
  else if (mode === 'sign') { const w = 0.3, h = w * signature.h / signature.w / ratio; addItem({ kind: 'img', page, x: x - w / 2, y: y - h / 2, w, h, src: signature.url }); }
  else if (mode === 'check') { const w = 0.045; addItem({ kind: 'check', page, x: x - w / 2, y: y - w / ratio / 2, w, h: w / ratio }); }
  setMode(null);
});

function addItem(it) {
  const el = document.createElement('div'); el.className = 'it ' + it.kind; it.el = el;
  const del = document.createElement('button'); del.type = 'button'; del.className = 'del'; del.textContent = '✕'; del.setAttribute('aria-label', 'Remove');
  del.addEventListener('click', () => { el.remove(); items = items.filter(x => x !== it); });
  const grip = document.createElement('span'); grip.className = 'grip'; grip.textContent = '⠿'; grip.setAttribute('aria-hidden', 'true');
  if (it.kind === 'text') {
    const inp = document.createElement('input'); inp.type = 'text'; inp.value = it.text; inp.placeholder = 'Type here'; inp.setAttribute('aria-label', 'Text on page');
    inp.addEventListener('input', () => { it.text = inp.value; });
    const sz = document.createElement('span'); sz.className = 'sz';
    [['A−', -1], ['A+', 1]].forEach(([t, d]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', d > 0 ? 'Bigger text' : 'Smaller text');
      b.addEventListener('click', () => { it.font = Math.min(0.08, Math.max(0.01, it.font * (d > 0 ? 1.15 : 0.87))); place(it); }); sz.append(b); });
    el.append(grip, inp, sz, del); it.focus = () => inp.focus();
  } else {
    const img = document.createElement(it.kind === 'img' ? 'img' : 'span');
    if (it.kind === 'img') { img.src = it.src; img.alt = 'Your signature'; } else img.textContent = '✓';
    const rs = document.createElement('span'); rs.className = 'rs'; rs.setAttribute('aria-hidden', 'true');
    el.append(grip, img, del, rs);
    drag(rs, it, true);
  }
  drag(it.kind === 'text' ? grip : el, it, false);
  pages[it.page].wrap.append(el); items.push(it); place(it); if (it.focus) it.focus();
}

function place(it) {
  const s = it.el.style; s.left = it.x * 100 + '%'; s.top = it.y * 100 + '%'; s.width = it.w * 100 + '%';
  if (it.kind === 'text') { const pw = pages[it.page].wrap.clientWidth; s.fontSize = it.font * pw + 'px'; s.height = ''; }
  else { s.height = it.h * 100 + '%'; if (it.kind === 'check') s.fontSize = it.h * pages[it.page].wrap.clientHeight * 0.9 + 'px'; }
}
window.addEventListener('resize', () => items.forEach(place));

function drag(handle, it, resize) {
  handle.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('input,button') || (!resize && ev.target.classList.contains('rs'))) return;
    ev.preventDefault(); ev.stopPropagation(); handle.setPointerCapture(ev.pointerId);
    const r = pages[it.page].wrap.getBoundingClientRect(), sx = ev.clientX, sy = ev.clientY, o = { ...it };
    const move = (e) => {
      const dx = (e.clientX - sx) / r.width, dy = (e.clientY - sy) / r.height;
      if (resize) { const k = Math.max(0.02, o.w + dx) / o.w; it.w = o.w * k; it.h = o.h * k; }
      else { it.x = Math.min(Math.max(o.x + dx, -0.02), 1 - 0.02); it.y = Math.min(Math.max(o.y + dy, -0.01), 1 - 0.01); }
      place(it);
    };
    const up = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); };
    handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
  });
}

/* ---------- Signature pad ---------- */
const dlg = $('[data-sigdlg]'), pad = $('[data-pad]'), pctx = pad.getContext('2d');
let drawn = false, after = null;
function openPad(cb) {
  after = cb; pctx.clearRect(0, 0, pad.width, pad.height); drawn = false;
  $('[data-remember]').checked = !!localStorage.getItem(SIG_KEY);
  dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
}
(() => {
  let last = null;
  const pos = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height]; };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); last = pos(e); });
  pad.addEventListener('pointermove', (e) => {
    if (!last) return; const p = pos(e);
    pctx.strokeStyle = '#13235b'; pctx.lineWidth = 3.2; pctx.lineCap = pctx.lineJoin = 'round';
    pctx.beginPath(); pctx.moveTo(...last); pctx.lineTo(...p); pctx.stroke(); last = p; drawn = true;
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => pad.addEventListener(t, () => last = null));
})();
$('[data-clear]').addEventListener('click', () => { pctx.clearRect(0, 0, pad.width, pad.height); drawn = false; });
$('[data-cancel]').addEventListener('click', () => dlg.close());
$('[data-use]').addEventListener('click', () => {
  if (!drawn) { pad.classList.add('shake'); setTimeout(() => pad.classList.remove('shake'), 400); return; }
  signature = trim(pad);
  try { if ($('[data-remember]').checked) localStorage.setItem(SIG_KEY, JSON.stringify(signature)); else localStorage.removeItem(SIG_KEY); } catch (e) {}
  dlg.close(); if (after) after();
});
function trim(cv) {
  const { width: w, height: h } = cv, d = cv.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 10) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const pad2 = 6; x0 = Math.max(0, x0 - pad2); y0 = Math.max(0, y0 - pad2); x1 = Math.min(w, x1 + pad2); y1 = Math.min(h, y1 + pad2);
  const out = document.createElement('canvas'); out.width = x1 - x0; out.height = y1 - y0;
  out.getContext('2d').drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return { url: out.toDataURL('image/png'), w: out.width, h: out.height };
}
try { const s = JSON.parse(localStorage.getItem(SIG_KEY)); if (s && s.url) signature = s; } catch (e) {}
// Long-press or double-click the Signature button to draw a new one
$('[data-mode=sign]').addEventListener('dblclick', () => openPad(() => setMode('sign')));

/* ---------- Text as a picture (for letters the standard PDF font can't show) ---------- */
function textImage(text, px) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d'), font = `${px}px Inter, system-ui, sans-serif`;
  ctx.font = font; const w = Math.ceil(ctx.measureText(text).width) + 4;
  cv.width = w; cv.height = Math.ceil(px * 1.3); ctx.font = font; ctx.fillStyle = '#000'; ctx.textBaseline = 'top'; ctx.fillText(text, 2, px * 0.12);
  return cv;
}
const dataUrlBytes = (u) => Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0));

/* ---------- Save ---------- */
$('[data-save]').addEventListener('click', async (ev) => {
  const btn = ev.currentTarget, out = $('[data-saveout]'); btn.disabled = true; const label = btn.textContent; btn.textContent = 'Saving…'; note(out, '');
  try {
    const doc = await PDFLib.PDFDocument.load(bytes);
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    // 1. Form fields
    if (fieldInputs.length) {
      const form = doc.getForm();
      for (const { name, type, el } of fieldInputs) {
        const f = form.getField(name);
        if (type === 'PDFTextField') f.setText(el.value || undefined);
        else if (type === 'PDFCheckBox') el.checked ? f.check() : f.uncheck();
        else if (el.value) f.select(el.value);
      }
      try { form.updateFieldAppearances(font); } catch (e) { throw new Error('One of the form fields has letters the PDF\'s font cannot show. Type that answer as text on the page instead.'); }
      if ($('[data-flatten]').checked) form.flatten();
    }
    // 2. Things placed on pages
    const docPages = doc.getPages(), cache = {};
    for (const it of items) {
      if (it.kind === 'text' && !it.text.trim()) continue;
      const { vp1 } = pages[it.page], pg = docPages[it.page];
      const pt = (fx, fy) => vp1.convertToPdfPoint(fx * vp1.width, fy * vp1.height);
      if (it.kind === 'text') {
        const size = it.font * vp1.width, [x, y] = pt(it.x + 0.004, it.y + it.font * vp1.width / vp1.height * 0.95 + 0.002);
        try { font.encodeText(it.text); pg.drawText(it.text, { x, y, size, font, color: PDFLib.rgb(0, 0, 0) }); }
        catch (e) { // non-Latin text: draw it as a sharp picture instead
          const cv = textImage(it.text, 96), png = await doc.embedPng(dataUrlBytes(cv.toDataURL('image/png')));
          const h = size * 1.3, w = h * cv.width / cv.height, [bx, by] = pt(it.x + 0.004, it.y + h / vp1.height + 0.002);
          pg.drawImage(png, { x: bx, y: by, width: w, height: h });
        }
      } else if (it.kind === 'img') {
        const png = cache[it.src] ||= await doc.embedPng(dataUrlBytes(it.src));
        const [x, y] = pt(it.x, it.y + it.h);
        pg.drawImage(png, { x, y, width: it.w * vp1.width, height: it.h * vp1.height });
      } else if (it.kind === 'check') {
        const [x, y] = pt(it.x, it.y + it.h), s = it.w * vp1.width, t = Math.max(1, s * 0.12);
        pg.drawLine({ start: { x: x + s * 0.15, y: y + s * 0.5 }, end: { x: x + s * 0.4, y: y + s * 0.2 }, thickness: t, color: PDFLib.rgb(0, 0, 0) });
        pg.drawLine({ start: { x: x + s * 0.4, y: y + s * 0.2 }, end: { x: x + s * 0.88, y: y + s * 0.85 }, thickness: t, color: PDFLib.rgb(0, 0, 0) });
      }
    }
    const blob = new Blob([await doc.save()], { type: 'application/pdf' }), name = fileName.replace(/\.pdf$/i, '') + '-signed.pdf';
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.className = 'btn sm'; a.textContent = 'Download ' + name + ' (' + Math.max(1, Math.round(blob.size / 1024)) + ' KB)';
    out.innerHTML = ''; out.append(a); a.click();
  } catch (e) {
    note(out, e && /encrypt/i.test(e.message) ? 'This PDF is locked against changes. Save an unlocked copy from your PDF reader first.' : (e.message || 'Something went wrong while saving.'));
  }
  btn.textContent = label; btn.disabled = false;
});

/* ---------- Choosing a file ---------- */
const take = async (f) => { if (!f) return; if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { note(msg, 'Please choose a PDF file.'); return; } open(await f.arrayBuffer(), f.name); };
pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { take(input.files[0]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));

// A sample form made right here in the browser
$('[data-sample]').addEventListener('click', async () => {
  const doc = await PDFLib.PDFDocument.create(), page = doc.addPage([595.28, 841.89]), form = doc.getForm();
  const bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold), reg = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  page.drawText('Apartment application (sample)', { x: 50, y: 780, size: 20, font: bold });
  page.drawText('A practice form made by Agints on your device.', { x: 50, y: 758, size: 10, font: reg, color: PDFLib.rgb(.4, .4, .4) });
  [['Full name', 'full_name', 700], ['Email', 'email', 650], ['Phone', 'phone', 600], ['Move-in date', 'move_in', 550]].forEach(([l, n, y]) => {
    page.drawText(l, { x: 50, y: y + 22, size: 11, font: reg }); form.createTextField(n).addToPage(page, { x: 50, y, width: 495, height: 20 });
  });
  page.drawText('Pets', { x: 50, y: 512, size: 11, font: reg }); form.createCheckBox('has_pets').addToPage(page, { x: 90, y: 508, width: 14, height: 14 });
  page.drawText('Signature', { x: 50, y: 430, size: 11, font: reg }); page.drawLine({ start: { x: 50, y: 400 }, end: { x: 320, y: 400 }, thickness: 1 });
  page.drawText('Date', { x: 350, y: 430, size: 11, font: reg }); page.drawLine({ start: { x: 350, y: 400 }, end: { x: 545, y: 400 }, thickness: 1 });
  open(await doc.save(), 'sample-application.pdf');
});
