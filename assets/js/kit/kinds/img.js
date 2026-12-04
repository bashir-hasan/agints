// Image tools. Pictures are decoded and redrawn with the browser's canvas; nothing leaves the device.
const LANG = document.documentElement.lang || 'en';
let cache = { file: null, img: null };
let lastUrls = [];
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const size = (n) => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(2) + ' MB';
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const base = (f) => (f && f.name ? f.name.replace(/\.[^.]+$/, '') : 'image');
const url = (blob) => { const u = URL.createObjectURL(blob); lastUrls.push(u); return u; };
const clearUrls = () => { lastUrls.forEach(u => URL.revokeObjectURL(u)); lastUrls = []; };
const num = (v, d, a, b) => { const n = Number(v); return isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };

async function load(file) {
  if (cache.file === file && cache.img) return cache.img;
  let img;
  const isSvg = /svg/.test(file.type) || /\.svg$/i.test(file.name);
  if (!isSvg && 'createImageBitmap' in window) { try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) {} }
  if (!img) {
    img = await new Promise((ok, no) => { const i = new Image(); const u = URL.createObjectURL(file); i.onload = () => { ok(i); }; i.onerror = () => no(new Error('bad')); i.src = u; });
    if (isSvg && (!img.naturalWidth || !img.naturalHeight)) { img.width = 1024; img.height = 1024; }
  }
  cache = { file, img };
  return img;
}
const W = (img) => img.naturalWidth || img.width, H = (img) => img.naturalHeight || img.height;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const typeFor = (o, file, fallback) => o.fmt && o.fmt !== 'keep' ? MIME[o.fmt] : (EXT[file && file.type] ? file.type : fallback || 'image/png');
const toBlob = (c, type, q) => new Promise(ok => c.toBlob(b => ok(b), type, q === undefined ? undefined : num(q, 90, 1, 100) / 100));
const filled = (c, type, color) => { // JPG has no transparency: paint a background first
  if (type !== 'image/jpeg') return c;
  const o = canvas(c.width, c.height), x = o.getContext('2d'); x.fillStyle = color || '#ffffff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0); return o;
};
async function done(c, o, file, suffix, T, opts = {}) {
  const type = opts.type || typeFor(o, file);
  const blob = await toBlob(filled(c, type, o.bg), type, type === 'image/png' ? undefined : o.q);
  clearUrls();
  const fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); im.alt = '';
  const cap = mk('figcaption'); cap.append(mk('span', '', c.width + ' × ' + c.height + ' px · ' + size(blob.size)));
  if (file) cap.append(' · ', mk('span', '', T('Original')), mk('span', '', ': ' + size(file.size)));
  fig.append(im, cap);
  return { html: fig, blob, name: base(file) + (suffix ? '-' + suffix : '') + '.' + EXT[type], note: T('Press Download to save it.') };
}
const need = (o, T) => !o.file ? { note: T('Choose a picture, drop it here or paste it.') } : null;
async function open(o, T) { try { return await load(o.file); } catch (e) { return null; } }
const badImg = (T) => ({ error: T('This picture could not be opened. Try a JPG, PNG or WebP.') });

// Pixel helpers (work in every browser, unlike ctx.filter)
function pixels(c, fn) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) fn(p, i); x.putImageData(d, 0, 0); return c; }
function draw(img, w, h) { const c = canvas(w || W(img), h || H(img)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }
function blurCanvas(src, r) {
  const c = canvas(src.width, src.height), x = c.getContext('2d');
  if (r <= 0) { x.drawImage(src, 0, 0); return c; }
  x.filter = 'blur(' + r + 'px)'; x.drawImage(src, 0, 0);
  // Browsers without canvas filters: shrink and enlarge instead
  if (x.filter !== 'blur(' + r + 'px)') { const k = Math.max(1, r / 2), s = canvas(src.width / k, src.height / k); s.getContext('2d').drawImage(src, 0, 0, s.width, s.height); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, c.width, c.height); }
  return c;
}
function wrapText(x, text, maxW) { const words = text.split(/\s+/), lines = []; let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } if (line) lines.push(line); return lines; }

