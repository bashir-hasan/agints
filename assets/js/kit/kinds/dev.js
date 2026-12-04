// Developer tools. Each function takes (text, options, translate) and returns a result for the engine.
const LANG = document.documentElement.lang || 'en';
const enc = new TextEncoder(), dec = new TextDecoder();
const ind = (o) => o.ind === 't' ? '\t' : ' '.repeat(+o.ind || 2);
const toB64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = (s) => { s = s.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); return Uint8Array.from(b, c => c.charCodeAt(0)); };
const xesc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function jsonParse(s, T) {
  try { return { v: JSON.parse(s) }; }
  catch (e) {
    const m = String(e.message).match(/position (\d+)/); let where = '';
    if (m) { const pos = +m[1], before = s.slice(0, pos); const line = before.split('\n').length, col = pos - before.lastIndexOf('\n'); where = ' (' + T('line') + ' ' + line + ', ' + T('column') + ' ' + col + ')'; }
    else { const lc = String(e.message).match(/line (\d+) column (\d+)/); if (lc) where = ' (' + T('line') + ' ' + lc[1] + ', ' + T('column') + ' ' + lc[2] + ')'; }
    return { err: T('Invalid JSON') + where + ': ' + e.message };
  }
}
const sortKeys = (v) => Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])])) : v;

