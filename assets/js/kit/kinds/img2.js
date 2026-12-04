// More picture tools: effects, collages, batch jobs and helpers. Everything is drawn on a canvas in the page.
const V = new URL(import.meta.url).search;
let I = null; const lib = async () => I ??= await import('./img.js' + V);
const LANG = document.documentElement.lang || 'en';
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const num = (v, d, a, b) => { const n = Number(v); return isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
const hex = (h) => { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) || 0); };
const toHex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
let urls = []; const url = (b) => { const u = URL.createObjectURL(b); urls.push(u); return u; }; const reset = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
const fit = (img, maxW, maxH, L) => { const k = Math.min(1, maxW / L.W(img), maxH / L.H(img)); return [Math.round(L.W(img) * k), Math.round(L.H(img) * k)]; };
async function one(o, T) { const L = await lib(), n = L.need(o, T); if (n) return [null, n, L]; const img = await L.open(o, T); return img ? [img, null, L] : [null, L.badImg(T), L]; }
async function many(files, T) { const L = await lib(), out = []; for (const f of files || []) { try { out.push([f, await L.load(f)]); } catch (e) {} } return [out, L]; }
const effect = (name, fn) => async (_, o, T) => { const [img, e, L] = await one(o, T); if (e) return e; const c = L.draw(img); await fn(c, o, L, img); return L.done(c, o, o.file, name, T); };
const kernel = (c, k, L, bias = 0) => { const x = c.getContext('2d'), w = c.width, h = c.height, src = x.getImageData(0, 0, w, h), s = src.data, out = x.createImageData(w, h), d = out.data, n = Math.sqrt(k.length) | 0, half = n >> 1;
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { let r = 0, g = 0, b = 0; for (let ky = 0; ky < n; ky++) for (let kx = 0; kx < n; kx++) { const px = Math.min(w - 1, Math.max(0, xx + kx - half)), py = Math.min(h - 1, Math.max(0, y + ky - half)), i = (py * w + px) * 4, kv = k[ky * n + kx]; r += s[i] * kv; g += s[i + 1] * kv; b += s[i + 2] * kv; } const j = (y * w + xx) * 4; d[j] = r + bias; d[j + 1] = g + bias; d[j + 2] = b + bias; d[j + 3] = s[j + 3]; }
  x.putImageData(out, 0, 0); return c; };

