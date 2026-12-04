// More developer tools: converters, validators and small generators. Everything runs in the page.
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 0) => (!isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const parse = (s, T) => { try { return [JSON.parse(s), null]; } catch (e) { return [null, { error: T('This is not valid JSON') + ': ' + e.message }]; } };
const pascal = (k) => (String(k).replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => c ? c.toUpperCase() : '').replace(/^./, c => c.toUpperCase()) || 'Field').replace(/^(\d)/, 'F$1');
const ind = (n) => '    '.repeat(n);

// A small YAML reader: block maps and lists, flow [] and {}, quoted and plain scalars, comments, | and > blocks.
function yaml(src) {
  const L = src.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\t/g, '  '));
  let i = 0;
  const strip = (l) => { let q = '', out = ''; for (let k = 0; k < l.length; k++) { const c = l[k]; if (q) { out += c; if (c === q && l[k - 1] !== '\\') q = ''; continue; } if (c === '"' || c === "'") { q = c; out += c; continue; } if (c === '#' && (k === 0 || /\s/.test(l[k - 1]))) break; out += c; } return out.replace(/\s+$/, ''); };
  const scalar = (v) => {
    v = v.trim(); if (v === '' || v === '~' || v === 'null' || v === 'Null' || v === 'NULL') return null;
    if (/^(true|True|TRUE|yes|on)$/.test(v)) return true; if (/^(false|False|FALSE|no|off)$/.test(v)) return false;
    if (/^[-+]?(\d[\d_]*)(\.\d+)?([eE][-+]?\d+)?$/.test(v)) return Number(v.replace(/_/g, '')); if (/^0x[0-9a-fA-F]+$/.test(v)) return parseInt(v, 16);
    if (v[0] === '"') return JSON.parse(v.replace(/\\'/g, "'"));
    if (v[0] === "'") return v.slice(1, -1).replace(/''/g, "'");
    if (v[0] === '[' || v[0] === '{') return flow(v);
    return v;
  };
  const flow = (v) => { // turn flow style into JSON, quoting bare words
    const j = v.replace(/("(?:[^"\\]|\\.)*"|'(?:[^']|'')*')|([^\s\[\]{},:][^\[\]{},:]*?)(?=\s*[\]},:]|\s*$)/g, (m, q, w) => { if (q) return q[0] === "'" ? JSON.stringify(q.slice(1, -1).replace(/''/g, "'")) : q; const s = scalar(w); return JSON.stringify(s); });
    return JSON.parse(j);
  };
  const indentOf = (l) => l.match(/^ */)[0].length;
  const next = () => { while (i < L.length && !strip(L[i]).trim()) i++; return i < L.length ? indentOf(L[i]) : -1; };
  const block = (style, base) => { const out = []; while (i < L.length && (!L[i].trim() || indentOf(L[i]) > base)) out.push(L[i++]); while (out.length && !out[out.length - 1].trim()) out.pop(); const n = Math.min(...out.filter(x => x.trim()).map(indentOf)); const t = out.map(x => x.slice(n)); return style === '|' ? t.join('\n') + '\n' : t.join(' ').replace(/ ?\n ?/g, '\n') + '\n'; };
  const node = (ind) => {
    const n = next(); if (n < 0 || n < ind) return null;
    const first = strip(L[i]).trim();
    if (first.startsWith('- ') || first === '-') {
      const arr = [];
      while (next() === n && /^-( |$)/.test(strip(L[i]).trim())) {
        const rest = strip(L[i]).trim().slice(1).trim();
        if (!rest) { i++; arr.push(node(n + 1)); }
        else if (/^[^"'\[{][^:]*:( |$)/.test(rest) || /^["'][^"']*["']\s*:( |$)/.test(rest)) { L[i] = ' '.repeat(n + 2) + rest; arr.push(node(n + 2)); }
        else if (/^[|>]/.test(rest)) { i++; arr.push(block(rest[0], n)); }
        else { i++; arr.push(scalar(rest)); }
      }
      return arr;
    }
    if (/^[\[{"']/.test(first) && !/^["'][^"']*["']\s*:/.test(first)) { i++; return scalar(first); }
    const obj = {};
    while (next() === n) {
      const line = strip(L[i]).trim(), m = line.match(/^("(?:[^"\\]|\\.)*"|'[^']*'|[^:#]+?)\s*:(?:\s+(.*))?$/);
      if (!m) throw new Error('line ' + (i + 1) + ': ' + line);
      const key = /^["']/.test(m[1]) ? scalar(m[1]) : m[1].trim(), v = (m[2] || '').trim(); i++;
      if (!v) { const k = next(); obj[key] = k > n || (k === n && /^- /.test(strip(L[i] || '').trim())) ? node(k) : null; }
      else if (/^[|>][-+]?$/.test(v)) obj[key] = block(v[0], n);
      else obj[key] = scalar(v);
    }
    return obj;
  };
  const docs = []; const parts = src.split(/^---\s*$/m).filter(p => p.trim());
  for (const p of parts.length ? parts : ['']) { L.length = 0; L.push(...p.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\t/g, '  '))); i = 0; docs.push(node(0)); }
  return docs.length === 1 ? docs[0] : docs;
}
function goType(v, name, structs) {
  if (v === null) return 'interface{}';
  if (Array.isArray(v)) return '[]' + (v.length ? goType(v[0], name, structs) : 'interface{}');
  if (typeof v === 'object') { const n = pascal(name); structs.push([n, v]); return n; }
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float64';
  return typeof v === 'boolean' ? 'bool' : 'string';
}
function phpVal(v, d) {
  if (v === null) return 'null'; if (typeof v === 'boolean') return v ? 'true' : 'false'; if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  const arr = Array.isArray(v), items = arr ? v.map(x => ind(d + 1) + phpVal(x, d + 1)) : Object.entries(v).map(([k, x]) => ind(d + 1) + phpVal(k, 0) + ' => ' + phpVal(x, d + 1));
  return items.length ? '[\n' + items.join(',\n') + ',\n' + ind(d) + ']' : '[]';
}
function pyVal(v, d) {
  if (v === null) return 'None'; if (typeof v === 'boolean') return v ? 'True' : 'False'; if (typeof v === 'number') return String(v); if (typeof v === 'string') return JSON.stringify(v);
  const arr = Array.isArray(v), items = arr ? v.map(x => ind(d + 1) + pyVal(x, d + 1)) : Object.entries(v).map(([k, x]) => ind(d + 1) + JSON.stringify(k) + ': ' + pyVal(x, d + 1));
  return items.length ? (arr ? '[' : '{') + '\n' + items.join(',\n') + ',\n' + ind(d) + (arr ? ']' : '}') : (arr ? '[]' : '{}');
}
function schema(v) {
  if (v === null) return { type: 'null' };
  if (Array.isArray(v)) { const s = { type: 'array' }; if (v.length) s.items = schema(v[0]); return s; }
  if (typeof v === 'object') return { type: 'object', properties: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, schema(x)])), required: Object.keys(v) };
  if (typeof v === 'number') return { type: Number.isInteger(v) ? 'integer' : 'number' };
  if (typeof v === 'string') { if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v)) return { type: 'string', format: 'date-time' }; if (/^\d{4}-\d\d-\d\d$/.test(v)) return { type: 'string', format: 'date' }; if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return { type: 'string', format: 'email' }; if (/^https?:\/\//.test(v)) return { type: 'string', format: 'uri' }; return { type: 'string' }; }
  return { type: typeof v };
}
function jdiff(a, b, p, out) {
  if (a === b) return; const ta = Array.isArray(a) ? 'array' : a === null ? 'null' : typeof a, tb = Array.isArray(b) ? 'array' : b === null ? 'null' : typeof b;
  if (ta !== tb || (ta !== 'object' && ta !== 'array')) { out.push(['~', p || '(root)', JSON.stringify(a), JSON.stringify(b)]); return; }
  const keys = ta === 'array' ? [...Array(Math.max(a.length, b.length)).keys()] : [...new Set([...Object.keys(a), ...Object.keys(b)])];
  for (const k of keys) { const q = ta === 'array' ? p + '[' + k + ']' : p ? p + '.' + k : k; if (!(k in a)) out.push(['+', q, '', JSON.stringify(b[k])]); else if (!(k in b)) out.push(['−', q, JSON.stringify(a[k]), '']); else jdiff(a[k], b[k], q, out); }
}
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
// Punycode (RFC 3492)
const PC = { base: 36, tmin: 1, tmax: 26, skew: 38, damp: 700, ib: 72, in: 128 };
const adapt = (d, n, f) => { d = f ? Math.floor(d / PC.damp) : d >> 1; d += Math.floor(d / n); let k = 0; while (d > ((PC.base - PC.tmin) * PC.tmax) >> 1) { d = Math.floor(d / (PC.base - PC.tmin)); k += PC.base; } return k + Math.floor((PC.base - PC.tmin + 1) * d / (d + PC.skew)); };
function punyDecode(s) {
  const out = [], b = s.lastIndexOf('-'); for (let j = 0; j < Math.max(0, b); j++) out.push(s.charCodeAt(j));
  let n = PC.in, bias = PC.ib, i = 0;
  for (let x = b > 0 ? b + 1 : 0; x < s.length;) { const old = i; let w = 1; for (let k = PC.base; ; k += PC.base) { const c = s.charCodeAt(x++), d = c - 48 < 10 ? c - 22 : c - 65 < 26 ? c - 65 : c - 97 < 26 ? c - 97 : PC.base; if (d >= PC.base) throw new Error('bad'); i += d * w; const t = k <= bias ? PC.tmin : k >= bias + PC.tmax ? PC.tmax : k - bias; if (d < t) break; w *= PC.base - t; } bias = adapt(i - old, out.length + 1, old === 0); n += Math.floor(i / (out.length + 1)); i %= out.length + 1; out.splice(i++, 0, n); }
  return String.fromCodePoint(...out);
}
const MIME = [['html', 'text/html'], ['htm', 'text/html'], ['css', 'text/css'], ['js', 'text/javascript'], ['mjs', 'text/javascript'], ['json', 'application/json'], ['xml', 'application/xml'], ['txt', 'text/plain'], ['csv', 'text/csv'], ['md', 'text/markdown'], ['ics', 'text/calendar'], ['vcf', 'text/vcard'], ['pdf', 'application/pdf'], ['zip', 'application/zip'], ['gz', 'application/gzip'], ['tar', 'application/x-tar'], ['7z', 'application/x-7z-compressed'], ['rar', 'application/vnd.rar'], ['doc', 'application/msword'], ['docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'], ['xls', 'application/vnd.ms-excel'], ['xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], ['ppt', 'application/vnd.ms-powerpoint'], ['pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'], ['odt', 'application/vnd.oasis.opendocument.text'], ['ods', 'application/vnd.oasis.opendocument.spreadsheet'], ['rtf', 'application/rtf'], ['epub', 'application/epub+zip'], ['jpg', 'image/jpeg'], ['jpeg', 'image/jpeg'], ['png', 'image/png'], ['gif', 'image/gif'], ['webp', 'image/webp'], ['avif', 'image/avif'], ['svg', 'image/svg+xml'], ['ico', 'image/vnd.microsoft.icon'], ['bmp', 'image/bmp'], ['tif', 'image/tiff'], ['tiff', 'image/tiff'], ['heic', 'image/heic'], ['mp3', 'audio/mpeg'], ['wav', 'audio/wav'], ['ogg', 'audio/ogg'], ['oga', 'audio/ogg'], ['m4a', 'audio/mp4'], ['aac', 'audio/aac'], ['flac', 'audio/flac'], ['opus', 'audio/opus'], ['weba', 'audio/webm'], ['mid', 'audio/midi'], ['mp4', 'video/mp4'], ['m4v', 'video/mp4'], ['webm', 'video/webm'], ['ogv', 'video/ogg'], ['mov', 'video/quicktime'], ['avi', 'video/x-msvideo'], ['mkv', 'video/x-matroska'], ['3gp', 'video/3gpp'], ['woff', 'font/woff'], ['woff2', 'font/woff2'], ['ttf', 'font/ttf'], ['otf', 'font/otf'], ['wasm', 'application/wasm'], ['jar', 'application/java-archive'], ['apk', 'application/vnd.android.package-archive'], ['exe', 'application/vnd.microsoft.portable-executable'], ['sh', 'application/x-sh'], ['php', 'application/x-httpd-php'], ['webmanifest', 'application/manifest+json'], ['bin', 'application/octet-stream']];
const GI = { os: 'macOS, Windows and Linux system files', node: 'Node.js', python: 'Python', php: 'PHP and Composer', wordpress: 'WordPress', laravel: 'Laravel', java: 'Java', android: 'Android', vscode: 'VS Code', jetbrains: 'JetBrains IDEs', env: 'Secrets and .env files' };
const GIT = { os: '.DS_Store\n._*\n.Spotlight-V100\n.Trashes\nThumbs.db\nehthumbs.db\nDesktop.ini\n$RECYCLE.BIN/\n*~\n.directory', node: 'node_modules/\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\npnpm-debug.log*\n.pnpm-store/\ndist/\nbuild/\n.next/\n.nuxt/\n.cache/\ncoverage/\n*.tsbuildinfo', python: '__pycache__/\n*.py[cod]\n*.egg-info/\n.eggs/\n.venv/\nvenv/\nenv/\nbuild/\ndist/\n.pytest_cache/\n.mypy_cache/\n.ipynb_checkpoints/\n.coverage', php: '/vendor/\ncomposer.phar\n.phpunit.result.cache', wordpress: 'wp-config.php\nwp-content/uploads/\nwp-content/cache/\nwp-content/upgrade/\nwp-content/backup-db/\nwp-content/advanced-cache.php\nwp-content/wp-cache-config.php\n*.log', laravel: '/vendor/\n/node_modules/\n/public/hot\n/public/storage\n/storage/*.key\n.env\n.env.backup\n.phpunit.result.cache\nHomestead.json\nHomestead.yaml', java: '*.class\n*.jar\n*.war\n*.ear\ntarget/\nout/\n.gradle/\nbuild/\nhs_err_pid*', android: '*.apk\n*.aab\n.gradle/\nlocal.properties\n/build\n/captures\n.externalNativeBuild/\n.cxx/\n*.jks\n*.keystore', vscode: '.vscode/*\n!.vscode/settings.json\n!.vscode/tasks.json\n!.vscode/launch.json\n!.vscode/extensions.json\n*.code-workspace', jetbrains: '.idea/\n*.iml\n*.ipr\n*.iws\nout/', env: '.env\n.env.*\n!.env.example\n*.pem\n*.key\nconfig.php\nsecrets.*' };
const FIRST = ['Amina', 'Rahim', 'Sofia', 'Liam', 'Priya', 'Kenji', 'Fatima', 'Lucas', 'Nadia', 'Omar', 'Mei', 'Arjun', 'Elena', 'Tariq', 'Hana', 'Diego', 'Zara', 'Noah', 'Ayesha', 'Ivan', 'Leila', 'Samuel', 'Yuki', 'Farhan'];
const LAST = ['Rahman', 'Garcia', 'Chen', 'Smith', 'Khan', 'Sato', 'Müller', 'Hossain', 'Rossi', 'Ali', 'Kim', 'Novak', 'Silva', 'Ahmed', 'Dubois', 'Patel', 'Nguyen', 'Haddad', 'Ivanova', 'Okafor'];
const CITY = ['Dhaka', 'Lisbon', 'Osaka', 'Nairobi', 'Toronto', 'Lyon', 'Pune', 'Cairo', 'Leeds', 'Bogotá', 'Sylhet', 'Kraków', 'Austin', 'Busan', 'Perth'];
const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const pick = (a) => a[rnd(a.length)];
const KEYS = { 8: 'Backspace', 9: 'Tab', 13: 'Enter', 16: 'Shift', 17: 'Control', 18: 'Alt', 27: 'Escape', 32: 'Space', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown', 46: 'Delete' };
let keyHandler = null;

const M = {
  yamljson(s, o, T) {
    if (!s.trim()) return '';
    try { return JSON.stringify(yaml(s), null, o.ind === 't' ? '\t' : Number(o.ind) || 2); } catch (e) { return { error: T('Could not read this YAML') + ' (' + e.message + '). ' + T('This tool reads common YAML; anchors and tags are not supported.') }; }
  },
  jsondiff([a, b], _, T) {
    if (!a.trim() || !b.trim()) return { table: { head: [], rows: [] }, note: T('Paste JSON in both boxes.') };
    const [x, e1] = parse(a, T); if (e1) return e1; const [y, e2] = parse(b, T); if (e2) return e2;
    const out = []; jdiff(x, y, '', out);
    return { table: { head: ['', T('Path'), T('Before'), T('After')], rows: out }, note: out.length ? fmt(out.length) + ' ' + T('differences') + ' (+ ' + T('added') + ', − ' + T('removed') + ', ~ ' + T('changed') + ')' : '✓ ' + T('Both are the same data (key order is ignored).') };
  },
  jsoncode(s, o, T) {
    if (!s.trim()) return ''; const [v, e] = parse(s, T); if (e) return e;
    if (o.lang === 'php') return '$data = ' + phpVal(v, 0) + ';';
    if (o.lang === 'python') return 'data = ' + pyVal(v, 0);
    const structs = [], root = Array.isArray(v) ? goType(v, o.name || 'Root', structs) : goType(v, o.name || 'Root', structs), seen = new Set(), out = [];
    for (let k = 0; k < structs.length; k++) { const [n, obj] = structs[k]; if (seen.has(n)) continue; seen.add(n); out.push('type ' + n + ' struct {\n' + Object.entries(obj).map(([f, x]) => '\t' + pascal(f) + ' ' + goType(x, f, structs) + ' `json:"' + f + (o.omit ? ',omitempty' : '') + '"`').join('\n') + '\n}'); }
    return (Array.isArray(v) ? '// ' + T('The JSON is a list') + ': ' + root + '\n\n' : '') + out.join('\n\n');
  },
  jsonschema(s, o, T) {
    if (!s.trim()) return ''; const [v, e] = parse(s, T); if (e) return e;
    return JSON.stringify(Object.assign({ $schema: 'https://json-schema.org/draft/2020-12/schema', title: o.title || 'Generated schema' }, schema(v)), null, 2);
  },
  base32(s, o, T) {
    if (o.mode === 'enc') { const b = new TextEncoder().encode(s); let bits = 0, val = 0, out = ''; for (const x of b) { val = (val << 8) | x; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) out += B32[(val << (5 - bits)) & 31]; return o.pad ? out + '='.repeat((8 - out.length % 8) % 8) : out; }
    const t = s.toUpperCase().replace(/[\s=]/g, ''); if (/[^A-Z2-7]/.test(t)) return { error: T('Base32 uses only A–Z and 2–7.') };
    let bits = 0, val = 0; const out = []; for (const c of t) { val = (val << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
    try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(out)); } catch (e) { return out.map(x => x.toString(16).padStart(2, '0')).join(' '); }
  },
  puny(s, o, T) {
    return s.split('\n').map(l => { l = l.trim(); if (!l) return ''; try {
      if (o.mode === 'enc') { const u = new URL(/^[a-z]+:\/\//i.test(l) ? l : 'http://' + l); return /^[a-z]+:\/\//i.test(l) ? u.href : u.hostname; }
      return l.replace(/xn--[a-z0-9-]+/gi, (m) => punyDecode(m.slice(4).toLowerCase()));
    } catch (e) { return '⚠ ' + l; } }).join('\n');
  },
  uesc(s, o) {
    if (o.mode === 'dec') return s.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})|&#x([0-9a-fA-F]+);|&#(\d+);|U\+([0-9a-fA-F]{4,6})/g, (m, a, b, c, d, e, f) => String.fromCodePoint(e ? parseInt(e, 10) : parseInt(a || b || c || d || f, 16)));
    const all = !o.ascii;
    return [...s].map(ch => { const c = ch.codePointAt(0); if (!all && c < 128) return ch; if (o.style === 'html') return '&#x' + c.toString(16).toUpperCase() + ';'; if (o.style === 'css') return '\\' + c.toString(16).toUpperCase() + ' '; if (o.style === 'es6') return '\\u{' + c.toString(16).toUpperCase() + '}'; if (o.style === 'uplus') return 'U+' + c.toString(16).toUpperCase().padStart(4, '0') + ' '; return c > 0xFFFF ? ch.split('').map(u => '\\u' + u.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')).join('') : '\\u' + c.toString(16).toUpperCase().padStart(4, '0'); }).join('').trimEnd();
  },
  qp(s, o) {
    if (o.mode === 'dec') { const b = s.replace(/=\r?\n/g, ''), bytes = []; for (let k = 0; k < b.length; k++) { if (b[k] === '=' && /^[0-9A-Fa-f]{2}$/.test(b.substr(k + 1, 2))) { bytes.push(parseInt(b.substr(k + 1, 2), 16)); k += 2; } else bytes.push(...new TextEncoder().encode(b[k])); } return new TextDecoder().decode(new Uint8Array(bytes)); }
    const out = []; for (const line of s.replace(/\r\n?/g, '\n').split('\n')) { let enc = ''; for (const x of new TextEncoder().encode(line)) enc += (x >= 33 && x <= 126 && x !== 61) || x === 32 ? String.fromCharCode(x) : '=' + x.toString(16).toUpperCase().padStart(2, '0'); enc = enc.replace(/ $/, '=20'); let r = ''; while (enc.length > 75) { let cut = 75; while (enc[cut - 1] === '=' || enc[cut - 2] === '=') cut--; r += enc.slice(0, cut) + '=\n'; enc = enc.slice(cut); } out.push(r + enc); } return out.join('\n');
  },
  luhn(s, _, T) {
    const rows = s.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const d = x.replace(/[\s-]/g, ''); if (!/^\d{2,}$/.test(d)) return [x, '—', T('Digits only')]; let sum = 0; [...d].reverse().forEach((c, i) => { let n = +c; if (i % 2) { n *= 2; if (n > 9) n -= 9; } sum += n; }); const check = (10 - ([...d.slice(0, -1)].reverse().reduce((a, c, i) => { let n = +c; if (i % 2 === 0) { n *= 2; if (n > 9) n -= 9; } return a + n; }, 0) % 10)) % 10; return [x, sum % 10 === 0 ? '✓ ' + T('Valid') : '✗ ' + T('Invalid'), T('Check digit should be') + ' ' + check]; });
    return { table: { head: [T('Number'), T('Luhn check'), ''], rows }, note: T('This only checks the maths of the number (used for cards, IMEI and some IDs). It does not show whether an account exists.') };
  },
  iban(s, _, T) {
    const LEN = { AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29, CH: 21, CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, EG: 29, ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28, HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27, MD: 24, ME: 22, MK: 19, MR: 27, MT: 31, MU: 30, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22, SA: 24, SE: 24, SI: 19, SK: 24, SM: 27, TN: 24, TR: 26, UA: 29, VG: 24, XK: 20 };
    const rows = s.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const v = x.replace(/\s+/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(v)) return [x, '✗ ' + T('Invalid'), T('Wrong format')]; const cc = v.slice(0, 2); if (LEN[cc] && v.length !== LEN[cc]) return [x, '✗ ' + T('Invalid'), T('Should be') + ' ' + LEN[cc] + ' ' + T('characters for') + ' ' + cc]; const r = (v.slice(4) + v.slice(0, 4)).replace(/[A-Z]/g, (c) => c.charCodeAt(0) - 55); let m = 0; for (const c of r) m = (m * 10 + +c) % 97; return [v.replace(/(.{4})/g, '$1 ').trim(), m === 1 ? '✓ ' + T('Valid') : '✗ ' + T('Invalid'), m === 1 ? cc : T('Check digits do not match')]; });
    return { table: { head: ['IBAN', T('Check'), ''], rows }, note: T('This checks the format and check digits only. It does not contact any bank.') };
  },
  isbn(s, _, T) {
    const rows = s.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const v = x.replace(/[\s-]/g, '').toUpperCase();
      if (/^\d{9}[\dX]$/.test(v)) { const sum = [...v].reduce((a, c, i) => a + (c === 'X' ? 10 : +c) * (10 - i), 0), ok = sum % 11 === 0, b = '978' + v.slice(0, 9), c13 = (10 - [...b].reduce((a, c, i) => a + +c * (i % 2 ? 3 : 1), 0) % 10) % 10; return [x, 'ISBN-10', ok ? '✓ ' + T('Valid') : '✗ ' + T('Invalid'), b + c13]; }
      if (/^\d{13}$/.test(v)) { const ok = [...v].reduce((a, c, i) => a + +c * (i % 2 ? 3 : 1), 0) % 10 === 0; let ten = '—'; if (v.startsWith('978')) { const b = v.slice(3, 12), c = (11 - [...b].reduce((a, d, i) => a + +d * (10 - i), 0) % 11) % 11; ten = b + (c === 10 ? 'X' : c); } return [x, 'ISBN-13', ok ? '✓ ' + T('Valid') : '✗ ' + T('Invalid'), ten]; }
      return [x, '—', '✗ ' + T('Invalid'), T('Use 10 or 13 digits')]; });
    return { table: { head: [T('Number'), T('Type'), T('Check'), T('Other form')], rows } };
  },
  robots(_, o) {
    const out = ['User-agent: *'];
    if (o.mode === 'block') out.push('Disallow: /'); else { const d = String(o.disallow || '').split(/[\n,]+/).map(x => x.trim()).filter(Boolean); if (!d.length) out.push('Disallow:'); d.forEach(p => out.push('Disallow: ' + (p.startsWith('/') ? p : '/' + p))); }
    if (o.delay) out.push('Crawl-delay: ' + Number(o.delay));
    if (o.ai) out.push('', ...['GPTBot', 'ChatGPT-User', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'CCBot', 'PerplexityBot', 'Bytespider', 'Applebot-Extended', 'meta-externalagent'].flatMap(b => ['User-agent: ' + b, 'Disallow: /', '']));
    if (o.sitemap) out.push((out[out.length - 1] === '' ? '' : '\n') + 'Sitemap: ' + o.sitemap.trim());
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  },
  htaccess(_, o, T) {
    const rows = String(o.rules || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split(/\s+/)), code = o.code || '301', out = [];
    if (o.https || o.www !== 'keep') { out.push('RewriteEngine On'); if (o.https) out.push('RewriteCond %{HTTPS} off', 'RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]'); if (o.www === 'add') out.push('RewriteCond %{HTTP_HOST} !^www\\. [NC]', 'RewriteRule ^ https://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]'); if (o.www === 'remove') out.push('RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]', 'RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]'); out.push(''); }
    for (const [from, to] of rows) { if (!from || !to) continue; const f = from.replace(/^https?:\/\/[^/]+/, ''); out.push('Redirect ' + code + ' ' + (f.startsWith('/') ? f : '/' + f) + ' ' + to); }
    return out.length ? out.join('\n').trim() + '\n' : { error: T('Add at least one redirect, or choose an option.') };
  },
  sitemap(s, o, T) {
    const urls = [...new Set(s.split(/\s+/).map(x => x.trim()).filter(x => /^https?:\/\//.test(x)))]; if (!urls.length) return '';
    const e = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&apos;').replace(/"/g, '&quot;'), d = o.lastmod ? new Date().toISOString().slice(0, 10) : '';
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => '  <url>\n    <loc>' + e(u) + '</loc>' + (d ? '\n    <lastmod>' + d + '</lastmod>' : '') + (o.freq !== 'none' ? '\n    <changefreq>' + o.freq + '</changefreq>' : '') + '\n  </url>').join('\n') + '\n</urlset>\n';
  },
  gitignore(_, o, T) {
    const on = Object.keys(GI).filter(k => o[k]); if (!on.length) return { error: T('Tick at least one item.') };
    return on.map(k => '# ' + GI[k] + '\n' + GIT[k]).join('\n\n') + '\n';
  },
  curl(s, o, T) {
    const t = s.replace(/\\\r?\n/g, ' ').trim(); if (!t) return ''; if (!/^curl\s/.test(t)) return { error: T('Paste a command that starts with curl.') };
    const args = []; t.replace(/'((?:[^']|'\\'')*)'|"((?:[^"\\]|\\.)*)"|(\S+)/g, (m, a, b, c) => { args.push(a != null ? a.replace(/'\\''/g, "'") : b != null ? b.replace(/\\(.)/g, '$1') : c); });
    let url = '', method = '', body = null; const headers = {}; let auth = '';
    for (let k = 1; k < args.length; k++) { const a = args[k]; if (a === '-X' || a === '--request') method = args[++k]; else if (a === '-H' || a === '--header') { const h = args[++k], c = h.indexOf(':'); headers[h.slice(0, c).trim()] = h.slice(c + 1).trim(); } else if (/^(-d|--data|--data-raw|--data-binary|--data-ascii)$/.test(a)) body = (body ? body + '&' : '') + args[++k]; else if (a === '--json') { body = args[++k]; headers['Content-Type'] = headers['Content-Type'] || 'application/json'; headers['Accept'] = headers['Accept'] || 'application/json'; } else if (a === '-u' || a === '--user') auth = args[++k]; else if (a === '-A' || a === '--user-agent') headers['User-Agent'] = args[++k]; else if (a === '-b' || a === '--cookie') headers['Cookie'] = args[++k]; else if (/^-/.test(a)) { if (/^(-o|--output|-e|--referer|-m|--max-time|--connect-timeout|-w|--write-out)$/.test(a)) k++; } else if (!url) url = a; }
    if (auth) headers['Authorization'] = 'Basic ' + btoa(auth);
    if (!method) method = body != null ? 'POST' : 'GET';
    if (body != null && !Object.keys(headers).some(h => h.toLowerCase() === 'content-type')) headers['Content-Type'] = 'application/x-www-form-urlencoded';
    const opts = { method }; if (Object.keys(headers).length) opts.headers = headers; let bodyCode = '';
    if (body != null) { const isJson = /json/i.test(Object.entries(headers).find(([h]) => h.toLowerCase() === 'content-type')?.[1] || ''); try { if (isJson) { bodyCode = 'JSON.stringify(' + JSON.stringify(JSON.parse(body), null, 2).replace(/\n/g, '\n  ') + ')'; } } catch (e) {} if (!bodyCode) bodyCode = JSON.stringify(body); }
    if (o.lang === 'python') return 'import requests\n\nresponse = requests.' + method.toLowerCase() + '(\n    ' + JSON.stringify(url) + (Object.keys(headers).length ? ',\n    headers=' + JSON.stringify(headers, null, 4).replace(/\n/g, '\n    ') : '') + (body != null ? ',\n    data=' + JSON.stringify(body) : '') + ',\n)\nprint(response.status_code, response.text)';
    const head = JSON.stringify(opts, null, 2).replace(/\n}$/, body != null ? ',\n  body: ' + bodyCode + '\n}' : '\n}');
    return 'const response = await fetch(' + JSON.stringify(url) + ', ' + head + ');\nconst data = await response.text();\nconsole.log(response.status, data);';
  },
  mime(s, _, T) {
    const q = s.trim().toLowerCase().replace(/^\*?\./, ''); const rows = (q ? MIME.filter(([e, m]) => e.includes(q) || m.includes(q)) : MIME).map(([e, m]) => ['.' + e, m]);
    return { table: { head: [T('Extension'), T('MIME type')], rows } };
  },
  keycode(_, o, T) {
    const box = mk('div', 'kit-key'), big = mk('div', 'kit-key-big', T('Press any key')), tbl = mk('div', 'kit-stats');
    box.tabIndex = 0; box.append(big, tbl);
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = (e) => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return; if (!['F5', 'F12'].includes(e.key) && !(e.ctrlKey || e.metaKey)) e.preventDefault(); big.textContent = e.key === ' ' ? 'Space' : e.key; tbl.replaceChildren(...[['event.key', JSON.stringify(e.key)], ['event.code', e.code], ['event.keyCode', e.keyCode + (KEYS[e.keyCode] ? '' : '')], ['event.location', ['standard', 'left', 'right', 'numpad'][e.location] || e.location], [T('Modifiers'), ['ctrlKey', 'shiftKey', 'altKey', 'metaKey'].filter(k => e[k]).join(' + ') || '—'], ['event.repeat', String(e.repeat)]].map(([k, v]) => { const d = mk('div'); d.append(mk('b', '', String(v)), mk('span', '', k)); return d; })); };
    document.addEventListener('keydown', keyHandler);
    return { html: box, text: '', note: T('Click outside the boxes and press keys. Nothing you type is saved.') };
  },
  jsx(s, _, T) {
    if (!s.trim()) return '';
    const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', minlength: 'minLength', colspan: 'colSpan', rowspan: 'rowSpan', contenteditable: 'contentEditable', crossorigin: 'crossOrigin', autocomplete: 'autoComplete', autofocus: 'autoFocus', enctype: 'encType', srcset: 'srcSet', datetime: 'dateTime', frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen', novalidate: 'noValidate', 'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule', 'stroke-dasharray': 'strokeDasharray', 'stroke-opacity': 'strokeOpacity', 'fill-opacity': 'fillOpacity', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', viewbox: 'viewBox' };
    const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
    const style = (v) => '{{ ' + v.split(';').map(x => x.trim()).filter(Boolean).map(d => { const c = d.indexOf(':'); const k = d.slice(0, c).trim().replace(/^-ms-/, 'ms-').replace(/-([a-z])/g, (_, l) => l.toUpperCase()), val = d.slice(c + 1).trim(); return k + ': ' + (/^-?\d+(\.\d+)?$/.test(val) ? val : JSON.stringify(val)); }).join(', ') + ' }}';
    let out = s.replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}').replace(/<([a-zA-Z][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g, (m, tag, attrs, self) => {
      const a = attrs.replace(/\s+([^\s=>\/]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g, (mm, name, raw, d, sq, bare) => { const v = d ?? sq ?? bare; let n = name.toLowerCase(); if (n.startsWith('on') && n.length > 2) n = 'on' + n[2].toUpperCase() + n.slice(3); n = ATTR[n] || (n.startsWith('data-') || n.startsWith('aria-') ? n : n.startsWith('on') ? n : name); if (v === undefined) return ' ' + n; if (n === 'style') return ' style=' + style(v); if (n.startsWith('on')) return ' ' + n + '={() => { /* ' + v.replace(/\*\//g, '') + ' */ }}'; return ' ' + n + '="' + v + '"'; });
      return '<' + tag + a + (self || VOID.test(tag) ? ' />' : '>');
    }).replace(/<\/(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)>/gi, '');
    return out;
  },
  mock(_, o, T) {
    const n = Math.max(1, Math.min(1000, Number(o.n) || 10)), rows = [];
    for (let k = 0; k < n; k++) { const f = pick(FIRST), l = pick(LAST), mail = (f + '.' + l).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z.]/g, '') + (rnd(90) + 10) + '@example.com', d = new Date(Date.now() - rnd(3650) * 864e5); rows.push({ id: k + 1, first_name: f, last_name: l, email: mail, phone: '+1 555 01' + String(rnd(100)).padStart(2, '0'), city: pick(CITY), age: 18 + rnd(60), signup: d.toISOString().slice(0, 10), active: rnd(4) > 0 }); }
    if (o.fmt === 'json') return JSON.stringify(rows, null, 2);
    if (o.fmt === 'sql') return rows.map(r => 'INSERT INTO users (' + Object.keys(r).join(', ') + ') VALUES (' + Object.values(r).map(v => typeof v === 'string' ? "'" + v.replace(/'/g, "''") + "'" : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : v).join(', ') + ');').join('\n');
    const q = (v) => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
    return [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).map(q).join(','))].join('\n');
  },
  cronbuild(_, o, T) {
    const m = o.freq, at = String(o.time || '09:00').split(':').map(Number), H = at[0] || 0, Mi = at[1] || 0; let e;
    if (m === 'minute') e = '*/' + Math.max(1, Number(o.every) || 5) + ' * * * *';
    else if (m === 'hour') e = Mi + ' */' + Math.max(1, Number(o.every) || 1) + ' * * *';
    else if (m === 'day') e = Mi + ' ' + H + ' * * *';
    else if (m === 'weekdays') e = Mi + ' ' + H + ' * * 1-5';
    else if (m === 'week') e = Mi + ' ' + H + ' * * ' + (Number(o.dow) || 0);
    else if (m === 'month') e = Mi + ' ' + H + ' ' + Math.min(28, Math.max(1, Number(o.dom) || 1)) + ' * *';
    else e = Mi + ' ' + H + ' ' + Math.min(28, Math.max(1, Number(o.dom) || 1)) + ' ' + Math.min(12, Math.max(1, Number(o.mon) || 1)) + ' *';
    const cmd = String(o.cmd || '').trim();
    return { pre: e + (cmd ? ' ' + cmd : ''), text: e + (cmd ? ' ' + cmd : ''), note: T('Times follow the server\'s clock and time zone.') + ' ' + T('Check it with the Cron expression explainer.') };
  },
  ulid(_, o) {
    const C = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', n = Math.max(1, Math.min(500, Number(o.n) || 5)), out = [];
    for (let k = 0; k < n; k++) { let t = Date.now(), ts = ''; for (let i = 0; i < 10; i++) { ts = C[t % 32] + ts; t = Math.floor(t / 32); } const r = new Uint8Array(16); crypto.getRandomValues(r); out.push(ts + [...r].map(b => C[b % 32]).join('')); }
    return { list: out.map((u, i) => ['#' + (i + 1), o.lower ? u.toLowerCase() : u]) };
  },
  secheaders(s, _, T) {
    const h = {}; s.split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0 && !/^https?$/i.test(l.slice(0, i).trim())) h[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); });
    if (!Object.keys(h).length) return { table: { head: [], rows: [] }, note: T('Paste the response headers, one per line, like: Content-Security-Policy: default-src \'self\'') };
    const chk = [['strict-transport-security', 'HSTS', v => /max-age=(\d+)/i.test(v) && +v.match(/max-age=(\d+)/i)[1] >= 15552000, 'Use max-age of at least 15552000 (180 days).'], ['content-security-policy', 'CSP', v => !/unsafe-eval/.test(v) && /default-src|script-src/.test(v), 'Set default-src or script-src, and avoid unsafe-eval.'], ['x-content-type-options', 'X-Content-Type-Options', v => /nosniff/i.test(v), 'Should be nosniff.'], ['x-frame-options', 'X-Frame-Options', v => /deny|sameorigin/i.test(v), 'DENY or SAMEORIGIN (or frame-ancestors in CSP).'], ['referrer-policy', 'Referrer-Policy', v => /no-referrer|strict-origin|same-origin/i.test(v), 'strict-origin-when-cross-origin is a good default.'], ['permissions-policy', 'Permissions-Policy', v => !!v, 'Turn off features you do not use, like camera=().'], ['cross-origin-opener-policy', 'Cross-Origin-Opener-Policy', v => /same-origin/i.test(v), 'same-origin isolates your windows.']];
    const rows = chk.map(([k, name, ok, tip]) => { const v = h[k] ?? (k === 'x-frame-options' && /frame-ancestors/.test(h['content-security-policy'] || '') ? 'frame-ancestors (CSP)' : undefined); return [name, v === undefined ? '✗ ' + T('Missing') : ok(v) || v === 'frame-ancestors (CSP)' ? '✓ ' + T('Good') : '⚠ ' + T('Weak'), v === undefined || !(ok(v) || v === 'frame-ancestors (CSP)') ? T(tip) : '']; });
    const leaks = ['server', 'x-powered-by', 'x-aspnet-version'].filter(k => h[k]).map(k => k + ': ' + h[k]);
    const score = rows.filter(r => r[1].startsWith('✓')).length;
    return { table: { head: [T('Header'), T('Status'), T('Tip')], rows }, note: score + ' / ' + rows.length + (leaks.length ? ' · ' + T('These reveal server software; consider hiding them') + ': ' + leaks.join(', ') : '') };
  },
  semver(s, o, T) {
    const P = (v) => { const m = String(v).trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/); return m ? [+m[1], +m[2], +m[3], m[4] ? m[4].split('.') : []] : null; };
    const cmp = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]; if (!a[3].length || !b[3].length) return b[3].length - a[3].length; for (let i = 0; i < Math.max(a[3].length, b[3].length); i++) { const x = a[3][i], y = b[3][i]; if (x === undefined) return -1; if (y === undefined) return 1; const nx = /^\d+$/.test(x), ny = /^\d+$/.test(y); if (nx && ny && +x !== +y) return +x - +y; if (nx !== ny) return nx ? -1 : 1; if (x !== y) return x < y ? -1 : 1; } return 0; };
    const vs = s.split(/[\s,]+/).filter(Boolean), parsed = vs.map(v => [v, P(v)]), bad = parsed.filter(p => !p[1]).map(p => p[0]); if (!vs.length) return '';
    const ok = parsed.filter(p => p[1]).sort((a, b) => cmp(a[1], b[1]) * (o.desc ? -1 : 1));
    let note = bad.length ? T('Not valid versions') + ': ' + bad.join(', ') : '';
    const rng = String(o.range || '').trim();
    if (rng) { const m = rng.match(/^(\^|~|>=|<=|>|<|=)?\s*v?(\d+)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?$/); if (!m) note += ' ' + T('Range not understood; use forms like ^1.2.0, ~1.2.3, >=2.0.0 or 1.x.');
      else { const op = m[1] || (m[3] === undefined || /x|\*/.test(m[3] || '') || /x|\*/.test(m[4] || '') ? 'x' : '='), base = [+m[2], /^\d+$/.test(m[3]) ? +m[3] : 0, /^\d+$/.test(m[4]) ? +m[4] : 0, []];
        const inR = (v) => { const c = cmp(v, base); if (op === '=') return c === 0; if (op === '>') return c > 0; if (op === '>=') return c >= 0; if (op === '<') return c < 0; if (op === '<=') return c <= 0; if (op === '^') return c >= 0 && (base[0] ? v[0] === base[0] : base[1] ? v[0] === 0 && v[1] === base[1] : v[0] === 0 && v[1] === 0 && v[2] === base[2]); if (op === '~') return c >= 0 && v[0] === base[0] && v[1] === base[1]; return v[0] === base[0] && (!/^\d+$/.test(m[3] || '') || v[1] === base[1]); };
        const hits = ok.filter(p => inR(p[1])).map(p => p[0]); note += ' ' + T('Matching') + ' ' + rng + ': ' + (hits.join(', ') || '—') + (hits.length ? ' · ' + T('Highest') + ': ' + hits.reduce((a, b) => cmp(P(a), P(b)) >= 0 ? a : b) : ''); } }
    return { text: ok.map(p => p[0]).join('\n'), pre: ok.map(p => p[0]).join('\n'), note: note.trim() };
  },
  ipconv(s, _, T) {
    const v = s.trim(); if (!v) return { stats: [] }; let n;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(v)) { const p = v.split('.').map(Number); if (p.some(x => x > 255)) return { error: T('Each part must be 0 to 255.') }; n = ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]; }
    else if (/^0x[0-9a-f]{1,8}$/i.test(v)) n = parseInt(v, 16); else if (/^[01]{32}$/.test(v.replace(/[.\s]/g, ''))) n = parseInt(v.replace(/[.\s]/g, ''), 2); else if (/^\d+$/.test(v) && +v <= 4294967295) n = +v;
    else if (/^::ffff:\d/.test(v)) return M.ipconv(v.slice(7), _, T); else return { error: T('Enter an IPv4 address, a whole number, hex like 0xC0A80001 or 32 binary digits.') };
    const dot = [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], f = dot[0], priv = f === 10 || (f === 172 && dot[1] >= 16 && dot[1] <= 31) || (f === 192 && dot[1] === 168), kind = f === 127 ? 'Loopback' : priv ? 'Private' : f === 169 && dot[1] === 254 ? 'Link-local' : f === 100 && dot[1] >= 64 && dot[1] <= 127 ? 'Carrier-grade NAT' : f >= 224 && f <= 239 ? 'Multicast' : f >= 240 ? 'Reserved' : f === 0 ? 'This network' : 'Public';
    return { stats: [[T('Dotted'), dot.join('.')], [T('Decimal'), String(n)], ['Hex', '0x' + n.toString(16).toUpperCase().padStart(8, '0')], [T('Binary'), dot.map(x => x.toString(2).padStart(8, '0')).join('.')], ['IPv4-mapped IPv6', '::ffff:' + dot.join('.')], [T('Reverse DNS'), [...dot].reverse().join('.') + '.in-addr.arpa'], [T('Type'), T(kind)]] };
  },
  base58(s, o, T) {
    const A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    if (o.mode === 'enc') { const b = new TextEncoder().encode(s); let x = 0n; for (const c of b) x = x * 256n + BigInt(c); let out = ''; while (x > 0n) { out = A[Number(x % 58n)] + out; x /= 58n; } for (const c of b) { if (c) break; out = '1' + out; } return out; }
    const t = s.trim(); if (!t) return ''; if (/[^1-9A-HJ-NP-Za-km-z]/.test(t)) return { error: T('Base58 does not use 0, O, I or l.') };
    let x = 0n; for (const c of t) x = x * 58n + BigInt(A.indexOf(c)); const bytes = []; while (x > 0n) { bytes.unshift(Number(x % 256n)); x /= 256n; } for (const c of t) { if (c !== '1') break; bytes.unshift(0); }
    try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)); } catch (e) { return bytes.map(b => b.toString(16).padStart(2, '0')).join(''); }
  },
  crc32(s, o, T) {
    const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    const b = new TextEncoder().encode(s); let c = 0xFFFFFFFF; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    let a1 = 1, a2 = 0; for (const x of b) { a1 = (a1 + x) % 65521; a2 = (a2 + a1) % 65521; }
    return { stats: [['CRC-32 (hex)', c.toString(16).padStart(8, '0')], ['CRC-32 (' + T('decimal') + ')', String(c)], ['Adler-32', ((a2 * 65536 + a1) >>> 0).toString(16).padStart(8, '0')], [T('Bytes'), String(b.length)]], note: T('Checksums catch accidental changes; they are not secure against tampering. Use SHA-256 for that.') };
  },
  loc(s, o, T) {
    const L = s.replace(/\r\n?/g, '\n').split('\n'); if (!s.trim()) return { stats: [] };
    const style = o.lang; let blank = 0, comment = 0, code = 0, inBlock = false;
    const line1 = { c: /^\s*\/\//, py: /^\s*#/, sql: /^\s*--/, html: null }[style], bo = { c: '/*', py: '"""', sql: '/*', html: '<!--' }[style], bc = { c: '*/', py: '"""', sql: '*/', html: '-->' }[style];
    for (const l of L) { const t = l.trim(); if (!t) { blank++; continue; } if (inBlock) { comment++; if (t.includes(bc)) inBlock = false; continue; } if (bo && t.startsWith(bo)) { comment++; if (!t.slice(bo.length).includes(bc)) inBlock = true; continue; } if (line1 && line1.test(l)) { comment++; continue; } code++; }
    return { stats: [[T('Lines of code'), code], [T('Comment lines'), comment], [T('Blank lines'), blank], [T('Total lines'), L.length], [T('Characters'), s.length]] };
  },
  xmlmin(s, o, T) {
    if (!s.trim()) return ''; const d = new DOMParser().parseFromString(s, 'application/xml'); if (d.getElementsByTagName('parsererror').length) return { error: T('This XML is not valid.') };
    let out = s.replace(/>\s+</g, '><').replace(/^\s+|\s+$/g, ''); if (o.comments) out = out.replace(/<!--[\s\S]*?-->/g, '');
    return { text: out, pre: out, note: s.length + ' → ' + out.length + ' ' + T('characters') + ' (' + Math.round(100 - out.length / s.length * 100) + '% ' + T('smaller') + ')' };
  },
  qsbuild(s, o, T) {
    const pairs = s.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.search(/[=:\t]/); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
    if (!pairs.length) return ''; const q = pairs.map(([k, v]) => encodeURIComponent(k) + '=' + (o.plus ? encodeURIComponent(v).replace(/%20/g, '+') : encodeURIComponent(v))).join('&');
    const base = String(o.url || '').trim(); return base ? base + (base.includes('?') ? '&' : '?') + q : q;
  },
};
export default M;