function yaml(v, d = 0) {
  const pad = '  '.repeat(d);
  const scalar = (x) => {
    if (x === null) return 'null'; if (typeof x !== 'string') return String(x);
    if (x === '' || /^[\s]|[\s]$|^[-?:,[\]{}#&*!|>'"%@`]|: | #|^(true|false|null|yes|no|on|off|~)$|^[-+]?\d/i.test(x) || x.includes('\n')) return JSON.stringify(x);
    return x;
  };
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    return v.map(x => x && typeof x === 'object' && Object.keys(x).length ? pad + '- ' + yaml(x, d + 1).trimStart() : pad + '- ' + (x && typeof x === 'object' ? (Array.isArray(x) ? '[]' : '{}') : scalar(x))).join('\n');
  }
  if (v && typeof v === 'object') {
    const keys = Object.keys(v); if (!keys.length) return '{}';
    return keys.map(k => { const x = v[k], key = scalar(k);
      if (x && typeof x === 'object' && Object.keys(x).length) return pad + key + ':\n' + yaml(x, d + 1);
      return pad + key + ': ' + (x && typeof x === 'object' ? (Array.isArray(x) ? '[]' : '{}') : scalar(x)); }).join('\n');
  }
  return pad + scalar(v);
}
function toXml(v, name, d, sp) {
  const pad = sp.repeat(d), tag = String(name).replace(/[^\w.-]/g, '_').replace(/^(\d)/, '_$1') || 'item';
  if (Array.isArray(v)) return v.map(x => toXml(x, tag, d, sp)).join('\n');
  if (v && typeof v === 'object') {
    const attrs = Object.keys(v).filter(k => k.startsWith('@')).map(k => ' ' + k.slice(1) + '="' + xesc(v[k]) + '"').join('');
    const kids = Object.keys(v).filter(k => !k.startsWith('@') && k !== '#text');
    const text = v['#text'] !== undefined ? xesc(v['#text']) : '';
    if (!kids.length) return pad + '<' + tag + attrs + (text ? '>' + text + '</' + tag + '>' : '/>');
    return pad + '<' + tag + attrs + '>' + text + '\n' + kids.map(k => toXml(v[k], k, d + 1, sp)).join('\n') + '\n' + pad + '</' + tag + '>';
  }
  return pad + '<' + tag + (v === null ? '/>' : '>' + xesc(v) + '</' + tag + '>');
}
function tsType(v, name, out, seen) {
  if (v === null) return 'null';
  if (Array.isArray(v)) {
    if (!v.length) return 'unknown[]';
    const types = [...new Set(v.map(x => tsType(x, name + 'Item', out, seen)))];
    return (types.length > 1 ? '(' + types.join(' | ') + ')' : types[0]) + '[]';
  }
  if (typeof v === 'object') {
    const iname = name.charAt(0).toUpperCase() + name.slice(1).replace(/[^\w]/g, '');
    if (!seen.has(iname)) {
      seen.add(iname);
      const lines = Object.keys(v).map(k => '  ' + (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + tsType(v[k], k, out, seen) + ';');
      out.push('export interface ' + iname + ' {\n' + lines.join('\n') + '\n}');
    }
    return iname;
  }
  return typeof v;
}
function xmlParse(s, T) {
  const doc = new DOMParser().parseFromString(s, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) return { err: T('Invalid XML') + ': ' + (err.textContent || '').split('\n').filter(Boolean).slice(0, 2).join(' ') };
  return { doc };
}
function xmlPretty(node, d, sp) {
  const pad = sp.repeat(d); let out = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 1) {
      const attrs = [...n.attributes].map(a => ' ' + a.name + '="' + xesc(a.value) + '"').join('');
      const kids = [...n.childNodes].filter(c => !(c.nodeType === 3 && !c.nodeValue.trim()));
      if (!kids.length) out += pad + '<' + n.nodeName + attrs + '/>\n';
      else if (kids.length === 1 && kids[0].nodeType === 3) out += pad + '<' + n.nodeName + attrs + '>' + xesc(kids[0].nodeValue.trim()).replace(/&quot;/g, '"') + '</' + n.nodeName + '>\n';
      else out += pad + '<' + n.nodeName + attrs + '>\n' + xmlPretty(n, d + 1, sp) + pad + '</' + n.nodeName + '>\n';
    } else if (n.nodeType === 3 && n.nodeValue.trim()) out += pad + xesc(n.nodeValue.trim()).replace(/&quot;/g, '"') + '\n';
    else if (n.nodeType === 4) out += pad + '<![CDATA[' + n.nodeValue + ']]>\n';
    else if (n.nodeType === 8) out += pad + '<!--' + n.nodeValue + '-->\n';
    else if (n.nodeType === 7) out += pad + '<?' + n.target + ' ' + n.data + '?>\n';
  }
  return out;
}
function xmlToObj(el) {
  const o = {};
  for (const a of el.attributes) o['@' + a.name] = a.value;
  const kids = [...el.children];
  const text = [...el.childNodes].filter(n => n.nodeType === 3 || n.nodeType === 4).map(n => n.nodeValue).join('').trim();
  if (!kids.length && !el.attributes.length) return text;
  if (text) o['#text'] = text;
  for (const k of kids) { const v = xmlToObj(k); if (k.nodeName in o) { if (!Array.isArray(o[k.nodeName])) o[k.nodeName] = [o[k.nodeName]]; o[k.nodeName].push(v); } else o[k.nodeName] = v; }
  return o;
}
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const INLINE = new Set('a abbr b bdi bdo cite code data dfn em i kbd mark q s samp small span strong sub sup time u var label'.split(' '));
function htmlPretty(html, sp) {
  const out = []; let d = 0, line = '';
  const flush = () => { const t = line.replace(/\s+/g, ' ').trim(); if (t) out.push(sp.repeat(d) + t); line = ''; };
  const tokens = html.replace(/\r/g, '').match(/<!--[\s\S]*?-->|<(pre|textarea|script|style)\b[\s\S]*?<\/\1\s*>|<!?[^>]+>|[^<]+/gi) || [];
  for (const t of tokens) {
    const m = t.match(/^<\/?([a-zA-Z][\w-]*)/), name = m ? m[1].toLowerCase() : '';
    if (!t.startsWith('<') || INLINE.has(name) || (name && VOID.has(name) && ['br', 'img', 'wbr'].includes(name))) { line += t; continue; }
    flush();
    if (/^<(pre|textarea|script|style)\b/i.test(t) || t.startsWith('<!')) { out.push(sp.repeat(d) + t.trim()); continue; }
    if (t.startsWith('</')) { d = Math.max(0, d - 1); out.push(sp.repeat(d) + t); continue; }
    out.push(sp.repeat(d) + t);
    if (!VOID.has(name) && !t.endsWith('/>')) d++;
  }
  flush();
  return out.join('\n');
}
const SQLK = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'OUTER JOIN', 'FULL JOIN', 'CROSS JOIN', 'JOIN', 'ON', 'UNION ALL', 'UNION', 'AND', 'OR', 'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE', 'WITH', 'RETURNING'];
const SQLW = 'as asc desc distinct in is not null like between case when then else end count sum avg min max exists all any primary key foreign references default unique index into by limit'.split(' ');

