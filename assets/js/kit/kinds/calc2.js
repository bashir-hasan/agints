// More calculators, converters and timers. All maths runs in the page.
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 2) => (!isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const N = (v) => { const n = Number(v); return isFinite(n) ? n : NaN; };
const bad = (T, m) => ({ error: m || T('Enter a valid number.') });
// A progress ring around the big clock digits.
function ring(big) {
  const NS = 'http://www.w3.org/2000/svg', wrap = mk('div', 'kit-ring'), svg = document.createElementNS(NS, 'svg'), C = 2 * Math.PI * 52;
  svg.setAttribute('viewBox', '0 0 120 120'); svg.setAttribute('aria-hidden', 'true');
  const c = (cls) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', 60); e.setAttribute('cy', 60); e.setAttribute('r', 52); e.setAttribute('class', cls); svg.append(e); return e; };
  c('kr-bg'); const fg = c('kr-fg'); fg.setAttribute('stroke-dasharray', C + ' ' + C);
  wrap.append(svg, big);
  return { el: wrap, set: (f) => fg.setAttribute('stroke-dashoffset', (C * (1 - Math.max(0, Math.min(1, f)))).toFixed(1)) };
}
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const pd = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return y ? new Date(Date.UTC(y, m - 1, d)) : null; };
const dstr = (d, opt) => d.toLocaleDateString(LANG, Object.assign({ timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }, opt || {}));
const hm = (min) => { min = Math.round(min); const s = min < 0 ? '−' : ''; min = Math.abs(min); return s + Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'); };
const tmin = (s) => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : NaN; };
// Safe expression parser for the calculator (no eval).
function calcExpr(src, deg) {
  const toks = String(src).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.').match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-zA-Zπ]+|\*\*|[-+*/^%()!]/g) || [];
  let i = 0; const peek = () => toks[i], eat = (t) => { if (toks[i] === t) { i++; return true; } return false; };
  const rad = (x) => deg ? x * Math.PI / 180 : x, ar = (x) => deg ? x * 180 / Math.PI : x;
  const F = { sin: (x) => Math.sin(rad(x)), cos: (x) => Math.cos(rad(x)), tan: (x) => Math.tan(rad(x)), asin: (x) => ar(Math.asin(x)), acos: (x) => ar(Math.acos(x)), atan: (x) => ar(Math.atan(x)), sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, round: Math.round, floor: Math.floor, ceil: Math.ceil };
  const fact = (n) => { if (n < 0 || n !== Math.floor(n) || n > 170) return NaN; let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; };
  const prim = () => {
    const t = peek(); if (t === undefined) throw new Error('end');
    if (eat('(')) { const v = add(); if (!eat(')')) throw new Error(')'); return post(v); }
    if (eat('-')) return -pow(); if (eat('+')) return pow();
    if (/^[\d.]/.test(t)) { i++; return post(parseFloat(t)); }
    i++; const k = t.toLowerCase();
    if (k === 'pi' || k === 'π') return post(Math.PI); if (k === 'e') return post(Math.E);
    if (F[k]) { const v = eat('(') ? (() => { const x = add(); if (!eat(')')) throw new Error(')'); return x; })() : pow(); return post(F[k](v)); }
    throw new Error(t);
  };
  const post = (v) => { while (true) { if (eat('!')) v = fact(v); else if (peek() === '%' && !/^[\d.(a-zπ]/i.test(toks[i + 1] || '')) { i++; v = v / 100; } else return v; } };
  const pow = () => { const b = prim(); if (eat('^') || eat('**')) return Math.pow(b, pow()); return b; };
  const mul = () => { let v = pow(); while (true) { if (eat('*')) v *= pow(); else if (eat('/')) v /= pow(); else if (eat('%')) v %= pow(); else if (peek() && /^[\d.(a-zπ]/i.test(peek())) v *= pow(); else return v; } };
  const add = () => { let v = mul(); while (true) { if (eat('+')) v += mul(); else if (eat('-')) v -= mul(); else return v; } };
  const v = add(); if (i < toks.length) throw new Error(toks[i]); return v;
}
const BN_MONTHS = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
const BN_LATIN = ['Boishakh', 'Joishtho', 'Asharh', 'Srabon', 'Bhadro', 'Ashshin', 'Kartik', 'Ogrohayon', 'Poush', 'Magh', 'Falgun', 'Choitro'];
const bnDigits = (s) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
function toBangla(d) { // Bangladesh's revised calendar (2019): year starts 14 April
  const y = d.getUTCFullYear(), start = Date.UTC(d < new Date(Date.UTC(y, 3, 14)) ? y - 1 : y, 3, 14), by = (d < new Date(Date.UTC(y, 3, 14)) ? y - 1 : y) - 593;
  const gyFeb = new Date(start).getUTCFullYear() + 1, len = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap(gyFeb) ? 30 : 29, 30];
  let day = Math.round((d - start) / 864e5), m = 0; while (day >= len[m]) { day -= len[m]; m++; }
  return { y: by, m, d: day + 1 };
}
function fromBangla(by, m, d) { const gy = by + 593, start = Date.UTC(gy, 3, 14), len = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap(gy + 1) ? 30 : 29, 30]; let off = d - 1; for (let k = 0; k < m; k++) off += len[k]; return { date: new Date(start + off * 864e5), ok: d >= 1 && d <= len[m] }; }
const hijriParts = (d) => { const p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d); const g = (t) => +p.find(x => x.type === t).value.replace(/\D/g, ''); return { y: g('year'), m: g('month'), d: g('day') }; };
// Shared timer state
const tm = { kind: '', end: 0, left: 0, run: false, start: 0, acc: 0, laps: [], phase: 'work', round: 1, iv: 0 };
let AC = null;
const beep = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; [0, 0.35, 0.7].forEach(s => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t + s); g.gain.exponentialRampToValueAtTime(0.3, t + s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + s + 0.3); o.connect(g).connect(AC.destination); o.start(t + s); o.stop(t + s + 0.32); }); } catch (e) {} };
const clockStr = (ms, cs) => { ms = Math.max(0, ms); const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000), c = Math.floor(ms % 1000 / 10); return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s).padStart(2, '0') + (cs ? '.' + String(c).padStart(2, '0') : ''); };

