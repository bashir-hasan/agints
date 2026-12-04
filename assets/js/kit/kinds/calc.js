// Calculators and everyday helpers. Each function takes (input, options, translate) and returns a result for the engine.
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 2) => (n === null || n === undefined || !isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const money = (n) => fmt(n, 2);
const num = (v) => { const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : NaN; };
const bad = (T, m) => ({ error: T(m || 'Enter a valid number.') });
const numsOf = (s) => (String(s).match(/-?\d+(?:[.,]\d+)?(?:e[+-]?\d+)?/gi) || []).map(x => parseFloat(x.replace(',', '.'))).filter(isFinite);
const pd = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return y ? new Date(Date.UTC(y, m - 1, d)) : null; };
const DAY = 86400000;
const dstr = (d, o = {}) => d.toLocaleDateString(LANG, Object.assign({ timeZone: 'UTC', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }, o));
const addMonths = (d, n) => { const r = new Date(d); const day = r.getUTCDate(); r.setUTCDate(1); r.setUTCMonth(r.getUTCMonth() + n); const last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate(); r.setUTCDate(Math.min(day, last)); return r; };
const ymd = (a, b) => { // whole years, months, days from a to b (a <= b)
  let y = b.getUTCFullYear() - a.getUTCFullYear(), m = b.getUTCMonth() - a.getUTCMonth(), d = b.getUTCDate() - a.getUTCDate();
  if (d < 0) { m--; d += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate(); }
  if (m < 0) { y--; m += 12; }
  return [y, m, d];
};
const hm = (mins, T) => { const s = mins < 0 ? '−' : ''; mins = Math.abs(Math.round(mins)); return s + Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0'); };
const gcd2 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

function unitConvert(group, units, v, from, to) {
  if (group === 'temp') {
    const c = from === 'c' ? v : from === 'f' ? (v - 32) * 5 / 9 : v - 273.15;
    return to === 'c' ? c : to === 'f' ? c * 9 / 5 + 32 : c + 273.15;
  }
  if (group === 'fuel') {
    const toL100 = { l100: x => x, kml: x => 100 / x, mpg: x => 235.214583 / x, mpguk: x => 282.480936 / x };
    const l = toL100[from](v);
    return toL100[to](l); // these conversions are their own inverses
  }
  return v * units[from][1] / units[to][1];
}

const LETTER = [[97, 'A+'], [93, 'A'], [90, 'A−'], [87, 'B+'], [83, 'B'], [80, 'B−'], [77, 'C+'], [73, 'C'], [70, 'C−'], [67, 'D+'], [63, 'D'], [60, 'D−'], [0, 'F']];
const GP = { 'A+': 4, 'A': 4, 'A-': 3.7, 'B+': 3.3, 'B': 3, 'B-': 2.7, 'C+': 2.3, 'C': 2, 'C-': 1.7, 'D+': 1.3, 'D': 1, 'D-': 0.7, 'F': 0 };

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function below1000(n) {
  const out = [];
  if (n >= 100) { out.push(ONES[Math.floor(n / 100)] + ' hundred'); n %= 100; if (n) out.push('and'); }
  if (n >= 20) { out.push(TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')); }
  else if (n > 0 || !out.length) out.push(ONES[n]);
  return out.join(' ');
}
function inWords(big, indian) {
  if (big === 0n) return 'zero';
  const parts = [];
  if (indian) {
    // crore (10^7), lakh (10^5), thousand, hundreds; crores can repeat for very big numbers
    const crore = big / 10000000n, rest = Number(big % 10000000n);
    if (crore > 0n) parts.push(inWords(crore, true) + ' crore');
    const lakh = Math.floor(rest / 100000), th = Math.floor(rest % 100000 / 1000), h = rest % 1000;
    if (lakh) parts.push(below1000(lakh) + ' lakh');
    if (th) parts.push(below1000(th) + ' thousand');
    if (h) parts.push(below1000(h));
    return parts.join(' ');
  }
  const scale = ['', ' thousand', ' million', ' billion', ' trillion', ' quadrillion', ' quintillion'];
  let i = 0;
  while (big > 0n) { const chunk = Number(big % 1000n); if (chunk) parts.unshift(below1000(chunk) + (scale[i] ?? ' ×10^' + i * 3)); big /= 1000n; i++; }
  return parts.join(' ');
}

const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-', '@': '.--.-.' };
const rnd = (n) => { const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / n) * n; let x; do { crypto.getRandomValues(a); x = a[0]; } while (x >= lim); return x % n; };
const plainNum = (x) => { // write a number without exponent, from its shortest exact digits
  let [m, e] = x.toExponential().split('e'); e = +e; const neg = m.startsWith('-'); const dg = m.replace(/[-.]/g, '');
  let out = e >= dg.length - 1 ? dg + '0'.repeat(e - dg.length + 1) : e >= 0 ? dg.slice(0, e + 1) + '.' + dg.slice(e + 1) : '0.' + '0'.repeat(-e - 1) + dg;
  return (neg ? '-' : '') + out;
};
const isPrime = (n) => { if (n < 2 || n % 1) return false; if (n < 4) return true; if (n % 2 === 0 || n % 3 === 0) return false; for (let i = 5; i * i <= n; i += 6) if (n % i === 0 || n % (i + 2) === 0) return false; return true; };
const frac = (s) => { s = String(s).trim(); let m = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/); if (m) { const w = +m[1], n = +m[2], d = +m[3]; return [w * d + (w < 0 ? -n : n), d]; } m = s.match(/^(-?\d+)\/(-?\d+)$/); if (m) return [+m[1], +m[2]]; const x = parseFloat(s); if (!isFinite(x)) return null; const p = (String(x).split('.')[1] || '').length; return [Math.round(x * 10 ** p), 10 ** p]; };

export default {
  percent(_, o, T) {
    const x = num(o.x), y = num(o.y); if (isNaN(x) || isNaN(y)) return bad(T);
    if (o.mode === 'of') return { stats: [[T('Answer'), fmt(x * y / 100, 4)]], note: fmt(x, 4) + '% × ' + fmt(y, 4) + ' = ' + fmt(x * y / 100, 4) };
    if (o.mode === 'is') return y === 0 ? bad(T, 'Y cannot be zero.') : { stats: [[T('Answer'), fmt(x / y * 100, 4) + '%']] };
    if (x === 0) return bad(T, 'The old value cannot be zero.');
    const ch = (y - x) / Math.abs(x) * 100;
    return { stats: [[ch >= 0 ? T('Increase') : T('Decrease'), fmt(Math.abs(ch), 2) + '%'], [T('Difference'), fmt(y - x, 4)]] };
  },
  discount(_, o, T) {
    const p = num(o.price), d = num(o.off), e = num(o.extra) || 0; if (isNaN(p) || isNaN(d)) return bad(T);
    const fin = p * (1 - d / 100) * (1 - e / 100);
    return { stats: [[T('Price to pay'), money(fin)], [T('You save'), money(p - fin)], [T('Total discount'), fmt((1 - fin / p) * 100, 2) + '%']] };
  },
  tip(_, o, T) {
    const b = num(o.bill), pc = num(o.pct) || 0, n = Math.max(1, Math.round(num(o.people) || 1)); if (isNaN(b)) return bad(T);
    const tip = b * pc / 100;
    return { stats: [[T('Each person pays'), money((b + tip) / n)], [T('Tip'), money(tip)], [T('Total with tip'), money(b + tip)], [T('Tip per person'), money(tip / n)]] };
  },
  tax(_, o, T) {
    const a = num(o.amount), r = num(o.rate); if (isNaN(a) || isNaN(r)) return bad(T);
    const net = o.mode === 'gross' ? a / (1 + r / 100) : a, gross = net * (1 + r / 100);
    return { stats: [[T('Before tax'), money(net)], [T('Tax'), money(gross - net)], [T('Including tax'), money(gross)]] };
  },
  salary(_, o, T) {
    const a = num(o.amount), h = num(o.hours) || 40, d = num(o.days) || 5; if (isNaN(a)) return bad(T);
    const perYear = { hour: h * 52, day: d * 52, week: 52, month: 12, year: 1 };
    const y = a * perYear[o.per];
    return { stats: [[T('Per hour'), money(y / (h * 52))], [T('Per day'), money(y / (d * 52))], [T('Per week'), money(y / 52)], [T('Per month'), money(y / 12)], [T('Per year'), money(y)]], note: T('Based on 52 weeks a year, without holidays or tax.') };
  },
  grade(_, o, T) {
    const s = num(o.score), t = num(o.total); if (isNaN(s) || !t) return bad(T);
    const p = s / t * 100;
    return { stats: [[T('Percentage'), fmt(p, 2) + '%'], [T('Letter grade (US scale)'), LETTER.find(([min]) => p >= min)[1]]] };
  },
  gpa(_, o, T) {
    let pts = 0, cr = 0, n = 0;
    for (const line of String(o.list).split(/\n/)) {
      const m = line.trim().toUpperCase().replace('−', '-').match(/^([A-DF][+-]?)\s+(\d+(?:\.\d+)?)/); if (!m || GP[m[1]] === undefined) continue;
      pts += GP[m[1]] * +m[2]; cr += +m[2]; n++;
    }
    if (!cr) return bad(T, 'Write one course per line, like: A 3');
    return { stats: [[T('GPA'), fmt(pts / cr, 2)], [T('Courses'), n], [T('Credits'), fmt(cr)]], note: T('A = 4.0, A− = 3.7, B+ = 3.3 and so on. Schools differ, so check yours.') };
  },
  loan(_, o, T) {
    const p = num(o.amount), r = num(o.rate) / 1200, n = Math.round(num(o.years) * 12); if (isNaN(p) || !n) return bad(T);
    const m = r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n;
    return { stats: [[T('Monthly payment'), money(m)], [T('Total interest'), money(m * n - p)], [T('Total paid'), money(m * n)], [T('Payments'), n]] };
  },
  compound(_, o, T) {
    const p = num(o.p) || 0, r = num(o.rate) / 100, y = num(o.years), n = +o.n || 12, add = num(o.add) || 0; if (isNaN(y)) return bad(T);
    // Step month by month so monthly additions and any compounding frequency work together.
    let bal = p; const months = Math.round(y * 12);
    for (let i = 1; i <= months; i++) {
      bal += add;
      if (n >= 12) bal *= Math.pow(1 + r / n, n / 12); else if (i % (12 / n) === 0) bal *= 1 + r / n;
    }
    const put = p + add * months;
    return { stats: [[T('Final amount'), money(bal)], [T('You put in'), money(put)], [T('Interest earned'), money(bal - put)]] };
  },
  simple(_, o, T) {
    const p = num(o.p), r = num(o.rate), y = num(o.years); if ([p, r, y].some(isNaN)) return bad(T);
    const i = p * r / 100 * y;
    return { stats: [[T('Interest'), money(i)], [T('Total'), money(p + i)]] };
  },
  goal(_, o, T) {
    const g = num(o.goal), h = num(o.have) || 0, n = Math.round(num(o.months)), r = (num(o.rate) || 0) / 1200; if (isNaN(g) || !n) return bad(T);
    const fvHave = h * Math.pow(1 + r, n), need = g - fvHave;
    const m = need <= 0 ? 0 : r ? need * r / (Math.pow(1 + r, n) - 1) : need / n;
    return { stats: [[T('Save each month'), money(m)], [T('Total you add'), money(m * n)], [T('Interest earned'), money(Math.max(0, g - h - m * n))]] };
  },
  fuel(_, o, T) {
    const dist = num(o.dist), e = num(o.eff), price = num(o.price); if ([dist, e, price].some(isNaN) || !e) return bad(T);
    const km = o.du === 'mi' ? dist * 1.609344 : dist;
    let litres = o.eu === 'l100' ? km * e / 100 : o.eu === 'kml' ? km / e : 0;
    if (o.eu === 'mpg' || o.eu === 'mpguk') { const gal = (km / 1.609344) / e; litres = gal * (o.eu === 'mpg' ? 3.785411784 : 4.54609); }
    const usGal = o.eu === 'mpg', ukGal = o.eu === 'mpguk';
    const units = usGal ? litres / 3.785411784 : ukGal ? litres / 4.54609 : litres;
    return { stats: [[T('Trip cost'), money(units * price)], [usGal || ukGal ? T('Gallons') : T('Litres'), fmt(units, 2)]] };
  },
  age(_, o, T) {
    const a = pd(o.birth), b = pd(o.on); if (!a || !b) return bad(T, 'Pick both dates.');
    if (a > b) return bad(T, 'The birth date is after the other date.');
    const [y, m, d] = ymd(a, b);
    let next = new Date(Date.UTC(b.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate())); if (next < b) next = new Date(Date.UTC(b.getUTCFullYear() + 1, a.getUTCMonth(), a.getUTCDate()));
    const days = Math.round((b - a) / DAY);
    return { stats: [[T('Years'), y], [T('Months'), m], [T('Days'), d], [T('Total days'), fmt(days, 0)], [T('Total weeks'), fmt(Math.floor(days / 7), 0)], [T('Days to next birthday'), Math.round((next - b) / DAY)]], note: T('Born on a') + ' ' + a.toLocaleDateString(LANG, { timeZone: 'UTC', weekday: 'long' }) };
  },
  datediff(_, o, T) {
    let a = pd(o.a), b = pd(o.b); if (!a || !b) return bad(T, 'Pick both dates.');
    const sign = b < a ? -1 : 1; if (sign < 0) [a, b] = [b, a];
    const days = Math.round((b - a) / DAY) + (o.incl ? 1 : 0);
    const [y, m, d] = ymd(a, b);
    return { stats: [[T('Days'), fmt(sign * days, 0)], [T('Weeks'), fmt(Math.floor(days / 7), 0) + ' + ' + days % 7], [T('Years, months, days'), y + ' · ' + m + ' · ' + d], [T('Hours'), fmt(days * 24, 0)]] };
  },
  dateadd(_, o, T) {
    const d = pd(o.d), n = Math.round(num(o.n)) * (o.op === '-' ? -1 : 1); if (!d || isNaN(n)) return bad(T);
    const r = o.unit === 'd' ? new Date(+d + n * DAY) : o.unit === 'w' ? new Date(+d + n * 7 * DAY) : addMonths(d, o.unit === 'm' ? n : n * 12);
    return { stats: [[T('Date'), dstr(r)]] };
  },
  workdays(_, o, T) {
    let a = pd(o.a), b = pd(o.b); if (!a || !b) return bad(T, 'Pick both dates.');
    if (b < a) [a, b] = [b, a];
    const wk = new Set(String(o.wk).split('').map(Number));
    const hol = new Set((String(o.hol).match(/\d{4}-\d{2}-\d{2}/g) || []));
    let work = 0, off = 0, h = 0;
    for (let t = +a; t <= +b; t += DAY) {
      const dt = new Date(t); if (wk.has(dt.getUTCDay())) { off++; continue; }
      if (hol.has(dt.toISOString().slice(0, 10))) { h++; continue; }
      work++;
    }
    return { stats: [[T('Working days'), fmt(work, 0)], [T('Weekend days'), fmt(off, 0)], [T('Holidays skipped'), h], [T('Calendar days'), fmt(work + off + h, 0)]], note: T('Both the start and end dates are counted.') };
  },
  until(_, o, T) {
    const d = pd(o.d); if (!d) return bad(T, 'Pick a date.');
    const target = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); // local midnight
    const ms = target - new Date();
    const days = Math.floor(Math.abs(ms) / DAY);
    return { stats: [[ms >= 0 ? T('Days left') : T('Days ago'), fmt(days, 0)], [T('Weeks'), fmt(days / 7, 1)], [T('Hours'), fmt(Math.floor(Math.abs(ms) / 3600000), 0)]], note: dstr(d) };
  },
  week(_, o, T) {
    const d = pd(o.d); if (!d) return bad(T, 'Pick a date.');
    const t = new Date(d); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    const wk = Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / DAY + 1) / 7);
    const doy = Math.round((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / DAY) + 1;
    return { stats: [[T('ISO week'), wk + ' / ' + t.getUTCFullYear()], [T('Day of the year'), doy], [T('Quarter'), 'Q' + (Math.floor(d.getUTCMonth() / 3) + 1)], [T('Weekday'), d.toLocaleDateString(LANG, { timeZone: 'UTC', weekday: 'long' })]] };
  },
  weekday(_, o, T) {
    const d = pd(o.d); if (!d) return bad(T, 'Pick a date.');
    return { stats: [[T('Weekday'), d.toLocaleDateString(LANG, { timeZone: 'UTC', weekday: 'long' })]], note: dstr(d) };
  },
  leap(_, o, T) {
    const y = Math.round(num(o.y)); if (isNaN(y)) return bad(T);
    const L = (x) => (x % 4 === 0 && x % 100 !== 0) || x % 400 === 0;
    const next = []; for (let x = y + 1; next.length < 3; x++) if (L(x)) next.push(x);
    return { stats: [[String(y), L(y) ? T('Leap year') : T('Not a leap year')], [T('Days in the year'), L(y) ? 366 : 365], [T('Next leap years'), next.join(', ')]] };
  },
  duration(_, o, T) {
    const p = (s) => { const m = String(s).match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : NaN; };
    const a = p(o.a), b = p(o.b); if (isNaN(a) || isNaN(b)) return bad(T, 'Enter both times.');
    let mins = b - a; if (mins < 0) mins += 1440;
    mins -= num(o.brk) || 0;
    return { stats: [[T('Hours and minutes'), hm(mins)], [T('Decimal hours'), fmt(mins / 60, 2)], [T('Minutes'), fmt(mins, 0)]] };
  },
  timesum(_, o, T) {
    let total = 0, n = 0;
    for (const line of String(o.list).split(/[\n,]+/)) {
      const s = line.trim(); if (!s) continue;
      const neg = s.startsWith('-'); const v = s.replace(/^[-+]/, '');
      let m = v.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/), mins;
      if (m) mins = +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 60 : 0); else if (isFinite(parseFloat(v))) mins = parseFloat(v); else continue;
      total += neg ? -mins : mins; n++;
    }
    return { stats: [[T('Total'), hm(total)], [T('Decimal hours'), fmt(total / 60, 2)], [T('Minutes'), fmt(total, 1)], [T('Entries'), n]] };
  },
  tz(_, o, T) {
    if (!o.t) return bad(T, 'Pick a date and time.');
    const [d, t] = o.t.split('T'); const [y, mo, da] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number);
    // Find the instant whose wall time in the "from" zone is the entered time.
    const offset = (zone, inst) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(inst).map(x => [x.type, x.value])); return (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(inst / 60000) * 60000) / 60000; };
    const guess = Date.UTC(y, mo - 1, da, h, mi);
    let inst = guess - offset(o.from, guess) * 60000; inst = guess - offset(o.from, inst) * 60000;
    const show = (zone) => new Date(inst).toLocaleString(LANG, { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const diff = offset(o.to, inst) - offset(o.from, inst);
    return { stats: [[o.to.replace(/_/g, ' '), show(o.to)], [o.from.replace(/_/g, ' '), show(o.from)], [T('Difference'), (diff >= 0 ? '+' : '−') + hm(Math.abs(diff))]] };
  },
  due(_, o, T) {
    const l = pd(o.lmp); if (!l) return bad(T, 'Pick a date.');
    const due = new Date(+l + (280 + ((num(o.cycle) || 28) - 28)) * DAY);
    const along = Math.floor((Date.now() - l) / DAY);
    const st = [[T('Estimated due date'), dstr(due)]];
    if (along >= 0 && along < 300) st.push([T('Weeks along today'), Math.floor(along / 7) + ' + ' + along % 7]);
    return { stats: st, note: T('This is an estimate only. Your midwife or doctor will confirm the date, usually with a scan.') };
  },
  bmi(_, o, T) {
    let w = num(o.w), h = num(o.h); if (!w || !h) return bad(T);
    if (o.sys === 'imperial') { w *= 0.45359237; h *= 2.54; }
    const b = w / Math.pow(h / 100, 2);
    const cat = b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy weight' : b < 30 ? 'Overweight' : 'Obesity';
    return { stats: [[T('BMI'), fmt(b, 1)], [T('Category (WHO, adults)'), T(cat)]], note: T('BMI is a rough guide for adults. It does not measure body fat or health, and it is not meant for children or pregnancy.') };
  },
  unit(_, o, T) {
    const v = num(o.v); if (isNaN(v)) return bad(T);
    const units = o.units;
    if (o.group === 'fuel' && v === 0) return bad(T);
    return { stats: Object.keys(units).filter(k => k !== o.from).map(k => [T(units[k][0]), fmt(unitConvert(o.group, units, v, o.from, k), 6)]) };
  },
  average(_, o, T) {
    const a = numsOf(o.list); if (!a.length) return bad(T, 'Enter some numbers.');
    const s = [...a].sort((x, y) => x - y), n = a.length, sum = a.reduce((x, y) => x + y, 0), mean = sum / n;
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    const c = new Map(); a.forEach(x => c.set(x, (c.get(x) || 0) + 1)); const top = Math.max(...c.values());
    const mode = top > 1 ? [...c].filter(([, k]) => k === top).map(([x]) => fmt(x, 6)).join(', ') : '—';
    const sd = Math.sqrt(a.reduce((x, y) => x + (y - mean) ** 2, 0) / n);
    return { stats: [[T('Mean (average)'), fmt(mean, 6)], [T('Median'), fmt(med, 6)], [T('Mode'), mode], [T('Sum'), fmt(sum, 6)], [T('Count'), n], [T('Smallest'), fmt(s[0], 6)], [T('Largest'), fmt(s[n - 1], 6)], [T('Range'), fmt(s[n - 1] - s[0], 6)], [T('Standard deviation'), fmt(sd, 4)]] };
  },
  fraction(_, o, T) {
    const a = frac(o.a), b = frac(o.b); if (!a || !b || !a[1] || !b[1]) return bad(T, 'Write fractions like 3/4 or 1 1/2.');
    let n, d;
    if (o.op === '+') { n = a[0] * b[1] + b[0] * a[1]; d = a[1] * b[1]; } else if (o.op === '-') { n = a[0] * b[1] - b[0] * a[1]; d = a[1] * b[1]; }
    else if (o.op === '*') { n = a[0] * b[0]; d = a[1] * b[1]; } else { n = a[0] * b[1]; d = a[1] * b[0]; }
    if (!d) return bad(T, 'You cannot divide by zero.');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd2(n, d) || 1; n /= g; d /= g;
    const whole = Math.trunc(n / d), rest = Math.abs(n % d);
    return { stats: [[T('Answer'), d === 1 ? String(n) : n + '/' + d], [T('Mixed number'), d === 1 || !whole ? (d === 1 ? String(n) : n + '/' + d) : whole + ' ' + rest + '/' + d], [T('Decimal'), fmt(n / d, 8)]] };
  },
  ratio(_, o, T) {
    const a = num(o.a), b = num(o.b), c = num(o.c); if (!a || isNaN(b) || isNaN(c)) return bad(T);
    const d = b * c / a;
    return { stats: [['D', fmt(d, 6)]], note: fmt(a, 6) + ' : ' + fmt(b, 6) + ' = ' + fmt(c, 6) + ' : ' + fmt(d, 6) };
  },
  aspect(_, o, T) {
    const w = num(o.w), h = num(o.h), nw = num(o.nw); if (!w || !h) return bad(T);
    const g = Number.isInteger(w) && Number.isInteger(h) ? gcd2(w, h) : 1;
    return { stats: [[T('Ratio'), g > 1 || Number.isInteger(w) ? w / g + ':' + h / g : fmt(w / h, 4) + ':1'], [T('Decimal'), fmt(w / h, 4)], [T('New height'), nw ? fmt(nw * h / w, 2) : '—']] };
  },
  round(_, o, T) {
    const x = num(o.x), d = Math.max(0, Math.min(15, Math.round(num(o.d) || 0))); if (isNaN(x)) return bad(T);
    const f = 10 ** d;
    return { stats: [[T('Rounded'), (Math.round(x * f) / f).toFixed(d)], [T('Rounded up'), (Math.ceil(x * f) / f).toFixed(d)], [T('Rounded down'), (Math.floor(x * f) / f).toFixed(d)], [T('Significant figures') + ' (' + (d || 1) + ')', Number(x.toPrecision(d || 1)).toString()]] };
  },
  sci(_, o, T) {
    const s = String(o.x).replace(/[\s,]/g, '').replace(/[×x]10\^?/i, 'e'); const x = Number(s); if (!isFinite(x)) return bad(T);
    const [m, e] = x.toExponential().split('e');
    const sup = (n) => String(n).replace(/[-0-9+]/g, c => ({ '-': '⁻', '+': '' }[c] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]));
    return { stats: [[T('Scientific notation'), (+m).toString() + ' × 10' + sup(+e)], [T('E notation'), x.toExponential()], [T('Ordinary number'), plainNum(x)]] };
  },
  power(_, o, T) {
    const x = num(o.x), n = num(o.n); if (isNaN(x) || isNaN(n)) return bad(T);
    const root = n ? (x < 0 && Math.abs(n % 2) === 1 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n)) : NaN;
    return { stats: [[x + '^' + n, fmt(Math.pow(x, n), 10)], [T('Root') + ' (' + n + ')', fmt(root, 10)], [T('Square root'), fmt(Math.sqrt(x), 10)], [T('Square'), fmt(x * x, 10)]] };
  },
  prime(_, o, T) {
    const n = Math.round(num(o.x)); if (isNaN(n) || n < 0 || n > 9e15) return bad(T, 'Enter a whole number up to 9,000,000,000,000,000.');
    const f = []; let m = n; for (let p = 2; p * p <= m; p++) while (m % p === 0) { f.push(p); m /= p; } if (m > 1 && n > 1) f.push(m);
    let next = n + 1; while (!isPrime(next)) next++;
    let prev = n - 1; while (prev > 1 && !isPrime(prev)) prev--;
    return { stats: [[String(n), isPrime(n) ? T('Prime') : T('Not prime')], [T('Prime factors'), n > 1 ? f.join(' × ') : '—'], [T('Next prime'), fmt(next, 0)], [T('Previous prime'), prev > 1 ? fmt(prev, 0) : '—']] };
  },
  gcd(_, o, T) {
    const a = numsOf(o.list).map(Math.round).filter(x => x !== 0); if (a.length < 2) return bad(T, 'Enter at least two whole numbers.');
    const g = a.reduce(gcd2); const l = a.reduce((x, y) => Math.abs(x * y) / gcd2(x, y));
    return { stats: [[T('GCD (greatest common divisor)'), fmt(g, 0)], [T('LCM (least common multiple)'), fmt(l, 0)]] };
  },
  words(_, o, T) {
    const s = String(o.x).replace(/[\s,]/g, ''); const m = s.match(/^(-?)(\d+)(?:\.(\d+))?$/); if (!m) return bad(T);
    const indian = o.sys === 'indian';
    let out = (m[1] ? 'minus ' : '') + inWords(BigInt(m[2]), indian);
    if (o.cur) {
      const c = Math.round(+('0.' + (m[3] || '0')) * 100);
      out = out + (c ? ' and ' + below1000(c) + ' cents' : '') + ' only';
      out = out.charAt(0).toUpperCase() + out.slice(1);
    } else if (m[3]) out += ' point ' + [...m[3]].map(dg => ONES[+dg]).join(' ');
    return out;
  },
  roman(s, o, T) {
    const out = [];
    for (const line of s.split('\n')) {
      const t = line.trim(); if (!t) { out.push(''); continue; }
      if (/^\d+$/.test(t)) { let n = +t; if (n < 1 || n > 3999) { out.push(t + ' → ' + T('1 to 3999 only')); continue; } let r = ''; for (const [v, k] of ROMAN) while (n >= v) { r += k; n -= v; } out.push(r); continue; }
      const u = t.toUpperCase(); if (!/^[MDCLXVI]+$/.test(u)) { out.push(t + ' → ?'); continue; }
      const val = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }; let n = 0;
      for (let i = 0; i < u.length; i++) { const v = val[u[i]], nx = val[u[i + 1]] || 0; n += v < nx ? -v : v; }
      out.push(String(n));
    }
    return out.join('\n');
  },
  morse(s) {
    if (/^[\s.\-/·−_|]+$/.test(s) && /[.\-·−]/.test(s)) {
      const rev = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
      return s.trim().replace(/·/g, '.').replace(/[−_]/g, '-').split(/\s*[/|]\s*|\s{3,}/).map(w => w.split(/\s+/).map(c => rev[c] ?? '?').join('')).join(' ');
    }
    return s.toUpperCase().split(/\s+/).filter(Boolean).map(w => [...w].map(c => MORSE[c] ?? '').filter(Boolean).join(' ')).join(' / ');
  },
  rand(_, o, T) {
    let a = Math.ceil(num(o.min)), b = Math.floor(num(o.max)), n = Math.max(1, Math.min(10000, Math.round(num(o.n) || 1))); if (isNaN(a) || isNaN(b)) return bad(T);
    if (a > b) [a, b] = [b, a];
    const span = b - a + 1;
    if (o.uniq && n > span) return bad(T, 'There are not enough numbers in that range without repeats.');
    const out = [], seen = new Set();
    while (out.length < n) { const x = a + rnd(span); if (o.uniq) { if (seen.has(x)) continue; seen.add(x); } out.push(x); }
    return out.join('\n');
  },
  dice(_, o, T) {
    const n = Math.max(1, Math.min(100, Math.round(num(o.n) || 1))), s = Math.max(2, Math.min(1000, Math.round(num(o.sides) || 6)));
    const r = Array.from({ length: n }, () => 1 + rnd(s));
    const face = s === 6 ? r.map(x => '⚀⚁⚂⚃⚄⚅'[x - 1]).join(' ') : r.join(', ');
    return { stats: [[T('Total'), r.reduce((a, b) => a + b, 0)], [T('Rolls'), face]] };
  },
  coin(_, o, T) {
    const n = Math.max(1, Math.min(10000, Math.round(num(o.n) || 1)));
    let h = 0; const seq = []; for (let i = 0; i < n; i++) { const x = rnd(2); h += x; if (i < 50) seq.push(x ? T('Heads') : T('Tails')); }
    if (n === 1) return { stats: [[T('Result'), seq[0]]] };
    return { stats: [[T('Heads'), h], [T('Tails'), n - h], [T('First flips'), seq.join(', ') + (n > 50 ? '…' : '')]] };
  },
  pick(_, o, T) {
    const names = String(o.list).split('\n').map(s => s.trim()).filter(Boolean); if (!names.length) return bad(T, 'Add some names first.');
    const n = Math.max(1, Math.min(names.length, Math.round(num(o.n) || 1)));
    for (let i = names.length - 1; i > 0; i--) { const j = rnd(i + 1); [names[i], names[j]] = [names[j], names[i]]; }
    return names.slice(0, n).join('\n');
  },
};
