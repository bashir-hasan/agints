// Hidden data checker: reads the metadata inside PDFs, photos and Office files on your device, and can remove it. Nothing is uploaded.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
import { makeZip, readZip, kb, dropzone, saveLink } from '/assets/js/zip.js';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };
const $ = (s) => document.querySelector(s);
const res = $('[data-result]'), msg = $('[data-msg]'), out = $('[data-out]');
let current = null;

function show(title, rows, risky) {
  res.replaceChildren();
  const h = document.createElement('h3'); h.textContent = title; res.append(h);
  const p = document.createElement('p'); p.className = risky ? 'flash' : 'small muted';
  p.textContent = risky ? `Found ${risky} thing${risky > 1 ? 's' : ''} that could identify you or your organisation.` : 'Nothing personal found in the hidden data.';
  res.append(p);
  if (!rows.length) return;
  const wrap = document.createElement('div'); wrap.className = 'tbl-wrap'; const t = document.createElement('table'); t.className = 'tbl';
  for (const [k, val, warn] of rows) { const tr = t.insertRow(), a = tr.insertCell(), b = tr.insertCell(); a.textContent = (warn ? '⚠ ' : '') + k; a.style.fontWeight = '600'; b.textContent = String(val).slice(0, 300); b.style.wordBreak = 'break-word'; }
  wrap.append(t); res.append(wrap);
}
const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const date = (d) => d instanceof Date && !isNaN(d) ? d.toLocaleString() : d;