const HTTP = [[100, 'Continue', 'Go on sending the request body.'], [101, 'Switching Protocols', 'The server is changing protocol, for example to WebSocket.'], [200, 'OK', 'The request worked.'], [201, 'Created', 'A new resource was made.'], [202, 'Accepted', 'Received, but not finished yet.'], [204, 'No Content', 'It worked and there is nothing to send back.'], [206, 'Partial Content', 'Only part of the file was sent, as asked.'], [301, 'Moved Permanently', 'The page has a new address for good.'], [302, 'Found', 'The page is temporarily somewhere else.'], [303, 'See Other', 'Get the result from another address.'], [304, 'Not Modified', 'Use the copy you already have.'], [307, 'Temporary Redirect', 'Temporarily elsewhere; repeat the same request there.'], [308, 'Permanent Redirect', 'Moved for good; repeat the same request there.'], [400, 'Bad Request', 'The request was malformed.'], [401, 'Unauthorized', 'You need to sign in.'], [402, 'Payment Required', 'Payment is needed first.'], [403, 'Forbidden', 'You are not allowed to see this.'], [404, 'Not Found', 'Nothing exists at this address.'], [405, 'Method Not Allowed', 'This action is not allowed here.'], [406, 'Not Acceptable', 'No version matches what you asked for.'], [408, 'Request Timeout', 'The request took too long.'], [409, 'Conflict', 'It clashes with the current state.'], [410, 'Gone', 'Removed for good.'], [411, 'Length Required', 'The request must say its size.'], [413, 'Content Too Large', 'The upload is too big.'], [414, 'URI Too Long', 'The address is too long.'], [415, 'Unsupported Media Type', 'That file type is not accepted.'], [418, "I'm a teapot", 'A joke code from 1998.'], [422, 'Unprocessable Content', 'The data is understood but not valid.'], [425, 'Too Early', 'Try again later to avoid a replay.'], [429, 'Too Many Requests', 'Slow down; you hit a rate limit.'], [431, 'Request Header Fields Too Large', 'The headers are too big.'], [451, 'Unavailable For Legal Reasons', 'Blocked for legal reasons.'], [500, 'Internal Server Error', 'Something broke on the server.'], [501, 'Not Implemented', 'The server cannot do this yet.'], [502, 'Bad Gateway', 'A server in the middle got a bad answer.'], [503, 'Service Unavailable', 'The server is busy or down for maintenance.'], [504, 'Gateway Timeout', 'A server in the middle waited too long.'], [505, 'HTTP Version Not Supported', 'That HTTP version is not supported.'], [507, 'Insufficient Storage', 'The server is out of space.'], [511, 'Network Authentication Required', 'Sign in to the network first, like hotel Wi-Fi.']];

function cronField(f, min, max, names) {
  const vals = new Set();
  for (let part of f.split(',')) {
    if (names) for (const [i, n] of names.entries()) part = part.replace(new RegExp(n, 'i'), String(i + (min === 1 ? 1 : 0)));
    let [range, step] = part.split('/'); step = step ? +step : 1;
    let a, b;
    if (range === '*' || range === '?') { a = min; b = max; } else if (range.includes('-')) [a, b] = range.split('-').map(Number); else { a = +range; b = step > 1 ? max : a; }
    if ([a, b, step].some(x => !Number.isInteger(x)) || a < min || b > max || step < 1) throw new Error(f);
    for (let x = a; x <= b; x += step) vals.add(x);
  }
  return vals;
}

