// PDF to Word (.docx): pdf.js reads the text, its position, size and boldness; lines are rebuilt into paragraphs and headings
// and written as a Word file in your browser. Scanned pages are read with OCR or kept as pictures. Nothing is uploaded.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
import { makeZip, kb, dropzone, saveLink } from '/assets/js/zip.js';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), run = $('[data-run]'), out = $('[data-out]'), bar = $('[data-bar]');
let doc = null, base = 'document';

const esc = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

dropzone($('[data-pick]'), async ([f]) => {
  if (!f) return; doc = null; run.disabled = true; out.replaceChildren(); msg.textContent = 'Opening…';
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), ...OPTS }).promise;
    base = f.name.replace(/\.pdf$/i, ''); msg.textContent = `${f.name} · ${kb(f.size)} · ${doc.numPages} page${doc.numPages > 1 ? 's' : ''}`; run.disabled = false;
  } catch (e) { msg.textContent = e && e.name === 'PasswordException' ? 'This PDF is password-protected. Unlock it first with the Unlock PDF tool.' : 'This file could not be opened as a PDF.'; }
});

// Turn one page's text items into blocks: {kind:'p'|'h1'|'h2'|'li', runs:[{t,b,i}]}
async function pageBlocks(page) {
  await page.getOperatorList(); // loads fonts so we can see bold/italic names
  const tc = await page.getTextContent(), vp = page.getViewport({ scale: 1 });
  const items = tc.items.filter(it => it.str !== undefined && (it.str.trim() || it.hasEOL)).map(it => {
    let font = ''; try { font = page.commonObjs.get(it.fontName)?.name || ''; } catch (e) {}
    const fam = (tc.styles[it.fontName]?.fontFamily || '') + ' ' + font;
    const size = Math.hypot(it.transform[2], it.transform[3]) || it.height || 10;
    return { t: it.str, x: it.transform[4], y: it.transform[5], w: it.width, size, b: /bold|black|heavy|semibold|demi/i.test(fam), i: /italic|oblique/i.test(fam) };
  }).filter(it => it.t.trim());
  if (!items.length) return { blocks: [], chars: 0, width: vp.width, height: vp.height };
  // lines
  items.sort((a, b) => (b.y - a.y) || (a.x - b.x));
  const lines = [];
  for (const it of items) {
    const ln = lines[lines.length - 1];
    if (ln && Math.abs(ln.y - it.y) < Math.max(2, Math.min(ln.size, it.size) * 0.45)) ln.items.push(it);
    else lines.push({ y: it.y, size: it.size, items: [it] });
  }
  for (const ln of lines) {
    ln.items.sort((a, b) => a.x - b.x); ln.runs = []; let lastEnd = null;
    for (const it of ln.items) {
      const gap = lastEnd === null ? 0 : it.x - lastEnd;
      const text = (lastEnd !== null && gap > it.size * 0.15 && !/\s$/.test(ln.runs[ln.runs.length - 1]?.t || '') && !/^\s/.test(it.t) ? ' ' : '') + (gap > it.size * 3 ? '\t' : '') + it.t;
      const prev = ln.runs[ln.runs.length - 1];
      if (prev && prev.b === it.b && prev.i === it.i) prev.t += text; else ln.runs.push({ t: text, b: it.b, i: it.i });
      lastEnd = it.x + it.w;
    }
    ln.size = median(ln.items.map(i => i.size)); ln.x = ln.items[0].x; ln.text = ln.runs.map(r => r.t).join('');
  }
  const body = median(lines.map(l => l.size)) || 10;
  const blocks = []; let cur = null, prevLine = null;
  const kindOf = (ln) => {
    const short = ln.text.length < 120, allBold = ln.runs.every(r => r.b);
    if (short && ln.size >= body * 1.45) return 'h1';
    if (short && (ln.size >= body * 1.18 || (allBold && ln.text.length < 80 && !/[.,;:]$/.test(ln.text.trim())))) return 'h2';
    if (/^\s*([•▪◦●■\-–*]|\d{1,2}[.)])\s+/.test(ln.text)) return 'li';
    return 'p';
  };
  for (const ln of lines) {
    const kind = kindOf(ln);
    const gap = prevLine ? prevLine.y - ln.y : 0;
    const newPara = !cur || kind !== 'p' || cur.kind !== 'p' || gap > Math.max(ln.size, prevLine.size) * 1.75 || gap < 0 || Math.abs(ln.x - cur.x) > body * 4 && /[.!?:]$/.test(cur.text.trim());
    if (newPara) { cur = { kind, runs: ln.runs.map(r => ({ ...r })), x: ln.x, text: ln.text }; blocks.push(cur); }
    else { // join wrapped line, removing a soft hyphen at the end
      const last = cur.runs[cur.runs.length - 1];
      if (/[A-Za-z]-$/.test(last.t)) last.t = last.t.slice(0, -1); else if (!/\s$/.test(last.t)) last.t += ' ';
      for (const r of ln.runs) { const p = cur.runs[cur.runs.length - 1]; if (p.b === r.b && p.i === r.i) p.t += r.t; else cur.runs.push({ ...r }); }
      cur.text += ' ' + ln.text;
    }
    prevLine = ln;
  }
  return { blocks, chars: items.reduce((s, i) => s + i.t.length, 0), width: vp.width, height: vp.height };
}

