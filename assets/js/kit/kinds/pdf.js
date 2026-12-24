// PDF tools. pdf-lib (edit) and pdf.js (read and draw) run inside the browser; files never leave the device.
import { zip } from './zip.js';
const LANG = document.documentElement.lang || 'en';
let libP = null, jsP = null;
const lib = () => libP ??= new Promise((ok, no) => { if (window.PDFLib) return ok(window.PDFLib); const s = document.createElement('script'); s.src = '/assets/vendor/pdf-lib.min.js'; s.onload = () => ok(window.PDFLib); s.onerror = no; document.head.append(s); });
const pdfjs = () => jsP ??= import('/assets/vendor/pdfjs/pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs'; return m; });
const JSOPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };
const size = (n) => n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(2) + ' MB';
const base = (f) => (f && f.name ? f.name.replace(/\.pdf$/i, '') : 'document');
const MM = 72 / 25.4;
const PAPER = { a4: [595.28, 841.89], letter: [612, 792], legal: [612, 1008], a5: [419.53, 595.28], a3: [841.89, 1190.55] };
const need = (f, T) => !f ? { note: T('Choose a PDF, or drop it here.') } : null;

async function open(file, T) {
  const L = await lib(), bytes = new Uint8Array(await file.arrayBuffer());
  try {
    const doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    if (doc.isEncrypted) return { error: T('This PDF has a password. Remove it first with Unlock PDF, then try again.') };
    return { doc, bytes, L };
  } catch (e) { return { error: T('This file could not be read as a PDF.') }; }
}
// "1-3, 5, 8-" → zero-based page indexes, in the order written
function ranges(str, total) {
  const out = []; const s = String(str || '').trim(); if (!s) return null;
  for (const part of s.split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*[-–]\s*(\d*)$/);
    if (m) { const a = m[1] ? +m[1] : 1, b = m[2] ? +m[2] : total; for (let i = Math.max(1, a); i <= Math.min(total, b); i++) out.push(i - 1); }
    else if (/^\d+$/.test(part)) { const n = +part; if (n >= 1 && n <= total) out.push(n - 1); }
    else return false;
  }
  return out;
}
const badRange = (T) => ({ error: T('Write pages like 1-3, 5, 8- (8- means from page 8 to the end).') });
// pdf-lib writes every object it loaded, even unlinked ones. Drop those so removed data really goes.
function prune(L, doc) {
  const ctx = doc.context, seen = new Set(), stack = [];
  const visit = (o) => { if (!o) return; if (o instanceof L.PDFRef) { if (seen.has(o)) return; seen.add(o); stack.push(ctx.lookup(o)); } else stack.push(o); };
  const t = ctx.trailerInfo; [t.Root, t.Info, t.Encrypt].forEach(visit);
  while (stack.length) {
    const o = stack.pop();
    if (o instanceof L.PDFDict) for (const [, v] of o.entries()) visit(v);
    else if (o instanceof L.PDFArray) o.asArray().forEach(visit);
    else if (o instanceof L.PDFStream) visit(o.dict);
  }
  for (const [ref] of ctx.enumerateIndirectObjects()) if (!seen.has(ref)) ctx.delete(ref);
}
async function result(doc, name, T, extra = []) {
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  return { blob, name, stats: [[T('Pages'), doc.getPageCount()], [T('File size'), size(blob.size)], ...extra], note: T('Press Download to save it.') };
}
async function copyPages(L, src, idx) { const out = await L.PDFDocument.create(); const pages = await out.copyPages(src, idx); pages.forEach(p => out.addPage(p)); return out; }
async function readText(file, T, onPage) {
  const js = await pdfjs(); let doc;
  try { doc = await js.getDocument({ data: new Uint8Array(await file.arrayBuffer()), ...JSOPTS }).promise; } catch (e) { throw new Error(e && e.name === 'PasswordException' ? T('This PDF has a password. Remove it first with Unlock PDF, then try again.') : T('This file could not be read as a PDF.')); }
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    let t = ''; for (const it of tc.items) { t += it.str; if (it.hasEOL) t += '\n'; else if (it.str && !/\s$/.test(it.str)) t += ' '; }
    pages.push(t.replace(/[ \t]+\n/g, '\n').replace(/ {2,}/g, ' ').trim());
    if (onPage) onPage(i, doc.numPages);
  }
  return pages;
}
const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu) || []).length;

