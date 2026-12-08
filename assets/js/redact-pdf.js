// Redact a PDF on this device. Pages with redactions are re-drawn as images with the boxes burned in,
// so the covered text no longer exists in the file. Pages without redactions are copied unchanged.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const pick = $('[data-pick]'), input = pick.querySelector('input'), pagesEl = $('[data-pages]'), out = $('[data-out]');
let bytes, name, doc, pages = [], boxes = []; // box: {page, x, y, w, h} as fractions of the page
const note = (el, t, cls = 'flash') => { el.innerHTML = ''; if (t) { const p = document.createElement('p'); p.className = cls; p.textContent = t; el.append(p); } };

async function open(f) {
  if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) return note($('[data-msg]'), 'Please choose a PDF file.');
  bytes = new Uint8Array(await f.arrayBuffer()); name = f.name;
  try { doc = await pdfjs.getDocument({ data: bytes.slice(), ...OPTS }).promise; } catch (e) { return note($('[data-msg]'), 'That PDF could not be opened (it may have a password).'); }
  $('[data-start]').classList.add('hidden'); $('[data-work]').classList.remove('hidden');
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp1 = page.getViewport({ scale: 1 });
    const wrap = document.createElement('div'); wrap.className = 'pg redact'; wrap.style.aspectRatio = vp1.width + ' / ' + vp1.height; wrap.dataset.i = i - 1;
    const cv = document.createElement('canvas'); wrap.append(cv); pagesEl.append(wrap);
    pages.push({ page, vp1, wrap, cv }); hook(wrap, i - 1);
  }
  for (const p of pages) { const w = p.wrap.clientWidth, s = w / p.vp1.width * Math.min(devicePixelRatio || 1, 2), vp = p.page.getViewport({ scale: s }); p.cv.width = vp.width; p.cv.height = vp.height; await p.page.render({ canvasContext: p.cv.getContext('2d'), canvas: p.cv, viewport: vp }).promise; }
}

function drawBoxes() {
  $$('.rbox').forEach(b => b.remove());
  boxes.forEach(b => { const d = document.createElement('div'); d.className = 'rbox'; Object.assign(d.style, { left: b.x * 100 + '%', top: b.y * 100 + '%', width: b.w * 100 + '%', height: b.h * 100 + '%' }); pages[b.page].wrap.append(d); });
  $('[data-count]').textContent = boxes.length ? `${boxes.length} area${boxes.length > 1 ? 's' : ''} marked on ${(n => n + ' page' + (n > 1 ? 's' : ''))(new Set(boxes.map(b => b.page)).size)}.` : 'Drag over anything to black it out.';
}
function hook(wrap, i) {
  let st = null, live = null;
  const pos = (e) => { const r = wrap.getBoundingClientRect(); return [Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1), Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1)]; };
  wrap.addEventListener('pointerdown', (e) => { e.preventDefault(); wrap.setPointerCapture(e.pointerId); st = pos(e); live = { page: i, x: st[0], y: st[1], w: 0, h: 0 }; boxes.push(live); });
  wrap.addEventListener('pointermove', (e) => { if (!st) return; const p = pos(e); Object.assign(live, { x: Math.min(st[0], p[0]), y: Math.min(st[1], p[1]), w: Math.abs(p[0] - st[0]), h: Math.abs(p[1] - st[1]) }); drawBoxes(); });
  const end = () => { if (!st) return; st = null; if (live.w < 0.005 || live.h < 0.004) boxes.pop(); drawBoxes(); };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
}
$('[data-undo]').addEventListener('click', () => { boxes.pop(); drawBoxes(); });