export default {
  shadow: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e;
    const b = num(o.blur, 30, 0, 300), dx = num(o.x, 0, -500, 500), dy = num(o.y, 20, -500, 500), pad = Math.ceil(b * 2 + Math.max(Math.abs(dx), Math.abs(dy))), c = L.canvas(L.W(img) + pad * 2, L.H(img) + pad * 2), x = c.getContext('2d');
    if (!o.clear) { x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, c.width, c.height); }
    const [r, g, bl] = hex(o.color); x.shadowColor = 'rgba(' + r + ',' + g + ',' + bl + ',' + num(o.op, 40, 0, 100) / 100 + ')'; x.shadowBlur = b; x.shadowOffsetX = dx; x.shadowOffsetY = dy;
    if (o.radius > 0) { x.beginPath(); x.roundRect(pad, pad, L.W(img), L.H(img), num(o.radius, 0, 0, 2000)); x.fillStyle = '#fff'; x.fill(); x.shadowColor = 'transparent'; x.save(); x.clip(); x.drawImage(img, pad, pad); x.restore(); } else x.drawImage(img, pad, pad);
    return L.done(c, Object.assign({}, o, { fmt: o.clear ? 'png' : o.fmt }), o.file, 'shadow', T);
  },
  vignette: effect('vignette', (c, o) => { const x = c.getContext('2d'), w = c.width, h = c.height, g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * num(o.size, 45, 5, 95) / 100, w / 2, h / 2, Math.hypot(w, h) / 2), [r, gg, b] = hex(o.color); g.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',0)'); g.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',' + num(o.strength, 60, 0, 100) / 100 + ')'); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
  duotone: effect('duotone', (c, o, L) => { const a = hex(o.dark), b = hex(o.light); L.pixels(c, (p, i) => { const t = lum(p[i], p[i + 1], p[i + 2]) / 255; p[i] = a[0] + (b[0] - a[0]) * t; p[i + 1] = a[1] + (b[1] - a[1]) * t; p[i + 2] = a[2] + (b[2] - a[2]) * t; }); }),
  tint: effect('tint', (c, o, L) => { const t = hex(o.color), k = num(o.amount, 40, 0, 100) / 100; L.pixels(c, (p, i) => { if (o.mode === 'colorize') { const l = lum(p[i], p[i + 1], p[i + 2]) / 255; p[i] = p[i] * (1 - k) + t[0] * l * k; p[i + 1] = p[i + 1] * (1 - k) + t[1] * l * k; p[i + 2] = p[i + 2] * (1 - k) + t[2] * l * k; } else { p[i] = p[i] * (1 - k) + t[0] * k; p[i + 1] = p[i + 1] * (1 - k) + t[1] * k; p[i + 2] = p[i + 2] * (1 - k) + t[2] * k; } }); }),
  vintage: effect('vintage', (c, o, L) => { const k = num(o.amount, 70, 0, 100) / 100; L.pixels(c, (p, i) => { const r = p[i], g = p[i + 1], b = p[i + 2], sr = Math.min(255, 0.393 * r + 0.769 * g + 0.189 * b), sg = Math.min(255, 0.349 * r + 0.686 * g + 0.168 * b), sb = Math.min(255, 0.272 * r + 0.534 * g + 0.131 * b); p[i] = (r * (1 - k) + sr * k) * 0.95 + 12; p[i + 1] = (g * (1 - k) + sg * k) * 0.92 + 8; p[i + 2] = (b * (1 - k) + sb * k) * 0.85 + 10; if (o.grain) { const n = (Math.random() - 0.5) * 30; p[i] += n; p[i + 1] += n; p[i + 2] += n; } }); const x = c.getContext('2d'), g = x.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.35, c.width / 2, c.height / 2, Math.hypot(c.width, c.height) / 2); g.addColorStop(0, 'rgba(40,20,0,0)'); g.addColorStop(1, 'rgba(40,20,0,' + 0.45 * k + ')'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); }),
  replace: effect('recolored', (c, o, L) => { const f = hex(o.from), t = hex(o.to), tol = num(o.tol, 40, 0, 255) * 1.732; L.pixels(c, (p, i) => { const d = Math.hypot(p[i] - f[0], p[i + 1] - f[1], p[i + 2] - f[2]); if (d <= tol) { if (o.clear) p[i + 3] = 0; else { const k = o.soft ? 1 - d / Math.max(1, tol) * 0.5 : 1; p[i] += (t[0] - p[i] + (p[i] - f[0])) * k; p[i + 1] += (t[1] - p[i + 1] + (p[i + 1] - f[1])) * k; p[i + 2] += (t[2] - p[i + 2] + (p[i + 2] - f[2])) * k; } } }); }),
  posterize: effect('posterized', (c, o, L) => { const n = num(o.levels, 4, 2, 32) - 1; L.pixels(c, (p, i) => { for (let k = 0; k < 3; k++) p[i + k] = Math.round(Math.round(p[i + k] / 255 * n) / n * 255); }); }),
  threshold: effect('bw', (c, o, L) => { const t = num(o.t, 128, 0, 255); if (o.dither) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, w = c.width, g = new Float32Array(c.width * c.height); for (let i = 0; i < g.length; i++) g[i] = lum(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); for (let i = 0; i < g.length; i++) { const v = g[i] < t ? 0 : 255, err = g[i] - v; g[i] = v; if ((i + 1) % w) g[i + 1] += err * 7 / 16; if (i + w < g.length) { if (i % w) g[i + w - 1] += err * 3 / 16; g[i + w] += err * 5 / 16; if ((i + 1) % w) g[i + w + 1] += err / 16; } } for (let i = 0; i < g.length; i++) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = g[i]; x.putImageData(d, 0, 0); } else L.pixels(c, (p, i) => { const v = lum(p[i], p[i + 1], p[i + 2]) < t ? 0 : 255; p[i] = p[i + 1] = p[i + 2] = v; }); }),
  sketch: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e; const c = L.draw(img), w = c.width, h = c.height, x = c.getContext('2d'), d = x.getImageData(0, 0, w, h), p = d.data, g = new Float32Array(w * h);
    for (let i = 0; i < g.length; i++) g[i] = lum(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]);
    const k = num(o.strength, 100, 10, 300) / 100;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const at = (a, b) => g[Math.min(h - 1, Math.max(0, b)) * w + Math.min(w - 1, Math.max(0, a))], gx = -at(xx - 1, y - 1) - 2 * at(xx - 1, y) - at(xx - 1, y + 1) + at(xx + 1, y - 1) + 2 * at(xx + 1, y) + at(xx + 1, y + 1), gy = -at(xx - 1, y - 1) - 2 * at(xx, y - 1) - at(xx + 1, y - 1) + at(xx - 1, y + 1) + 2 * at(xx, y + 1) + at(xx + 1, y + 1), v = 255 - Math.min(255, Math.hypot(gx, gy) * k), j = (y * w + xx) * 4; if (o.color) { const f = v / 255; p[j] = 255 - (255 - p[j]) * (1 - f) * 0.9; p[j + 1] = 255 - (255 - p[j + 1]) * (1 - f) * 0.9; p[j + 2] = 255 - (255 - p[j + 2]) * (1 - f) * 0.9; } else p[j] = p[j + 1] = p[j + 2] = v; }
    x.putImageData(d, 0, 0); return L.done(c, o, o.file, 'sketch', T);
  },
  emboss: effect('emboss', (c, o, L) => { if (o.kind === 'edges') kernel(c, [-1, -1, -1, -1, 8, -1, -1, -1, -1], L, 0); else { kernel(c, [-2, -1, 0, -1, 1, 1, 0, 1, 2], L, 0); if (o.gray) L.pixels(c, (p, i) => { const v = lum(p[i], p[i + 1], p[i + 2]); p[i] = p[i + 1] = p[i + 2] = v; }); } }),
  grid: effect('grid', (c, o) => { const x = c.getContext('2d'), w = c.width, h = c.height, n = num(o.n, 4, 2, 50), [r, g, b] = hex(o.color); x.strokeStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + num(o.op, 70, 5, 100) / 100 + ')'; x.lineWidth = Math.max(1, num(o.w, 2, 1, 20)); x.beginPath(); const cols = o.mode === 'square' ? Math.round(w / (Math.min(w, h) / n)) : n, rows = o.mode === 'square' ? Math.round(h / (Math.min(w, h) / n)) : n, sw = o.mode === 'square' ? Math.min(w, h) / n : w / cols, sh = o.mode === 'square' ? sw : h / rows; for (let i = 1; i < cols + (o.mode === 'square' ? 1 : 0); i++) { const xx = Math.round(i * sw) + 0.5; if (xx < w) { x.moveTo(xx, 0); x.lineTo(xx, h); } } for (let i = 1; i < rows + (o.mode === 'square' ? 1 : 0); i++) { const yy = Math.round(i * sh) + 0.5; if (yy < h) { x.moveTo(0, yy); x.lineTo(w, yy); } } if (o.diag) { x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); } x.stroke(); }),
  pattern: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e; const tw = Math.max(8, Math.round(L.W(img) * num(o.scale, 50, 5, 200) / 100)), th = Math.round(tw * L.H(img) / L.W(img)), W = num(o.w, 1920, 50, 8000), H = num(o.h, 1080, 50, 8000), c = L.canvas(W, H), x = c.getContext('2d'), tile = L.canvas(tw, th);
    tile.getContext('2d').drawImage(img, 0, 0, tw, th);
    for (let y = 0, row = 0; y < H; y += th, row++) for (let xx = (o.brick && row % 2 ? -tw / 2 : 0); xx < W; xx += tw) { if (o.mirror) { x.save(); const fx = Math.round(xx / tw) % 2, fy = row % 2; x.translate(xx + (fx ? tw : 0), y + (fy ? th : 0)); x.scale(fx ? -1 : 1, fy ? -1 : 1); x.drawImage(tile, 0, 0); x.restore(); } else x.drawImage(tile, xx, y); }
    return L.done(c, o, o.file, 'pattern', T);
  },
  upscale: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e; const k = num(o.k, 2, 1.1, 4), w = Math.round(L.W(img) * k), h = Math.round(L.H(img) * k); if (w * h > 50e6) return { error: T('That would be too large for the browser. Choose a smaller factor.') };
    let src = L.draw(img); // step up in halves for smoother results
    while (src.width * 2 < w) { const s = L.canvas(src.width * 2, src.height * 2), x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, s.width, s.height); src = s; }
    const c = L.canvas(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = !o.pixel; x.imageSmoothingQuality = 'high'; x.drawImage(o.pixel ? img : src, 0, 0, w, h);
    if (o.sharpen && !o.pixel) kernel(c, [0, -0.25, 0, -0.25, 2, -0.25, 0, -0.25, 0], L);
    const r = await L.done(c, o, o.file, k + 'x', T); r.note = T('This makes the picture bigger but cannot add detail that was not there.') + ' ' + r.note; return r;
  },
  histogram: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e; const c = L.draw(img, ...fit(img, 1200, 1200, L)), p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, H = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
    let sum = [0, 0, 0], n = p.length / 4, lo = 0, hi = 0; for (let i = 0; i < p.length; i += 4) { H[0][p[i]]++; H[1][p[i + 1]]++; H[2][p[i + 2]]++; const l = Math.round(lum(p[i], p[i + 1], p[i + 2])); H[3][l]++; sum[0] += p[i]; sum[1] += p[i + 1]; sum[2] += p[i + 2]; if (l < 8) lo++; if (l > 247) hi++; }
    const W = 768, Hh = 260, cv = L.canvas(W, Hh), x = cv.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'lighter';
    const max = Math.max(...H.slice(0, 3).flatMap(a => [...a].slice(2, 254))) || 1;
    [['#ff3030', 0], ['#30ff30', 1], ['#3080ff', 2]].forEach(([col, k]) => { x.fillStyle = col; x.globalAlpha = 0.6; for (let i = 0; i < 256; i++) { const v = Math.min(1, H[k][i] / max) * (Hh - 10); x.fillRect(i * 3, Hh - v, 3, v); } });
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#fff'; x.beginPath(); for (let i = 0; i < 256; i++) { const v = Math.min(1, H[3][i] / max) * (Hh - 10); i ? x.lineTo(i * 3 + 1, Hh - v) : x.moveTo(1, Hh - v); } x.stroke();
    reset(); const blob = await L.toBlob(cv, 'image/png'), fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); im.alt = ''; fig.append(im);
    const avg = sum.map(v => v / n), mean = (avg[0] * 0.299 + avg[1] * 0.587 + avg[2] * 0.114);
    return { html: fig, blob, name: 'histogram.png', text: '', note: T('Average colour') + ': ' + toHex(...avg) + ' · ' + T('Brightness') + ': ' + Math.round(mean / 2.55) + '% · ' + T('Pure black') + ': ' + (lo / n * 100).toFixed(1) + '% · ' + T('Pure white') + ': ' + (hi / n * 100).toFixed(1) + '%' };
  },
  avgcolor: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e; const c = L.draw(img, ...fit(img, 400, 400, L)), p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 128) continue; r += p[i]; g += p[i + 1]; b += p[i + 2]; n++; }
    if (!n) return { error: T('The picture is fully transparent.') };
    r /= n; g /= n; b /= n; const hx = toHex(r, g, b), sw = mk('div', 'kit-swatch'); sw.style.background = hx;
    const box = mk('div', 'kit-pal'); box.append(sw); return { html: box, text: hx, stats: [[T('Average colour'), hx], ['RGB', [r, g, b].map(Math.round).join(', ')], [T('Text that reads well on it'), lum(r, g, b) > 150 ? T('Black') : T('White')]] };
  },
  collage: async (_, o, T) => {
    const [list, L] = await many(o.files, T); if (!list.length) return { note: T('Choose pictures, or drop them here.') };
    const cols = o.layout === 'row' ? list.length : o.layout === 'col' ? 1 : Math.max(1, Math.round(num(o.cols, 0, 0, 20)) || Math.ceil(Math.sqrt(list.length))), rows = Math.ceil(list.length / cols), gap = num(o.gap, 10, 0, 200), cell = num(o.cell, 600, 50, 3000);
    let c;
    if (o.layout === 'row' || o.layout === 'col') { // keep each picture's shape, same height (row) or width (column)
      const sizes = list.map(([, im]) => o.layout === 'row' ? [L.W(im) * cell / L.H(im), cell] : [cell, L.H(im) * cell / L.W(im)]), W = o.layout === 'row' ? sizes.reduce((a, s) => a + s[0], 0) + gap * (list.length + 1) : cell + gap * 2, H = o.layout === 'row' ? cell + gap * 2 : sizes.reduce((a, s) => a + s[1], 0) + gap * (list.length + 1);
      c = L.canvas(W, H); const x = c.getContext('2d'); x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, W, H); let pos = gap;
      list.forEach(([, im], i) => { const [w, h] = sizes[i]; if (o.layout === 'row') { x.drawImage(im, pos, gap, w, h); pos += w + gap; } else { x.drawImage(im, gap, pos, w, h); pos += h + gap; } });
    } else {
      const ch = Math.round(cell * (o.shape === 'portrait' ? 1.25 : o.shape === 'wide' ? 0.5625 : 1)); c = L.canvas(cols * cell + gap * (cols + 1), rows * ch + gap * (rows + 1)); const x = c.getContext('2d'); x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, c.width, c.height);
      list.forEach(([, im], i) => { const cx = gap + (i % cols) * (cell + gap), cy = gap + Math.floor(i / cols) * (ch + gap), k = Math.max(cell / L.W(im), ch / L.H(im)), w = L.W(im) * k, h = L.H(im) * k; x.save(); x.beginPath(); x.roundRect ? x.roundRect(cx, cy, cell, ch, num(o.radius, 0, 0, 500)) : x.rect(cx, cy, cell, ch); x.clip(); x.drawImage(im, cx + (cell - w) / 2, cy + (ch - h) / 2, w, h); x.restore(); });
    }
    return L.done(c, Object.assign({ fmt: 'jpg', q: 90 }, o), null, 'collage', T);
  },
  compare: async (_, o, T) => {
    const L = await lib(); if (!o.a || !o.b) return { note: T('Choose two pictures to compare.') };
    let a, b; try { a = await L.load(o.a); b = await L.load(o.b); } catch (err) { return L.badImg(T); }
    reset(); const box = mk('div', 'kit-cmp'), ia = mk('img'), ib = mk('img'), wrap = mk('div', 'kit-cmp-b'), line = mk('div', 'kit-cmp-line'), range = mk('input'); range.type = 'range'; range.min = 0; range.max = 100; range.value = 50; range.setAttribute('aria-label', T('Slide to compare'));
    const toU = async (im) => { const c = L.draw(im, ...fit(im, 2000, 2000, L)); return url(await L.toBlob(c, 'image/png')); };
    ia.src = await toU(a); ib.src = await toU(b); ia.alt = ib.alt = ''; ib.style.width = (ia.naturalWidth || L.W(a)) + 'px';
    const set = () => { wrap.style.width = range.value + '%'; line.style.left = range.value + '%'; }; range.oninput = set; set();
    wrap.append(ib); box.append(ia, wrap, line); const out = mk('div'); out.append(box, range);
    const sizeNote = L.W(a) !== L.W(b) || L.H(a) !== L.H(b) ? T('The two pictures have different sizes; the second is stretched to match.') : '';
    requestAnimationFrame(() => { ib.style.width = ia.clientWidth + 'px'; ib.style.height = ia.clientHeight + 'px'; });
    window.addEventListener('resize', () => { if (box.isConnected) { ib.style.width = ia.clientWidth + 'px'; ib.style.height = ia.clientHeight + 'px'; } });
    return { html: out, text: '', note: T('Drag the slider to see the first picture on the left and the second on the right.') + (sizeNote ? ' ' + sizeNote : '') };
  },
  batch: async (_, o, T) => {
    const [list, L] = await many(o.files, T); if (!list.length) return { note: T('Choose pictures, or drop them here.') };
    const out = [], type = o.fmt === 'keep' ? null : L.MIME[o.fmt], used = {};
    for (const [f, im] of list) {
      let w = L.W(im), h = L.H(im); const mw = num(o.w, 0, 0, 10000), mh = num(o.h, 0, 0, 10000);
      if (o.mode === 'fit' && (mw || mh)) { const k = Math.min(mw ? mw / w : Infinity, mh ? mh / h : Infinity, o.up ? Infinity : 1); w = Math.round(w * k); h = Math.round(h * k); }
      else if (o.mode === 'pct') { const k = num(o.pct, 50, 1, 400) / 100; w = Math.round(w * k); h = Math.round(h * k); }
      const c = L.canvas(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
      const t = type || (L.EXT[f.type] ? f.type : 'image/png'), blob = await L.toBlob(L.filled(c, t, o.bg), t, t === 'image/png' ? undefined : num(o.q, 85, 1, 100) / 100);
      let name = f.name.replace(/\.[^.]+$/, '') + (o.suffix || '') + '.' + L.EXT[t]; while (used[name]) name = name.replace(/(\.\w+)$/, '-' + (used[name]++) + '$1'); used[name] = 1;
      out.push({ name, blob, from: f.size });
    }
    const zipMod = await import('./zip.js' + V), zip = await zipMod.zip(out), before = out.reduce((a, x) => a + x.from, 0), after = out.reduce((a, x) => a + x.blob.size, 0);
    const t = mk('table', 'kit-table'), tb = mk('tbody'); out.slice(0, 100).forEach(x => { const r = mk('tr'); r.append(mk('td', '', x.name), mk('td', '', L.size(x.from) + ' → ' + L.size(x.blob.size))); tb.append(r); }); t.append(tb); const wrap = mk('div', 'kit-tablewrap'); wrap.append(t);
    return { html: wrap, text: '', blob: zip, name: 'images.zip', note: list.length + ' ' + T('pictures') + ' · ' + L.size(before) + ' → ' + L.size(after) + ' · ' + T('Press Download to save them all in one ZIP.') };
  },
  tosize: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e; const target = num(o.kb, 100, 5, 20000) * 1024, type = o.fmt === 'webp' ? 'image/webp' : 'image/jpeg';
    let w = L.W(img), h = L.H(img), best = null;
    for (let round = 0; round < 8 && !best; round++) {
      const c = L.canvas(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); const fc = L.filled(c, type, '#fff');
      let lo = 0.2, hi = 0.95, got = null; for (let k = 0; k < 7; k++) { const q = (lo + hi) / 2, b = await L.toBlob(fc, type, q); if (b.size <= target) { got = [b, q]; lo = q; } else hi = q; }
      if (got) best = [got[0], got[1], w, h]; else { w = Math.round(w * 0.8); h = Math.round(h * 0.8); }
    }
    if (!best) return { error: T('Could not get that small. Try a larger size.') };
    reset(); const [blob, q, bw, bh] = best, fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); im.alt = ''; fig.append(im, mk('figcaption', '', bw + ' × ' + bh + ' px · ' + L.size(blob.size) + ' · ' + T('quality') + ' ' + Math.round(q * 100)));
    return { html: fig, blob, name: L.base(o.file) + '-' + Math.round(num(o.kb, 100, 5, 20000)) + 'kb.' + (type === 'image/webp' ? 'webp' : 'jpg'), text: '', note: (bw < L.W(img) ? T('The picture was also made smaller to reach the size.') + ' ' : '') + T('Press Download to save it.') };
  },
  frame: async (_, o, T) => {
    const [img, e, L] = await one(o, T); if (e) return e; const w = L.W(img), h = L.H(img), s = Math.round(Math.min(w, h) * num(o.size, 6, 1, 40) / 100), st = o.style;
    const pad = st === 'polaroid' ? [s, s, s * 4, s] : [s, s, s, s], c = L.canvas(w + pad[1] + pad[3], h + pad[0] + pad[2]), x = c.getContext('2d');
    if (st === 'polaroid') { x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, pad[3], pad[0]); if (o.caption) { x.fillStyle = '#333'; x.font = Math.round(s * 1.4) + 'px "Segoe Print","Bradley Hand",cursive,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.caption, c.width / 2, h + pad[0] + pad[2] / 2); } }
    else if (st === 'double') { x.fillStyle = o.color || '#222'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.fillRect(s * 0.35, s * 0.35, c.width - s * 0.7, c.height - s * 0.7); x.fillStyle = o.color || '#222'; x.fillRect(s * 0.6, s * 0.6, c.width - s * 1.2, c.height - s * 1.2); x.drawImage(img, s, s); }
    else if (st === 'wood') { const g = x.createLinearGradient(0, 0, c.width, c.height); g.addColorStop(0, '#7a4a24'); g.addColorStop(0.5, '#a0683a'); g.addColorStop(1, '#6b3e1c'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = Math.max(1, s / 10); x.strokeRect(s - x.lineWidth / 2, s - x.lineWidth / 2, w + x.lineWidth, h + x.lineWidth); x.drawImage(img, s, s); }
    else { x.fillStyle = o.color || '#fff'; x.fillRect(0, 0, c.width, c.height); const m = Math.round(s * 0.25); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(s - m, s - m, w + m * 2, h + m * 2); x.drawImage(img, s, s); }
    return L.done(c, o, o.file, 'framed', T);
  },
};