export default {
  async merge(_, o, T) {
    let files = (o.files || []).slice(); if (files.length < 2) return { note: T('Choose two or more PDFs. You can pick several at once.') };
    if (o.order === 'name') files.sort((a, b) => a.name.localeCompare(b.name, LANG, { numeric: true }));
    const L = await lib(), out = await L.PDFDocument.create(), list = [];
    for (const f of files) {
      const r = await open(f, T); if (r.error) return { error: f.name + ': ' + r.error };
      (await out.copyPages(r.doc, r.doc.getPageIndices())).forEach(p => out.addPage(p));
      list.push(f.name + ' (' + r.doc.getPageCount() + ')');
    }
    const name = (o.name || 'merged.pdf').replace(/[\\/:*?"<>|]/g, '').replace(/(\.pdf)?$/i, '.pdf');
    const r = await result(out, name, T, [[T('Files'), files.length]]); r.note = list.join(' + ') + '. ' + r.note; return r;
  },
  async split(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const total = r.doc.getPageCount(), groups = [];
    if (o.mode === 'each') for (let i = 0; i < total; i++) groups.push([i]);
    else if (o.mode === 'n') { const k = Math.max(1, Math.round(Number(o.n) || 1)); for (let i = 0; i < total; i += k) groups.push(Array.from({ length: Math.min(k, total - i) }, (_, j) => i + j)); }
    else { for (const part of String(o.pages || '').split(',')) { const g = ranges(part, total); if (g === false) return badRange(T); if (g && g.length) groups.push(g); } }
    if (!groups.length) return badRange(T);
    const files = [];
    for (const [gi, g] of groups.entries()) { const d = await copyPages(r.L, r.doc, g); files.push({ name: base(o.file) + '-' + (g.length === 1 ? 'page-' + (g[0] + 1) : (g[0] + 1) + '-' + (g[g.length - 1] + 1)) + '.pdf', blob: new Blob([await d.save()], { type: 'application/pdf' }) }); }
    const blob = await zip(files);
    return { blob, name: base(o.file) + '-split.zip', stats: [[T('Files'), files.length], [T('Pages'), total], [T('File size'), size(blob.size)]], note: T('Press Download for a ZIP with every part.') };
  },
  async extract(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const idx = ranges(o.pages, r.doc.getPageCount()); if (!idx || !idx.length) return badRange(T);
    return result(await copyPages(r.L, r.doc, idx), base(o.file) + '-pages.pdf', T);
  },
  async remove(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const total = r.doc.getPageCount(), del = ranges(o.pages, total); if (!del || !del.length) return badRange(T);
    const keep = r.doc.getPageIndices().filter(i => !del.includes(i)); if (!keep.length) return { error: T('That would delete every page.') };
    return result(await copyPages(r.L, r.doc, keep), base(o.file) + '-edited.pdf', T, [[T('Pages removed'), total - keep.length]]);
  },
  async rotate(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const pages = r.doc.getPages(), sel = String(o.pages || '').trim() ? ranges(o.pages, pages.length) : pages.map((_, i) => i); if (!sel || !sel.length) return badRange(T);
    sel.forEach(i => pages[i].setRotation(r.L.degrees((pages[i].getRotation().angle + Number(o.deg)) % 360)));
    return result(r.doc, base(o.file) + '-rotated.pdf', T, [[T('Pages turned'), new Set(sel).size]]);
  },
  async reverse(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    return result(await copyPages(r.L, r.doc, r.doc.getPageIndices().reverse()), base(o.file) + '-reversed.pdf', T);
  },
  async interleave(_, o, T) {
    if (!o.a || !o.b) return { note: T('Choose the PDF with the front sides and the PDF with the back sides.') };
    const a = await open(o.a, T); if (a.error) return a; const b = await open(o.b, T); if (b.error) return b;
    const L = a.L, out = await L.PDFDocument.create(), fa = await out.copyPages(a.doc, a.doc.getPageIndices()), bi = b.doc.getPageIndices(); if (o.rev) bi.reverse();
    const fb = await out.copyPages(b.doc, bi);
    for (let i = 0; i < Math.max(fa.length, fb.length); i++) { if (fa[i]) out.addPage(fa[i]); if (fb[i]) out.addPage(fb[i]); }
    const res = await result(out, base(o.a) + '-combined.pdf', T);
    if (fa.length !== fb.length) res.note = T('The two files have a different number of pages; the extra pages were added at the end.') + ' ' + res.note;
    return res;
  },
  async blank(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const pages = r.doc.getPages(), k = Math.max(1, Math.min(50, Math.round(Number(o.n) || 1)));
    const sz = (p) => { const { width, height } = p.getSize(); return [width, height]; };
    if (o.every) { for (let i = pages.length - 1; i >= 0; i--) for (let j = 0; j < k; j++) r.doc.insertPage(i + 1, sz(pages[i])); }
    else { const at = Math.max(0, Math.min(pages.length, Math.round(Number(o.after) || 0))); const ref = pages[Math.max(0, at - 1)] || pages[0]; for (let j = 0; j < k; j++) r.doc.insertPage(at, sz(ref)); }
    return result(r.doc, base(o.file) + '-with-blanks.pdf', T);
  },
  async crop(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const pages = r.doc.getPages(), sel = String(o.pages || '').trim() ? ranges(o.pages, pages.length) : pages.map((_, i) => i); if (!sel || !sel.length) return badRange(T);
    const [t, b, l, rt] = [o.top, o.bottom, o.left, o.right].map(v => Math.max(0, Number(v) || 0) * MM);
    for (const i of sel) {
      const p = pages[i], box = p.getCropBox ? p.getCropBox() : p.getMediaBox(), w = box.width - l - rt, h = box.height - t - b;
      if (w < 20 || h < 20) return { error: T('The margins are bigger than the page.') };
      p.setCropBox(box.x + l, box.y + b, w, h);
    }
    return result(r.doc, base(o.file) + '-cropped.pdf', T);
  },
  async resize(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const [W, H] = PAPER[o.size] || PAPER.a4, m = Math.max(0, Number(o.margin) || 0) * MM, L = r.L, out = await L.PDFDocument.create();
    const emb = await out.embedPages(r.doc.getPages());
    r.doc.getPages().forEach((p, i) => {
      const { width, height } = p.getSize(), landscape = width > height, pw = landscape ? H : W, ph = landscape ? W : H;
      const k = Math.min((pw - 2 * m) / width, (ph - 2 * m) / height), page = out.addPage([pw, ph]);
      page.drawPage(emb[i], { x: (pw - width * k) / 2, y: (ph - height * k) / 2, width: width * k, height: height * k });
    });
    return result(out, base(o.file) + '-' + o.size + '.pdf', T);
  },
  async nup(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const per = Number(o.n) === 4 ? 4 : 2, [A, B] = PAPER[o.size] || PAPER.a4, L = r.L, out = await L.PDFDocument.create(), emb = await out.embedPages(r.doc.getPages());
    const [W, H] = per === 2 ? [B, A] : [A, B], cols = 2, rows = per === 2 ? 1 : 2, cw = W / cols, ch = H / rows, pad = 10;
    for (let i = 0; i < emb.length; i += per) {
      const sheet = out.addPage([W, H]);
      for (let j = 0; j < per && i + j < emb.length; j++) {
        const e = emb[i + j], k = Math.min((cw - 2 * pad) / e.width, (ch - 2 * pad) / e.height), c = j % cols, rr = Math.floor(j / cols);
        sheet.drawPage(e, { x: c * cw + (cw - e.width * k) / 2, y: H - (rr + 1) * ch + (ch - e.height * k) / 2, width: e.width * k, height: e.height * k });
      }
    }
    return result(out, base(o.file) + '-' + per + '-up.pdf', T, [[T('Sheets'), out.getPageCount()]]);
  },
  async flatten(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    let fields = 0; try { const f = r.doc.getForm(); fields = f.getFields().length; if (fields) f.flatten(); } catch (e) { return { error: T('This form could not be flattened.') }; }
    if (!fields) return { note: T('This PDF has no form fields to flatten.') };
    return result(r.doc, base(o.file) + '-flat.pdf', T, [[T('Fields flattened'), fields]]);
  },
  async gray(_, o, T) {
    const n = need(o.file, T); if (n) return n;
    const js = await pdfjs(), L = await lib(); let src;
    try { src = await js.getDocument({ data: new Uint8Array(await o.file.arrayBuffer()), ...JSOPTS }).promise; } catch (e) { return { error: T('This file could not be read as a PDF.') }; }
    const out = await L.PDFDocument.create(), k = Number(o.dpi || 150) / 72;
    for (let i = 1; i <= src.numPages; i++) {
      const p = await src.getPage(i), vp = p.getViewport({ scale: k }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await p.render({ canvasContext: x, viewport: vp }).promise;
      const d = x.getImageData(0, 0, c.width, c.height), px = d.data; for (let j = 0; j < px.length; j += 4) { const y = 0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]; px[j] = px[j + 1] = px[j + 2] = y; } x.putImageData(d, 0, 0);
      const jpg = await out.embedJpg(await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.82))).arrayBuffer());
      const v1 = p.getViewport({ scale: 1 }); out.addPage([v1.width, v1.height]).drawImage(jpg, { x: 0, y: 0, width: v1.width, height: v1.height });
    }
    const res = await result(out, base(o.file) + '-bw.pdf', T); res.note = T('Pages are now pictures, so the text can no longer be selected.') + ' ' + res.note; return res;
  },
  async stamp(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const text = String(o.text || '').replace(/[^\x20-\x7E -ÿ]/g, '');
    if (!text.trim()) return { error: T('Use Latin letters, numbers and common symbols for this text.') };
    const font = await r.doc.embedFont(r.L.StandardFonts.Helvetica), sz = Math.max(4, Math.min(48, Number(o.size) || 10));
    for (const p of r.doc.getPages()) {
      const { width, height } = p.getSize(), w = font.widthOfTextAtSize(text, sz), mg = 10 * MM;
      const x = o.align === 'l' ? mg : o.align === 'r' ? width - mg - w : (width - w) / 2, y = o.pos === 't' ? height - mg - sz : mg;
      p.drawText(text, { x, y, size: sz, font, color: r.L.rgb(0.25, 0.25, 0.28) });
    }
    return result(r.doc, base(o.file) + '-stamped.pdf', T);
  },
  async info(_, o, T) {
    const n = need(o.file, T); if (n) return n;
    const L = await lib(), bytes = new Uint8Array(await o.file.arrayBuffer());
    let doc; try { doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }); } catch (e) { return { error: T('This file could not be read as a PDF.') }; }
    const pages = doc.getPages(), sizes = {};
    pages.forEach(p => { const { width, height } = p.getSize(); const k = Math.round(width / MM) + ' × ' + Math.round(height / MM) + ' mm'; sizes[k] = (sizes[k] || 0) + 1; });
    const named = (k) => { for (const [n2, [w, h]] of Object.entries(PAPER)) { const a = Math.round(w / MM) + ' × ' + Math.round(h / MM) + ' mm', b = Math.round(h / MM) + ' × ' + Math.round(w / MM) + ' mm'; if (k === a || k === b) return k + ' (' + n2.toUpperCase().replace('LETTER', 'Letter').replace('LEGAL', 'Legal') + ')'; } return k; };
    const head = new TextDecoder('latin1').decode(bytes.slice(0, 1024)), ver = (head.match(/%PDF-(\d\.\d)/) || [])[1] || '—';
    const d = (x) => { try { return x ? x.toLocaleString(LANG) : '—'; } catch (e) { return '—'; } };
    let fields = 0; try { fields = doc.getForm().getFields().length; } catch (e) {}
    return { stats: [[T('Pages'), pages.length], [T('File size'), size(o.file.size)], [T('Page size'), Object.entries(sizes).map(([k, c]) => named(k) + (Object.keys(sizes).length > 1 ? ' ×' + c : '')).join(', ')], [T('Title'), doc.getTitle() || '—'], [T('Author'), doc.getAuthor() || '—'], [T('Made with'), [doc.getCreator(), doc.getProducer()].filter(Boolean).join(' / ') || '—'], [T('Created'), d(doc.getCreationDate())], [T('Changed'), d(doc.getModificationDate())], [T('Password'), doc.isEncrypted ? T('Yes') : T('No')], [T('Form fields'), fields], ['PDF', ver]] };
  },
  async meta(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    if (o.title) r.doc.setTitle(o.title); if (o.author) r.doc.setAuthor(o.author); if (o.subject) r.doc.setSubject(o.subject);
    if (o.keywords) r.doc.setKeywords(String(o.keywords).split(',').map(s => s.trim()).filter(Boolean));
    r.doc.setModificationDate(new Date());
    return result(r.doc, o.file.name, T, [[T('Title'), r.doc.getTitle() || '—'], [T('Author'), r.doc.getAuthor() || '—']]);
  },
  async strip(_, o, T) {
    const n = need(o.file, T); if (n) return n; const r = await open(o.file, T); if (r.error) return r;
    const before = [r.doc.getTitle(), r.doc.getAuthor(), r.doc.getSubject(), r.doc.getKeywords(), r.doc.getCreator(), r.doc.getProducer()].filter(Boolean).length;
    ['setTitle', 'setAuthor', 'setSubject', 'setCreator', 'setProducer'].forEach(m => r.doc[m](''));
    r.doc.setKeywords([]); const epoch = new Date(0); r.doc.setCreationDate(epoch); r.doc.setModificationDate(epoch);
    const META = r.L.PDFName.of('Metadata'), PIECE = r.L.PDFName.of('PieceInfo');
    r.doc.catalog.delete(META); r.doc.catalog.delete(PIECE); r.doc.getPages().forEach(p => { p.node.delete(META); p.node.delete(PIECE); });
    prune(r.L, r.doc);
    return result(r.doc, base(o.file) + '-clean.pdf', T, [[T('Details removed'), before + 2]]);
  },
  async text(_, o, T) {
    const n = need(o.file, T); if (n) return n;
    let pages; try { pages = await readText(o.file, T); } catch (e) { return { error: e.message }; }
    const out = pages.map((t, i) => (o.marks ? '--- ' + T('Page') + ' ' + (i + 1) + ' ---\n' : '') + t).join('\n\n');
    if (!out.replace(/---.*---/g, '').trim()) return { error: T('No text was found. This may be a scanned PDF; try Image to text (OCR).') };
    return out;
  },
  async png(_, o, T) {
    const n = need(o.file, T); if (n) return n;
    const js = await pdfjs(); let src;
    try { src = await js.getDocument({ data: new Uint8Array(await o.file.arrayBuffer()), ...JSOPTS }).promise; } catch (e) { return { error: T('This file could not be read as a PDF.') }; }
    const sel = String(o.pages || '').trim() ? ranges(o.pages, src.numPages) : Array.from({ length: src.numPages }, (_, i) => i); if (!sel || !sel.length) return badRange(T);
    const k = Number(o.dpi || 150) / 72, files = [];
    for (const i of sel) {
      const p = await src.getPage(i + 1), vp = p.getViewport({ scale: k }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      files.push({ name: base(o.file) + '-page-' + (i + 1) + '.png', blob: await new Promise(ok => c.toBlob(ok, 'image/png')) });
    }
    if (files.length === 1) return { blob: files[0].blob, name: files[0].name, stats: [[T('Pages'), 1], [T('File size'), size(files[0].blob.size)]], note: T('Press Download to save it.') };
    const blob = await zip(files);
    return { blob, name: base(o.file) + '-png.zip', stats: [[T('Pages'), files.length], [T('File size'), size(blob.size)]], note: T('Press Download for a ZIP with every page.') };
  },
  async words(_, o, T) {
    const n = need(o.file, T); if (n) return n;
    let pages; try { pages = await readText(o.file, T); } catch (e) { return { error: e.message }; }
    const all = pages.join('\n'), w = words(all);
    if (!w) return { error: T('No text was found. This may be a scanned PDF; try Image to text (OCR).') };
    const per = pages.map(words), most = per.indexOf(Math.max(...per));
    return { stats: [[T('Words'), w.toLocaleString(LANG)], [T('Characters'), all.replace(/\s/g, '').length.toLocaleString(LANG)], [T('Pages'), pages.length], [T('Average words per page'), Math.round(w / pages.length).toLocaleString(LANG)], [T('Longest page'), (most + 1) + ' (' + per[most] + ')']] };
  },
  async search(_, o, T) {
    const n = need(o.file, T); if (n) return n;
    const q = String(o.q || '').trim(); if (!q) return { note: T('Type a word or phrase to find.') };
    let pages; try { pages = await readText(o.file, T); } catch (e) { return { error: e.message }; }
    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = new RegExp(esc, o.ci ? 'gi' : 'g'), rows = [];
    pages.forEach((t, i) => { const flat = t.replace(/\s+/g, ' '); let m; re.lastIndex = 0; while ((m = re.exec(flat)) && rows.length < 500) { rows.push([i + 1, '…' + flat.slice(Math.max(0, m.index - 40), m.index + q.length + 40) + '…']); } });
    return { table: { head: [T('Page'), T('Found')], rows }, note: rows.length + ' ' + T('matches') };
  },
};
export { lib, pdfjs, JSOPTS, open, ranges, result, copyPages, readText, base, size, need, MM, PAPER };