async function renderPage(page, scale) {
  const vp = page.getViewport({ scale }), cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise; return cv;
}

let ocrWorker = null;
async function ocr(canvas, lang) {
  if (!window.Tesseract) throw new Error('ocr');
  if (!ocrWorker) { const V = '/assets/vendor/tesseract/'; ocrWorker = await Tesseract.createWorker(lang.split('+'), 1, { workerPath: V + 'worker.min.js', corePath: V + 'core/', langPath: V + 'lang', workerBlobURL: false, gzip: true }); }
  const { data } = await ocrWorker.recognize(canvas);
  return data.text.split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).map(t => ({ kind: 'p', runs: [{ t, b: false, i: false }] }));
}

function para(bl) {
  const style = { h1: 'Heading1', h2: 'Heading2', li: 'ListParagraph', p: '' }[bl.kind];
  const runs = bl.runs.map(r => r.t.split('\t').map((piece, k) => (k ? '<w:r><w:tab/></w:r>' : '') + (piece ? `<w:r><w:rPr>${r.b && bl.kind === 'p' ? '<w:b/>' : ''}${r.i ? '<w:i/>' : ''}</w:rPr><w:t xml:space="preserve">${esc(piece)}</w:t></w:r>` : '')).join('')).join('');
  return `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}${runs}</w:p>`;
}
function picture(rid, id, wPt, hPt) {
  const maxW = 6.27 * 72; let w = wPt, h = hPt; if (w > maxW) { h *= maxW / w; w = maxW; } if (h > 9.2 * 72) { w *= 9.2 * 72 / h; h = 9.2 * 72; }
  const cx = Math.round(w * 12700), cy = Math.round(h * 12700);
  return `<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Page ${id}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="page${id}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

export async function buildDocx(pagesXml, media, title) {
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${pagesXml.join('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr></w:style></w:styles>`;
  const rels = media.map((m, i) => `<Relationship Id="rIdImg${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${m.name}"/>`).join('');
  const files = [
    { name: '[Content_Types].xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>` },
    { name: '_rels/.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>` },
    { name: 'docProps/core.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(title)}</dc:title><dc:creator>Agints PDF to Word</dc:creator></cp:coreProperties>` },
    { name: 'word/_rels/document.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${rels}</Relationships>` },
    { name: 'word/document.xml', data: document },
    { name: 'word/styles.xml', data: styles },
    ...media.map(m => ({ name: 'word/media/' + m.name, data: m.data })),
  ];
  return makeZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

run.addEventListener('click', async () => {
  if (!doc || !window.agintsAllow()) return;
  run.disabled = true; out.replaceChildren(); bar.hidden = false;
  const scanned = $('[data-scan]').value, lang = $('[data-lang]')?.value || 'eng';
  const pagesXml = [], media = []; let textPages = 0, ocrPages = 0, picPages = 0;
  try {
    for (let n = 1; n <= doc.numPages; n++) {
      msg.textContent = `Reading page ${n} of ${doc.numPages}…`; bar.value = (n - 1) / doc.numPages;
      const page = await doc.getPage(n), { blocks, chars, width, height } = await pageBlocks(page);
      if (chars > 20) { pagesXml.push(blocks.map(para).join('')); textPages++; }
      else if (scanned === 'ocr') {
        msg.textContent = `Page ${n} looks scanned. Reading the text with OCR (the first time takes a little longer)…`;
        const bl = await ocr(await renderPage(page, 2), lang); pagesXml.push(bl.map(para).join('') || '<w:p/>'); ocrPages++;
      } else {
        const cv = await renderPage(page, 1.6), blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85)), i = media.length + 1;
        media.push({ name: `page${i}.jpg`, data: blob }); pagesXml.push(picture('rIdImg' + i, i, width, height)); picPages++;
      }
      page.cleanup();
    }
    const blob = await buildDocx(pagesXml, media, base), a = saveLink(blob, base + '.docx', 'Save ' + base + '.docx (' + kb(blob.size) + ')');
    a.classList.add('coral'); out.append(a); bar.value = 1;
    const parts = []; if (textPages) parts.push(textPages + ' with text'); if (ocrPages) parts.push(ocrPages + ' read with OCR'); if (picPages) parts.push(picPages + ' kept as pictures');
    msg.textContent = `Done: ${doc.numPages} page${doc.numPages > 1 ? 's' : ''} (${parts.join(', ')}). Check the layout: tables and columns may need tidying.`;
    a.click();
  } catch (e) { msg.textContent = e.message === 'ocr' ? 'The text reader could not load. Choose "Keep scanned pages as pictures" and try again.' : 'Something went wrong while converting this PDF.'; }
  bar.hidden = true; run.disabled = false;
});