async function checkPdf(f, buf) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)), ...OPTS }).promise, { info, metadata } = await doc.getMetadata();
  const rows = []; let risky = 0;
  const add = (k, v, w) => { if (has(v)) { rows.push([k, v, w]); if (w) risky++; } };
  add('Author', info.Author, true); add('Title', info.Title); add('Subject', info.Subject); add('Keywords', info.Keywords);
  add('Made with', info.Creator, true); add('Saved by', info.Producer); add('Created', pdfjs.PDFDateString.toDateObject(info.CreationDate) ? date(pdfjs.PDFDateString.toDateObject(info.CreationDate)) : info.CreationDate); add('Changed', pdfjs.PDFDateString.toDateObject(info.ModDate) ? date(pdfjs.PDFDateString.toDateObject(info.ModDate)) : info.ModDate);
  if (metadata) for (const [k, v] of metadata.getAll ? Object.entries(metadata.getAll()) : []) if (/creator|author|tool|owner|company|manager/i.test(k) && has(v)) add('XMP: ' + k, v, true);
  let notes = 0; for (let n = 1; n <= doc.numPages; n++) notes += (await (await doc.getPage(n)).getAnnotations()).filter(a => ['Text', 'FreeText', 'Highlight', 'Popup', 'Ink', 'StrikeOut', 'Underline'].includes(a.subtype)).length;
  add('Comments and notes', notes || '', notes > 0);
  const att = await doc.getAttachments(); add('Attached files', att ? Object.keys(att).join(', ') : '', !!att);
  const js = await doc.getJSActions?.(); add('Scripts inside', js && Object.keys(js).length ? Object.keys(js).length + ' found' : '', !!(js && Object.keys(js).length));
  add('Pages', doc.numPages);
  return { rows, risky, clean: risky ? cleanPdf : null };
}
// pdf-lib writes every object it loaded, even ones nothing links to any more. Drop those, so data
// that was unlinked (XMP, comments, attachments, old revisions) is not left in the saved file.
function prunePdf(pdf) {
  const L = PDFLib, ctx = pdf.context, seen = new Set(), stack = [];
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
async function cleanPdf(f, buf) {
  const pdf = await PDFLib.PDFDocument.load(buf, { updateMetadata: false });
  pdf.setTitle(''); pdf.setAuthor(''); pdf.setSubject(''); pdf.setKeywords([]); pdf.setCreator(''); pdf.setProducer('');
  const cat = pdf.catalog, META = PDFLib.PDFName.of('Metadata'), PIECE = PDFLib.PDFName.of('PieceInfo'), AF = PDFLib.PDFName.of('AF'); cat.delete(META); cat.delete(PIECE); cat.delete(AF);
  const names = cat.lookup(PDFLib.PDFName.of('Names')); if (names) { names.delete(PDFLib.PDFName.of('EmbeddedFiles')); names.delete(PDFLib.PDFName.of('JavaScript')); }
  for (const page of pdf.getPages()) {
    page.node.delete(META); page.node.delete(PIECE); page.node.delete(AF);
    const annots = page.node.Annots(); if (!annots) continue;
    const keep = annots.asArray().filter(r => { const a = pdf.context.lookup(r); const st = a && a.get(PDFLib.PDFName.of('Subtype')); return !st || !/Text|FreeText|Highlight|Popup|Ink|StrikeOut|Underline|FileAttachment/.test(st.toString()); });
    page.node.set(PDFLib.PDFName.of('Annots'), pdf.context.obj(keep));
  }
  prunePdf(pdf);
  return new Blob([await pdf.save()], { type: 'application/pdf' });
}

async function checkImage(f) {
  const d = await exifr.parse(f, { tiff: true, exif: true, gps: true, xmp: true, iptc: true, ifd1: false, mergeOutput: true }).catch(() => null) || {};
  const rows = []; let risky = 0; const add = (k, v, w) => { if (has(v)) { rows.push([k, v, w]); if (w) risky++; } };
  if (has(d.latitude)) add('Location (GPS)', d.latitude.toFixed(5) + ', ' + d.longitude.toFixed(5), true);
  add('Phone or camera', [d.Make, d.Model].filter(Boolean).join(' '), true); add('Lens', d.LensModel);
  add('Taken', date(d.DateTimeOriginal || d.CreateDate), true); add('Software', d.Software); add('Owner', d.Artist || d.OwnerName || d.Copyright || d.creator, true);
  add('Serial number', d.BodySerialNumber || d.SerialNumber, true);
  return { rows, risky, clean: risky ? cleanImage : null };
}
async function cleanImage(f) {
  const bmp = await createImageBitmap(f), cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height; cv.getContext('2d').drawImage(bmp, 0, 0);
  const type = f.type === 'image/png' ? 'image/png' : 'image/jpeg'; return new Promise(r => cv.toBlob(r, type, 0.95));
}

const OFFICE = /\.(docx|xlsx|pptx)$/i;
async function checkOffice(f, buf) {
  const files = await readZip(buf), get = (n) => { const e = files.find(x => x.name === n); return e ? new TextDecoder().decode(e.data) : ''; };
  const tag = (xml, t) => { const m = xml.match(new RegExp('<(?:\\w+:)?' + t + '[^>]*>([^<]*)<')); return m ? m[1] : ''; };
  const core = get('docProps/core.xml'), app = get('docProps/app.xml'), rows = []; let risky = 0;
  const add = (k, v, w) => { if (has(v)) { rows.push([k, v, w]); if (w) risky++; } };
  add('Author', tag(core, 'creator'), true); add('Last changed by', tag(core, 'lastModifiedBy'), true); add('Company', tag(app, 'Company'), true); add('Manager', tag(app, 'Manager'), true);
  add('Title', tag(core, 'title')); add('Created', tag(core, 'created')); add('Changed', tag(core, 'modified')); add('Times saved', tag(core, 'revision')); add('Minutes spent editing', tag(app, 'TotalTime'));
  add('Template', tag(app, 'Template'), /[\\/]/.test(tag(app, 'Template')));
  const comments = files.filter(x => /comments\d*\.xml$|threadedComments/.test(x.name)).reduce((s, x) => s + (new TextDecoder().decode(x.data).match(/<w:comment |<comment |<threadedComment /g) || []).length, 0);
  add('Comments', comments || '', comments > 0);
  const docx = get('word/document.xml'); const changes = (docx.match(/<w:ins |<w:del /g) || []).length; add('Tracked changes', changes || '', changes > 0);
  const hidden = (docx.match(/<w:vanish\/>/g) || []).length; add('Hidden text', hidden ? hidden + ' places' : '', hidden > 0);
  const notes = files.filter(x => /notesSlides\/notesSlide\d+\.xml$/.test(x.name)).length; add('Speaker notes', notes ? notes + ' slides' : '', notes > 0);
  const hiddenSheets = (get('xl/workbook.xml').match(/state="(very)?[Hh]idden"/g) || []).length; add('Hidden sheets', hiddenSheets || '', hiddenSheets > 0);
  return { rows, risky, clean: (tag(core, 'creator') || tag(core, 'lastModifiedBy') || tag(app, 'Company') || tag(app, 'Manager')) ? cleanOffice : null, note: (comments || changes || notes || hidden || hiddenSheets) ? 'Removing clears the author, company and dates. Comments, tracked changes, notes and hidden sheets stay: review them in the app first.' : '' };
}
async function cleanOffice(f, buf) {
  const files = await readZip(buf), enc = new TextEncoder(), dec = new TextDecoder();
  for (const x of files) {
    if (x.name === 'docProps/core.xml') x.data = enc.encode(dec.decode(x.data).replace(/(<(dc:creator|cp:lastModifiedBy|cp:keywords|dc:description|cp:lastPrinted)[^>]*>)[^<]*(<\/\2>)/g, '$1$3'));
    if (x.name === 'docProps/app.xml') x.data = enc.encode(dec.decode(x.data).replace(/(<(Company|Manager|Template)>)[^<]*(<\/\2>)/g, '$1$3'));
    if (x.name === 'docProps/custom.xml') x.data = enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/custom-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"/>');
  }
  return makeZip(files.map(x => ({ name: x.name, data: x.data })), f.type || 'application/octet-stream');
}

dropzone($('[data-pick]'), async ([f]) => {
  if (!f) return; out.replaceChildren(); res.replaceChildren(); msg.textContent = 'Checking…';
  try {
    const buf = await f.arrayBuffer(); let r;
    if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) r = await checkPdf(f, buf);
    else if (OFFICE.test(f.name)) r = await checkOffice(f, buf);
    else if (/^image\//.test(f.type)) r = await checkImage(f);
    else { msg.textContent = 'This file type is not supported yet. Try a PDF, photo, or Word, Excel or PowerPoint file.'; return; }
    current = { f, buf, r }; msg.textContent = `${f.name} · ${kb(f.size)}`;
    show('What is hidden in this file', r.rows, r.risky);
    if (r.clean) { const b = document.createElement('button'); b.className = 'btn coral'; b.type = 'button'; b.textContent = 'Remove it and save a clean copy'; b.addEventListener('click', clean); out.append(b); }
    if (r.note) { const n = document.createElement('p'); n.className = 'hint'; n.textContent = r.note; out.append(n); }
  } catch (e) { msg.textContent = e && e.name === 'PasswordException' ? 'This PDF is password-protected, so it can\'t be checked.' : 'This file could not be read. It may be damaged.'; }
});
async function clean() {
  if (!current || !window.agintsAllow()) return;
  const { f, buf, r } = current;
  try {
    const blob = await r.clean(f, buf), ext = (f.name.match(/\.[^.]+$/) || ['.pdf'])[0], name = f.name.replace(/\.[^.]+$/, '') + '-clean' + (r.clean === cleanImage && f.type !== 'image/png' ? '.jpg' : ext);
    const a = saveLink(blob, name); a.classList.add('coral'); out.replaceChildren(a); a.click(); msg.textContent = 'Clean copy saved. Your original file is unchanged.';
  } catch (e) { msg.textContent = 'Could not clean this file.'; }
}
