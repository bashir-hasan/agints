// Design tools: colour maths, previews and CSS code. Nothing leaves the browser.
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const ctx = document.createElement('canvas').getContext('2d');
// Let the browser read any CSS colour (hex, rgb(), hsl(), names), then turn it into [r, g, b, a].
function parse(s) {
  s = String(s || '').trim(); if (!s) return null;
  if (/^[0-9a-f]{3,8}$/i.test(s)) s = '#' + s;
  if (/^\d+\s*[, ]\s*\d+\s*[, ]\s*\d+$/.test(s)) s = 'rgb(' + s.replace(/\s+/g, ',').replace(/,+/g, ',') + ')';
  let ok = false;
  for (const probe of ['#000001', '#000002']) { ctx.fillStyle = probe; ctx.fillStyle = s; if (ctx.fillStyle !== probe) ok = true; }
  if (!ok) return null;
  const v = ctx.fillStyle;
  if (v[0] === '#') return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1];
  const m = v.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] ?? 1];
}
const hex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, s * 100, l * 100]; }
function fromHsl(h, s, l) { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255, 1]; }
function hsv([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; const h = hsl([r * 255, g * 255, b * 255])[0]; return [h, mx ? d / mx * 100 : 0, mx * 100]; }
function cmyk([r, g, b]) { const k = 1 - Math.max(r, g, b) / 255; if (k >= 1) return [0, 0, 0, 100]; return [(1 - r / 255 - k) / (1 - k) * 100, (1 - g / 255 - k) / (1 - k) * 100, (1 - b / 255 - k) / (1 - k) * 100, k * 100]; }
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const R = (n) => Math.round(n);
const fmtHsl = (c) => { const [h, s, l] = hsl(c); return 'hsl(' + R(h) + ', ' + R(s) + '%, ' + R(l) + '%)'; };
const fmtRgb = (c) => 'rgb(' + c.slice(0, 3).map(R).join(', ') + ')';
const textOn = (c) => { const L = lum(c); return (L + .05) / .058 >= 1.05 / (L + .05) ? '#16151d' : '#ffffff'; };
const bad = (T) => ({ error: T('That is not a colour. Try #ff5b2e, rgb(255, 91, 46) or a name like teal.') });

function swatches(list, T) { // list of [label, colour]
  const box = mk('div', 'kit-pal');
  list.forEach(([label, c]) => {
    const h = hex(c), b = mk('button'); b.type = 'button'; b.title = T('Copy') + ' ' + h;
    const sw = mk('span'); sw.style.background = h; sw.style.color = textOn(c); sw.style.display = 'grid'; sw.style.placeItems = 'center'; sw.style.fontSize = '.8rem'; sw.textContent = label || '';
    b.append(sw, mk('b', '', h.toUpperCase()));
    b.addEventListener('click', () => { navigator.clipboard?.writeText(h); b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 800); });
    box.append(b);
  });
  return box;
}
function code(css) { const p = mk('pre', 'kit-pre', css); return p; }
function preview(styleFn, inner) { const stage = mk('div', 'kit-stage'); const el = mk('div', 'kit-sample', inner || ''); styleFn(el, stage); stage.append(el); return stage; }
const wrap = (...kids) => { const d = mk('div', 'kit-designout'); d.append(...kids.filter(Boolean)); return d; };

