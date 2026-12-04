// Data tools: a careful CSV reader (quotes, line breaks inside cells) and converters built on it.
const D = (d) => d === 't' ? '\t' : d;
function detect(s) {
  const first = s.split('\n').slice(0, 5).join('\n');
  const score = (c) => { const n = first.split('\n').map(l => l.split(c).length - 1); return n[0] ? n[0] * 10 - Math.abs(Math.max(...n) - Math.min(...n)) : 0; };
  return ['\t', ',', ';', '|'].reduce((a, c) => score(c) > score(a) ? c : a, ',');
}
function parse(s, d) {
  s = s.replace(/^﻿/, '');
  const sep = !d || d === 'auto' ? detect(s) : D(d);
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && cell === '') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return { rows: rows.filter(r => r.some(c => c !== '')), sep };
}
const field = (v, sep) => { v = v == null ? '' : String(v); return /["\n\r]/.test(v) || v.includes(sep) || /^\s|\s$/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const write = (rows, sep) => rows.map(r => r.map(c => field(c, sep)).join(sep)).join('\n');
const colIndex = (spec, header, T) => {
  const s = String(spec).trim(); if (!s) return -1;
  if (/^\d+$/.test(s)) return +s - 1;
  const i = header.findIndex(h => h.trim().toLowerCase() === s.toLowerCase()); return i;
};
const isNum = (v) => /^\s*-?\d+(?:\.\d+)?(?:e[+-]?\d+)?\s*$/i.test(v);
const width = (rows) => Math.max(0, ...rows.map(r => r.length));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default {
  csvjson(s, o, T) {
    if (!s.trim()) return '';
    const { rows } = parse(s, o.delim); const val = (v) => o.nums && isNum(v) ? Number(v) : v === '' ? null : v;
    if (!o.head) return JSON.stringify(rows.map(r => r.map(val)), null, 2);
    const [h, ...rest] = rows; const keys = h.map((k, i) => k.trim() || 'column' + (i + 1));
    return JSON.stringify(rest.map(r => Object.fromEntries(keys.map((k, i) => [k, val(r[i] ?? '')]))), null, 2);
  },
  jsoncsv(s, o, T) {
    if (!s.trim()) return '';
    let v; try { v = JSON.parse(s); } catch (e) { return { error: T('Invalid JSON') + ': ' + e.message }; }
    if (!Array.isArray(v)) v = Array.isArray(Object.values(v)[0]) ? Object.values(v)[0] : [v];
    const flat = (x, p = '', out = {}) => { if (x && typeof x === 'object' && !Array.isArray(x)) for (const k in x) flat(x[k], p ? p + '.' + k : k, out); else out[p || 'value'] = Array.isArray(x) ? JSON.stringify(x) : x; return out; };
    const objs = v.map(x => flat(x)); const keys = [...new Set(objs.flatMap(Object.keys))];
    return write([keys, ...objs.map(x => keys.map(k => x[k] ?? ''))], D(o.delim));
  },
  csvview(s, o, T) {
    const { rows } = parse(s, o.delim); if (!rows.length) return { table: { head: [], rows: [] } };
    const w = width(rows), pad = (r) => Array.from({ length: w }, (_, i) => r[i] ?? '');
    return o.head ? { table: { head: pad(rows[0]), rows: rows.slice(1).map(pad) }, note: (rows.length - 1).toLocaleString() + ' ' + T('rows') + ' · ' + w + ' ' + T('columns') } : { table: { head: Array.from({ length: w }, (_, i) => String(i + 1)), rows: rows.map(pad) } };
  },
  csvmd(s, o) {
    const { rows } = parse(s, o.delim); if (!rows.length) return '';
    const w = width(rows), cell = (c) => String(c ?? '').replace(/\|/g, '\\|').replace(/\n/g, '<br>');
    const line = (r) => '| ' + Array.from({ length: w }, (_, i) => cell(r[i])).join(' | ') + ' |';
    const align = Array.from({ length: w }, (_, i) => rows.slice(1).every(r => !r[i] || isNum(r[i])) && rows.length > 1 ? '---:' : '---');
    return [line(rows[0]), '| ' + align.join(' | ') + ' |', ...rows.slice(1).map(line)].join('\n');
  },
  mdcsv(s, o, T) {
    const lines = s.split('\n').map(l => l.trim()).filter(l => l.startsWith('|') || l.includes('|'));
    const rows = lines.filter(l => !/^\|?\s*:?-{2,}/.test(l)).map(l => l.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|').replace(/<br>/gi, '\n')));
    return rows.length ? write(rows, ',') : '';
  },
  csvhtml(s, o) {
    const { rows } = parse(s, o.delim); if (!rows.length) return '';
    const tr = (r, t) => '    <tr>' + r.map(c => '<' + t + '>' + esc(c) + '</' + t + '>').join('') + '</tr>';
    const body = (o.head ? rows.slice(1) : rows).map(r => tr(r, 'td')).join('\n');
    return '<table>\n' + (o.head ? '  <thead>\n' + tr(rows[0], 'th') + '\n  </thead>\n' : '') + '  <tbody>\n' + body + '\n  </tbody>\n</table>';
  },
  csvsql(s, o) {
    const { rows } = parse(s, o.delim); if (rows.length < 2) return '';
    const name = (x) => '`' + String(x).replace(/`/g, '') + '`';
    const t = name(o.table || 'my_table'), cols = rows[0].map((c, i) => c.trim() || 'column' + (i + 1));
    const types = cols.map((_, i) => rows.slice(1).every(r => !r[i] || /^-?\d+$/.test(r[i])) ? 'INT' : rows.slice(1).every(r => !r[i] || isNum(r[i])) ? 'DECIMAL(18,6)' : 'TEXT');
    const v = (x, i) => x === '' || x == null ? 'NULL' : types[i] !== 'TEXT' ? x.trim() : "'" + x.replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";
    const out = [];
    if (o.create) out.push('CREATE TABLE ' + t + ' (\n  ' + cols.map((c, i) => name(c) + ' ' + types[i]).join(',\n  ') + '\n);\n');
    for (const r of rows.slice(1)) out.push('INSERT INTO ' + t + ' (' + cols.map(name).join(', ') + ') VALUES (' + cols.map((_, i) => v(r[i] ?? '', i)).join(', ') + ');');
    return out.join('\n');
  },
  csvdelim(s, o) { const { rows } = parse(s, o.delim); return rows.length ? write(rows, D(o.to)) : ''; },
  csvcols(s, o, T) {
    const { rows, sep } = parse(s, o.delim); if (!rows.length) return '';
    const idx = String(o.cols).split(',').map(c => colIndex(c, rows[0], T)).filter(i => i >= 0);
    if (!idx.length) return { error: T('None of those columns were found.') };
    return write(rows.map(r => idx.map(i => r[i] ?? '')), sep);
  },
  csvsort(s, o, T) {
    const { rows, sep } = parse(s, o.delim); if (!rows.length) return '';
    const head = o.head ? [rows[0]] : [], body = o.head ? rows.slice(1) : rows;
    const i = colIndex(o.col, rows[0], T); if (i < 0) return { error: T('That column was not found.') };
    const num = body.every(r => !r[i] || isNum(r[i]));
    const coll = new Intl.Collator(document.documentElement.lang || 'en', { numeric: true, sensitivity: 'base' });
    body.sort((a, b) => num ? (parseFloat(a[i]) || 0) - (parseFloat(b[i]) || 0) : coll.compare(a[i] ?? '', b[i] ?? ''));
    if (o.dir === 'desc') body.reverse();
    return write([...head, ...body], sep);
  },
  csvdedupe(s, o, T) {
    const { rows, sep } = parse(s, o.delim); if (!rows.length) return '';
    const head = o.head ? [rows[0]] : [], body = o.head ? rows.slice(1) : rows;
    const i = String(o.col).trim() ? colIndex(o.col, rows[0], T) : -1;
    if (String(o.col).trim() && i < 0) return { error: T('That column was not found.') };
    const seen = new Set(), keep = body.filter(r => { const k = i >= 0 ? (r[i] ?? '').trim().toLowerCase() : JSON.stringify(r.map(c => c.trim())); if (seen.has(k)) return false; seen.add(k); return true; });
    return { text: write([...head, ...keep], sep), pre: write([...head, ...keep], sep), note: T('Duplicate rows removed') + ': ' + (body.length - keep.length) };
  },
  csvtranspose(s, o) {
    const { rows, sep } = parse(s, o.delim); if (!rows.length) return '';
    const w = width(rows); return write(Array.from({ length: w }, (_, c) => rows.map(r => r[c] ?? '')), sep);
  },
  csvsummary(s, o, T) {
    const { rows } = parse(s, o.delim); if (!rows.length) return { table: { head: [], rows: [] } };
    const w = width(rows), head = o.head ? rows[0] : Array.from({ length: w }, (_, i) => String(i + 1)), body = o.head ? rows.slice(1) : rows;
    const out = head.map((h, i) => {
      const vals = body.map(r => (r[i] ?? '').trim()), filled = vals.filter(Boolean), nums = filled.filter(isNum).map(Number);
      const isN = filled.length && nums.length === filled.length;
      return [h || String(i + 1), isN ? T('Numeric') : T('Text'), body.length - filled.length, new Set(filled).size, isN ? Math.min(...nums).toLocaleString() + ' – ' + Math.max(...nums).toLocaleString() : '', isN ? (nums.reduce((a, b) => a + b, 0) / nums.length).toLocaleString(undefined, { maximumFractionDigits: 2 }) : ''];
    });
    return { table: { head: [T('Column'), T('Type'), T('Empty'), T('Unique'), T('Range'), T('Average')], rows: out }, note: body.length.toLocaleString() + ' ' + T('rows') + ' · ' + w + ' ' + T('columns') };
  },
  flatten(s, o, T) {
    if (!s.trim()) return '';
    let v; try { v = JSON.parse(s); } catch (e) { return { error: T('Invalid JSON') + ': ' + e.message }; }
    if (o.dir === 'flat') { const out = {}; const walk = (x, p) => { if (x && typeof x === 'object' && Object.keys(x).length) for (const k in x) walk(x[k], p ? p + '.' + k : k); else out[p] = x; }; walk(v, ''); return JSON.stringify(out, null, 2); }
    const out = {};
    for (const [k, x] of Object.entries(v)) { const parts = k.split('.'); let cur = out; parts.forEach((p, i) => { if (i === parts.length - 1) cur[p] = x; else cur = cur[p] ??= /^\d+$/.test(parts[i + 1]) ? [] : {}; }); }
    return JSON.stringify(out, null, 2);
  },
  join(s, o) {
    let items = s.split('\n').map(x => x.trim()); if (o.skip) items = items.filter(Boolean);
    return items.map(x => o.q ? o.q + x.split(o.q).join('\\' + o.q) + o.q : x).join(String(o.sep ?? ', ').replace(/\\n/g, '\n').replace(/\\t/g, '\t'));
  },
  split(s, o) {
    const sep = String(o.sep || ',').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    return s.split(sep).map(x => { if (o.trim) x = x.trim(); if (o.unq) x = x.replace(/^(["'])([\s\S]*)\1$/, '$2'); return x; }).filter(x => x !== '').join('\n');
  },
  compare([a, b], o, T) {
    const norm = (x) => o.ci ? x.toLowerCase() : x;
    const A = [...new Set(a.split('\n').map(x => x.trim()).filter(Boolean))], B = [...new Set(b.split('\n').map(x => x.trim()).filter(Boolean))];
    const sa = new Set(A.map(norm)), sb = new Set(B.map(norm));
    const onlyA = A.filter(x => !sb.has(norm(x))), onlyB = B.filter(x => !sa.has(norm(x))), both = A.filter(x => sb.has(norm(x)));
    const n = Math.max(onlyA.length, onlyB.length, both.length);
    return { table: { head: [T('Only in A') + ' (' + onlyA.length + ')', T('Only in B') + ' (' + onlyB.length + ')', T('In both') + ' (' + both.length + ')'], rows: Array.from({ length: n }, (_, i) => [onlyA[i] ?? '', onlyB[i] ?? '', both[i] ?? '']) } };
  },
};
