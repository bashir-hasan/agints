// Privacy and security tools. Randomness uses crypto.getRandomValues; hashing and encryption use Web Crypto.
const LANG = document.documentElement.lang || 'en';
const rnd = (n) => { const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / n) * n; let x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= lim); return x % n; };
const clamp = (v, a, b, d) => { const n = Math.round(Number(v)); return isFinite(n) && n ? Math.max(a, Math.min(b, n)) : d; };
const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const b64 = (buf) => { let s = ''; new Uint8Array(buf).forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const enc = new TextEncoder();
const bits = (n) => Math.round(n);

/* MD5 (RFC 1321), for checksums only. Web Crypto does not offer it. */
function md5(bytes) {
  const K = new Uint32Array(64), S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32);
  const len = bytes.length, total = ((len + 8 >> 6) + 1) * 64, m = new Uint8Array(total);
  m.set(bytes); m[len] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(total - 8, (len * 8) >>> 0, true); dv.setUint32(total - 4, Math.floor(len / 0x20000000), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const M = new Uint32Array(16);
  for (let off = 0; off < total; off += 64) {
    for (let j = 0; j < 16; j++) M[j] = dv.getUint32(off + j * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; } else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0; A = D; D = C; C = B;
      const s = S[(i >> 4) * 4 + (i % 4)]; B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  const out = new DataView(new ArrayBuffer(16)); [a0, b0, c0, d0].forEach((v, i) => out.setUint32(i * 4, v, true));
  return out.buffer;
}
const digest = async (alg, bytes) => alg === 'MD5' ? md5(bytes) : crypto.subtle.digest(alg, bytes);

const COMMON = new Set('123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon 123123 baseball abc123 football monkey letmein 696969 shadow master 666666 qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 121212 000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm asdfgh hunter buster soccer harley batman andrew tigger sunshine iloveyou 2000 charlie robert thomas hockey ranger daniel starwars klaster 112233 george computer michelle jessica pepper 1111 zxcvbn 555555 11111111 131313 freedom 777777 pass maggie 159753 aaaaaa ginger princess joshua cheese amanda summer love ashley nicole chelsea biteme matthew access yankees 987654321 dallas austin thunder taylor matrix admin welcome passw0rd password1 p@ssw0rd bangladesh india pakistan'.split(' '));
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const b32decode = (s) => { s = s.toUpperCase().replace(/[\s=-]/g, ''); let bitsN = 0, val = 0; const out = []; for (const c of s) { const i = B32.indexOf(c); if (i < 0) throw new Error('bad'); val = (val << 5) | i; bitsN += 5; if (bitsN >= 8) { out.push((val >>> (bitsN - 8)) & 255); bitsN -= 8; } } return new Uint8Array(out); };
const crack = (b, T) => {
  const sec = 2 ** b / 2 / 1e10; // half the space at ten billion guesses a second (one fast GPU rig, fast hash)
  const units = [[31557600 * 1e9, 'billion years'], [31557600 * 1e6, 'million years'], [31557600 * 1000, 'thousand years'], [31557600, 'years'], [86400, 'days'], [3600, 'hours'], [60, 'minutes'], [1, 'seconds']];
  if (sec < 1) return T('Instantly');
  for (const [s, n] of units) if (sec >= s) return (sec / s >= 1000 && n.includes('billion') ? '> 1,000 ' : Math.round(sec / s).toLocaleString(LANG) + ' ') + T(n);
};
async function deriveKey(pw, salt, usage) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, [usage]);
}
const MAGIC = enc.encode('AGINTS1');
const size = (n) => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';