// Simulation matrices (Machado et al. 2009, severity 1.0), applied in linear RGB
const SIM = {
  'Protanopia (no red)': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  'Deuteranopia (no green)': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  'Tritanopia (no blue)': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
const toLin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const toSrgb = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const simulate = (c, m) => { const l = c.slice(0, 3).map(toLin); return m.map(row => toSrgb(Math.max(0, Math.min(1, row[0] * l[0] + row[1] * l[1] + row[2] * l[2])))); };

const NAMES = 'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkturquoise darkviolet deeppink deepskyblue dimgray dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'.split(' ');

export default {
  convert(_, o, T) {
    const c = parse(o.c); if (!c) return bad(T);
    const [h, s, v] = hsv(c), [cc, m, y, k] = cmyk(c), H = hex(c);
    const rows = [['HEX', H.toUpperCase()], ['RGB', fmtRgb(c)], ['HSL', fmtHsl(c)], ['HSV', 'hsv(' + R(h) + ', ' + R(s) + '%, ' + R(v) + '%)'], ['CMYK', 'cmyk(' + [cc, m, y, k].map(R).join('%, ') + '%)'], [T('CSS variable'), '--brand: ' + H + ';']];
    const sw = mk('div', 'kit-bigswatch'); sw.style.background = H; sw.style.color = textOn(c); sw.textContent = H.toUpperCase();
    const list = mk('div', 'kit-pal'); rows.forEach(([kk, vv]) => { const b = mk('button'); b.type = 'button'; b.append(mk('b', '', vv)); b.prepend(mk('small', 'kit-k', kk)); b.addEventListener('click', () => navigator.clipboard?.writeText(vv)); list.append(b); });
    return { html: wrap(sw, list, mk('p', 'small muted', T('Click a value to copy it.'))), text: rows.map(r => r[0] + ': ' + r[1]).join('\n') };
  },
  contrast(_, o, T) {
    const f = parse(o.fg), b = parse(o.bg); if (!f || !b) return bad(T);
    const r = ratio(f, b), pass = (n) => r >= n ? '✓ ' + T('Pass') : '✗ ' + T('Fail');
    const demo = preview((el, st) => { st.style.background = hex(b); el.style.color = hex(f); el.style.background = 'transparent'; el.style.width = 'auto'; el.style.height = 'auto'; el.style.textAlign = 'center'; el.style.boxShadow = 'none'; el.innerHTML = ''; el.append(mk('b', 'kit-big', 'Aa'), mk('p', '', T('The quick brown fox jumps over the lazy dog.'))); });
    const stats = mk('div', 'kit-stats');
    [[r.toFixed(2) + ' : 1', T('Contrast ratio')], [pass(4.5), 'AA · ' + T('normal text')], [pass(3), 'AA · ' + T('large text')], [pass(7), 'AAA · ' + T('normal text')], [pass(4.5), 'AAA · ' + T('large text')], [pass(3), T('Icons and borders')]].forEach(([v, k]) => { const d = mk('div'); d.append(mk('b', '', v), mk('span', '', k)); stats.append(d); });
    return { html: wrap(demo, stats), text: T('Contrast ratio') + ': ' + r.toFixed(2) + ':1' };
  },
  shades(_, o, T) {
    const c = parse(o.c); if (!c) return bad(T);
    const [h, s, l] = hsl(c);
    const up = [[50, 0.94], [100, 0.84], [200, 0.66], [300, 0.46], [400, 0.24]], down = [[600, 0.18], [700, 0.36], [800, 0.54], [900, 0.7], [950, 0.82]];
    const list = [...up.map(([n, t]) => [String(n), fromHsl(h, s, l + (97 - l) * t)]), ['500', c], ...down.map(([n, t]) => [String(n), fromHsl(h, s, l - (l - 6) * t)])];
    const css = ':root {\n' + list.map(([n, x]) => '  --color-' + n + ': ' + hex(x) + ';').join('\n') + '\n}';
    return { html: wrap(swatches(list, T), code(css)), text: css };
  },
  harmony(_, o, T) {
    const c = parse(o.c); if (!c) return bad(T);
    const [h, s, l] = hsl(c), at = (d, ll = l, ss = s) => fromHsl((h + d + 360) % 360, ss, ll);
    const sets = { complementary: [0, 180], analogous: [-30, 0, 30], triadic: [0, 120, 240], split: [0, 150, 210], tetradic: [0, 90, 180, 270] };
    let list = o.kind === 'mono' ? [20, 35, 50, 65, 80].map(ll => ['', fromHsl(h, s, ll)]) : sets[o.kind].map(d => ['', at(d)]);
    const css = list.map((x, i) => '--c' + (i + 1) + ': ' + hex(x[1]) + ';').join('\n');
    return { html: wrap(swatches(list, T), mk('p', 'small muted', T('Click a colour to copy it.'))), text: css };
  },
  random(_, o, T) {
    const n = Math.max(1, Math.min(24, Math.round(Number(o.n) || 6))), rnd = (a, b) => a + Math.random() * (b - a);
    const list = Array.from({ length: n }, () => {
      const h = rnd(0, 360);
      const [s, l] = o.mode === 'pastel' ? [rnd(55, 85), rnd(78, 88)] : o.mode === 'bright' ? [rnd(80, 100), rnd(48, 58)] : o.mode === 'dark' ? [rnd(40, 80), rnd(15, 30)] : [rnd(20, 100), rnd(20, 80)];
      return ['', fromHsl(h, s, l)];
    });
    return { html: wrap(swatches(list, T)), text: list.map(x => hex(x[1])).join('\n') };
  },
  mix(_, o, T) {
    const a = parse(o.a), b = parse(o.b); if (!a || !b) return bad(T);
    const n = Math.max(3, Math.min(15, Math.round(Number(o.steps) || 7)));
    // mix in linear light so the middle is not muddy
    const list = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [i === (n - 1) / 2 ? '50%' : '', [0, 1, 2].map(k => toSrgb(toLin(a[k]) * (1 - t) + toLin(b[k]) * t))]; });
    return { html: wrap(swatches(list, T)), text: list.map(x => hex(x[1])).join('\n') };
  },
  name(_, o, T) {
    const c = parse(o.c); if (!c) return bad(T);
    let best = null, bd = 1e9;
    for (const n of NAMES) { const x = parse(n); const d = (x[0] - c[0]) ** 2 * 0.3 + (x[1] - c[1]) ** 2 * 0.59 + (x[2] - c[2]) ** 2 * 0.11; if (d < bd) { bd = d; best = [n, x]; } }
    const exact = bd === 0;
    return { html: wrap(swatches([[T('Yours'), c], [best[0], best[1]]], T), mk('p', '', (exact ? T('Exact match') : T('Closest CSS name')) + ': ' + best[0])), text: best[0] };
  },
  blind(_, o, T) {
    const cols = String(o.list).split(/[\n,]+/).map(s => s.trim()).filter(Boolean).map(parse).filter(Boolean);
    if (!cols.length) return bad(T);
    const out = mk('div', 'kit-designout');
    const row = (label, list) => { out.append(mk('h3', 'kit-sub', label), swatches(list.map(c => ['', c]), T)); };
    row(T('Normal vision'), cols);
    for (const [k, m] of Object.entries(SIM)) row(T(k), cols.map(c => simulate(c, m)));
    out.append(mk('p', 'small muted', T('A simulation for full colour blindness; milder types look in between.')));
    return { html: out };
  },
  gradient(_, o, T) {
    const a = parse(o.a), b = parse(o.b), m = String(o.mid || '').trim() ? parse(o.mid) : null; if (!a || !b || (o.mid && String(o.mid).trim() && !m)) return bad(T);
    const stops = [hex(a), m && hex(m), hex(b)].filter(Boolean).join(', '), ang = Number(o.angle) || 0;
    const g = o.type === 'radial' ? 'radial-gradient(circle, ' + stops + ')' : o.type === 'conic' ? 'conic-gradient(from ' + ang + 'deg, ' + stops + ')' : 'linear-gradient(' + ang + 'deg, ' + stops + ')';
    const css = 'background: ' + hex(a) + ';\nbackground: ' + g + ';';
    return { html: wrap(preview((el, st) => { st.style.background = g; el.remove?.(); el.style.display = 'none'; }), code(css)), text: css };
  },
  shadow(_, o, T) {
    const c = parse(o.c) || [0, 0, 0], a = Math.max(0, Math.min(100, Number(o.op) || 0)) / 100;
    const v = (o.inset ? 'inset ' : '') + [o.x, o.y, o.blur, o.spread].map(n => (Number(n) || 0) + 'px').join(' ') + ' rgba(' + c.slice(0, 3).map(R).join(', ') + ', ' + a.toFixed(2) + ')';
    const css = 'box-shadow: ' + v + ';';
    return { html: wrap(preview((el) => { el.style.boxShadow = v; }), code(css)), text: css };
  },
  tshadow(_, o, T) {
    const c = parse(o.c) || [0, 0, 0], a = Math.max(0, Math.min(100, Number(o.op) || 0)) / 100;
    const v = [o.x, o.y, o.blur].map(n => (Number(n) || 0) + 'px').join(' ') + ' rgba(' + c.slice(0, 3).map(R).join(', ') + ', ' + a.toFixed(2) + ')';
    const css = 'text-shadow: ' + v + ';';
    return { html: wrap(preview((el) => { el.classList.add('txt'); el.style.textShadow = v; el.textContent = o.text || 'Aa'; }), code(css)), text: css };
  },
  radius(_, o, T) {
    const v = [o.tl, o.tr, o.br, o.bl].map(n => Math.max(0, Number(n) || 0) + 'px'), short = v.every(x => x === v[0]) ? v[0] : v.join(' ');
    const css = 'border-radius: ' + short + ';';
    return { html: wrap(preview((el) => { el.style.borderRadius = short; }), code(css)), text: css };
  },
  glass(_, o, T) {
    const bl = Math.max(0, Number(o.blur) || 0), op = Math.max(0, Math.min(100, Number(o.op) || 0)) / 100, bo = Math.max(0, Math.min(100, Number(o.border) || 0)) / 100, r = Math.max(0, Number(o.radius) || 0);
    const css = 'background: rgba(255, 255, 255, ' + op.toFixed(2) + ');\nbackdrop-filter: blur(' + bl + 'px);\n-webkit-backdrop-filter: blur(' + bl + 'px);\nborder: 1px solid rgba(255, 255, 255, ' + bo.toFixed(2) + ');\nborder-radius: ' + r + 'px;';
    return { html: wrap(preview((el, st) => { st.classList.add('glassbg'); el.style.cssText = css.replace(/\n/g, ' '); el.style.boxShadow = 'none'; el.textContent = 'Glass'; el.style.color = '#fff'; }), code(css)), text: css };
  },
  filter(_, o, T) {
    const parts = [['brightness', o.b, '%', 100], ['contrast', o.c, '%', 100], ['saturate', o.s, '%', 100], ['grayscale', o.g, '%', 0], ['hue-rotate', o.h, 'deg', 0], ['blur', o.bl, 'px', 0]].filter(([, v, , d]) => Number(v) !== d).map(([n, v, u]) => n + '(' + (Number(v) || 0) + u + ')');
    const f = parts.join(' ') || 'none', css = 'filter: ' + f + ';';
    return { html: wrap(preview((el, st) => { el.classList.add('filtersample'); el.style.filter = f; el.textContent = ''; }), code(css)), text: css };
  },
  clamp(_, o, T) {
    const [mn, mx, vmin, vmax, root] = [o.min, o.max, o.vmin, o.vmax, o.root].map(Number); if (!(vmax > vmin) || !root) return { error: T('The second screen width must be bigger than the first.') };
    const slope = (mx - mn) / (vmax - vmin), yAxis = mn - slope * vmin, f = (n) => +n.toFixed(4);
    const v = 'clamp(' + f(mn / root) + 'rem, ' + f(yAxis / root) + 'rem + ' + f(slope * 100) + 'vw, ' + f(mx / root) + 'rem)';
    const css = 'font-size: ' + v + ';';
    return { html: wrap(preview((el) => { el.classList.add('txt'); el.style.fontSize = v; el.textContent = T('Resize the window to see it change'); el.style.boxShadow = 'none'; el.style.background = 'none'; }), code(css)), text: css };
  },
  units(_, o, T) {
    const root = Number(o.root) || 16, rows = [];
    for (const line of String(o.v).split(/\n|,/)) {
      const m = line.trim().match(/^(-?[\d.]+)\s*(px|rem|em)?$/i); if (!m) continue;
      const n = +m[1], u = (m[2] || 'px').toLowerCase(), px = u === 'px' ? n : n * root, f = (x) => +x.toFixed(4);
      rows.push([line.trim(), f(px) + 'px', f(px / root) + 'rem', f(px * 0.75) + 'pt']);
    }
    return { table: { head: [T('Input'), 'px', 'rem / em', 'pt'], rows } };
  },
  scale(_, o, T) {
    const b = Number(o.base) || 16, r = Number(o.ratio) || 1.25, names = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'body', 'small'], pow = [6, 5, 4, 3, 2, 1, 0, -1];
    const box = mk('div', 'kit-scale'), lines = [];
    names.forEach((n, i) => { const px = b * Math.pow(r, pow[i]), rem = +(px / 16).toFixed(3); lines.push('--' + n + ': ' + rem + 'rem; /* ' + px.toFixed(1) + 'px */'); const row = mk('div', 'kit-scale-row'); const lab = mk('span', 'kit-k', n + ' · ' + px.toFixed(1) + 'px'); const s = mk('span', '', T('Your files stay yours')); s.style.fontSize = px + 'px'; s.style.fontFamily = o.font || 'inherit'; s.style.lineHeight = 1.15; row.append(lab, s); box.append(row); });
    const css = ':root {\n  ' + lines.join('\n  ') + '\n}';
    return { html: wrap(box, code(css)), text: css };
  },
  golden(_, o, T) {
    const v = Number(o.v); if (!isFinite(v)) return { error: T('Enter a valid number.') };
    const p = 1.6180339887, f = (x) => +x.toFixed(3);
    return { stats: [[T('Larger'), f(v * p)], [T('Smaller'), f(v / p)], [T('Split into two parts'), f(v / p) + ' + ' + f(v - v / p)]] };
  },
  svgmin(s, o, T) {
    if (!s.trim()) return '';
    const d = Math.max(0, Math.min(6, Math.round(Number(o.dec) ?? 2)));
    let out = s.replace(/<\?xml[^>]*>/g, '').replace(/<!DOCTYPE[^>]*>/gi, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
      .replace(/<(sodipodi|inkscape):[^>]*?(\/>|>[\s\S]*?<\/\1:[^>]+>)/g, '').replace(/\s(xmlns:(sodipodi|inkscape|sketch|xlink)|sodipodi:\w+|inkscape:\w+|data-name)="[^"]*"/g, '')
      .replace(/(\d*\.\d+)/g, (m) => String(+(+m).toFixed(d))).replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
    if (/xlink:href/.test(out) && !/xmlns:xlink/.test(out)) out = out.replace('<svg', '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
    const before = new Blob([s]).size, after = new Blob([out]).size;
    return { pre: out, text: out, note: before + ' B → ' + after + ' B (−' + Math.max(0, Math.round((1 - after / before) * 100)) + '%)' };
  },
  svgcss(s, o, T) {
    const t = s.trim(); if (!t) return '';
    if (!/<svg[\s>]/i.test(t)) return { error: T('Paste SVG code that starts with <svg.') };
    const svg = t.replace(/\s+/g, ' ').replace(/"/g, "'").replace(/[\r\n%#{}<>]/g, (c) => encodeURIComponent(c));
    const withNs = /xmlns=/.test(svg) ? svg : svg.replace(/%3Csvg/i, "%3Csvg xmlns='http://www.w3.org/2000/svg'");
    const css = 'background-image: url("data:image/svg+xml,' + withNs + '");';
    const img = mk('div', 'kit-stage'); img.style.backgroundImage = 'url("data:image/svg+xml,' + withNs + '")'; img.style.backgroundRepeat = 'no-repeat'; img.style.backgroundPosition = 'center'; img.style.backgroundSize = 'contain';
    return { html: wrap(img, code(css)), text: css };
  },
};