export default {
  jsonfmt(s, o, T) { if (!s.trim()) return ''; const r = jsonParse(s, T); if (r.err) return { error: r.err }; return JSON.stringify(o.sort ? sortKeys(r.v) : r.v, null, ind(o)); },
  jsonvalid(s, o, T) {
    if (!s.trim()) return { stats: [[T('Status'), '—']] };
    const r = jsonParse(s, T); if (r.err) return { error: r.err };
    let depth = 0, keys = 0; const walk = (v, d) => { depth = Math.max(depth, d); if (v && typeof v === 'object') for (const k in v) { if (!Array.isArray(v)) keys++; walk(v[k], d + 1); } }; walk(r.v, 0);
    return { stats: [[T('Status'), '✓ ' + T('Valid JSON')], [T('Top level'), Array.isArray(r.v) ? T('Array') : typeof r.v === 'object' && r.v ? T('Object') : typeof r.v], [T('Keys'), keys], [T('Depth'), depth], [T('Size'), enc.encode(JSON.stringify(r.v)).length + ' B ' + T('minified')]] };
  },
  jsonmin(s, o, T) { if (!s.trim()) return ''; const r = jsonParse(s, T); return r.err ? { error: r.err } : JSON.stringify(r.v); },
  jsonyaml(s, o, T) { if (!s.trim()) return ''; const r = jsonParse(s, T); return r.err ? { error: r.err } : yaml(r.v) + '\n'; },
  jsonxml(s, o, T) { if (!s.trim()) return ''; const r = jsonParse(s, T); if (r.err) return { error: r.err }; const v = r.v; const root = o.root || 'root'; return '<?xml version="1.0" encoding="UTF-8"?>\n' + (Array.isArray(v) || typeof v !== 'object' || v === null ? toXml({ item: v }, root, 0, '  ') : toXml(v, root, 0, '  ')); },
  jsonts(s, o, T) { if (!s.trim()) return ''; const r = jsonParse(s, T); if (r.err) return { error: r.err }; const out = []; const top = tsType(r.v, o.name || 'Root', out, new Set()); return (out.length ? out.reverse().join('\n\n') : 'export type ' + (o.name || 'Root') + ' = ' + top + ';') + '\n'; },
  xmlfmt(s, o, T) { if (!s.trim()) return ''; const r = xmlParse(s.trim(), T); if (r.err) return { error: r.err }; const decl = s.trim().match(/^<\?xml[^>]*\?>/); return (decl ? decl[0] + '\n' : '') + xmlPretty(r.doc, 0, ind(o)).trimEnd(); },
  xmljson(s, o, T) { if (!s.trim()) return ''; const r = xmlParse(s.trim(), T); if (r.err) return { error: r.err }; const root = r.doc.documentElement; return JSON.stringify({ [root.nodeName]: xmlToObj(root) }, null, 2); },
  htmlfmt(s, o) { return s.trim() ? htmlPretty(s, ind(o)) : ''; },
  htmlmin(s) {
    const keep = []; s = s.replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1\s*>/gi, m => { keep.push(m); return '\u0000' + (keep.length - 1) + '\u0000'; });
    s = s.replace(/<!--(?!\[if)[\s\S]*?-->/g, '').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[i]);
  },
  cssfmt(s, o) {
    const sp = ind(o); let d = 0, out = '', buf = '';
    const strs = []; s = s.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, m => { strs.push(m); return '\u0000' + (strs.length - 1) + '\u0000'; });
    for (const c of s) {
      if (c === '{') { out += sp.repeat(d) + buf.trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ') + ' {\n'; buf = ''; d++; }
      else if (c === '}') { if (buf.trim()) out += sp.repeat(d) + buf.trim().replace(/\s*:\s*/, ': ') + ';\n'; buf = ''; d = Math.max(0, d - 1); out += sp.repeat(d) + '}\n' + (d ? '' : '\n'); }
      else if (c === ';') { if (buf.trim()) out += sp.repeat(d) + buf.trim().replace(/\s+/g, ' ').replace(/^([\w-]+)\s*:\s*/, '$1: ') + ';\n'; buf = ''; }
      else buf += c;
    }
    if (buf.trim()) out += buf.trim() + '\n';
    return out.replace(/\u0000(\d+)\u0000/g, (_, i) => strs[i]).trim() + '\n';
  },
  cssmin(s) {
    const strs = []; s = s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, m => { strs.push(m); return '\u0000' + (strs.length - 1) + '\u0000'; });
    s = s.replace(/\/\*(?!!)[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>~+])\s*/g, '$1').replace(/;}/g, '}').replace(/(\D)0(?:px|em|rem|%)/g, '$10').trim();
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => strs[i]);
  },
  sqlfmt(s) {
    if (!s.trim()) return '';
    const strs = []; let q = s.replace(/'(?:''|[^'])*'|"(?:[^"])*"/g, m => { strs.push(m); return '\u0000' + (strs.length - 1) + '\u0000'; }).replace(/\s+/g, ' ').trim();
    const KR = new RegExp('\\s*\\b(' + [...SQLK].sort((a, b) => b.length - a.length).map(k => k.replace(' ', '\\s+')).join('|') + ')\\b\\s*', 'gi');
    q = q.replace(KR, (m, k) => { k = k.toUpperCase().replace(/\s+/g, ' '); return (['AND', 'OR', 'ON'].includes(k) ? '\n  ' : '\n') + k + ' '; });
    q = q.replace(new RegExp('\\b(' + SQLW.join('|') + ')\\b', 'gi'), m => m.toUpperCase());
    q = q.replace(/,\s*/g, ',\n  ').replace(/^(SELECT|GROUP BY|ORDER BY) /gm, '$1\n  ').replace(/\n\s*\n/g, '\n');
    return q.trim().replace(/\u0000(\d+)\u0000/g, (_, i) => strs[i]);
  },
  b64(s, o, T) {
    if (o.dir === 'enc') { const r = toB64(enc.encode(s)); return o.url ? r.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : r; }
    if (!s.trim()) return '';
    try { return dec.decode(fromB64(s.replace(/^data:[^,]*,/, ''))); } catch (e) { return { error: T('This is not valid Base64.') }; }
  },
  async fileb64(_, o, T) {
    if (!o.file) return { note: T('Choose a file.') };
    if (o.file.size > 20 * 1048576) return { error: T('Files up to 20 MB only.') };
    const b = toB64(new Uint8Array(await o.file.arrayBuffer())), url = 'data:' + (o.file.type || 'application/octet-stream') + ';base64,' + b;
    return o.fmt === 'raw' ? b : o.fmt === 'css' ? 'background-image: url("' + url + '");' : o.fmt === 'img' ? '<img src="' + url + '" alt="">' : url;
  },
  url(s, o, T) {
    if (o.dir === 'enc') return s.split('\n').map(l => o.all ? encodeURI(l) : encodeURIComponent(l)).join('\n');
    try { return s.split('\n').map(l => decodeURIComponent(l.replace(/\+/g, ' '))).join('\n'); } catch (e) { return { error: T('This text has a broken % code.') }; }
  },
  urlparse(s, o, T) {
    const t = s.trim(); if (!t) return { table: { head: [T('Part'), T('Value')], rows: [] } };
    let u; try { u = new URL(/^[a-z][\w+.-]*:/i.test(t) ? t : 'https://' + t); } catch (e) { return { error: T('This is not a valid web address.') }; }
    const rows = [[T('Protocol'), u.protocol], [T('Host'), u.hostname], [T('Port'), u.port || '—'], [T('Path'), decodeURIComponent(u.pathname)], [T('Fragment'), u.hash || '—']];
    if (u.username) rows.push([T('User'), u.username]);
    for (const [k, v] of u.searchParams) rows.push(['?' + k, v]);
    return { table: { head: [T('Part'), T('Value')], rows } };
  },
  ent(s, o) {
    if (o.dir === 'dec') { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; }
    let r = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    if (o.all) r = r.replace(/[^\x00-\x7F]/gu, c => '&#' + c.codePointAt(0) + ';');
    return r;
  },
  escape(s, o, T) {
    const L = o.lang, un = o.dir === 'unesc';
    if (L === 'json') { if (!un) return JSON.stringify(s).slice(1, -1); try { return JSON.parse('"' + s.replace(/(^|[^\\])"/g, '$1\\"').replace(/\n/g, '\\n') + '"'); } catch (e) { return { error: T('This is not a valid escaped string.') }; } }
    if (L === 'sql') return un ? s.replace(/''/g, "'") : s.replace(/'/g, "''");
    if (L === 'csv') return un ? s.replace(/^"([\s\S]*)"$/, '$1').replace(/""/g, '"') : (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
    return un ? s.replace(/\\([.*+?^${}()|[\]\\\/])/g, '$1') : s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  },
  jwt(s, o, T) {
    const t = s.trim(); if (!t) return { pre: '' };
    const p = t.replace(/^Bearer\s+/i, '').split('.'); if (p.length < 2) return { error: T('A JWT has three parts separated by dots.') };
    let h, b; try { h = JSON.parse(dec.decode(fromB64(p[0]))); b = JSON.parse(dec.decode(fromB64(p[1]))); } catch (e) { return { error: T('This token could not be decoded.') }; }
    const when = (x) => typeof x === 'number' ? new Date(x * 1000).toLocaleString(LANG) : null;
    const notes = [];
    if (b.iat) notes.push(T('Issued') + ': ' + when(b.iat));
    if (b.nbf) notes.push(T('Valid from') + ': ' + when(b.nbf));
    if (b.exp) notes.push((b.exp * 1000 < Date.now() ? '✗ ' + T('Expired') : '✓ ' + T('Expires')) + ': ' + when(b.exp));
    const pre = '// ' + T('Header') + '\n' + JSON.stringify(h, null, 2) + '\n\n// ' + T('Payload') + '\n' + JSON.stringify(b, null, 2) + (notes.length ? '\n\n// ' + notes.join('\n// ') : '');
    return { pre, note: T('The signature is not checked. Never paste tokens that are still valid into sites you do not trust; this page keeps them on your device.') };
  },
  epoch(s, o, T) {
    const now = Date.now(), rows = [[T('Now'), String(Math.floor(now / 1000)), new Date(now).toISOString(), new Date(now).toLocaleString(LANG)]];
    for (const line of s.split('\n')) {
      const t = line.trim(); if (!t) continue;
      let d;
      if (/^-?\d+(\.\d+)?$/.test(t)) { const n = +t; d = new Date(Math.abs(n) >= 1e14 ? n / 1000 : Math.abs(n) >= 1e11 ? n : n * 1000); }
      else d = new Date(t);
      if (isNaN(d)) { rows.push([t, '?', T('Not a date or timestamp'), '']); continue; }
      rows.push([t, String(Math.floor(d / 1000)) + ' / ' + d.getTime(), d.toISOString(), d.toLocaleString(LANG)]);
    }
    return { table: { head: [T('Input'), T('Unix seconds / ms'), 'ISO 8601 (UTC)', T('Your local time')], rows } };
  },
  base(_, o, T) {
    const from = +o.from, v = String(o.v).trim().toLowerCase().replace(/^0[xbo]/, '').replace(/[\s_]/g, ''); if (!v) return { stats: [] };
    const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, from);
    const neg = v.startsWith('-'), body = neg ? v.slice(1) : v;
    if (!body || [...body].some(c => !digits.includes(c))) return { error: T('That is not a valid number in this base.') };
    let n = 0n; for (const c of body) n = n * BigInt(from) + BigInt(digits.indexOf(c));
    const s = (b) => (neg ? '-' : '') + n.toString(b);
    return { stats: [[T('Binary'), s(2).replace(/\B(?=(\d{4})+(?!\d))/g, ' ')], [T('Octal'), s(8)], [T('Decimal'), (neg ? '-' : '') + n.toLocaleString('en-US')], [T('Hex'), s(16).toUpperCase()], [T('Base 36'), s(36).toUpperCase()]] };
  },
  bytes(s, o, T) {
    if (o.to === 'bin') return [...enc.encode(s)].map(b => b.toString(2).padStart(8, '0')).join(' ');
    if (o.to === 'hex') return [...enc.encode(s)].map(b => b.toString(16).padStart(2, '0')).join(' ');
    const clean = s.replace(/0x/gi, '').replace(/[^0-9a-f]/gi, ' ').trim(); if (!clean) return '';
    let arr;
    if (o.to === 'frombin') { const b = s.replace(/[^01]/g, ''); if (b.length % 8) return { error: T('Binary text needs groups of 8 bits.') }; arr = b.match(/.{8}/g).map(x => parseInt(x, 2)); }
    else { const h = clean.replace(/\s/g, ''); if (h.length % 2) return { error: T('Hex text needs pairs of digits.') }; arr = h.match(/../g).map(x => parseInt(x, 16)); }
    return dec.decode(new Uint8Array(arr));
  },
  regex(s, o, T) {
    let re; try { re = new RegExp(o.re || '', (o.flags || '').replace(/[^dgimsuyv]/g, '').includes('g') ? o.flags : (o.flags || '') + 'g'); } catch (e) { return { error: T('Invalid regular expression') + ': ' + e.message }; }
    if (!o.re) return { table: { head: [], rows: [] } };
    const rows = []; let m, n = 0;
    while ((m = re.exec(s)) && n < 1000) { n++; rows.push([n, m.index, m[0], m.slice(1).map((g, i) => (i + 1) + ': ' + (g ?? '')).join('  ·  ') || '—']); if (m[0] === '') re.lastIndex++; }
    return { table: { head: ['#', T('Position'), T('Match'), T('Groups')], rows } };
  },
  cron(_, o, T) {
    const f = String(o.expr || '').trim().split(/\s+/);
    const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    if (f.length !== 5) return { error: T('A cron expression has 5 parts: minute, hour, day of month, month, day of week.') };
    let mi, h, dm, mo, dw;
    try { mi = cronField(f[0], 0, 59); h = cronField(f[1], 0, 23); dm = cronField(f[2], 1, 31); mo = cronField(f[3], 1, 12, MON); dw = cronField(f[4].replace(/\b7\b/, '0'), 0, 6, DOW); }
    catch (e) { return { error: T('This part is not valid') + ': ' + e.message }; }
    const dmAny = f[2] === '*' || f[2] === '?', dwAny = f[4] === '*' || f[4] === '?';
    const next = []; const d = new Date(); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1);
    for (let i = 0; i < 600000 && next.length < 5; i++) {
      const dayOk = dmAny && dwAny ? true : dmAny ? dw.has(d.getDay()) : dwAny ? dm.has(d.getDate()) : dm.has(d.getDate()) || dw.has(d.getDay());
      if (mo.has(d.getMonth() + 1) && dayOk && h.has(d.getHours()) && mi.has(d.getMinutes())) next.push(d.toLocaleString(LANG, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }));
      if (!h.has(d.getHours())) { d.setMinutes(0); d.setHours(d.getHours() + 1); } else d.setMinutes(d.getMinutes() + 1);
    }
    const list = (set, all, fmt) => set.size === all ? null : [...set].map(fmt).join(', ');
    const dayName = (n) => new Date(2023, 0, 1 + n).toLocaleDateString(LANG, { weekday: 'long' }), monName = (n) => new Date(2023, n - 1, 1).toLocaleDateString(LANG, { month: 'long' });
    const st = [[T('Minutes'), list(mi, 60, String) || T('Every minute')], [T('Hours'), list(h, 24, String) || T('Every hour')], [T('Days of the month'), list(dm, 31, String) || T('Every day')], [T('Months'), list(mo, 12, monName) || T('Every month')], [T('Days of the week'), list(dw, 7, dayName) || T('Every day')]];
    st.push([T('Next runs (your time)'), next.join(' · ') || '—']);
    return { stats: st };
  },
  chmod(_, o, T) {
    const v = String(o.v || '').trim(); let n;
    if (/^[0-7]{3,4}$/.test(v)) n = v.slice(-3).split('').map(Number);
    else if (/^[-d]?[rwx-]{9}$/.test(v)) { const s = v.slice(-9); n = [0, 3, 6].map(i => (s[i] === 'r' ? 4 : 0) + (s[i + 1] === 'w' ? 2 : 0) + (s[i + 2] === 'x' ? 1 : 0)); }
    else return { error: T('Write it like 755 or rwxr-xr-x.') };
    const sym = n.map(x => (x & 4 ? 'r' : '-') + (x & 2 ? 'w' : '-') + (x & 1 ? 'x' : '-')).join('');
    const words = (x) => [x & 4 && T('read'), x & 2 && T('write'), x & 1 && T('run')].filter(Boolean).join(', ') || T('nothing');
    return { stats: [[T('Number'), n.join('')], [T('Letters'), sym], [T('Owner'), words(n[0])], [T('Group'), words(n[1])], [T('Everyone else'), words(n[2])], [T('Command'), 'chmod ' + n.join('') + ' file']] };
  },
  subnet(_, o, T) {
    const m = String(o.v || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/);
    if (!m || m.slice(1, 5).some(x => +x > 255) || (m[5] && +m[5] > 32)) return { error: T('Write it like 192.168.1.10/24.') };
    const ip = m.slice(1, 5).reduce((a, x) => a * 256 + +x, 0), p = m[5] ? +m[5] : 32;
    const mask = p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0, net = (ip & mask) >>> 0, bc = (net | ~mask) >>> 0;
    const s = (n) => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255].join('.');
    const hosts = p >= 31 ? 2 ** (32 - p) : 2 ** (32 - p) - 2;
    return { stats: [[T('Network'), s(net) + '/' + p], [T('Subnet mask'), s(mask)], [T('Broadcast'), s(bc)], [T('First host'), p >= 31 ? s(net) : s(net + 1)], [T('Last host'), p >= 31 ? s(bc) : s(bc - 1)], [T('Usable hosts'), hosts.toLocaleString(LANG)], [T('Wildcard mask'), s(~mask >>> 0)], [T('Private range'), (net >>> 24 === 10 || (net >>> 20) === 0xAC1 || (net >>> 16) === 0xC0A8) ? T('Yes') : T('No')]] };
  },
  ua(s, o, T) {
    const u = s.trim() || navigator.userAgent;
    const pick = (list) => { for (const [n, re] of list) { const m = u.match(re); if (m) return n + (m[1] ? ' ' + m[1] : ''); } return T('Unknown'); };
    const browser = pick([['Samsung Internet', /SamsungBrowser\/([\d.]+)/], ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/], ['Opera', /(?:OPR|Opera)\/([\d.]+)/], ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/], ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/], ['Safari', /Version\/([\d.]+).*Safari/], ['curl', /curl\/([\d.]+)/], ['Googlebot', /Googlebot\/([\d.]+)/]]);
    const os = pick([['iOS', /(?:iPhone|iPad|iPod).*OS ([\d_]+)/], ['Android', /Android ([\d.]+)/], ['Windows', /Windows NT ([\d.]+)/], ['macOS', /Mac OS X ([\d_.]+)/], ['ChromeOS', /CrOS \S+ ([\d.]+)/], ['Linux', /Linux()/]]).replace(/_/g, '.').replace('Windows 10.0', 'Windows 10/11');
    const device = /iPad|Tablet|SM-T/i.test(u) ? T('Tablet') : /Mobi|iPhone|Android/i.test(u) ? T('Phone') : /bot|crawl|spider|curl/i.test(u) ? T('Bot') : T('Computer');
    const engine = /Gecko\/\d/.test(u) && /Firefox/.test(u) ? 'Gecko' : /AppleWebKit/.test(u) ? (/Chrome|CriOS|Edg/.test(u) ? 'Blink' : 'WebKit') : T('Unknown');
    return { stats: [[T('Browser'), browser], [T('System'), os], [T('Device'), device], [T('Engine'), engine]], note: s.trim() ? '' : T('Showing your own browser. Paste another user agent above to check it.') };
  },
  http(s, o, T) {
    const q = s.trim().toLowerCase();
    const rows = HTTP.filter(([c, n, d]) => !q || String(c).startsWith(q) || n.toLowerCase().includes(q) || d.toLowerCase().includes(q)).map(([c, n, d]) => [c, n, T(d)]);
    return { table: { head: [T('Code'), T('Name'), T('Meaning')], rows } };
  },
};
