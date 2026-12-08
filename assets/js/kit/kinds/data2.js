// More data tools: Excel files, XML, vCard, filters and viewers. Files are read in the page and never uploaded.
// Sibling modules are loaded with this file's version so a cached older copy is never used.
const V = new URL(import.meta.url).search;
let F = null; const files = async () => F ??= await import('./files.js' + V);
const readZip = async (...a) => (await files()).readZip(...a), entryBlob = async (...a) => (await files()).entryBlob(...a), deflateZip = async (...a) => (await files()).deflateZip(...a);
const storeZip = async (...a) => (await import('./zip.js' + V)).zip(...a);
const LANG = document.documentElement.lang || 'en';
const fmt = (n) => Number(n).toLocaleString(LANG);
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const xesc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
function detect(s) { const first = s.split('\n').slice(0, 5).join('\n'), score = (c) => { const n = first.split('\n').map(l => l.split(c).length - 1); return n[0] ? n[0] * 10 - Math.abs(Math.max(...n) - Math.min(...n)) : 0; }; return ['\t', ',', ';', '|'].reduce((a, c) => score(c) > score(a) ? c : a, ','); }
function parse(s, d) {
  s = String(s).replace(/^\uFEFF/, ''); const sep = !d || d === 'auto' ? detect(s) : d === 't' ? '\t' : d, rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; } else if (c === '"' && cell === '') q = true; else if (c === sep) { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c; }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return { rows: rows.filter(r => r.some(c => c !== '')), sep };
}
const field = (v, sep) => { v = v == null ? '' : String(v); return /["\n\r]/.test(v) || v.includes(sep) || /^\s|\s$/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const write = (rows, sep = ',') => rows.map(r => r.map(c => field(c, sep)).join(sep)).join('\n');
const colIdx = (spec, head) => { const s = String(spec || '').trim(); if (/^\d+$/.test(s)) return +s - 1; return head.findIndex(h => h.trim().toLowerCase() === s.toLowerCase()); };
const isNum = (v) => /^\s*-?\d+(?:\.\d+)?(?:e[+-]?\d+)?\s*$/i.test(v);
// Excel (xlsx) writer: one or more sheets, numbers stay numbers.
const colName = (n) => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
async function xlsx(sheets) {
  const enc = (s) => new Blob([s], { type: 'application/xml' }), names = sheets.map((s, i) => (s.name || 'Sheet' + (i + 1)).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31));
  const files = [
    { name: '[Content_Types].xml', blob: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + names.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>') },
    { name: '_rels/.rels', blob: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
    { name: 'xl/workbook.xml', blob: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + names.map((n, i) => '<sheet name="' + xesc(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', blob: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + names.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (names.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') },
    { name: 'xl/styles.xml', blob: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>') },
  ];
  sheets.forEach((s, i) => {
    const widths = []; s.rows.forEach(r => r.forEach((c, j) => { widths[j] = Math.min(60, Math.max(widths[j] || 6, String(c ?? '').length + 2)); }));
    const body = s.rows.map((r, ri) => '<row r="' + (ri + 1) + '">' + r.map((c, j) => { const ref = colName(j) + (ri + 1), st = s.bold && ri === 0 ? ' s="1"' : ''; if (c === '' || c == null) return ''; if (typeof c === 'number' || (s.nums !== false && isNum(String(c)) && !/^0\d/.test(String(c).trim()) && String(c).trim().length < 16)) return '<c r="' + ref + '"' + st + '><v>' + Number(c) + '</v></c>'; if (typeof c === 'boolean') return '<c r="' + ref + '" t="b"' + st + '><v>' + (c ? 1 : 0) + '</v></c>'; return '<c r="' + ref + '" t="inlineStr"' + st + '><is><t xml:space="preserve">' + xesc(c) + '</t></is></c>'; }).join('') + '</row>').join('');
    files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', blob: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + (s.bold ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : '') + (widths.length ? '<cols>' + widths.map((w, j) => '<col min="' + (j + 1) + '" max="' + (j + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>' : '') + '<sheetData>' + body + '</sheetData></worksheet>') });
  });
  const b = await deflateZip(files); return new Blob([b], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
// Excel (xlsx) reader: values as shown, dates turned into yyyy-mm-dd.
async function readXlsx(file, T) {
  const es = await readZip(file, T), get = async (n) => { const e = es.find(x => x.name === n); return e ? (await entryBlob(e, T)).text() : null; };
  const P = (s) => new DOMParser().parseFromString(s, 'application/xml'), wb = await get('xl/workbook.xml'); if (!wb) throw new Error(T('This does not look like an Excel .xlsx file.'));
  const ss = await get('xl/sharedStrings.xml'), strings = ss ? [...P(ss).getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join('')) : [];
  const st = await get('xl/styles.xml'), dateFmt = new Set(); if (st) { const d = P(st), custom = {}; [...d.getElementsByTagName('numFmt')].forEach(n => custom[n.getAttribute('numFmtId')] = n.getAttribute('formatCode')); const xfs = d.getElementsByTagName('cellXfs')[0]; if (xfs) [...xfs.getElementsByTagName('xf')].forEach((x, i) => { const id = +x.getAttribute('numFmtId'); if ((id >= 14 && id <= 22) || (custom[id] && /[dy]/i.test(custom[id].replace(/\[[^\]]*\]|"[^"]*"/g, '')))) dateFmt.add(i); }); }
  const rels = P(await get('xl/_rels/workbook.xml.rels') || '<r/>'), target = {}; [...rels.getElementsByTagName('Relationship')].forEach(r => target[r.getAttribute('Id')] = r.getAttribute('Target'));
  const out = [];
  for (const sh of P(wb).getElementsByTagName('sheet')) {
    const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), path = 'xl/' + String(target[rid] || '').replace(/^\/?xl\//, '').replace(/^\//, ''), xml = await get(path); if (!xml) continue;
    const rows = [];
    for (const r of P(xml).getElementsByTagName('row')) {
      const ri = +r.getAttribute('r') - 1 || rows.length, row = [];
      for (const c of r.getElementsByTagName('c')) {
        const ref = c.getAttribute('r') || '', col = ref ? [...ref.replace(/\d+/g, '')].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1 : row.length, t = c.getAttribute('t'), s = +c.getAttribute('s'), v = c.getElementsByTagName('v')[0]?.textContent;
        let val = '';
        if (t === 's') val = strings[+v] ?? ''; else if (t === 'inlineStr') val = [...c.getElementsByTagName('t')].map(x => x.textContent).join(''); else if (t === 'b') val = v === '1' ? 'TRUE' : 'FALSE'; else if (t === 'e') val = v || ''; else if (v != null) { val = v; if (dateFmt.has(s) && isNum(v)) { const d = new Date(Math.round((+v - 25569) * 864e5)); val = +v % 1 ? d.toISOString().slice(0, 16).replace('T', ' ') : d.toISOString().slice(0, 10); } else if (isNum(v)) val = String(+(+v).toPrecision(15)); }
        row[col] = val;
      }
      rows[ri] = [...row].map(x => x ?? '');
    }
    const clean = rows.filter(Boolean).filter(r => r.some(c => c !== '')), w = Math.max(0, ...clean.map(r => r.length));
    out.push({ name: sh.getAttribute('name'), rows: clean.map(r => r.concat(Array(w - r.length).fill(''))) });
  }
  return out;
}
const prev = (rows, T, extra) => { const t = mk('table', 'kit-table'), tb = mk('tbody'); rows.slice(0, 50).forEach((r, i) => { const tr = mk('tr'); r.forEach(c => tr.append(mk(i ? 'td' : 'th', '', c))); tb.append(tr); }); t.append(tb); const w = mk('div', 'kit-tablewrap'); w.append(t); const box = mk('div'); box.append(w); if (rows.length > 50) box.append(mk('p', 'small muted', T('Showing the first 50 rows.'))); if (extra) box.append(mk('p', 'small muted', extra)); return box; };
const yq = (v) => v === '' ? "''" : /^[\w.\/@-][\w .\/@:-]*$/.test(v) && !/^(true|false|null|yes|no|on|off|~)$/i.test(v) && !/:\s/.test(v) && !/\s$/.test(v) ? (isNum(v) ? "'" + v + "'" : v) : JSON.stringify(v);
const VF = (s) => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export default {
  async toxlsx(s, o, T) {
    if (!String(s).trim()) return '';
    let rows;
    if (o.from === 'json') { let v; try { v = JSON.parse(s); } catch (e) { return { error: T('This is not valid JSON') + ': ' + e.message }; } if (!Array.isArray(v)) v = [v]; const flat = (x, p = '', out = {}) => { if (x && typeof x === 'object' && !Array.isArray(x)) for (const [k, y] of Object.entries(x)) flat(y, p ? p + '.' + k : k, out); else out[p || 'value'] = Array.isArray(x) ? JSON.stringify(x) : x; return out; }; const objs = v.map(x => flat(x)), head = [...new Set(objs.flatMap(Object.keys))]; rows = [head, ...objs.map(x => head.map(h => x[h] ?? ''))]; }
    else rows = parse(s, o.delim).rows;
    if (!rows.length) return '';
    const blob = await xlsx([{ name: o.sheet || 'Sheet1', rows, bold: o.head, nums: o.nums }]);
    return { html: prev(rows.map(r => r.map(c => String(c ?? ''))), T), text: '', blob, name: (o.name || 'data').replace(/\.xlsx$/i, '') + '.xlsx', note: fmt(rows.length) + ' ' + T('rows') + ' · ' + T('Press Download to save it.') };
  },
  async fromxlsx(_, o, T) {
    if (!o.file) return { html: mk('p', 'muted', T('Choose a file, or drop it here.')), text: '' };
    let sheets; try { sheets = await readXlsx(o.file, T); } catch (e) { return { error: e.message }; }
    if (!sheets.length) return { error: T('No sheets found.') };
    const pickN = Math.max(1, Math.min(sheets.length, Number(o.sheet) || 1)), sh = sheets[pickN - 1], base = o.file.name.replace(/\.xlsx?$/i, '');
    let text, name;
    if (o.to === 'json') { const [h, ...rest] = sh.rows; const objs = o.head && h ? rest.map(r => Object.fromEntries(h.map((k, i) => [k || 'column' + (i + 1), isNum(r[i]) && !/^0\d/.test(r[i]) ? +r[i] : r[i]]))) : sh.rows; text = JSON.stringify(objs, null, 2); name = base + '.json'; }
    else { text = write(sh.rows, o.delim === 't' ? '\t' : o.delim || ','); name = base + (sheets.length > 1 ? '-' + sh.name : '') + (o.delim === 't' ? '.tsv' : '.csv'); }
    const all = sheets.map((x, i) => (i + 1) + '. ' + x.name + ' (' + fmt(x.rows.length) + ')').join(' · ');
    return { html: prev(sh.rows, T, T('Sheets') + ': ' + all), text, blob: new Blob([o.bom ? '\uFEFF' + text : text], { type: o.to === 'json' ? 'application/json' : 'text/csv;charset=utf-8' }), name };
  },
  csvxml(s, o, T) {
    const { rows } = parse(s, o.delim); if (rows.length < 2) return '';
    const [h, ...rest] = rows, tag = (x, i) => { let t = String(x || 'column' + (i + 1)).trim().replace(/[^\p{L}\p{N}_.-]+/gu, '_'); if (!/^[\p{L}_]/u.test(t)) t = '_' + t; return t; }, hs = h.map(tag), root = o.root || 'rows', item = o.item || 'row';
    return '<?xml version="1.0" encoding="UTF-8"?>\n<' + root + '>\n' + rest.map(r => '  <' + item + '>\n' + hs.map((k, i) => '    <' + k + '>' + xesc(r[i] ?? '') + '</' + k + '>').join('\n') + '\n  </' + item + '>').join('\n') + '\n</' + root + '>\n';
  },
  xmlcsv(s, o, T) {
    if (!s.trim()) return ''; const d = new DOMParser().parseFromString(s, 'application/xml'); if (d.getElementsByTagName('parsererror').length) return { error: T('This XML is not valid.') };
    const root = d.documentElement, kids = [...root.children]; const counts = {}; kids.forEach(k => counts[k.tagName] = (counts[k.tagName] || 0) + 1);
    const tag = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!tag) return { error: T('No repeating rows found.') };
    const items = kids.filter(k => k.tagName === tag), flat = (el, p, out) => { for (const a of el.attributes) out[(p ? p + '.' : '') + '@' + a.name] = a.value; const ch = [...el.children]; if (!ch.length) { if (p) out[p] = el.textContent.trim(); return out; } ch.forEach(c => flat(c, (p ? p + '.' : '') + c.tagName, out)); return out; };
    const objs = items.map(x => flat(x, '', {})), head = [...new Set(objs.flatMap(Object.keys))];
    return write([head, ...objs.map(x => head.map(h => x[h] ?? ''))], o.delim === 't' ? '\t' : ',');
  },
  csvyaml(s, o, T) {
    const { rows } = parse(s, o.delim); if (rows.length < 2) return ''; const [h, ...rest] = rows;
    return rest.map(r => h.map((k, i) => (i ? '  ' : '- ') + yq(k || 'column' + (i + 1)) + ': ' + (isNum(r[i] ?? '') && !/^0\d/.test(r[i]) ? r[i].trim() : yq(r[i] ?? ''))).join('\n')).join('\n') + '\n';
  },
  filter(s, o, T) {
    const { rows, sep } = parse(s, o.delim); if (rows.length < 2) return ''; const [h, ...rest] = rows, ci = colIdx(o.col, h); if (ci < 0) return { error: T('That column was not found.') };
    const v = String(o.val ?? ''), lv = v.toLowerCase(), nv = Number(v);
    const ok = (c) => { c = c ?? ''; const lc = c.toLowerCase(), nc = Number(c); switch (o.op) { case 'eq': return lc === lv; case 'ne': return lc !== lv; case 'has': return lc.includes(lv); case 'not': return !lc.includes(lv); case 'starts': return lc.startsWith(lv); case 'gt': return isNum(c) && nc > nv; case 'lt': return isNum(c) && nc < nv; case 'ge': return isNum(c) && nc >= nv; case 'le': return isNum(c) && nc <= nv; case 'empty': return c.trim() === ''; case 'filled': return c.trim() !== ''; } return true; };
    const kept = rest.filter(r => ok(r[ci]));
    return { text: write([h, ...kept], sep), html: prev([h, ...kept], T), note: fmt(kept.length) + ' / ' + fmt(rest.length) + ' ' + T('rows kept') };
  },
  async split(s, o, T) {
    const { rows, sep } = parse(s, o.delim); if (rows.length < 2) return ''; const [h, ...rest] = rows, n = Math.max(1, Number(o.n) || 100), parts = [];
    for (let i = 0; i < rest.length; i += n) parts.push({ name: (o.name || 'part') + '-' + String(parts.length + 1).padStart(3, '0') + '.csv', blob: new Blob([write(o.head ? [h, ...rest.slice(i, i + n)] : rest.slice(i, i + n), sep)], { type: 'text/csv' }) });
    return { html: mk('p', '', fmt(rest.length) + ' ' + T('rows') + ' → ' + fmt(parts.length) + ' ' + T('files')), text: '', blob: await storeZip(parts), name: (o.name || 'part') + 's.zip', note: T('Press Download to save it.') };
  },
  async merge(_, o, T) {
    const fs = o.files; if (!fs || !fs.length) return { html: mk('p', 'muted', T('Choose files, or drop them here.')), text: '' };
    let head = null, out = [], extra = 0; const all = [];
    for (const f of fs) { const { rows } = parse(await f.text(), 'auto'); if (!rows.length) continue; const [h, ...r] = rows; all.push([h, r, f.name]); }
    if (o.match) { const cols = [...new Set(all.flatMap(([h]) => h.map(x => x.trim())))]; head = o.src ? [...cols, 'source_file'] : cols; for (const [h, r, n] of all) { const map = h.map(x => cols.indexOf(x.trim())); r.forEach(row => { const nr = Array(cols.length).fill(''); row.forEach((c, i) => { if (map[i] >= 0) nr[map[i]] = c; }); out.push(o.src ? [...nr, n] : nr); }); } }
    else { head = o.src ? [...all[0][0], 'source_file'] : all[0][0]; for (const [h, r, n] of all) { if (h.join('|') !== all[0][0].join('|')) extra++; r.forEach(row => out.push(o.src ? [...row, n] : row)); } }
    const text = write([head, ...out]);
    return { text, html: prev([head, ...out], T, extra ? T('Some files have different columns. Tick "Line up columns by name" to match them.') : ''), blob: new Blob([text], { type: 'text/csv;charset=utf-8' }), name: 'merged.csv', note: fmt(out.length) + ' ' + T('rows') + ' · ' + fmt(fs.length) + ' ' + T('files') };
  },
  htmltable(s, o, T) {
    if (!s.trim()) return ''; const d = new DOMParser().parseFromString(s, 'text/html'), ts = [...d.querySelectorAll('table')];
    if (!ts.length) return { error: T('No table found. Paste HTML that contains a <table>.') };
    const t = ts[Math.max(0, Math.min(ts.length - 1, (Number(o.n) || 1) - 1))], grid = [];
    [...t.rows].forEach((tr, ri) => { grid[ri] = grid[ri] || []; let ci = 0; [...tr.cells].forEach(td => { while (grid[ri][ci] !== undefined) ci++; const txt = td.innerText ?? td.textContent; const v = txt.replace(/\s+/g, ' ').trim(), cs = td.colSpan || 1, rs = td.rowSpan || 1; for (let a = 0; a < rs; a++) for (let b = 0; b < cs; b++) { grid[ri + a] = grid[ri + a] || []; grid[ri + a][ci + b] = a || b ? (o.fill ? v : '') : v; } ci += cs; }); });
    const w = Math.max(...grid.map(r => r.length)); const rows = grid.map(r => Array.from({ length: w }, (_, i) => r[i] ?? ''));
    return { text: write(rows, o.delim === 't' ? '\t' : ','), html: prev(rows, T, ts.length > 1 ? fmt(ts.length) + ' ' + T('tables found') : '') };
  },
  viewer(s, o, T) {
    if (!s.trim()) return { html: mk('p', 'muted', T('Paste JSON to explore it.')), text: '' };
    let v; try { v = JSON.parse(s); } catch (e) { return { error: T('This is not valid JSON') + ': ' + e.message }; }
    const node = (k, x, path, depth) => {
      const isObj = x && typeof x === 'object', li = mk('li');
      if (!isObj) { const key = mk('span', 'jv-k', k == null ? '' : k + ': '), val = mk('span', 'jv-' + (x === null ? 'n' : typeof x), JSON.stringify(x)); li.append(key, val); li.title = path; return li; }
      const det = mk('details'), sum = mk('summary'), n = Array.isArray(x) ? x.length : Object.keys(x).length; det.open = depth < (Number(o.depth) || 2);
      sum.append(mk('span', 'jv-k', k == null ? '' : k + ': '), mk('span', 'muted', Array.isArray(x) ? '[' + n + ']' : '{' + n + '}')); sum.title = path; det.append(sum);
      const ul = mk('ul'); (Array.isArray(x) ? x.map((y, i) => [i, y]) : Object.entries(x)).slice(0, 2000).forEach(([kk, y]) => ul.append(node(kk, y, Array.isArray(x) ? path + '[' + kk + ']' : path + (/^[A-Za-z_$][\w$]*$/.test(kk) ? '.' + kk : '[' + JSON.stringify(kk) + ']'), depth + 1)));
      det.append(ul); li.append(det); return li;
    };
    const root = mk('ul', 'jv'); root.append(node(null, v, '$', 0));
    return { html: root, text: JSON.stringify(v, null, 2), note: T('Hover a value to see its path.') };
  },
  jpath(s, o, T) {
    if (!s.trim()) return ''; let v; try { v = JSON.parse(s); } catch (e) { return { error: T('This is not valid JSON') + ': ' + e.message }; }
    const q = String(o.q || '').trim().replace(/^\$\.?/, ''); if (!q) return JSON.stringify(v, null, 2);
    const parts = q.match(/[^.[\]]+|\[(?:\*|-?\d+|"[^"]*"|'[^']*')\]/g) || []; let cur = [v];
    for (let p of parts) { p = p.replace(/^\[|\]$/g, '').replace(/^["']|["']$/g, ''); const nx = []; for (const c of cur) { if (c == null || typeof c !== 'object') continue; if (p === '*') nx.push(...(Array.isArray(c) ? c : Object.values(c))); else if (Array.isArray(c) && /^-?\d+$/.test(p)) { const i = +p < 0 ? c.length + +p : +p; if (i in c) nx.push(c[i]); } else if (Array.isArray(c)) c.forEach(x => { if (x && typeof x === 'object' && p in x) nx.push(x[p]); }); else if (p in c) nx.push(c[p]); } cur = nx; }
    if (!cur.length) return { error: T('Nothing matches that path.') };
    return JSON.stringify(cur.length === 1 ? cur[0] : cur, null, 2);
  },
  validate(s, o, T) {
    if (!s.trim()) return { stats: [] }; const { rows, sep } = parse(s, o.delim), w = rows[0]?.length || 0, bad = [];
    rows.forEach((r, i) => { if (r.length !== w) bad.push((i + 1) + ': ' + r.length + ' ' + T('columns')); });
    const quotes = (s.match(/"/g) || []).length % 2, dupH = rows[0] ? rows[0].filter((h, i) => rows[0].indexOf(h) !== i) : [], emptyH = rows[0] ? rows[0].filter(h => !h.trim()).length : 0;
    const issues = [...(quotes ? [T('An odd number of quote marks: a quote may not be closed.')] : []), ...(dupH.length ? [T('Repeated column names') + ': ' + dupH.join(', ')] : []), ...(emptyH ? [T('Empty column names') + ': ' + emptyH] : [])];
    return { stats: [[T('Result'), !bad.length && !issues.length ? '✓ ' + T('Looks good') : '✗ ' + fmt(bad.length + issues.length) + ' ' + T('problems')], [T('Rows'), fmt(rows.length)], [T('Columns'), fmt(w)], [T('Separator'), sep === '\t' ? 'Tab' : sep]], note: [...issues, ...(bad.length ? [T('Rows with a different number of columns') + ' — ' + bad.slice(0, 20).join(' · ') + (bad.length > 20 ? ' …' : '')] : [])].join(' ') };
  },
  tovcf(s, o, T) {
    const { rows } = parse(s, o.delim); if (rows.length < 2) return ''; const [h, ...rest] = rows, find = (...n) => h.findIndex(x => n.some(y => x.trim().toLowerCase().replace(/[\s_-]/g, '') === y));
    const iN = find('name', 'fullname', 'displayname'), iF = find('firstname', 'givenname', 'first'), iL = find('lastname', 'surname', 'familyname', 'last'), iP = find('phone', 'mobile', 'phonenumber', 'tel', 'cell'), iP2 = find('phone2', 'work', 'workphone', 'office'), iE = find('email', 'emailaddress', 'mail'), iO = find('company', 'organization', 'organisation', 'org'), iT = find('title', 'jobtitle'), iA = find('address'), iNo = find('note', 'notes');
    if (iN < 0 && iF < 0 && iP < 0 && iE < 0) return { error: T('Add a header row with columns like name, phone and email.') };
    const g = (r, i) => i >= 0 ? (r[i] || '').trim() : '';
    const cards = rest.map(r => { const first = g(r, iF), last = g(r, iL), full = g(r, iN) || [first, last].filter(Boolean).join(' ') || g(r, iE) || g(r, iP); const L = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + VF(full), 'N:' + (first || last ? VF(last) + ';' + VF(first) : (() => { const p = full.split(' '); return p.length > 1 ? VF(p.pop()) + ';' + VF(p.join(' ')) : ';' + VF(full); })()) + ';;;']; if (g(r, iP)) L.push('TEL;TYPE=CELL:' + g(r, iP)); if (g(r, iP2)) L.push('TEL;TYPE=WORK:' + g(r, iP2)); if (g(r, iE)) L.push('EMAIL;TYPE=INTERNET:' + g(r, iE)); if (g(r, iO)) L.push('ORG:' + VF(g(r, iO))); if (g(r, iT)) L.push('TITLE:' + VF(g(r, iT))); if (g(r, iA)) L.push('ADR;TYPE=HOME:;;' + VF(g(r, iA)) + ';;;;'); if (g(r, iNo)) L.push('NOTE:' + VF(g(r, iNo))); L.push('END:VCARD'); return L.join('\r\n'); });
    const text = cards.join('\r\n') + '\r\n';
    return { text, pre: text.slice(0, 4000), blob: new Blob([text], { type: 'text/vcard' }), name: 'contacts.vcf', note: fmt(cards.length) + ' ' + T('contacts') + ' · ' + T('Open the file on your phone or import it into Google or iCloud Contacts.') };
  },
  fromvcf(s, o, T) {
    const t = String(s).replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, ''), cards = t.split(/BEGIN:VCARD/i).slice(1); if (!cards.length) return '';
    const un = (x) => x.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1'), qp = (x) => { try { return decodeURIComponent(x.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, '%$1')); } catch (e) { return x; } };
    const rows = cards.map(c => { const r = { name: '', first: '', last: '', phones: [], emails: [], org: '', title: '', note: '' }; for (const line of c.split(/\r?\n/)) { const k = line.indexOf(':'); if (k < 0) continue; const key = line.slice(0, k).toUpperCase(), raw = line.slice(k + 1), val = /QUOTED-PRINTABLE/.test(key) ? qp(raw) : raw, name = key.split(';')[0].replace(/^ITEM\d+\./, ''); if (name === 'FN') r.name = un(val); else if (name === 'N') { const p = val.split(';'); r.last = un(p[0] || ''); r.first = un(p[1] || ''); } else if (name === 'TEL') r.phones.push(val.trim()); else if (name === 'EMAIL') r.emails.push(val.trim()); else if (name === 'ORG') r.org = un(val.split(';')[0]); else if (name === 'TITLE') r.title = un(val); else if (name === 'NOTE') r.note = un(val); } if (!r.first && !r.last && r.name) { const p = r.name.trim().split(/\s+/); if (p.length > 1) { r.last = p.pop(); r.first = p.join(' '); } else r.first = p[0]; } return r; });
    const np = Math.max(1, ...rows.map(r => r.phones.length)), ne = Math.max(1, ...rows.map(r => r.emails.length));
    const head = ['Name', 'First name', 'Last name', ...Array.from({ length: np }, (_, i) => 'Phone' + (i ? ' ' + (i + 1) : '')), ...Array.from({ length: ne }, (_, i) => 'Email' + (i ? ' ' + (i + 1) : '')), 'Company', 'Title', 'Note'];
    const data = rows.map(r => [r.name, r.first, r.last, ...Array.from({ length: np }, (_, i) => r.phones[i] || ''), ...Array.from({ length: ne }, (_, i) => r.emails[i] || ''), r.org, r.title, r.note]);
    return { text: write([head, ...data]), html: prev([head, ...data], T), note: fmt(rows.length) + ' ' + T('contacts') };
  },
};