// Tiny ZIP writer (stored, no compression) for multi-file results
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const now = new Date(), dt = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), tm = (now.getHours() << 11) | (now.getMinutes() << 5);
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    parts.push(h.buffer, name, data);
    const ce = new DataView(new ArrayBuffer(46)); ce.setUint32(0, 0x02014b50, true); ce.setUint16(4, 20, true); ce.setUint16(6, 20, true); ce.setUint16(12, tm, true); ce.setUint16(14, dt, true); ce.setUint32(16, crc, true); ce.setUint32(20, data.length, true); ce.setUint32(24, data.length, true); ce.setUint16(28, name.length, true); ce.setUint32(42, off, true);
    central.push(ce.buffer, name); off += 30 + name.length + data.length;
  }
  const csize = central.reduce((a, b) => a + (b.byteLength ?? b.length), 0);
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}

export default {
  async convert(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    let w = W(img), h = H(img);
    if (o.w && /svg/.test(o.file.type + o.file.name)) { const k = num(o.w, 1024, 16, 8192) / w; w *= k; h *= k; }
    return done(draw(img, w, h), o, o.file, '', T, { type: MIME[o.to] });
  },
  async favicon(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const make = (s) => { const c = canvas(s, s), x = c.getContext('2d'), w = W(img), h = H(img);
      const k = o.fit === 'contain' ? Math.min(s / w, s / h) : Math.max(s / w, s / h);
      if (o.round) { x.beginPath(); x.roundRect(0, 0, s, s, s * 0.2); x.clip(); }
      x.imageSmoothingQuality = 'high'; x.drawImage(img, (s - w * k) / 2, (s - h * k) / 2, w * k, h * k); return c; };
    const sizes = [16, 32, 48], pngs = [];
    for (const s of sizes) pngs.push(new Uint8Array(await (await toBlob(make(s), 'image/png')).arrayBuffer()));
    const head = new DataView(new ArrayBuffer(6 + 16 * sizes.length)); head.setUint16(2, 1, true); head.setUint16(4, sizes.length, true);
    let off = 6 + 16 * sizes.length;
    sizes.forEach((s, i) => { const e = 6 + i * 16; head.setUint8(e, s); head.setUint8(e + 1, s); head.setUint16(e + 4, 1, true); head.setUint16(e + 6, 32, true); head.setUint32(e + 8, pngs[i].length, true); head.setUint32(e + 12, off, true); off += pngs[i].length; });
    const ico = new Blob([head.buffer, ...pngs], { type: 'image/x-icon' });
    const extra = [{ name: 'favicon.ico', blob: ico }];
    for (const [s, nm] of [[180, 'apple-touch-icon.png'], [192, 'icon-192.png'], [512, 'icon-512.png']]) extra.push({ name: nm, blob: await toBlob(make(s), 'image/png') });
    clearUrls();
    const fig = mk('figure', 'kit-img'), row = mk('div', 'kit-tiles'); row.style.gridTemplateColumns = 'repeat(4, minmax(0, 120px))'; row.style.justifyContent = 'center';
    for (const b of [new Blob([pngs[0]], { type: 'image/png' }), new Blob([pngs[1]], { type: 'image/png' }), new Blob([pngs[2]], { type: 'image/png' }), extra[2].blob]) { const i = mk('img'); i.src = url(b); i.style.imageRendering = 'pixelated'; row.append(i); }
    fig.append(row, mk('figcaption', '', 'favicon.ico (16, 32, 48) · apple-touch-icon.png · icon-192.png · icon-512.png'));
    return { html: fig, blob: await zip(extra), name: 'favicon.zip', note: T('Press Download for a ZIP with all the icons, then link favicon.ico from your page.') };
  },
  async crop(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const w = W(img), h = H(img); let cw, ch;
    if (o.ratio === 'px') { cw = num(o.w, w, 1, w); ch = num(o.h, h, 1, h); }
    else { const [a, b] = o.ratio.split(':').map(Number); if (w / h > a / b) { ch = h; cw = h * a / b; } else { cw = w; ch = w * b / a; } }
    const sx = o.pos === 'l' ? 0 : o.pos === 'r' ? w - cw : (w - cw) / 2, sy = o.pos === 't' ? 0 : o.pos === 'b' ? h - ch : (h - ch) / 2;
    const c = canvas(cw, ch); c.getContext('2d').drawImage(img, sx, sy, cw, ch, 0, 0, c.width, c.height);
    return done(c, o, o.file, 'cropped', T);
  },
  async rotate(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const deg = o.deg === 'custom' ? Number(o.custom) || 0 : Number(o.deg), r = deg * Math.PI / 180, w = W(img), h = H(img);
    const cw = Math.abs(w * Math.cos(r)) + Math.abs(h * Math.sin(r)), ch = Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r));
    const c = canvas(cw, ch), x = c.getContext('2d');
    if (deg % 90 && typeFor(o, o.file) === 'image/jpeg') { x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, c.width, c.height); }
    x.translate(c.width / 2, c.height / 2); x.rotate(r); x.drawImage(img, -w / 2, -h / 2);
    return done(c, o, o.file, 'rotated', T);
  },
  async flip(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = canvas(W(img), H(img)), x = c.getContext('2d'), fh = o.dir !== 'v', fv = o.dir !== 'h';
    x.translate(fh ? c.width : 0, fv ? c.height : 0); x.scale(fh ? -1 : 1, fv ? -1 : 1); x.drawImage(img, 0, 0);
    return done(c, o, o.file, 'flipped', T);
  },
  async square(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const w = W(img), h = H(img), s = Math.round(Math.max(w, h) * (1 + num(o.pad, 0, 0, 50) / 50)), c = canvas(s, s), x = c.getContext('2d');
    if (o.style === 'blur') { const k = Math.max(s / w, s / h), bg = canvas(s, s); bg.getContext('2d').drawImage(img, (s - w * k) / 2, (s - h * k) / 2, w * k, h * k); x.drawImage(blurCanvas(bg, Math.round(s / 30)), 0, 0); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(0, 0, s, s); }
    else { x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, s, s); }
    x.drawImage(img, (s - w) / 2, (s - h) / 2);
    return done(c, o, o.file, 'square', T);
  },
  async social(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const [tw, th] = String(o.size || '1080x1080').split('x').map(Number), w = W(img), h = H(img), c = canvas(tw, th), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    if (o.mode === 'crop') { const k = Math.max(tw / w, th / h); x.drawImage(img, (tw - w * k) / 2, (th - h * k) / 2, w * k, h * k); }
    else {
      if (o.mode === 'blur') { const k = Math.max(tw / w, th / h), bg = canvas(tw, th); bg.getContext('2d').drawImage(img, (tw - w * k) / 2, (th - h * k) / 2, w * k, h * k); x.drawImage(blurCanvas(bg, Math.round(Math.max(tw, th) / 40)), 0, 0); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(0, 0, tw, th); }
      else { x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, tw, th); }
      const k = Math.min(tw / w, th / h); x.drawImage(img, (tw - w * k) / 2, (th - h * k) / 2, w * k, h * k);
    }
    return done(c, o, o.file, tw + 'x' + th, T);
  },
  async border(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const b = num(o.size, 40, 0, 2000), c = canvas(W(img) + 2 * b, H(img) + 2 * b), x = c.getContext('2d');
    x.fillStyle = o.color || '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, b, b);
    return done(c, o, o.file, 'border', T);
  },
  async round(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = canvas(W(img), H(img)), x = c.getContext('2d'), r = Math.min(c.width, c.height) * num(o.r, 8, 0, 50) / 100;
    x.beginPath(); x.roundRect(0, 0, c.width, c.height, r); x.clip(); x.drawImage(img, 0, 0);
    return done(c, o, o.file, 'rounded', T, { type: 'image/png' });
  },
  async circle(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const s = num(o.size, 512, 16, 4096), ring = num(o.ring, 0, 0, s / 4), c = canvas(s, s), x = c.getContext('2d'), w = W(img), h = H(img), k = Math.max(s / w, s / h);
    x.save(); x.beginPath(); x.arc(s / 2, s / 2, s / 2 - ring, 0, Math.PI * 2); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(img, (s - w * k) / 2, (s - h * k) / 2, w * k, h * k); x.restore();
    if (ring) { x.lineWidth = ring; x.strokeStyle = o.color || '#ff5a36'; x.beginPath(); x.arc(s / 2, s / 2, s / 2 - ring / 2, 0, Math.PI * 2); x.stroke(); }
    return done(c, o, o.file, 'circle', T, { type: 'image/png' });
  },
  async text(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = draw(img), x = c.getContext('2d'), fs = Math.max(8, c.width * num(o.size, 6, 1, 30) / 100);
    x.font = '700 ' + fs + 'px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const lines = wrapText(x, String(o.text || ''), c.width * 0.9), lh = fs * 1.2, total = lines.length * lh;
    let y = o.pos === 't' ? fs * 0.8 + lh / 2 : o.pos === 'c' ? (c.height - total) / 2 + lh / 2 : c.height - fs * 0.8 - total + lh / 2;
    for (const l of lines) { if (o.shadow) { x.lineWidth = fs / 7; x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineJoin = 'round'; x.strokeText(l, c.width / 2, y); } x.fillStyle = o.color || '#fff'; x.fillText(l, c.width / 2, y); y += lh; }
    return done(c, o, o.file, 'text', T);
  },
  async watermark(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = draw(img), x = c.getContext('2d'), fs = Math.max(8, c.width * num(o.size, 4, 1, 20) / 100), t = String(o.text || '');
    x.font = '700 ' + fs + 'px system-ui, sans-serif'; x.globalAlpha = num(o.opacity, 25, 1, 100) / 100; x.fillStyle = o.color || '#fff';
    x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = Math.max(1, fs / 14);
    const step = x.measureText(t).width + fs * 2, diag = Math.hypot(c.width, c.height);
    x.translate(c.width / 2, c.height / 2); x.rotate(-Math.PI / 6);
    for (let yy = -diag / 2, row = 0; yy < diag / 2; yy += fs * 3, row++) for (let xx = -diag / 2 + (row % 2) * step / 2; xx < diag / 2; xx += step) { x.strokeText(t, xx, yy); x.fillText(t, xx, yy); }
    return done(c, o, o.file, 'watermarked', T);
  },
  async meme(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = draw(img), x = c.getContext('2d'), fs = Math.max(10, c.width * num(o.size, 9, 2, 25) / 100);
    x.font = '900 ' + fs + 'px Impact, "Arial Black", system-ui, sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = fs / 8; x.strokeStyle = '#000'; x.fillStyle = '#fff';
    const put = (t, top) => { const lines = wrapText(x, String(t || '').toUpperCase(), c.width * 0.94); lines.forEach((l, i) => { const y = top ? fs * 1.05 + i * fs * 1.05 : c.height - fs * 0.3 - (lines.length - 1 - i) * fs * 1.05; x.strokeText(l, c.width / 2, y); x.fillText(l, c.width / 2, y); }); };
    put(o.top, true); put(o.bottom, false);
    return done(c, o, o.file, 'meme', T, { type: 'image/jpeg' });
  },
  async filter(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = pixels(draw(img), (p, i) => {
      const r = p[i], g = p[i + 1], b = p[i + 2];
      if (o.f === 'gray') { const y = 0.299 * r + 0.587 * g + 0.114 * b; p[i] = p[i + 1] = p[i + 2] = y; }
      else if (o.f === 'sepia') { p[i] = Math.min(255, 0.393 * r + 0.769 * g + 0.189 * b); p[i + 1] = Math.min(255, 0.349 * r + 0.686 * g + 0.168 * b); p[i + 2] = Math.min(255, 0.272 * r + 0.534 * g + 0.131 * b); }
      else { p[i] = 255 - r; p[i + 1] = 255 - g; p[i + 2] = 255 - b; }
    });
    return done(c, o, o.file, o.f === 'gray' ? 'bw' : o.f, T);
  },
  async adjust(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const br = num(o.b, 100, 0, 300) / 100, ct = num(o.c, 100, 0, 300) / 100, sa = num(o.s, 100, 0, 300) / 100;
    const c = pixels(draw(img), (p, i) => {
      for (let k = 0; k < 3; k++) p[i + k] = ((p[i + k] * br - 128) * ct) + 128;
      const y = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      for (let k = 0; k < 3; k++) p[i + k] = y + (p[i + k] - y) * sa;
    });
    return done(c, o, o.file, 'adjusted', T);
  },
  async blur(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    return done(blurCanvas(draw(img), num(o.r, 8, 0, 200)), o, o.file, 'blurred', T);
  },
  async pixelate(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const px = num(o.px, 16, 2, 500), w = W(img), h = H(img), s = canvas(w / px, h / px); s.getContext('2d').drawImage(img, 0, 0, s.width, s.height);
    const c = canvas(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, w, h);
    return done(c, o, o.file, 'pixelated', T);
  },
  async sharpen(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = draw(img), x = c.getContext('2d'), w = c.width, h = c.height, src = x.getImageData(0, 0, w, h), out = x.createImageData(w, h), a = num(o.amt, 60, 0, 300) / 100, s = src.data, d = out.data;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
      const i = (y * w + xx) * 4;
      for (let k = 0; k < 3; k++) {
        const v = s[i + k], up = y ? s[i - w * 4 + k] : v, dn = y < h - 1 ? s[i + w * 4 + k] : v, lf = xx ? s[i - 4 + k] : v, rt = xx < w - 1 ? s[i + 4 + k] : v;
        d[i + k] = v + a * (4 * v - up - dn - lf - rt);
      }
      d[i + 3] = s[i + 3];
    }
    x.putImageData(out, 0, 0);
    return done(c, o, o.file, 'sharp', T);
  },
  async chroma(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const hx = (o.color || '#ffffff').replace('#', ''), R = parseInt(hx.slice(0, 2), 16), G = parseInt(hx.slice(2, 4), 16), B = parseInt(hx.slice(4, 6), 16), tol = num(o.tol, 12, 0, 100) / 100 * 441;
    const c = pixels(draw(img), (p, i) => { const dist = Math.hypot(p[i] - R, p[i + 1] - G, p[i + 2] - B); if (dist <= tol) p[i + 3] = 0; else if (dist < tol * 1.5) p[i + 3] = Math.min(p[i + 3], 255 * (dist - tol) / (tol * 0.5 || 1)); });
    return done(c, o, o.file, 'transparent', T, { type: 'image/png' });
  },
  async flatten(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const c = canvas(W(img), H(img)), x = c.getContext('2d'); x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0);
    return done(c, o, o.file, 'filled', T);
  },
  async info(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const w = W(img), h = H(img), g = (a, b) => b ? g(b, a % b) : a, d = g(w, h);
    let alpha = T('No');
    try { const k = Math.min(1, 400 / Math.max(w, h)), c = draw(img, w * k, h * k), p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < p.length; i += 4) if (p[i] < 255) { alpha = T('Yes'); break; } } catch (e) {}
    return { stats: [[T('Dimensions'), w + ' × ' + h + ' px'], [T('Megapixels'), (w * h / 1e6).toFixed(2)], [T('Aspect ratio'), (w / d) + ':' + (h / d) + ' (' + (w / h).toFixed(3) + ')'], [T('File size'), size(o.file.size)], [T('Type'), o.file.type || '—'], [T('Has transparency'), alpha], [T('Print size at 300 DPI'), (w / 300 * 2.54).toFixed(1) + ' × ' + (h / 300 * 2.54).toFixed(1) + ' cm']] };
  },
  async picker(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const k = Math.min(1, 1600 / W(img)), c = draw(img, W(img) * k, H(img) * k), x = c.getContext('2d');
    const wrap = mk('div', 'kit-pick'), info = mk('div', 'kit-pal');
    const show = (r, g, b) => {
      const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
      const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2, dd = mx - mn;
      let hh = 0, s = 0; if (dd) { s = dd / (1 - Math.abs(2 * l - 1)); const rr = r / 255, gg = g / 255, bb = b / 255; hh = mx === rr ? 60 * (((gg - bb) / dd) % 6) : mx === gg ? 60 * ((bb - rr) / dd + 2) : 60 * ((rr - gg) / dd + 4); if (hh < 0) hh += 360; }
      info.replaceChildren(...[hex.toUpperCase(), 'rgb(' + r + ', ' + g + ', ' + b + ')', 'hsl(' + Math.round(hh) + ', ' + Math.round(s * 100) + '%, ' + Math.round(l * 100) + '%)'].map(v => { const btn = mk('button'); btn.type = 'button'; const sw = mk('span'); sw.style.background = hex; btn.append(sw, mk('b', '', v)); btn.addEventListener('click', () => { navigator.clipboard?.writeText(v); }); return btn; }));
    };
    c.addEventListener('click', (e) => { const rc = c.getBoundingClientRect(), px = Math.floor((e.clientX - rc.left) * c.width / rc.width), py = Math.floor((e.clientY - rc.top) * c.height / rc.height), p = x.getImageData(px, py, 1, 1).data; show(p[0], p[1], p[2]); });
    const p = x.getImageData(c.width >> 1, c.height >> 1, 1, 1).data; show(p[0], p[1], p[2]);
    wrap.append(mk('p', 'small muted', T('Click the picture to pick a colour. Click a value to copy it.')), c, info);
    return { html: wrap };
  },
  async palette(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const k = Math.min(1, 200 / Math.max(W(img), H(img))), c = draw(img, W(img) * k, H(img) * k), p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const bins = new Map();
    for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 128) continue; const key = (p[i] >> 4) << 8 | (p[i + 1] >> 4) << 4 | p[i + 2] >> 4; const b = bins.get(key) || [0, 0, 0, 0]; b[0] += p[i]; b[1] += p[i + 1]; b[2] += p[i + 2]; b[3]++; bins.set(key, b); }
    const all = [...bins.values()].sort((a, b) => b[3] - a[3]).map(b => [b[0] / b[3], b[1] / b[3], b[2] / b[3], b[3]]);
    const want = num(o.n, 6, 1, 16), pick = [];
    for (const col of all) { if (pick.every(q => Math.hypot(q[0] - col[0], q[1] - col[1], q[2] - col[2]) > 40)) pick.push(col); if (pick.length >= want) break; }
    const total = all.reduce((a, b) => a + b[3], 0), box = mk('div', 'kit-pal');
    const hexes = pick.map(([r, g, b]) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase());
    hexes.forEach((h, i) => { const btn = mk('button'); btn.type = 'button'; const sw = mk('span'); sw.style.background = h; btn.append(sw, mk('b', '', h + ' · ' + Math.round(pick[i][3] / total * 100) + '%')); btn.addEventListener('click', () => navigator.clipboard?.writeText(h)); box.append(btn); });
    return { html: box, text: hexes.join('\n') };
  },
  async ascii(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const cols = num(o.w, 80, 10, 300), rows = Math.round(cols * H(img) / W(img) * 0.5), c = draw(img, cols, rows), p = c.getContext('2d').getImageData(0, 0, cols, rows).data;
    const ramp = o.inv ? ' .:-=+*#%@' : '@%#*+=-:. ';
    let out = ''; for (let y = 0; y < rows; y++) { for (let x = 0; x < cols; x++) { const i = (y * cols + x) * 4, a = p[i + 3] / 255, v = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) * a + 255 * (1 - a); out += ramp[Math.min(9, Math.floor(v / 25.6))]; } out += '\n'; }
    return { pre: out, text: out };
  },
  async split(_, o, T) {
    const n = need(o, T); if (n) return n; const img = await open(o, T); if (!img) return badImg(T);
    const cols = num(o.cols, 3, 1, 20), rows = num(o.rows, 1, 1, 20), w = W(img) / cols, h = H(img) / rows, type = typeFor(o, o.file), files = [];
    for (let r = 0; r < rows; r++) for (let cc = 0; cc < cols; cc++) { const c = canvas(w, h); c.getContext('2d').drawImage(img, cc * w, r * h, w, h, 0, 0, c.width, c.height); files.push({ name: base(o.file) + '-' + (r + 1) + '-' + (cc + 1) + '.' + EXT[type], blob: await toBlob(filled(c, type), type, type === 'image/png' ? undefined : o.q) }); }
    clearUrls();
    const grid = mk('div', 'kit-tiles'); grid.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    files.forEach(f => { const i = mk('img'); i.src = url(f.blob); i.alt = f.name; grid.append(i); });
    return { html: grid, blob: await zip(files), name: base(o.file) + '-tiles.zip', note: T('Press Download for a ZIP with every tile. For an Instagram grid, post the last tile first.') };
  },
  async dpi(_, o, T) {
    const n = need(o, T); if (n) return n;
    const dpi = num(o.dpi, 300, 1, 65535), b = new Uint8Array(await o.file.arrayBuffer());
    let out;
    if (b[0] === 0xFF && b[1] === 0xD8) {
      if (b[2] === 0xFF && b[3] === 0xE0 && String.fromCharCode(...b.slice(6, 10)) === 'JFIF') { out = b.slice(); out[13] = 1; out[14] = dpi >> 8; out[15] = dpi & 255; out[16] = dpi >> 8; out[17] = dpi & 255; }
      else { const app0 = new Uint8Array([0xFF, 0xE0, 0, 16, 0x4A, 0x46, 0x49, 0x46, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0]); out = new Uint8Array(b.length + 18); out.set(b.slice(0, 2)); out.set(app0, 2); out.set(b.slice(2), 20); }
    } else if (b[0] === 0x89 && b[1] === 0x50) {
      const ppm = Math.round(dpi / 0.0254), chunk = new Uint8Array(21), dv = new DataView(chunk.buffer);
      dv.setUint32(0, 9); chunk.set([0x70, 0x48, 0x59, 0x73], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1; dv.setUint32(17, crc32(chunk.slice(4, 17)));
      // drop any old pHYs, then insert ours after IHDR
      const parts = [b.slice(0, 33)]; let i = 33;
      while (i < b.length) { const len = new DataView(b.buffer, i, 4).getUint32(0), type = String.fromCharCode(...b.slice(i + 4, i + 8)); const end = i + 12 + len; if (type !== 'pHYs') parts.push(b.slice(i, end)); i = end; }
      parts.splice(1, 0, chunk); out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let off = 0; parts.forEach(p => { out.set(p, off); off += p.length; });
    } else return { error: T('DPI can be set on JPG and PNG files only.') };
    const blob = new Blob([out], { type: o.file.type }); clearUrls();
    const fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); fig.append(im, mk('figcaption', '', dpi + ' DPI · ' + size(blob.size)));
    return { html: fig, blob, name: base(o.file) + '-' + dpi + 'dpi.' + (b[0] === 0xFF ? 'jpg' : 'png'), note: T('The pixels are not changed, only the DPI setting printers read. Press Download to save it.') };
  },
  async placeholder(_, o, T) {
    const w = num(o.w, 1200, 1, 8000), h = num(o.h, 630, 1, 8000), c = canvas(w, h), x = c.getContext('2d');
    x.fillStyle = o.bg || '#e9e6df'; x.fillRect(0, 0, w, h); x.fillStyle = o.fg || '#55524b';
    const t = o.text || w + ' × ' + h, fs = Math.max(10, Math.min(w / (t.length * 0.6), h / 3));
    x.font = '700 ' + fs + 'px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h / 2);
    const type = MIME[o.fmt] || 'image/png', blob = await toBlob(c, type, 92); clearUrls();
    const fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); fig.append(im, mk('figcaption', '', w + ' × ' + h + ' px · ' + size(blob.size)));
    return { html: fig, blob, name: 'placeholder-' + w + 'x' + h + '.' + EXT[type] };
  },
};
export { load, done, need, open, badImg, canvas, draw, pixels, blurCanvas, W, H, toBlob, num, mk, size, base, url, clearUrls, typeFor, filled, EXT, MIME };