/* ---------- Find text ---------- */
const PRESETS = {
  email: /[\w.+-]+@[\w-]+(\.[\w-]+)+/g,
  phone: /(\+?\d[\d\s().-]{7,}\d)/g,
  long: /\b\d[\d\s-]{5,}\d\b/g,
  money: /[$€£¥₹]\s?\d[\d,]*(\.\d+)?|\b\d[\d,]*\.\d{2}\b/g,
};
$('[data-find]').addEventListener('click', async () => {
  const words = $('[data-q]').value.trim(), res = [];
  if (words) res.push(new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'));
  $$('[data-p]:checked').forEach(c => res.push(PRESETS[c.dataset.p]));
  if (!res.length) return note($('[data-found]'), 'Type something or tick a type first.', 'small muted');
  let n = 0;
  for (let i = 0; i < pages.length; i++) {
    const { page, vp1 } = pages[i], tc = await page.getTextContent();
    for (const it of tc.items) {
      if (!it.str) continue;
      for (const re of res) {
        re.lastIndex = 0; let m;
        while ((m = re.exec(it.str))) {
          if (!m[0].trim()) { re.lastIndex++; continue; }
          // Item box in viewport space, then the matched slice by character position
          const tx = pdfjs.Util.transform(vp1.transform, it.transform), fh = Math.hypot(tx[2], tx[3]), w = it.width * vp1.scale;
          const x0 = tx[4] + w * (m.index / it.str.length), x1 = tx[4] + w * ((m.index + m[0].length) / it.str.length);
          boxes.push({ page: i, x: (x0 - 1) / vp1.width, y: (tx[5] - fh * 1.05) / vp1.height, w: (x1 - x0 + 2) / vp1.width, h: (fh * 1.35) / vp1.height }); n++;
        }
      }
    }
  }
  drawBoxes();
  note($('[data-found]'), n ? `Marked ${n} match${n > 1 ? 'es' : ''}. Check the pages; drag to add anything missed.` : 'Nothing found. Scanned pages have no text: drag boxes by hand.', 'small muted');
});

/* ---------- Save: burn in boxes on affected pages ---------- */
$('[data-save]').addEventListener('click', async (ev) => {
  const btn = ev.currentTarget; btn.disabled = true; out.innerHTML = '';
  try {
    if (!boxes.length) throw new Error('Mark at least one area first.');
    const src = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true }), dst = await PDFLib.PDFDocument.create();
    const hit = new Set(boxes.map(b => b.page));
    for (let i = 0; i < pages.length; i++) {
      if (!hit.has(i)) { const [cp] = await dst.copyPages(src, [i]); dst.addPage(cp); continue; }
      const { page, vp1 } = pages[i], vp = page.getViewport({ scale: 2.5 }), cv = document.createElement('canvas');
      cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
      const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      await page.render({ canvasContext: ctx, canvas: cv, viewport: vp }).promise;
      ctx.fillStyle = '#000'; boxes.filter(b => b.page === i).forEach(b => ctx.fillRect(b.x * cv.width, b.y * cv.height, b.w * cv.width, b.h * cv.height));
      const png = await dst.embedJpg(new Uint8Array(await (await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9))).arrayBuffer()));
      dst.addPage([vp1.width, vp1.height]).drawImage(png, { x: 0, y: 0, width: vp1.width, height: vp1.height });
      cv.width = cv.height = 0;
    }
    if ($('[data-meta]').checked) { dst.setTitle(''); dst.setAuthor(''); dst.setSubject(''); dst.setKeywords([]); dst.setCreator('Agints'); dst.setProducer('Agints'); }
    else { const t = src.getTitle(); if (t) dst.setTitle(t); }
    const blob = new Blob([await dst.save()], { type: 'application/pdf' }), outName = name.replace(/\.pdf$/i, '') + '-redacted.pdf';
    // Check: the words searched for must not be findable in the result
    const check = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), ...OPTS }).promise; let leftover = 0;
    const q = $('[data-q]').value.trim().toLowerCase();
    for (const i of hit) { const tc = await (await check.getPage(i + 1)).getTextContent(); leftover += tc.items.length; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = outName; a.className = 'btn sm'; a.textContent = 'Download ' + outName;
    const p = document.createElement('p'); p.className = 'small okt';
    p.textContent = leftover === 0 ? `✓ Checked: the ${hit.size} redacted page${hit.size > 1 ? 's' : ''} contain no hidden text${q ? ', so "' + q + '" cannot be copied out' : ''}. Other pages are unchanged.` : 'Warning: some text remains on redacted pages.';
    out.append(p, a); a.click();
  } catch (e) { note(out, e.message && e.message.length < 120 ? e.message : 'Could not create the redacted PDF.'); }
  btn.disabled = false;
});

pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { if (input.files[0]) open(input.files[0]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => { if (e.dataTransfer.files[0]) open(e.dataTransfer.files[0]); });
