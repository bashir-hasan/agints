// More PDF tools, built on the same pdf-lib and pdf.js helpers. Files never leave the device.
const V = new URL(import.meta.url).search;
let P = null; const pdf = async () => P ??= await import('./pdf.js' + V);
const LANG = document.documentElement.lang || 'en';
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const num = (v, d, a, b) => { const n = Number(v); return isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
const fmt = (n) => Number(n).toLocaleString(LANG);
async function render(js, src, i, scale) { const page = await src.getPage(i), vp = page.getViewport({ scale }), c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await page.render({ canvasContext: x, viewport: vp }).promise; return c; }
async function jsdoc(H, file, T) { const js = await H.pdfjs(); try { return [js, await js.getDocument({ data: new Uint8Array(await file.arrayBuffer()), ...H.JSOPTS }).promise]; } catch (e) { throw new Error(T('This file could not be read as a PDF.')); } }
const hex = (h, L) => { h = String(h || '#000').replace('#', ''); return L.rgb(parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255); };

export default {
  async oddeven(_, o, T) {
    const H = await pdf(), n = H.need(o.file, T); if (n) return n; const r = await H.open(o.file, T); if (r.error) return r;
    const idx = r.doc.getPageIndices().filter(i => o.which === 'odd' ? i % 2 === 0 : i % 2 === 1); if (!idx.length) return { error: T('There are no such pages in this PDF.') };
    return H.result(await H.copyPages(r.L, r.doc, idx), H.base(o.file) + '-' + o.which + '.pdf', T);
  },
  async duplicate(_, o, T) {
    const H = await pdf(), n = H.need(o.file, T); if (n) return n; const r = await H.open(o.file, T); if (r.error) return r;
    const total = r.doc.getPageCount(), pick = H.ranges(o.pages, total); if (pick === false) return { error: T('Write pages like 1-3, 5, 8-') };
    const k = num(o.times, 2, 2, 20), set = new Set(pick || r.doc.getPageIndices()), idx = [];
    if (o.how === 'whole') { for (let t = 0; t < k; t++) idx.push(...r.doc.getPageIndices()); } else r.doc.getPageIndices().forEach(i => { for (let t = 0; t < (set.has(i) ? k : 1); t++) idx.push(i); });
    return H.result(await H.copyPages(r.L, r.doc, idx), H.base(o.file) + '-copies.pdf', T);
  },
  async insert(_, o, T) {
    const H = await pdf(); if (!o.file || !o.ins) return { note: T('Choose the main PDF and the PDF to insert.') };
    const a = await H.open(o.file, T); if (a.error) return a; const b = await H.open(o.ins, T); if (b.error) return b;
    const total = a.doc.getPageCount(), after = Math.round(num(o.after, total, 0, total)), out = await a.L.PDFDocument.create();
    const A = await out.copyPages(a.doc, a.doc.getPageIndices()), B = await out.copyPages(b.doc, b.doc.getPageIndices());
    A.slice(0, after).forEach(p => out.addPage(p)); B.forEach(p => out.addPage(p)); A.slice(after).forEach(p => out.addPage(p));
    return H.result(out, H.base(o.file) + '-inserted.pdf', T, [[T('Inserted after page'), after]]);
  },
  async margins(_, o, T) {
    const H = await pdf(), n = H.need(o.file, T); if (n) return n; const r = await H.open(o.file, T); if (r.error) return r;
    const m = num(o.mm, 15, 0, 200) * H.MM, inner = num(o.binding, 0, 0, 100) * H.MM;
    r.doc.getPages().forEach((p, i) => { const { width, height } = p.getSize(), left = m + (o.mirror && i % 2 ? 0 : inner), right = m + (o.mirror && i % 2 ? inner : 0); p.setSize(width + left + right, height + m * 2); p.translateContent(left, m); });
    return H.result(r.doc, H.base(o.file) + '-margins.pdf', T);
  },
  async booklet(_, o, T) {
    const H = await pdf(), n = H.need(o.file, T); if (n) return n; const r = await H.open(o.file, T); if (r.error) return r;
    const L = r.L, total = r.doc.getPageCount(), N = Math.ceil(total / 4) * 4, out = await L.PDFDocument.create(), emb = await out.embedPages(r.doc.getPages());
    const first = r.doc.getPage(0).getSize(), [pw, ph] = o.paper === 'same' ? [first.width * 2, first.height] : [H.PAPER[o.paper][1], H.PAPER[o.paper][0]];
    const order = []; for (let s = 0; s < N / 2; s += 2) { order.push([N - 1 - s, s]); order.push([s + 1, N - 2 - s]); }
    for (const [l, rr] of order) { const pg = out.addPage([pw, ph]); [[l, 0], [rr, pw / 2]].forEach(([i, x0]) => { if (i >= total) return; const e = emb[i], k = Math.min(pw / 2 / e.width, ph / e.height), w = e.width * k, h = e.height * k; pg.drawPage(e, { x: x0 + (pw / 2 - w) / 2, y: (ph - h) / 2, width: w, height: h }); }); }
    return H.result(out, H.base(o.file) + '-booklet.pdf', T, [[T('Sheets to print (both sides)'), N / 4]]);
  },
  async blanks(_, o, T) {
    const H = await pdf(), n = H.need(o.file, T); if (n) return n; const r = await H.open(o.file, T); if (r.error) return r;
    let js, src; try { [js, src] = await jsdoc(H, o.file, T); } catch (e) { return { error: e.message }; }
    const keep = [], gone = [], tol = num(o.tol, 99.5, 90, 100) / 100;
    for (let i = 1; i <= src.numPages; i++) { const c = await render(js, src, i, 0.4), p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let k = 0; k < p.length; k += 4) if (p[k] < 200 || p[k + 1] < 200 || p[k + 2] < 200) ink++; (1 - ink / (p.length / 4) >= tol ? gone : keep).push(i - 1); }
    if (!gone.length) return { note: '✓ ' + T('No blank pages found.') };
    if (!keep.length) return { error: T('Every page looks blank.') };
    return H.result(await H.copyPages(r.L, r.doc, keep), H.base(o.file) + '-no-blanks.pdf', T, [[T('Blank pages removed'), gone.map(i => i + 1).join(', ')]]);
  },
  async longimg(_, o, T) {
    const H = await pdf(), n = H.need(o.file, T); if (n) return n; let js, src; try { [js, src] = await jsdoc(H, o.file, T); } catch (e) { return { error: e.message }; }
    const total = Math.min(src.numPages, 50), w = num(o.w, 1200, 300, 3000), gap = num(o.gap, 0, 0, 100), parts = [];
    for (let i = 1; i <= total; i++) { const pg = await src.getPage(i), vp = pg.getViewport({ scale: 1 }); parts.push(await render(js, src, i, w / vp.width)); }
    const H2 = parts.reduce((a, c) => a + c.height, 0) + gap * (parts.length - 1); if (w * H2 > 120e6) return { error: T('Too many pages for one picture. Use a smaller width or split the PDF first.') };
    const c = document.createElement('canvas'); c.width = w; c.height = H2; const x = c.getContext('2d'); x.fillStyle = '#ddd'; x.fillRect(0, 0, w, H2); let y = 0; for (const p of parts) { x.drawImage(p, 0, y); y += p.height + gap; }
    const blob = await new Promise(ok => c.toBlob(ok, o.fmt === 'png' ? 'image/png' : 'image/jpeg', 0.88)), fig = mk('figure', 'kit-img'), im = mk('img'); im.src = URL.createObjectURL(blob); im.alt = ''; im.style.maxHeight = '520px'; im.style.objectFit = 'contain'; fig.append(im);
    return { html: fig, text: '', blob, name: H.base(o.file) + '-long.' + (o.fmt === 'png' ? 'png' : 'jpg'), note: w + ' × ' + H2 + ' px · ' + H.size(blob.size) + (src.numPages > 50 ? ' · ' + T('Only the first 50 pages are included.') : '') };
  },
  async image(_, o, T) {
    const H = await pdf(); if (!o.file || !o.img) return { note: T('Choose a PDF and a picture.') }; const r = await H.open(o.file, T); if (r.error) return r;
    const bytes = new Uint8Array(await o.img.arrayBuffer()); let em;
    try { em = /png/i.test(o.img.type) ? await r.doc.embedPng(bytes) : /jpe?g/i.test(o.img.type) ? await r.doc.embedJpg(bytes) : null; } catch (e) { em = null; }
    if (!em) { // other formats: redraw as PNG first
      const im = await createImageBitmap(o.img).catch(() => null); if (!im) return { error: T('Use a PNG or JPG picture.') };
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); em = await r.doc.embedPng(new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/png'))).arrayBuffer()));
    }
    const total = r.doc.getPageCount(), pick = H.ranges(o.pages, total); if (pick === false) return { error: T('Write pages like 1-3, 5, 8-') };
    const set = new Set(pick || r.doc.getPageIndices()), mg = num(o.margin, 10, 0, 200) * H.MM, op = num(o.op, 100, 5, 100) / 100;
    r.doc.getPages().forEach((p, i) => { if (!set.has(i)) return; const { width, height } = p.getSize(), w = width * num(o.w, 20, 2, 100) / 100, h = w * em.height / em.width, pos = o.pos || 'br';
      const x = pos.includes('l') ? mg : pos.includes('r') ? width - mg - w : (width - w) / 2, y = pos.includes('t') ? height - mg - h : pos.includes('b') ? mg : (height - h) / 2; p.drawImage(em, { x, y, width: w, height: h, opacity: op }); });
    return H.result(r.doc, H.base(o.file) + '-with-image.pdf', T);
  },
  async headfoot(_, o, T) {
    const H = await pdf(), n = H.need(o.file, T); if (n) return n; const r = await H.open(o.file, T); if (r.error) return r;
    const font = await r.doc.embedFont(r.L.StandardFonts.Helvetica), sz = num(o.size, 9, 5, 30), total = r.doc.getPageCount(), date = new Date().toLocaleDateString('en-GB'), title = H.base(o.file);
    const fill = (s, i) => String(s || '').replace(/\{page\}/g, i + 1).replace(/\{pages\}/g, total).replace(/\{date\}/g, date).replace(/\{file\}/g, title).replace(/[^\x20-\x7E -ÿ]/g, '');
    if (/[^\x20-\x7E -ÿ{}]/.test((o.hl || '') + (o.hc || '') + (o.hr || '') + (o.fl || '') + (o.fc || '') + (o.fr || ''))) return { error: T('Use Latin letters, numbers and common symbols for this text.') };
    const color = hex(o.color, r.L), mg = num(o.margin, 10, 3, 50) * H.MM;
    r.doc.getPages().forEach((p, i) => { if (o.skip && i === 0) return; const { width, height } = p.getSize();
      [[o.hl, 'l', height - mg - sz], [o.hc, 'c', height - mg - sz], [o.hr, 'r', height - mg - sz], [o.fl, 'l', mg], [o.fc, 'c', mg], [o.fr, 'r', mg]].forEach(([s, al, y]) => { const t = fill(s, i); if (!t) return; const w = font.widthOfTextAtSize(t, sz), x = al === 'l' ? mg : al === 'r' ? width - mg - w : (width - w) / 2; p.drawText(t, { x, y, size: sz, font, color }); });
      if (o.line) { p.drawLine({ start: { x: mg, y: height - mg - sz - 4 }, end: { x: width - mg, y: height - mg - sz - 4 }, thickness: 0.5, color }); p.drawLine({ start: { x: mg, y: mg + sz + 2 }, end: { x: width - mg, y: mg + sz + 2 }, thickness: 0.5, color }); }
    });
    return H.result(r.doc, H.base(o.file) + '-header-footer.pdf', T);
  },
  async counter(_, o, T) {
    const H = await pdf(); const fs = o.files; if (!fs || !fs.length) return { table: { head: [], rows: [] }, note: T('Choose PDFs, or drop them here.') };
    const L = await H.lib(), rows = []; let total = 0;
    for (const f of fs) { try { const d = await L.PDFDocument.load(new Uint8Array(await f.arrayBuffer()), { ignoreEncryption: true, updateMetadata: false }); const n = d.getPageCount(); total += n; rows.push([f.name, n, H.size(f.size)]); } catch (e) { rows.push([f.name, '—', T('Could not read')]); } }
    return { table: { head: [T('File'), T('Pages'), T('Size')], rows }, note: T('Total') + ': ' + fmt(total) + ' ' + T('pages in') + ' ' + fmt(fs.length) + ' ' + T('files') };
  },
  async compare(_, o, T) {
    const H = await pdf(); if (!o.a || !o.b) return { note: T('Choose two PDFs to compare.') };
    let A, B; try { A = await H.readText(o.a, T); B = await H.readText(o.b, T); } catch (e) { return { error: e.message }; }
    const words = (pages) => pages.join('\n').split(/\s+/).filter(Boolean), a = words(A), b = words(B);
    if (a.length * b.length > 1.2e7) return { error: T('These documents are too long to compare word by word here.') };
    // LCS on words (fine for normal documents)
    const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const box = mk('div', 'kit-diff'); let i = 0, j = 0, add = 0, del = 0; const push = (cls, t) => { const last = box.lastChild; if (last && last.className === cls) last.textContent += ' ' + t; else { if (box.childNodes.length) box.append(' '); box.append(mk(cls ? 'span' : 'span', cls, t)); } };
    while (i < n && j < m) { if (a[i] === b[j]) { push('', a[i]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { push('del', a[i++]); del++; } else { push('ins', b[j++]); add++; } }
    while (i < n) { push('del', a[i++]); del++; } while (j < m) { push('ins', b[j++]); add++; }
    return { html: box, text: '', stats: [[T('Pages'), A.length + ' / ' + B.length], [T('Words removed'), fmt(del)], [T('Words added'), fmt(add)], [T('Result'), add + del ? '✗ ' + T('Different') : '✓ ' + T('Same text')]], note: T('This compares the text, not the layout or pictures.') };
  },
  async txtpdf(s, o, T) {
    const H = await pdf(); if (!String(s).trim()) return ''; const L = await H.lib(), [pw, ph] = H.PAPER[o.paper] || H.PAPER.a4, scale = 1.75, mg = num(o.margin, 20, 5, 60) * H.MM, fs = num(o.size, 11, 6, 30);
    // Draw text on canvases so every script (Bangla, Arabic, Chinese …) works, then place each page as an image.
    const cw = Math.round(pw * scale), ch = Math.round(ph * scale), lineH = fs * 1.45 * scale, maxW = cw - mg * 2 * scale, font = (o.font === 'mono' ? fs * 0.92 : fs) * scale + 'px ' + (o.font === 'serif' ? 'Georgia,"Noto Serif","Noto Serif Bengali",serif' : o.font === 'mono' ? '"SFMono-Regular",Consolas,"Noto Sans Mono",monospace' : 'system-ui,"Segoe UI","Noto Sans","Noto Sans Bengali","Noto Sans Arabic","Noto Sans CJK SC",sans-serif');
    const m = document.createElement('canvas').getContext('2d'); m.font = font; const rtl = /[֐-ࣿ]/.test(s), lines = [];
    for (const para of String(s).replace(/\r/g, '').split('\n')) { if (!para.trim()) { lines.push(''); continue; } let cur = ''; for (const w of para.split(/(\s+)/)) { if (m.measureText(cur + w).width > maxW && cur.trim()) { lines.push(cur.trimEnd()); cur = w.trimStart(); } else cur += w; while (m.measureText(cur).width > maxW && cur.length > 1) { let k = cur.length; while (k > 1 && m.measureText(cur.slice(0, k)).width > maxW) k--; lines.push(cur.slice(0, k)); cur = cur.slice(k); } } lines.push(cur); }
    const per = Math.max(1, Math.floor((ch - mg * 2 * scale) / lineH)), doc = await L.PDFDocument.create();
    for (let p = 0; p * per < lines.length; p++) { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); x.fillStyle = '#111'; x.font = font; x.textBaseline = 'top'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left';
      lines.slice(p * per, (p + 1) * per).forEach((l, k) => x.fillText(l, rtl ? cw - mg * scale : mg * scale, mg * scale + k * lineH));
      if (o.numbers) { x.textAlign = 'center'; x.fillStyle = '#777'; x.font = (fs * 0.8 * scale) + 'px system-ui,sans-serif'; x.fillText(String(p + 1), cw / 2, ch - mg * scale * 0.7); }
      const png = await doc.embedJpg(new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85))).arrayBuffer())); doc.addPage([pw, ph]).drawImage(png, { x: 0, y: 0, width: pw, height: ph }); }
    const r = await H.result(doc, (o.name || 'document').replace(/\.pdf$/i, '') + '.pdf', T); r.note = T('Text is drawn as a picture so every language shows correctly; it cannot be selected or searched in the PDF.') + ' ' + r.note; return r;
  },
};