export default {
  password(_, o, T) {
    const look = /[Il1O0o|`'"]/g;
    let sets = [];
    if (o.upper) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ'); if (o.lower) sets.push('abcdefghijklmnopqrstuvwxyz');
    if (o.digits) sets.push('0123456789'); if (o.symbols) sets.push('!@#$%^&*()-_=+[]{};:,.<>/?~');
    if (o.easy) sets = sets.map(s => s.replace(look, ''));
    if (!sets.length) return { error: T('Pick at least one kind of character.') };
    const len = clamp(o.len, 4, 256, 20), n = clamp(o.n, 1, 100, 5), all = sets.join('');
    const list = [];
    for (let k = 0; k < n; k++) {
      // one from each chosen set, the rest from all, then shuffle
      const c = sets.map(s => s[rnd(s.length)]); while (c.length < len) c.push(all[rnd(all.length)]);
      for (let i = c.length - 1; i > 0; i--) { const j = rnd(i + 1); [c[i], c[j]] = [c[j], c[i]]; }
      list.push(['≈ ' + bits(len * Math.log2(all.length)) + ' ' + T('bits'), c.slice(0, len).join('')]);
    }
    return { list };
  },
  async passphrase(_, o, T) {
    if (!this._w) this._w = (await (await fetch('/assets/data/words5.json')).json()).answers;
    const W = this._w, k = clamp(o.words, 3, 20, 6), n = clamp(o.n, 1, 50, 5), list = [];
    const b = k * Math.log2(W.length) + (o.num ? Math.log2(100) : 0);
    for (let j = 0; j < n; j++) {
      const w = Array.from({ length: k }, () => { const x = W[rnd(W.length)]; return o.cap ? x[0].toUpperCase() + x.slice(1) : x; });
      if (o.num) w.push(String(rnd(100)));
      list.push(['≈ ' + bits(b) + ' ' + T('bits'), w.join(o.sep)]);
    }
    return { list };
  },
  pin(_, o, T) {
    const len = clamp(o.len, 3, 20, 6), n = clamp(o.n, 1, 100, 5), list = [];
    const weak = (p) => /^(\d)\1+$/.test(p) || '01234567890123456789'.includes(p) || '98765432109876543210'.includes(p) || /^(19|20)\d\d$/.test(p) || /^(\d\d)\1+$/.test(p);
    while (list.length < n) { let p = ''; for (let i = 0; i < len; i++) p += rnd(10); if (!weak(p)) list.push([len + ' ' + T('digits'), p]); }
    return { list };
  },
  token(_, o, T) {
    const nb = clamp(o.bytes, 4, 512, 32), n = clamp(o.n, 1, 50, 3), list = [];
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < n; i++) {
      const b = crypto.getRandomValues(new Uint8Array(nb)); let s;
      if (o.fmt === 'hex') s = hex(b); else if (o.fmt === 'b64') s = b64(b); else if (o.fmt === 'b64url') s = b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      else { const len = Math.ceil(nb * 8 / Math.log2(62)); s = Array.from({ length: len }, () => A[rnd(62)]).join(''); }
      list.push([nb * 8 + ' ' + T('bits'), (o.pre || '') + s]);
    }
    return { list };
  },
  uuid(_, o) {
    const n = clamp(o.n, 1, 1000, 5), out = [];
    for (let i = 0; i < n; i++) {
      const b = crypto.getRandomValues(new Uint8Array(16));
      if (o.v === '7') { const t = BigInt(Date.now()); for (let k = 0; k < 6; k++) b[k] = Number((t >> BigInt(8 * (5 - k))) & 255n); b[6] = (b[6] & 0x0f) | 0x70; }
      else b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      let h = hex(b); if (o.dash) h = h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
      out.push(o.upper ? h.toUpperCase() : h);
    }
    return out.join('\n');
  },
  strength(_, o, T) {
    const p = o.pw || ''; if (!p) return { stats: [[T('Strength'), '—']], note: T('Type a password above. It is checked on this page only and never sent or saved.') };
    let pool = 0; const has = (r) => r.test(p);
    if (has(/[a-z]/)) pool += 26; if (has(/[A-Z]/)) pool += 26; if (has(/\d/)) pool += 10; if (has(/[^a-zA-Z0-9]/)) pool += 33;
    let b = p.length * Math.log2(Math.max(pool, 2));
    const warn = [];
    const low = p.toLowerCase().replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!]/g, 'i').replace(/0/g, 'o').replace(/\$/g, 's');
    if (COMMON.has(p.toLowerCase()) || COMMON.has(low) || COMMON.has(low.replace(/\d+$/, ''))) { b = Math.min(b, 10); warn.push(T('It is one of the most common passwords.')); }
    if (/(.)\1{2,}/.test(p)) { b -= 8; warn.push(T('It repeats the same character.')); }
    if (/(?:0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(p)) { b -= 10; warn.push(T('It contains an easy sequence like 1234 or qwer.')); }
    if (/(19|20)\d\d/.test(p)) { b -= 6; warn.push(T('It contains a year, which is easy to guess.')); }
    if (p.length < 12) warn.push(T('Use at least 12 characters, or better, a passphrase of 5 or more random words.'));
    b = Math.max(0, b);
    const level = b < 28 ? 'Very weak' : b < 40 ? 'Weak' : b < 60 ? 'Fair' : b < 80 ? 'Strong' : 'Very strong';
    return { stats: [[T('Strength'), T(level)], [T('Estimated entropy'), bits(b) + ' ' + T('bits')], [T('Time to crack (fast offline attack)'), crack(b, T)], [T('Length'), p.length]], note: (warn.length ? warn.join(' ') + ' ' : '') + T('This is a rough estimate, checked on this page only.') };
  },
  async hashall(s, o, T) {
    if (!s) return '';
    const b = enc.encode(s), rows = [];
    for (const a of ['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) rows.push([a, hex(await digest(a, b))]);
    return { table: { head: [T('Algorithm'), T('Hash (hex)')], rows } };
  },
  async hash(s, o) { return !s ? '' : hex(await digest(o.alg, enc.encode(s))); },
  async hmac(s, o, T) {
    if (!s) return '';
    if (!o.key) return { note: T('Enter the secret key.') };
    const k = await crypto.subtle.importKey('raw', enc.encode(o.key), { name: 'HMAC', hash: o.alg }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', k, enc.encode(s));
    return o.enc === 'b64' ? b64(sig) : hex(sig);
  },
  async filehash(_, o, T) {
    if (!o.file) return { note: T('Choose a file.') };
    const b = new Uint8Array(await o.file.arrayBuffer()), want = String(o.expect || '').trim().toLowerCase().replace(/\s/g, '');
    const rows = [];
    for (const a of ['SHA-256', 'SHA-1', 'SHA-512', 'MD5']) { const h = hex(await digest(a, b)); rows.push([a, h, want ? (h === want ? '✓ ' + T('Matches') : '') : '']); }
    const ok = want && rows.some(r => r[2]);
    return { table: { head: [T('Algorithm'), T('Checksum'), want ? (ok ? T('Match') : '✗ ' + T('No match')) : ''], rows } };
  },
  async totp(_, o, T) {
    if (!o.secret) return { stats: [[T('Code'), '—']], note: T('Paste the secret key that the site showed you when you set up 2FA. It stays on this page.') };
    let key; try { key = b32decode(o.secret); } catch (e) { return { error: T('That is not a valid Base32 secret.') }; }
    if (!key.length) return { error: T('That is not a valid Base32 secret.') };
    const per = clamp(o.period, 5, 300, 30), digits = +o.digits || 6, now = Date.now() / 1000;
    const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const code = async (ctr) => { const m = new DataView(new ArrayBuffer(8)); m.setUint32(0, Math.floor(ctr / 2 ** 32)); m.setUint32(4, ctr >>> 0); const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, m.buffer)); const off = h[19] & 15; const v = ((h[off] & 127) << 24 | h[off + 1] << 16 | h[off + 2] << 8 | h[off + 3]) % 10 ** digits; return String(v).padStart(digits, '0'); };
    const ctr = Math.floor(now / per);
    return { stats: [[T('Code'), await code(ctr)], [T('Seconds left'), per - Math.floor(now % per)], [T('Next code'), await code(ctr + 1)]] };
  },
  async encfile(_, o, T) {
    if (!o.file) return { note: T('Choose a file.') };
    if (!o.pw || o.pw.length < 8) return { error: T('Use a password of at least 8 characters.') };
    if (o.pw !== o.pw2) return { error: T('The two passwords are different.') };
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(o.pw, salt, 'encrypt');
    const name = enc.encode(o.file.name), data = new Uint8Array(await o.file.arrayBuffer());
    const plain = new Uint8Array(2 + name.length + data.length); new DataView(plain.buffer).setUint16(0, name.length); plain.set(name, 2); plain.set(data, 2 + name.length);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
    const blob = new Blob([MAGIC, salt, iv, ct], { type: 'application/octet-stream' });
    return { blob, name: o.file.name + '.agints', stats: [[T('Encrypted'), o.file.name + '.agints'], [T('Size'), size(blob.size)]], note: T('Press Download to save it. Keep the password safe: without it the file cannot be opened, by you or by us.') };
  },
  async decfile(_, o, T) {
    if (!o.file) return { note: T('Choose a file.') };
    const all = new Uint8Array(await o.file.arrayBuffer());
    if (all.length < 36 || MAGIC.some((b, i) => all[i] !== b)) return { error: T('This is not a file made with Encrypt a file.') };
    const salt = all.slice(7, 23), iv = all.slice(23, 35);
    let plain;
    try { plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await deriveKey(o.pw || '', salt, 'decrypt'), all.slice(35))); }
    catch (e) { return { error: T('Wrong password or damaged file.') }; }
    const nl = new DataView(plain.buffer).getUint16(0), name = new TextDecoder().decode(plain.slice(2, 2 + nl)) || 'file';
    const blob = new Blob([plain.slice(2 + nl)]);
    return { blob, name, stats: [[T('Decrypted'), name], [T('Size'), size(blob.size)]], note: T('Press Download to save it.') };
  },
  obfuscate(s, o) {
    const e = s.trim(); if (!e) return '';
    const code = (t) => [...t].map(c => '&#' + c.codePointAt(0) + ';').join('');
    return o.link ? '<a href="' + code('mailto:' + e) + '">' + code(e) + '</a>' : code(e);
  },
  caesar(s, o) {
    let k = Math.round(Number(o.shift) || 0) % 26; if (o.dir === 'dec') k = -k; k = (k + 26) % 26;
    return s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + k) % 26 + b); });
  },
  vigenere(s, o, T) {
    const key = String(o.key || '').toUpperCase().replace(/[^A-Z]/g, ''); if (!key) return { error: T('The keyword needs at least one letter.') };
    let i = 0;
    return s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; let k = key.charCodeAt(i++ % key.length) - 65; if (o.dir === 'dec') k = 26 - k; return String.fromCharCode((c.charCodeAt(0) - b + k) % 26 + b); });
  },
  atbash(s) { return s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(25 - (c.charCodeAt(0) - b) + b); }); },
};