const M = {
  mortgage(_, o, T) {
    const price = N(o.price), down = N(o.down) || 0, r = N(o.rate) / 1200, n = Math.round(N(o.years) * 12), extra = (N(o.tax) || 0) / 12 + (N(o.ins) || 0) / 12;
    const p = price - (o.downpct ? price * down / 100 : down); if (!(p > 0) || !(n > 0) || isNaN(r)) return bad(T);
    const m = r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n;
    return { stats: [[T('Monthly payment'), fmt(m + extra)], [T('Loan principal and interest'), fmt(m)], [T('Loan amount'), fmt(p)], [T('Total interest'), fmt(m * n - p)], [T('Total paid'), fmt(m * n + extra * n + (price - p))]] };
  },
  sip(_, o, T) {
    const m = N(o.monthly), r = N(o.rate) / 1200, n = Math.round(N(o.years) * 12), step = (N(o.step) || 0) / 100; if (isNaN(m) || isNaN(r) || !(n > 0)) return bad(T);
    let bal = 0, put = 0, cur = m; for (let k = 1; k <= n; k++) { bal = (bal + cur) * (1 + r); put += cur; if (k % 12 === 0) cur *= 1 + step; }
    return { stats: [[T('Value at the end'), fmt(bal, 0)], [T('You invest'), fmt(put, 0)], [T('Estimated gains'), fmt(bal - put, 0)]], note: T('Returns are not guaranteed; this assumes the same yearly return every month.') };
  },
  bmr(_, o, T) {
    const w = N(o.kg), h = N(o.cm), a = N(o.age); if (!(w > 0) || !(h > 0) || !(a > 0)) return bad(T);
    const bmr = 10 * w + 6.25 * h - 5 * a + (o.sex === 'm' ? 5 : -161), act = Number(o.act) || 1.2, tdee = bmr * act;
    return { stats: [[T('Calories at rest (BMR)'), fmt(bmr, 0)], [T('Calories per day with your activity'), fmt(tdee, 0)], [T('To lose about 0.5 kg a week'), fmt(tdee - 500, 0)], [T('To gain about 0.5 kg a week'), fmt(tdee + 500, 0)]], note: T('Estimates from the Mifflin-St Jeor formula. Bodies differ; talk to a doctor or dietitian before big changes.') };
  },
  bodyfat(_, o, T) {
    const h = N(o.cm), w = N(o.waist), n = N(o.neck), hip = N(o.hip); if (!(h > 0) || !(w > n)) return bad(T, T('Check the measurements: the waist should be larger than the neck.'));
    const bf = o.sex === 'm' ? 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450 : (hip > 0 ? 495 / (1.29579 - 0.35004 * Math.log10(w + hip - n) + 0.221 * Math.log10(h)) - 450 : NaN);
    if (isNaN(bf)) return bad(T, T('Enter the hip measurement too.'));
    return { stats: [[T('Body fat'), fmt(bf, 1) + '%']], note: T('US Navy tape method. It is an estimate, often a few percent off.') };
  },
  ovulation(_, o, T) {
    const d = pd(o.last), c = N(o.cycle) || 28; if (!d || c < 20 || c > 45) return bad(T);
    const ov = new Date(+d + (c - 14) * 864e5), f0 = new Date(+ov - 5 * 864e5), next = new Date(+d + c * 864e5);
    return { stats: [[T('Likely ovulation'), dstr(ov)], [T('Most fertile days'), dstr(f0, { year: undefined }) + ' – ' + dstr(new Date(+ov + 864e5), { year: undefined })], [T('Next period about'), dstr(next)]], note: T('An estimate based on a regular cycle. It is not reliable as birth control.') };
  },
  sleep(_, o, T) {
    const t = tmin(o.time); if (isNaN(t)) return bad(T); const fall = N(o.fall) || 15, cyc = 90, rows = [];
    for (const k of [6, 5, 4]) rows.push([fmt(k, 0) + ' ' + T('cycles') + ' · ' + fmt(k * 1.5, 1) + ' h', o.mode === 'wake' ? hm(((t - k * cyc - fall) % 1440 + 1440) % 1440) : hm((t + fall + k * cyc) % 1440)]);
    return { stats: rows.map(([a, b]) => [a, b]), note: (o.mode === 'wake' ? T('Go to bed at one of these times to wake at the end of a sleep cycle.') : T('Wake up at one of these times to feel less groggy.')) + ' ' + T('Cycles are about 90 minutes, but vary from person to person.') };
  },
  hours(_, o, T) {
    const rows = String(o.list || '').split('\n').map(l => l.trim()).filter(Boolean); let total = 0; const out = [];
    for (const l of rows) { const m = l.match(/(\d{1,2}:\d{2})\s*(?:-|–|to)\s*(\d{1,2}:\d{2})(?:\s+(\d+))?/); if (!m) continue; let a = tmin(m[1]), b = tmin(m[2]); if (b < a) b += 1440; const mins = b - a - (Number(m[3]) || Number(o.brk) || 0); total += mins; out.push([l, hm(mins)]); }
    if (!out.length) return { table: { head: [], rows: [] }, note: T('Write one shift per line, like: 09:00-17:30 or 22:00-06:00 30 (30 minutes of break).') };
    const pay = N(o.rate) > 0 ? total / 60 * N(o.rate) : NaN;
    return { table: { head: [T('Shift'), T('Hours')], rows: out }, note: T('Total') + ': ' + hm(total) + ' (' + fmt(total / 60, 2) + ' h)' + (isNaN(pay) ? '' : ' · ' + T('Pay') + ': ' + fmt(pay)) };
  },
  sdt(_, o, T) {
    const d = N(o.d), t = N(o.t), s = N(o.s), U = { km: [1, 'km/h'], mi: [1, 'mph'], m: [0.001, 'km/h'] }[o.u] || [1, 'km/h'];
    if (o.find === 'speed') { if (!(t > 0) || isNaN(d)) return bad(T); return { stats: [[T('Speed'), fmt(d / t) + ' ' + (o.u === 'mi' ? 'mph' : o.u === 'm' ? 'm/h' : 'km/h')], [T('Pace'), hm(t * 60 / d) + ' ' + T('per') + ' ' + o.u]] }; }
    if (o.find === 'time') { if (!(s > 0) || isNaN(d)) return bad(T); return { stats: [[T('Time'), hm(d / s * 60) + ' (' + fmt(d / s, 2) + ' h)']] }; }
    if (isNaN(s) || isNaN(t)) return bad(T); return { stats: [[T('Distance'), fmt(s * t) + ' ' + o.u]] };
  },
  power(_, o, T) {
    const w = N(o.watts), h = N(o.hours), p = N(o.price), days = N(o.days) || 30; if ([w, h, p].some(isNaN)) return bad(T);
    const kwh = w * h / 1000;
    return { stats: [[T('Energy per day'), fmt(kwh, 3) + ' kWh'], [T('Cost per day'), fmt(kwh * p)], [T('Cost per month'), fmt(kwh * p * days)], [T('Cost per year'), fmt(kwh * p * 365)]] };
  },
  ohm(_, o, T) {
    const V = N(o.v), I = N(o.i), R = N(o.r), have = [!isNaN(V) && o.v !== '', !isNaN(I) && o.i !== '', !isNaN(R) && o.r !== ''];
    if (have.filter(Boolean).length !== 2) return bad(T, T('Fill in exactly two of the three values.'));
    const v = have[0] ? V : I * R, i = have[1] ? I : V / R, r = have[2] ? R : V / I;
    return { stats: [[T('Voltage (V)'), fmt(v, 4) + ' V'], [T('Current (A)'), fmt(i, 4) + ' A'], [T('Resistance (Ω)'), fmt(r, 4) + ' Ω'], [T('Power (W)'), fmt(v * i, 4) + ' W']] };
  },
  quad(_, o, T) {
    const a = N(o.a), b = N(o.b), c = N(o.c); if ([a, b, c].some(isNaN)) return bad(T); if (!a) return b ? { stats: [['x', fmt(-c / b, 6)]], note: T('With a = 0 this is a straight line, so there is one answer.') } : bad(T);
    const D = b * b - 4 * a * c, vx = -b / (2 * a), vy = c - b * b / (4 * a);
    const roots = D > 0 ? [['x₁', fmt((-b + Math.sqrt(D)) / (2 * a), 6)], ['x₂', fmt((-b - Math.sqrt(D)) / (2 * a), 6)]] : D === 0 ? [['x', fmt(vx, 6)]] : [['x₁', fmt(vx, 6) + ' + ' + fmt(Math.sqrt(-D) / (2 * a), 6) + 'i'], ['x₂', fmt(vx, 6) + ' − ' + fmt(Math.sqrt(-D) / (2 * a), 6) + 'i']];
    return { stats: [...roots, [T('Discriminant'), fmt(D, 6)], [T('Vertex'), '(' + fmt(vx, 4) + ', ' + fmt(vy, 4) + ')']] };
  },
  area(_, o, T) {
    const a = N(o.a), b = N(o.b), c = N(o.c), s = o.shape; let A, P;
    if (s === 'rect') { A = a * b; P = 2 * (a + b); } else if (s === 'square') { A = a * a; P = 4 * a; } else if (s === 'circle') { A = Math.PI * a * a; P = 2 * Math.PI * a; }
    else if (s === 'tri') { const h = (a + b + c) / 2; A = Math.sqrt(h * (h - a) * (h - b) * (h - c)); P = a + b + c; } else if (s === 'trap') { A = (a + b) / 2 * c; P = NaN; } else if (s === 'ellipse') { A = Math.PI * a * b; P = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); }
    if (!(A >= 0)) return bad(T, T('Check the sides: they cannot make this shape.'));
    return { stats: [[T('Area'), fmt(A, 4)], [T('Perimeter'), isNaN(P) ? '—' : fmt(P, 4)]] };
  },
  volume(_, o, T) {
    const a = N(o.a), b = N(o.b), c = N(o.c), s = o.shape, PI = Math.PI; let V, S;
    if (s === 'cube') { V = a ** 3; S = 6 * a * a; } else if (s === 'box') { V = a * b * c; S = 2 * (a * b + b * c + a * c); } else if (s === 'sphere') { V = 4 / 3 * PI * a ** 3; S = 4 * PI * a * a; } else if (s === 'cyl') { V = PI * a * a * b; S = 2 * PI * a * (a + b); } else if (s === 'cone') { V = PI * a * a * b / 3; S = PI * a * (a + Math.hypot(a, b)); } else if (s === 'pyr') { V = a * a * b / 3; S = a * a + 2 * a * Math.hypot(a / 2, b); }
    if (!(V >= 0)) return bad(T);
    return { stats: [[T('Volume'), fmt(V, 4)], [T('Surface area'), fmt(S, 4)], [T('Litres (if in cm)'), fmt(V / 1000, 3)]] };
  },
  pyth(_, o, T) {
    const a = N(o.a), b = N(o.b), c = N(o.c), A = o.a !== '' && !isNaN(a), B = o.b !== '' && !isNaN(b), C = o.c !== '' && !isNaN(c);
    if ([A, B, C].filter(Boolean).length !== 2) return bad(T, T('Fill in exactly two of the three sides.'));
    const x = A ? a : Math.sqrt(c * c - b * b), y = B ? b : Math.sqrt(c * c - a * a), z = C ? c : Math.hypot(a, b);
    if ([x, y, z].some(isNaN)) return bad(T, T('The hypotenuse must be the longest side.'));
    return { stats: [['a', fmt(x, 6)], ['b', fmt(y, 6)], ['c', fmt(z, 6)], [T('Angle A'), fmt(Math.atan2(x, y) * 180 / Math.PI, 3) + '°'], [T('Angle B'), fmt(Math.atan2(y, x) * 180 / Math.PI, 3) + '°'], [T('Area'), fmt(x * y / 2, 4)]] };
  },
  perm(_, o, T) {
    const n = Math.round(N(o.n)), r = Math.round(N(o.r)); if (!(n >= 0) || !(r >= 0) || r > n || n > 1000) return bad(T, T('Use whole numbers with r no larger than n.'));
    let p = 1n; for (let k = 0n; k < BigInt(r); k++) p *= BigInt(n) - k; let f = 1n; for (let k = 2n; k <= BigInt(r); k++) f *= k;
    const big = (x) => { const s = x.toString(); return s.length > 15 ? s[0] + '.' + s.slice(1, 6) + 'e+' + (s.length - 1) : Number(x).toLocaleString(LANG); };
    const rep = BigInt(n) ** BigInt(r), mult = (() => { let a = 1n, b = 1n; for (let k = 0n; k < BigInt(r); k++) a *= BigInt(n + r - 1) - k; for (let k = 2n; k <= BigInt(r); k++) b *= k; return a / b; })();
    return { stats: [[T('Permutations nPr (order matters)'), big(p)], [T('Combinations nCr (order does not matter)'), big(p / f)], [T('With repetition, order matters'), big(rep)], [T('With repetition, order does not matter'), big(mult)]] };
  },
  paint(_, o, T) {
    const L = N(o.len), W = N(o.wid), H = N(o.hgt), doors = N(o.doors) || 0, wins = N(o.wins) || 0, coats = Math.max(1, N(o.coats) || 2), cover = N(o.cover) || 10; if ([L, W, H].some(x => !(x > 0))) return bad(T);
    const walls = 2 * (L + W) * H - doors * 1.9 - wins * 1.5, ceil = o.ceil ? L * W : 0, area = Math.max(0, walls + ceil), litres = area * coats / cover;
    return { stats: [[T('Area to paint'), fmt(area, 1) + ' m²'], [T('Paint needed'), fmt(litres, 1) + ' L'], [T('With 10% extra'), fmt(litres * 1.1, 1) + ' L']], note: T('Assumes about 1.9 m² per door and 1.5 m² per window. Check the coverage printed on your paint tin.') };
  },
  hijri(_, o, T) {
    const fmtH = (d) => new Intl.DateTimeFormat(LANG + '-u-ca-islamic-umalqura', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    if (o.dir === 'g2h') { const d = pd(o.g); if (!d) return bad(T); const h = hijriParts(d); return { stats: [[T('Hijri date'), fmtH(d)], [T('Numbers'), h.d + '/' + h.m + '/' + h.y + ' AH']], note: T('Uses the Umm al-Qura calendar. Local moon sighting can move dates by a day.') }; }
    const y = Math.round(N(o.hy)), m = Math.round(N(o.hm)), dd = Math.round(N(o.hd)); if (!(y > 0) || !(m >= 1 && m <= 12) || !(dd >= 1 && dd <= 30)) return bad(T);
    let g = new Date(Date.UTC(Math.round(y * 0.970229 + 621.5643), 0, 1) + ((m - 1) * 29.53 + dd) * 864e5);
    for (let k = 0; k < 80; k++) { const h = hijriParts(g), diff = (y - h.y) * 354 + (m - h.m) * 29.5 + (dd - h.d); if (h.y === y && h.m === m && h.d === dd) return { stats: [[T('Gregorian date'), dstr(g, { weekday: 'long' })]], note: T('Uses the Umm al-Qura calendar. Local moon sighting can move dates by a day.') }; g = new Date(+g + Math.round(diff || 1) * 864e5); }
    return bad(T, T('That date does not exist in this calendar.'));
  },
  bangla(_, o, T) {
    if (o.dir === 'g2b') { const d = pd(o.g); if (!d) return bad(T); const b = toBangla(d); return { stats: [[T('Bangla date'), bnDigits(b.d) + ' ' + BN_MONTHS[b.m] + ' ' + bnDigits(b.y)], [T('In English letters'), b.d + ' ' + BN_LATIN[b.m] + ' ' + b.y]], note: T('Uses the calendar revised in Bangladesh in 2019 (Pohela Boishakh on 14 April). West Bengal uses a different calendar.') }; }
    const by = Math.round(N(o.by)), m = Number(o.bm), dd = Math.round(N(o.bd)); if (!(by > 0) || !(dd >= 1)) return bad(T);
    const r = fromBangla(by, m, dd); if (!r.ok) return bad(T, T('That date does not exist in this calendar.'));
    return { stats: [[T('Gregorian date'), dstr(r.date, { weekday: 'long' })]], note: T('Uses the calendar revised in Bangladesh in 2019 (Pohela Boishakh on 14 April). West Bengal uses a different calendar.') };
  },
  dechours(_, o, T) {
    const s = String(o.v || '').trim(); if (!s) return { stats: [] };
    if (/^\d+:\d{1,2}(:\d{1,2})?$/.test(s)) { const [h, m, sec] = s.split(':').map(Number); const dec = h + m / 60 + (sec || 0) / 3600; return { stats: [[T('Decimal hours'), fmt(dec, 4)], [T('Minutes'), fmt(dec * 60, 2)]] }; }
    const d = N(s.replace(',', '.')); if (isNaN(d)) return bad(T); const tot = Math.round(Math.abs(d) * 3600), sign = d < 0 ? '−' : '';
    return { stats: [[T('Hours and minutes'), sign + Math.floor(tot / 3600) + ':' + String(Math.floor(tot % 3600 / 60)).padStart(2, '0') + (tot % 60 ? ':' + String(tot % 60).padStart(2, '0') : '')], [T('Minutes'), fmt(d * 60, 2)]] };
  },
  logs(_, o, T) {
    const x = N(o.x), b = N(o.base); if (!(x > 0)) return bad(T, T('The number must be above zero.'));
    return { stats: [['log₁₀', fmt(Math.log10(x), 10)], ['ln', fmt(Math.log(x), 10)], ['log₂', fmt(Math.log2(x), 10)], ['log_' + (b || '?'), b > 0 && b !== 1 ? fmt(Math.log(x) / Math.log(b), 10) : '—']] };
  },
  calc(_, o, T) {
    const e = String(o.expr || '').trim(); if (!e) return { stats: [] };
    try { const v = calcExpr(e, o.angle === 'deg'); if (!isFinite(v) && !isNaN(v)) return { stats: [['=', v > 0 ? '∞' : '−∞']] }; if (isNaN(v)) return bad(T, T('The answer is not a real number.')); return { stats: [['=', fmt(v, 12)]], note: e.replace(/\*/g, '×').replace(/\//g, '÷') }; }
    catch (err) { return bad(T, T('Check the expression near') + ' “' + err.message + '”.'); }
  },
  stopwatch(_, o, T) {
    if (tm.kind !== 'sw') { clearInterval(tm.iv); Object.assign(tm, { kind: 'sw', run: false, start: 0, acc: 0, laps: [] }); }
    const box = mk('div', 'kit-timer'), big = mk('div', 'kit-timer-big'), bar = mk('div', 'kit-bar'), list = mk('ol', 'kit-laps');
    const rg = ring(big); box.classList.add('on-' + (tm.run ? 'run' : 'idle'));
    const now = () => tm.acc + (tm.run ? Date.now() - tm.start : 0), paint = () => { const n = now(); big.textContent = clockStr(n, true); rg.set((n % 60000) / 60000); };
    const go = mk('button', 'btn coral', tm.run ? T('Pause') : now() ? T('Resume') : T('Start')), lap = mk('button', 'btn ghost', tm.run ? T('Lap') : T('Reset'));
    go.type = lap.type = 'button';
    go.onclick = () => { if (tm.run) { tm.acc += Date.now() - tm.start; tm.run = false; } else { tm.start = Date.now(); tm.run = true; } box.replaceWith(M.stopwatch(_, o, T).html); };
    lap.onclick = () => { if (tm.run) { tm.laps.push(now()); } else { tm.acc = 0; tm.laps = []; } box.replaceWith(M.stopwatch(_, o, T).html); };
    tm.laps.forEach((t, k) => list.append(mk('li', '', clockStr(t, true) + '  (+' + clockStr(t - (tm.laps[k - 1] || 0), true) + ')')));
    bar.append(go, lap); box.append(rg.el, bar, list); paint();
    clearInterval(tm.iv); if (tm.run) tm.iv = setInterval(() => { if (big.isConnected) paint(); }, 33);
    return { html: box, text: '' };
  },
  countdown(_, o, T) {
    const pomo = o.mode === 'pomo';
    const total = () => pomo ? (tm.phase === 'work' ? N(o.work) || 25 : (tm.round % 4 === 0 ? N(o.long) || 15 : N(o.brk) || 5)) * 60000 : ((N(o.h) || 0) * 3600 + (N(o.m) || 0) * 60 + (N(o.s) || 0)) * 1000;
    const key = (pomo ? 'pomo' : 'cd') + total();
    if (tm.kind !== key && !tm.run) { clearInterval(tm.iv); Object.assign(tm, { kind: key, left: total(), run: false, end: 0 }); if (!pomo) { tm.phase = 'work'; tm.round = 1; } }
    const box = mk('div', 'kit-timer'), big = mk('div', 'kit-timer-big'), sub = mk('p', 'muted', pomo ? (tm.phase === 'work' ? T('Focus') : T('Break')) + ' · ' + T('Round') + ' ' + tm.round : ''), bar = mk('div', 'kit-bar');
    const rg = ring(big); box.classList.add(pomo && tm.phase !== 'work' ? 'on-break' : tm.run ? 'on-run' : 'on-idle');
    const left = () => tm.run ? tm.end - Date.now() : tm.left, paint = () => { const l = left(), T0 = total(); big.textContent = clockStr(l); rg.set(T0 ? (tm.left === 0 && !tm.run ? 1 : l / T0) : 0); document.title = clockStr(l) + ' · Agints'; };
    const go = mk('button', 'btn coral', tm.run ? T('Pause') : T('Start')), rs = mk('button', 'btn ghost', T('Reset')); go.type = rs.type = 'button';
    const redraw = () => box.replaceWith(M.countdown(_, o, T).html);
    go.onclick = () => { if (tm.run) { tm.left = tm.end - Date.now(); tm.run = false; } else { if (tm.left <= 0) tm.left = total(); tm.end = Date.now() + tm.left; tm.run = true; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } redraw(); };
    rs.onclick = () => { tm.run = false; clearInterval(tm.iv); tm.phase = 'work'; tm.round = 1; tm.kind = ''; tm.left = 0; redraw(); };
    bar.append(go, rs); box.append(rg.el, sub, bar); paint();
    clearInterval(tm.iv);
    if (tm.run) tm.iv = setInterval(() => { if (left() <= 0) { clearInterval(tm.iv); tm.run = false; tm.left = 0; beep(); if (pomo) { if (tm.phase === 'work') tm.phase = 'break'; else { tm.phase = 'work'; tm.round++; } tm.left = total(); tm.kind = 'pomo' + total(); } if (box.isConnected) redraw(); return; } if (big.isConnected) paint(); }, 200);
    return { html: box, text: '', note: pomo ? T('25 minutes of focus, then a short break; every fourth break is longer. A sound plays at each change.') : T('A sound plays when the time is up. Keep this tab open.') };
  },
  finalgrade(_, o, T) {
    const cur = N(o.cur), want = N(o.want), w = N(o.weight) / 100; if ([cur, want, w].some(isNaN) || !(w > 0) || w >= 1.0001) return bad(T);
    const need = (want - cur * (1 - w)) / w;
    return { stats: [[T('You need on the final'), fmt(need, 1) + '%'], [T('If you score 100%'), fmt(cur * (1 - w) + 100 * w, 1) + '%'], [T('If you score 0%'), fmt(cur * (1 - w), 1) + '%']], note: need > 100 ? T('Above 100%: the target cannot be reached with this final alone.') : need <= 0 ? T('You have already reached the target.') : '' };
  },
  attendance(_, o, T) {
    const held = Math.round(N(o.held)), att = Math.round(N(o.att)), req = N(o.req) / 100; if (!(held > 0) || isNaN(att) || att > held || !(req > 0 && req < 1)) return bad(T, T('Attended classes cannot be more than classes held.'));
    const p = att / held, rows = [[T('Attendance now'), fmt(p * 100, 2) + '%']];
    if (p >= req) rows.push([T('Classes you can miss'), fmt(Math.floor(att / req - held), 0)]); else rows.push([T('Classes in a row you must attend'), fmt(Math.ceil((req * held - att) / (1 - req)), 0)]);
    return { stats: rows };
  },
  gold(_, o, T) {
    const unit = { g: 1, vori: 11.664, tola: 11.664, ana: 0.729, roti: 0.1215, oz: 31.1035 }[o.unit] || 1, w = N(o.w) * unit, price = N(o.price) / ({ g: 1, vori: 11.664, tola: 11.664 }[o.punit] || 1); if (!(w > 0) || !(price > 0)) return bad(T);
    const metal = w * price, making = o.mtype === 'pct' ? metal * (N(o.making) || 0) / 100 : (N(o.making) || 0) * (o.mtype === 'perg' ? w : 1), sub = metal + making, vat = sub * (N(o.vat) || 0) / 100;
    return { stats: [[T('Weight'), fmt(w, 3) + ' g'], [T('Gold value'), fmt(metal)], [T('Making charge'), fmt(making)], ['VAT', fmt(vat)], [T('Total'), fmt(sub + vat)]], note: T('1 vori (tola) = 11.664 g = 16 ana; 1 ana = 6 roti. Use the price your jeweller quotes for the purity you are buying.') };
  },
  retire(_, o, T) {
    const now = N(o.age), ret = N(o.ret), saved = N(o.saved) || 0, mon = N(o.monthly) || 0, r = N(o.rate) / 100, inf = N(o.infl) / 100, spend = N(o.spend) || 0; if (!(ret > now)) return bad(T, T('Retirement age must be after your age now.'));
    const yrs = ret - now, mr = r / 12; let bal = saved; for (let k = 0; k < yrs * 12; k++) bal = bal * (1 + mr) + mon;
    const real = bal / Math.pow(1 + inf, yrs), yearly = real * 0.04;
    return { stats: [[T('Savings at retirement'), fmt(bal, 0)], [T('In today\'s money'), fmt(real, 0)], [T('Yearly income at 4% (today\'s money)'), fmt(yearly, 0)], [T('Monthly'), fmt(yearly / 12, 0)]].concat(spend ? [[T('Covers your planned spending?'), yearly / 12 >= spend ? '✓ ' + T('Yes') : '✗ ' + T('Short by') + ' ' + fmt(spend - yearly / 12, 0) + ' ' + T('a month')]] : []), note: T('A rough plan: returns are not guaranteed, and the 4% rule is only a rule of thumb.') };
  },
  debt(_, o, T) {
    const b = N(o.bal), r = N(o.rate) / 1200, p = N(o.pay); if (!(b > 0) || !(p > 0) || isNaN(r)) return bad(T);
    if (p <= b * r) return bad(T, T('The payment does not cover the monthly interest, so the debt never goes down.'));
    let bal = b, m = 0, int = 0; while (bal > 0 && m < 1200) { const i = bal * r; int += i; bal = bal + i - p; m++; }
    const end = new Date(); end.setMonth(end.getMonth() + m);
    return { stats: [[T('Months to pay off'), fmt(m, 0) + ' (' + fmt(m / 12, 1) + ' ' + T('years') + ')'], [T('Total interest'), fmt(int)], [T('Total paid'), fmt(b + int)], [T('Debt-free by'), end.toLocaleDateString(LANG, { month: 'long', year: 'numeric' })]] };
  },
  weighted(_, o, T) {
    const rows = String(o.list || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split(/[\s,;:×x*]+/).map(Number)).filter(r => r.length >= 2 && r.every(isFinite));
    if (!rows.length) return bad(T, T('Write one value and its weight per line, like: 85 3'));
    const sw = rows.reduce((a, r) => a + r[1], 0), s = rows.reduce((a, r) => a + r[0] * r[1], 0); if (!sw) return bad(T);
    return { stats: [[T('Weighted average'), fmt(s / sw, 4)], [T('Plain average'), fmt(rows.reduce((a, r) => a + r[0], 0) / rows.length, 4)], [T('Total weight'), fmt(sw, 4)]] };
  },
  recipe(s, o, T) {
    const f = o.mode === 'serv' ? (N(o.to) || 1) / (N(o.from) || 1) : N(o.factor) || 1; if (!String(s).trim()) return '';
    const frac = { '½': .5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': .25, '¾': .75, '⅛': .125 }, nice = (x) => { if (Math.abs(x - Math.round(x)) < 0.05) return String(Math.round(x)); const w = Math.floor(x), r = x - w, F = [[.25, '¼'], [1 / 3, '⅓'], [.5, '½'], [2 / 3, '⅔'], [.75, '¾']], best = F.find(([v]) => Math.abs(r - v) < 0.04); return best ? (w ? w + ' ' : '') + best[1] : fmt(x, 2); };
    return s.split('\n').map(l => l.replace(/^(\s*[-•*]?\s*)(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?(?:\s*[½⅓⅔¼¾⅛])?|[½⅓⅔¼¾⅛])/, (m, pre, q) => { let v; const t = q.trim().replace(',', '.'); if (/^\d+\s+\d+\/\d+$/.test(t)) { const [w, fr] = t.split(/\s+/); const [a, b] = fr.split('/'); v = +w + a / b; } else if (/\//.test(t)) { const [a, b] = t.split('/'); v = a / b; } else { const u = t.match(/[½⅓⅔¼¾⅛]/); v = (parseFloat(t) || 0) + (u ? frac[u[0]] : 0); } return pre + nice(v * f); })).join('\n');
  },
  hrzones(_, o, T) {
    const age = N(o.age), rest = N(o.rest); if (!(age > 0)) return bad(T); const max = N(o.max) > 0 ? N(o.max) : 208 - 0.7 * age, kv = rest > 0;
    const z = [[T('Zone 1 · very light'), .5, .6], [T('Zone 2 · light (endurance)'), .6, .7], [T('Zone 3 · moderate'), .7, .8], [T('Zone 4 · hard'), .8, .9], [T('Zone 5 · maximum'), .9, 1]];
    const bpm = (p) => Math.round(kv ? rest + (max - rest) * p : max * p);
    return { table: { head: [T('Zone'), T('Beats per minute')], rows: z.map(([n, a, b]) => [n, bpm(a) + '–' + bpm(b)]) }, note: T('Maximum heart rate') + ': ' + Math.round(max) + ' (' + (N(o.max) > 0 ? T('yours') : T('estimated: 208 − 0.7 × age')) + ')' + (kv ? ' · ' + T('Using your resting rate (Karvonen method).') : '') + ' ' + T('A guide only; check with a doctor before hard training if you have a heart condition.') };
  },
  basecalc(_, o, T) {
    const B = Number(o.base) || 16, p = (v) => { const t = String(v || '').trim().replace(/^0[xbo]/i, ''); if (!t) return NaN; const ok = new RegExp('^-?[' + '0123456789abcdef'.slice(0, B) + ']+$', 'i'); return ok.test(t) ? BigInt.asIntN(64, BigInt((t[0] === '-' ? '-' : '') + (B === 16 ? '0x' : B === 2 ? '0b' : B === 8 ? '0o' : '') + t.replace('-', ''))) : NaN; };
    const a = p(o.a), b = p(o.b); if (typeof a !== 'bigint' || typeof b !== 'bigint') return bad(T, T('Use digits that belong to the chosen base.'));
    let r; try { r = { '+': a + b, '-': a - b, '*': a * b, '/': b ? a / b : null, '%': b ? a % b : null, '&': a & b, '|': a | b, '^': a ^ b, '<<': a << (b & 63n), '>>': a >> (b & 63n) }[o.op]; } catch (e) { r = null; }
    if (r === null || r === undefined) return bad(T, T('Cannot divide by zero.'));
    const s = (x, base) => (x < 0n ? '-' : '') + (x < 0n ? -x : x).toString(base).toUpperCase();
    return { stats: [[T('Hex'), s(r, 16)], [T('Decimal'), s(r, 10)], [T('Octal'), s(r, 8)], [T('Binary'), s(r, 2)]] };
  },
  ppi(_, o, T) {
    const w = N(o.w), h = N(o.h), d = N(o.d); if (!(w > 0) || !(h > 0) || !(d > 0)) return bad(T);
    const px = Math.hypot(w, h), ppi = px / d, ar = d / px, g = (a, b) => b ? g(b, a % b) : a, k = g(w, h);
    return { stats: [[T('Pixels per inch (PPI)'), fmt(ppi, 1)], [T('Screen width'), fmt(w * ar, 2) + ' in · ' + fmt(w * ar * 2.54, 1) + ' cm'], [T('Screen height'), fmt(h * ar, 2) + ' in · ' + fmt(h * ar * 2.54, 1) + ' cm'], [T('Aspect ratio'), (w / k) + ':' + (h / k)], [T('Dot pitch'), fmt(25.4 / ppi, 4) + ' mm'], [T('Total pixels'), fmt(w * h / 1e6, 2) + ' MP']] };
  },
};
export default M;
