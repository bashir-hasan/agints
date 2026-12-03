// Page numbers & watermark: drawn onto the PDF with pdf-lib in your browser. Nothing is uploaded.
import { kb, dropzone, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), run = $('[data-run]'), out = $('[data-out]');
let bytes = null, base = 'document';
const sync = () => { $('[data-nbox]').hidden = !$('[data-on-num]').checked; $('[data-wbox]').hidden = !$('[data-on-wm]').checked; };
['[data-on-num]', '[data-on-wm]'].forEach(s => $(s).addEventListener('change', sync)); sync();
$('[data-op]').addEventListener('input', () => { $('[data-opv]').textContent = $('[data-op]').value + '%'; });

dropzone($('[data-pick]'), async ([f]) => {
  if (!f) return; out.replaceChildren(); bytes = null; run.disabled = true;
  try {
    const b = new Uint8Array(await f.arrayBuffer()), d = await PDFLib.PDFDocument.load(b);
    bytes = b; base = f.name.replace(/\.pdf$/i, ''); msg.textContent = `${f.name} · ${kb(f.size)} · ${d.getPageCount()} pages`; run.disabled = false;
  } catch (e) { msg.textContent = /encrypt/i.test(String(e)) ? 'This PDF is password-protected, so it can\'t be changed here.' : 'This file could not be opened as a PDF.'; }
});
const hex = (h) => { const n = parseInt(h.slice(1), 16); return PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

run.addEventListener('click', async () => {
  if (!bytes || !window.agintsAllow()) return;
  const doNum = $('[data-on-num]').checked, doWm = $('[data-on-wm]').checked;
  if (!doNum && !doWm) { msg.textContent = 'Choose page numbers, a watermark, or both.'; return; }
  run.disabled = true; out.replaceChildren();
  try {
    const pdf = await PDFLib.PDFDocument.load(bytes), font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica), bold = await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const pages = pdf.getPages(), total = pages.length, start = Math.max(0, parseInt($('[data-start]').value, 10) || 1), skip = $('[data-skip]').checked;
    const fmt = $('[data-fmt]').value, pos = $('[data-pos]').value, fs = +$('[data-fs]').value;
    const text = $('[data-wtext]').value.trim(), wfs = +$('[data-wfs]').value, op = +$('[data-op]').value / 100, color = hex($('[data-wcol]').value), tile = $('[data-wlayout]').value === 'tile';
    if (doWm && !text) throw new Error('wm');
    pages.forEach((page, i) => {
      const { width: W, height: H } = page.getSize();
      if (doWm) {
        const tw = bold.widthOfTextAtSize(text, wfs), ang = $('[data-wrot]').checked ? Math.atan2(H, W) : 0, deg = ang * 180 / Math.PI;
        const put = (cx, cy) => page.drawText(text, { x: cx - Math.cos(ang) * tw / 2 + Math.sin(ang) * wfs / 3, y: cy - Math.sin(ang) * tw / 2 - Math.cos(ang) * wfs / 3, size: wfs, font: bold, color, opacity: op, rotate: PDFLib.degrees(deg) });
        if (tile) { const sx = tw * 0.9 + 60, sy = wfs * 4; for (let y = sy / 2; y < H + sy; y += sy) for (let x = ((y / sy) % 2 ? sx / 2 : 0); x < W + sx; x += sx) put(x, y); }
        else put(W / 2, H / 2);
      }
      if (doNum && !(skip && i === 0)) {
        const n = start + i - (skip ? 1 : 0), all = start + total - 1 - (skip ? 1 : 0);
        const label = fmt === 'of' ? `Page ${n} of ${all}` : fmt === 'slash' ? `${n} / ${all}` : fmt === 'page' ? `Page ${n}` : String(n);
        const tw = font.widthOfTextAtSize(label, fs), m = 28;
        const x = pos.endsWith('left') ? m : pos.endsWith('right') ? W - m - tw : (W - tw) / 2, y = pos.startsWith('top') ? H - m - fs : m;
        page.drawText(label, { x, y, size: fs, font, color: PDFLib.rgb(0.1, 0.1, 0.12) });
      }
    });
    const blob = new Blob([await pdf.save()], { type: 'application/pdf' }), a = saveLink(blob, base + (doNum && doWm ? '-numbered-watermarked' : doNum ? '-numbered' : '-watermarked') + '.pdf');
    a.classList.add('coral'); out.append(a); msg.textContent = `Done: ${total} pages, ${kb(blob.size)}.`; a.click();
  } catch (e) {
    msg.textContent = e.message === 'wm' ? 'Type the watermark text first.' : /cannot encode|WinAnsi/i.test(String(e)) ? 'The watermark can only use Latin letters, numbers and common symbols for now.' : 'Something went wrong while changing this PDF.';
  }
  run.disabled = false;
});
