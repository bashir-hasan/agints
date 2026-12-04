// File tools. Files are read with the browser's File API and never leave the device.
import { zip as storeZip, crc32 } from './zip.js';
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 0) => (!isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const size = (n) => n < 1024 ? fmt(n) + ' B' : n < 1048576 ? fmt(n / 1024, 1) + ' KB' : n < 1073741824 ? fmt(n / 1048576, 2) + ' MB' : fmt(n / 1073741824, 2) + ' GB';
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
let urls = [];
const link = (blob, name) => { const u = URL.createObjectURL(blob); urls.push(u); const a = mk('a', 'btn sm ghost', name); a.href = u; a.download = name; a.dataset.counted = '1'; return a; };
const reset = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
const need = (f, T) => f ? null : { html: mk('p', 'muted', T('Choose a file, or drop it here.')), text: '' };
const needMany = (fs, T) => fs && fs.length ? null : { html: mk('p', 'muted', T('Choose files, or drop them here.')), text: '' };
const date = (ms) => new Date(ms).toLocaleString(LANG, { dateStyle: 'medium', timeStyle: 'short' });
const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (blob) => hex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
const canStream = (k) => { try { new CompressionStream(k); return true; } catch (e) { return false; } };
const pipe = async (blob, stream) => new Response(blob.stream().pipeThrough(stream)).blob();
const extOf = (n) => (n.match(/\.([^.\/]+)$/) || ['', ''])[1].toLowerCase();
const stem = (n) => n.replace(/\.[^.\/]+$/, '');

// ZIP with deflate when the browser can, falling back to stored entries.
async function deflateZip(files) {
  if (!canStream('deflate-raw')) return storeZip(files);
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const now = new Date(), dt = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), tm = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  for (const f of files) {
    const raw = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(raw);
    let data = new Uint8Array(await (await pipe(new Blob([raw]), new CompressionStream('deflate-raw'))).arrayBuffer()), method = 8;
    if (data.length >= raw.length) { data = raw; method = 0; }
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, method, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, raw.length, true); h.setUint16(26, name.length, true);
    parts.push(h.buffer, name, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, method, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, raw.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    central.push(c.buffer, name); off += 30 + name.length + data.length;
  }
  const cs = central.reduce((a, b) => a + (b.byteLength ?? b.length), 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
}
// Read the central directory of a ZIP file.
async function readZip(file, T) {
  const buf = new Uint8Array(await file.arrayBuffer()), v = new DataView(buf.buffer);
  let eo = -1; for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { eo = i; break; }
  if (eo < 0) throw new Error(T('This does not look like a ZIP file.'));
  const n = v.getUint16(eo + 10, true); let p = v.getUint32(eo + 16, true); const out = [];
  if (p === 0xFFFFFFFF) throw new Error(T('This ZIP is larger than 4 GB, which is not supported here.'));
  for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) {
    const flags = v.getUint16(p + 8, true), method = v.getUint16(p + 10, true), tm = v.getUint16(p + 12, true), dt = v.getUint16(p + 14, true), csize = v.getUint32(p + 20, true), usize = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
    const nb = buf.subarray(p + 46, p + 46 + nl), name = flags & 0x800 ? new TextDecoder().decode(nb) : [...nb].map(b => String.fromCharCode(b)).join('');
    const when = new Date(1980 + (dt >> 9), ((dt >> 5) & 15) - 1, dt & 31, tm >> 11, (tm >> 5) & 63, (tm & 31) * 2);
    out.push({ name, method, csize, usize, enc: !!(flags & 1), dir: name.endsWith('/'), when, data: () => { const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true); return buf.subarray(s, s + csize); } });
    p += 46 + nl + xl + cl;
  }
  return out;
}
async function entryBlob(e, T) {
  if (e.enc) throw new Error(T('This file is password-protected.'));
  if (e.method === 0) return new Blob([e.data()]);
  if (e.method === 8 && canStream('deflate-raw')) return pipe(new Blob([e.data()]), new DecompressionStream('deflate-raw'));
  throw new Error(T('This file uses a compression method your browser cannot open.'));
}
// A few common file signatures: [bytes at offset 0 (hex), name, extension]
const SIGS = [['25504446', 'PDF document', 'pdf'], ['89504e47', 'PNG image', 'png'], ['ffd8ff', 'JPEG image', 'jpg'], ['47494638', 'GIF image', 'gif'], ['424d', 'BMP image', 'bmp'], ['49492a00', 'TIFF image', 'tif'], ['4d4d002a', 'TIFF image', 'tif'], ['00000100', 'Icon', 'ico'], ['504b0304', 'ZIP archive', 'zip'], ['504b0506', 'ZIP archive (empty)', 'zip'], ['526172211a07', 'RAR archive', 'rar'], ['377abcaf271c', '7-Zip archive', '7z'], ['1f8b', 'Gzip archive', 'gz'], ['425a68', 'Bzip2 archive', 'bz2'], ['fd377a585a00', 'XZ archive', 'xz'], ['d0cf11e0a1b11ae1', 'Old Microsoft Office file (doc, xls, ppt)', 'doc'], ['7b5c727466', 'Rich text (RTF)', 'rtf'], ['4f676753', 'Ogg audio or video', 'ogg'], ['664c6143', 'FLAC audio', 'flac'], ['494433', 'MP3 audio', 'mp3'], ['fffb', 'MP3 audio', 'mp3'], ['fff3', 'MP3 audio', 'mp3'], ['1a45dfa3', 'Matroska or WebM video', 'mkv'], ['4d5a', 'Windows program', 'exe'], ['7f454c46', 'Linux program', 'elf'], ['cafebabe', 'Java class or Mac program', 'class'], ['cffaedfe', 'Mac program', 'macho'], ['0061736d', 'WebAssembly', 'wasm'], ['53514c69746520666f726d6174203300', 'SQLite database', 'sqlite'], ['774f4646', 'WOFF font', 'woff'], ['774f4632', 'WOFF2 font', 'woff2'], ['00010000', 'TrueType font', 'ttf'], ['4f54544f', 'OpenType font', 'otf'], ['38425053', 'Photoshop image', 'psd'], ['252150532d', 'PostScript', 'ps'], ['efbbbf', 'Text (UTF-8 with BOM)', 'txt'], ['fffe', 'Text (UTF-16)', 'txt'], ['feff', 'Text (UTF-16)', 'txt']];
function sniff(b) {
  const h = hex(b.slice(0, 16)), s = new TextDecoder('latin1').decode(b.slice(0, 64));
  if (s.slice(4, 8) === 'ftyp') { const brand = s.slice(8, 12); return /heic|heix|mif1|msf1|hevc/.test(brand) ? ['HEIC/HEIF image', 'heic'] : /avif/.test(brand) ? ['AVIF image', 'avif'] : /qt/.test(brand) ? ['QuickTime video', 'mov'] : /M4A/.test(brand) ? ['M4A audio', 'm4a'] : ['MP4 video', 'mp4']; }
  if (s.startsWith('RIFF')) { const k = s.slice(8, 12); return k === 'WEBP' ? ['WebP image', 'webp'] : k === 'WAVE' ? ['WAV audio', 'wav'] : k === 'AVI ' ? ['AVI video', 'avi'] : ['RIFF file', 'riff']; }
  for (const [sig, name, ext] of SIGS) if (h.startsWith(sig)) return [name, ext];
  if (/^\s*<\?xml/.test(s)) return /<svg/i.test(new TextDecoder().decode(b.slice(0, 2048))) ? ['SVG image', 'svg'] : ['XML document', 'xml'];
  if (/^\s*<svg/i.test(s)) return ['SVG image', 'svg'];
  if (/^\s*<(!doctype html|html|head|body)/i.test(s)) return ['HTML page', 'html'];
  if (/^\s*[{\[]/.test(s)) return ['Probably JSON or text', 'json'];
  const sample = b.slice(0, 4096); let bin = 0; for (const x of sample) if (x === 0 || (x < 9) || (x > 13 && x < 32)) bin++;
  return sample.length && bin / sample.length < 0.02 ? ['Plain text', 'txt'] : ['Unknown binary data', ''];
}
const SAME = { jpeg: 'jpg', jpe: 'jpg', tiff: 'tif', htm: 'html', docx: 'zip', xlsx: 'zip', pptx: 'zip', odt: 'zip', ods: 'zip', epub: 'zip', jar: 'zip', apk: 'zip', xls: 'doc', ppt: 'doc', msi: 'doc', webm: 'mkv', dll: 'exe', heif: 'heic', m4v: 'mp4', '3gp': 'mp4', csv: 'txt', md: 'txt', log: 'txt', js: 'txt', css: 'txt', tsv: 'txt', sql: 'txt', ini: 'txt', yml: 'txt', yaml: 'txt', svg: 'xml', json: 'txt', tgz: 'gz', otf: 'ttf', class: 'class', ico: 'ico', aac: 'mp3' };
const norm = (e) => SAME[e] || e;
const guessEnc = (b) => {
  if (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) return 'utf-8';
  if (b[0] === 0xFF && b[1] === 0xFE) return 'utf-16le';
  if (b[0] === 0xFE && b[1] === 0xFF) return 'utf-16be';
  try { new TextDecoder('utf-8', { fatal: true }).decode(b); return 'utf-8'; } catch (e) {}
  let z = 0; for (let i = 1; i < Math.min(b.length, 2000); i += 2) if (b[i] === 0) z++; if (z > 200 || (b.length < 400 && z > b.length / 4)) return 'utf-16le';
  return 'windows-1252';
};

export default {
  async mkzip(_, o, T) {
    const fs = o.files; const n = needMany(fs, T); if (n) return n;
    reset(); const used = {}, list = fs.map(f => { let nm = f.name, k = 2; while (used[nm.toLowerCase()]) nm = stem(f.name) + '-' + (k++) + (extOf(f.name) ? '.' + extOf(f.name) : ''); used[nm.toLowerCase()] = 1; return { name: nm, blob: f }; });
    const blob = o.level === 'off' ? await storeZip(list) : await deflateZip(list), total = fs.reduce((a, f) => a + f.size, 0), name = (String(o.name || 'files').trim().replace(/[\\/:*?"<>|]+/g, '-') || 'files').replace(/\.zip$/i, '') + '.zip';
    return { html: mk('p', '', fmt(fs.length) + ' ' + T('files') + ' · ' + size(total) + ' → ' + size(blob.size)), blob, name, text: '', note: T('Press Download to save it.') };
  },
  async unzip(_, o, T) {
    const n = need(o.file, T); if (n) return n; reset();
    const es = (await readZip(o.file, T)).filter(e => !e.dir), box = mk('div', 'kit-files'), got = [];
    if (!es.length) return { html: mk('p', 'muted', T('This ZIP file is empty.')), text: '' };
    for (const e of es) {
      const row = mk('div', 'kit-file'), info = mk('span', '', e.name + ' · ' + size(e.usize));
      try { const b = await entryBlob(e, T); got.push({ name: e.name, blob: b }); row.append(info, link(b, e.name.split('/').pop())); }
      catch (err) { row.append(info, mk('small', 'kit-err', err.message)); }
      box.append(row);
    }
    return { html: box, text: es.map(e => e.name).join('\n'), note: got.length ? T('Click a file to save it.') + ' ' + fmt(got.length) + ' / ' + fmt(es.length) : '' };
  },
  async zipview(_, o, T) {
    if (!o.file) return { table: { head: [], rows: [] }, note: T('Choose a file, or drop it here.') };
    const es = await readZip(o.file, T), files = es.filter(e => !e.dir), us = files.reduce((a, e) => a + e.usize, 0), cs = files.reduce((a, e) => a + e.csize, 0);
    return { table: { head: [T('Name'), T('Size'), T('Packed'), T('Changed')], rows: es.map(e => [e.name + (e.enc ? ' 🔒' : ''), e.dir ? '—' : size(e.usize), e.dir ? '—' : size(e.csize), date(e.when)]) }, note: fmt(files.length) + ' ' + T('files') + ' · ' + size(us) + ' → ' + size(cs) + (us ? ' (' + fmt(100 - cs / us * 100, 0) + '% ' + T('smaller') + ')' : '') };
  },
  async gz(_, o, T) {
    const n = need(o.file, T); if (n) return n; if (!canStream('gzip')) return { error: T('Your browser cannot do this. Try a recent Chrome, Edge, Firefox or Safari.') };
    const b = await pipe(o.file, new CompressionStream('gzip'));
    return { html: mk('p', '', size(o.file.size) + ' → ' + size(b.size)), text: '', blob: new Blob([b], { type: 'application/gzip' }), name: o.file.name + '.gz', note: T('Press Download to save it.') };
  },
  async gunzip(_, o, T) {
    const n = need(o.file, T); if (n) return n; if (!canStream('gzip')) return { error: T('Your browser cannot do this. Try a recent Chrome, Edge, Firefox or Safari.') };
    const head = new Uint8Array(await o.file.slice(0, 2).arrayBuffer()); if (head[0] !== 0x1f || head[1] !== 0x8b) return { error: T('This is not a gzip file.') };
    let b; try { b = await pipe(o.file, new DecompressionStream('gzip')); } catch (e) { return { error: T('This file is damaged or incomplete.') }; }
    const name = o.file.name.replace(/\.t?gz$/i, (m) => m.toLowerCase() === '.tgz' ? '.tar' : '') || 'file';
    return { html: mk('p', '', size(o.file.size) + ' → ' + size(b.size)), text: '', blob: b, name, note: T('Press Download to save it.') };
  },
  async split(_, o, T) {
    const n = need(o.file, T); if (n) return n; reset();
    const part = Math.max(0.01, Number(o.mb) || 10) * 1048576, count = Math.ceil(o.file.size / part);
    if (count > 999) return { error: T('That would make more than 999 parts. Choose bigger parts.') };
    if (count < 2) return { error: T('The file is already smaller than one part.') };
    const parts = []; for (let i = 0; i < count; i++) parts.push({ name: o.file.name + '.' + String(i + 1).padStart(3, '0'), blob: o.file.slice(i * part, (i + 1) * part) });
    const box = mk('div', 'kit-files'); parts.forEach(p => { const r = mk('div', 'kit-file'); r.append(mk('span', '', size(p.blob.size)), link(p.blob, p.name)); box.append(r); });
    return { html: box, text: '', blob: await storeZip(parts), name: o.file.name + '-parts.zip', note: T('Save the parts one by one, or press Download for all of them in one ZIP. Use "Join split files" to put them back together.') };
  },
  async join(_, o, T) {
    const fs = o.files; const n = needMany(fs, T); if (n) return n;
    const sorted = [...fs].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const name = String(o.name || '').trim() || sorted[0].name.replace(/\.(\d{3}|part\d+)$/i, '');
    const blob = new Blob(sorted);
    return { html: mk('p', '', sorted.map(f => f.name).join(' + ')), text: '', blob, name, note: size(blob.size) + ' · ' + T('Press Download to save it.') };
  },
  async rename(_, o, T) {
    const fs = o.files; const n = needMany(fs, T); if (n) return n;
    const list = [...fs]; if (o.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); else if (o.sort === 'date') list.sort((a, b) => a.lastModified - b.lastModified); else if (o.sort === 'size') list.sort((a, b) => a.size - b.size);
    const start = Number(o.start) || 0, pad = Math.max(1, Math.min(8, Number(o.pad) || 1)), pat = String(o.pattern || '{name}'), used = {};
    const out = list.map((f, i) => {
      const ext = extOf(f.name); let nm = pat.replace(/\{name\}/g, stem(f.name)).replace(/\{n\}/g, String(start + i).padStart(pad, '0')).replace(/\{ext\}/g, ext);
      if (o.find) nm = nm.split(o.find).join(o.repl || '');
      if (o.case === 'lower') nm = nm.toLowerCase(); else if (o.case === 'upper') nm = nm.toUpperCase();
      if (o.spaces === 'dash') nm = nm.replace(/\s+/g, '-'); else if (o.spaces === 'under') nm = nm.replace(/\s+/g, '_');
      nm = nm.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'file';
      let full = nm + (ext && !pat.includes('{ext}') ? '.' + (o.case === 'upper' ? ext.toUpperCase() : ext) : ''), k = 2;
      while (used[full.toLowerCase()]) full = nm + '-' + (k++) + (ext && !pat.includes('{ext}') ? '.' + ext : ''); used[full.toLowerCase()] = 1;
      return { from: f.name, name: full, blob: f };
    });
    const t = mk('table', 'kit-table'), tb = mk('tbody'); out.forEach(x => { const r = mk('tr'); r.append(mk('td', '', x.from), mk('td', '', '→'), mk('td', '', x.name)); tb.append(r); }); t.append(tb);
    const wrap = mk('div', 'kit-tablewrap'); wrap.append(t);
    return { html: wrap, text: out.map(x => x.from + ' → ' + x.name).join('\n'), blob: await storeZip(out), name: 'renamed.zip', note: T('Press Download to get the renamed files in a ZIP. Your original files are not changed.') };
  },
  async ftype(_, o, T) {
    if (!o.file) return { stats: [], note: T('Choose a file, or drop it here.') };
    const b = new Uint8Array(await o.file.slice(0, 4096).arrayBuffer()), [kind, ext] = sniff(b), have = extOf(o.file.name);
    const match = !ext ? '—' : !have ? T('No extension') : norm(have) === norm(ext) ? '✓ ' + T('Matches') : '✗ ' + T('Does not match');
    const rows = [[T('Contents'), T(kind)], [T('Usual extension'), ext ? '.' + ext : '—'], [T('Extension now'), have ? '.' + have : '—'], [T('Extension check'), match], [T('First bytes'), hex(b.slice(0, 8)).replace(/(..)/g, '$1 ').trim()]];
    return { stats: rows, note: ext && have && norm(have) !== norm(ext) ? T('The extension does not match what is inside. Be careful opening files you were not expecting, especially programs.') : '' };
  },
  async info(_, o, T) {
    if (!o.file) return { stats: [], note: T('Choose a file, or drop it here.') };
    const f = o.file;
    return { stats: [[T('Name'), f.name], [T('Size'), size(f.size) + (f.size >= 1024 ? ' (' + fmt(f.size) + ' B)' : '')], [T('Type'), f.type || '—'], [T('Last changed'), f.lastModified ? date(f.lastModified) : '—'], ['SHA-256', f.size > 1073741824 ? '—' : await sha256(f)]] };
  },
  async hex(_, o, T) {
    if (!o.file) return { pre: T('Choose a file, or drop it here.'), text: '' };
    const from = Math.max(0, Math.min(o.file.size, Math.floor(Number(o.from) || 0))), len = Number(o.len) || 4096, b = new Uint8Array(await o.file.slice(from, from + len).arrayBuffer()), lines = [];
    for (let i = 0; i < b.length; i += 16) { const row = b.subarray(i, i + 16); lines.push((from + i).toString(16).padStart(8, '0') + '  ' + [...row].map((x, j) => x.toString(16).padStart(2, '0') + (j === 7 ? ' ' : '')).join(' ').padEnd(49) + ' |' + [...row].map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '.').join('') + '|'); }
    const pre = lines.join('\n') || T('Nothing to show here.');
    return { pre, text: pre, note: fmt(from) + '–' + fmt(from + b.length) + ' / ' + fmt(o.file.size) + ' B' };
  },
  async cmp(_, o, T) {
    if (!o.a || !o.b) return { stats: [], note: T('Choose two files to compare.') };
    let first = -1; const CH = 4194304, len = Math.min(o.a.size, o.b.size);
    for (let p = 0; p < len && first < 0; p += CH) { const x = new Uint8Array(await o.a.slice(p, p + CH).arrayBuffer()), y = new Uint8Array(await o.b.slice(p, p + CH).arrayBuffer()); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) { first = p + i; break; } }
    if (first < 0 && o.a.size !== o.b.size) first = len;
    const same = first < 0;
    return { stats: [[T('Result'), same ? '✓ ' + T('Identical') : '✗ ' + T('Different')], [T('First file'), size(o.a.size)], [T('Second file'), size(o.b.size)], [T('First difference at byte'), same ? '—' : fmt(first)]], note: same ? T('Every byte is the same, whatever the file names or dates.') : '' };
  },
  async dupes(_, o, T) {
    const fs = o.files; if (!fs || !fs.length) return { table: { head: [], rows: [] }, note: T('Choose files, or drop them here.') };
    const by = {}; for (const f of fs) { if (f.size > 1073741824) continue; const h = f.size + ':' + await sha256(f); (by[h] = by[h] || []).push(f); }
    const groups = Object.values(by).filter(g => g.length > 1); let g = 0, waste = 0; const rows = [];
    groups.forEach(gr => { g++; waste += gr[0].size * (gr.length - 1); gr.forEach((f, i) => rows.push([g, f.name, size(f.size), i ? T('Copy') : T('Keep')])); });
    return { table: { head: [T('Group'), T('Name'), T('Size'), ''], rows }, note: groups.length ? fmt(groups.length) + ' ' + T('groups of duplicates') + ' · ' + size(waste) + ' ' + T('could be freed') : '✓ ' + T('No duplicates among') + ' ' + fmt(fs.length) + ' ' + T('files') };
  },
  async list(_, o, T) {
    const fs = o.files; if (!fs || !fs.length) return '';
    if (o.fmt === 'txt') return fs.map(f => f.name).join('\n');
    const rows = fs.map(f => [f.name, f.size, new Date(f.lastModified).toISOString().slice(0, 19).replace('T', ' '), f.type || '']);
    if (o.fmt === 'md') return '| ' + [T('Name'), T('Size'), T('Changed'), T('Type')].join(' | ') + ' |\n|---|---:|---|---|\n' + rows.map(r => '| ' + [r[0].replace(/\|/g, '\\|'), size(r[1]), r[2], r[3]].join(' | ') + ' |').join('\n');
    const q = (v) => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
    return [[T('Name'), T('Size') + ' (B)', T('Changed'), T('Type')], ...rows].map(r => r.map(q).join(',')).join('\n');
  },
  async mergetxt(_, o, T) {
    const fs = o.files; if (!fs || !fs.length) return '';
    const parts = [];
    for (let i = 0; i < fs.length; i++) {
      let t = (await fs[i].text()).replace(/^﻿/, '').replace(/\r\n/g, '\n').replace(/\n+$/, '');
      if (o.header && i > 0) t = t.replace(/^[^\n]*\n?/, '');
      parts.push(o.sep === 'name' ? '=== ' + fs[i].name + ' ===\n' + t : t);
    }
    return parts.join({ none: '', blank: '\n\n', name: '\n\n' }[o.sep] ?? '\n') + '\n';
  },
  async enc(_, o, T) {
    if (!o.file) return '';
    const b = new Uint8Array(await o.file.arrayBuffer()), from = o.from === 'auto' ? guessEnc(b) : o.from;
    let t; try { t = new TextDecoder(from).decode(b).replace(/^﻿/, ''); } catch (e) { return { error: T('Your browser cannot read this encoding.') }; }
    const blob = new Blob([(o.bom ? '﻿' : '') + t], { type: 'text/plain;charset=utf-8' });
    return { text: t, pre: t.slice(0, 20000) + (t.length > 20000 ? '\n…' : ''), blob, name: stem(o.file.name) + '-utf8.' + (extOf(o.file.name) || 'txt'), note: T('Read as') + ' ' + from.toUpperCase() + '. ' + T('If it still looks wrong, pick another encoding above.') };
  },
  async eol(_, o, T) {
    if (!o.file) return { stats: [], note: T('Choose a file, or drop it here.') };
    const t = await o.file.text(), crlf = (t.match(/\r\n/g) || []).length, lf = (t.match(/(?<!\r)\n/g) || []).length, cr = (t.match(/\r(?!\n)/g) || []).length;
    const out = t.replace(/\r\n|\r/g, '\n').replace(/\n/g, o.to === 'crlf' ? '\r\n' : '\n');
    return { stats: [[T('Windows (CRLF) lines'), fmt(crlf)], [T('Mac/Linux (LF) lines'), fmt(lf)], [T('Old Mac (CR) lines'), fmt(cr)]], blob: new Blob([out], { type: 'text/plain;charset=utf-8' }), name: o.file.name, note: T('Press Download to save it.') };
  },
  async b64file(s, o, T) {
    let t = String(s || '').trim(); if (!t) return { stats: [], note: T('Paste Base64 text or a data: URL.') };
    let type = ''; const m = t.match(/^data:([^;,]*)(;[^,]*)?,/); if (m) { type = m[1]; t = t.slice(m[0].length); }
    t = t.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '=';
    let bytes; try { const bin = atob(t); bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); } catch (e) { return { error: T('This is not valid Base64.') }; }
    const [kind, ext] = sniff(bytes.slice(0, 4096)), name = String(o.name || '').trim() || 'file' + (ext ? '.' + ext : '.bin');
    return { stats: [[T('Size'), size(bytes.length)], [T('Contents'), T(kind)], [T('File name'), name]], blob: new Blob([bytes], { type: type || 'application/octet-stream' }), name, note: T('Press Download to save it.') };
  },
  async docx(_, o, T) {
    if (!o.file) return '';
    const es = await readZip(o.file, T), doc = es.find(e => e.name === 'word/document.xml'); if (!doc) return { error: T('This does not look like a Word .docx file.') };
    const xml = await (await entryBlob(doc, T)).text(), d = new DOMParser().parseFromString(xml, 'application/xml'), W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', out = [];
    for (const p of d.getElementsByTagNameNS(W, 'p')) {
      let line = ''; const walk = (n) => { for (const c of n.childNodes) { if (c.namespaceURI === W) { if (c.localName === 't') line += c.textContent; else if (c.localName === 'tab') line += '\t'; else if (c.localName === 'br' || c.localName === 'cr') line += '\n'; else if (c.localName !== 'p') walk(c); } else if (c.nodeType === 1) walk(c); } };
      walk(p); out.push(line);
    }
    const t = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return { text: t, pre: t, blob: new Blob([t], { type: 'text/plain;charset=utf-8' }), name: stem(o.file.name) + '.txt' };
  },
  dltime(_, o, T) {
    const mult = { KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12 }, bits = (Number(o.size) || 0) * mult[o.unit] * 8, sp = { Kbps: 1e3, Mbps: 1e6, Gbps: 1e9, MBs: 8e6 }[o.sunit] * (Number(o.speed) || 0);
    if (!(sp > 0) || !(bits >= 0)) return { error: T('Enter a valid number.') };
    const s = bits / sp, real = s / 0.85, show = (x) => x < 60 ? fmt(x, 1) + ' ' + T('seconds') : x < 3600 ? fmt(Math.floor(x / 60)) + ' ' + T('min') + ' ' + fmt(Math.round(x % 60)) + ' ' + T('s') : fmt(Math.floor(x / 3600)) + ' ' + T('h') + ' ' + fmt(Math.round(x % 3600 / 60)) + ' ' + T('min');
    return { stats: [[T('At full speed'), show(s)], [T('More realistic'), show(real)]], note: T('Internet speeds are usually in megabits (Mbps); file sizes are in megabytes (MB). 1 MB/s is 8 Mbps. "More realistic" allows about 15% for overheads.') };
  },
};
export { readZip, entryBlob, deflateZip };
