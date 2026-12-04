// Business and money calculators. Results come back as stats or tables for the engine.
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 2) => (!isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const money = (n) => fmt(n, 2), pct = (n, d = 2) => fmt(n, d) + '%';
const N = (v) => { const n = Number(v); return isFinite(n) ? n : NaN; };
const bad = (T, m) => ({ error: m || T('Enter a valid number.') });
const pd = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return y ? Date.UTC(y, m - 1, d) : null; };
// Standard normal CDF (Abramowitz & Stegun 26.2.17)
const phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const UNITS = { g: ['g', 1], kg: ['g', 1000], mg: ['g', 0.001], lb: ['g', 453.59237], oz: ['g', 28.349523125], ml: ['ml', 1], l: ['ml', 1000], cl: ['ml', 10], floz: ['ml', 29.5735295625], gal: ['ml', 3785.411784], pc: ['pc', 1], pcs: ['pc', 1], x: ['pc', 1], m: ['m', 1], cm: ['m', 0.01] };

export default {
  margin(_, o, T) {
    const c = N(o.cost), p = N(o.price); if (isNaN(c) || isNaN(p) || !p) return bad(T);
    const profit = p - c;
    return { stats: [[T('Profit'), money(profit)], [T('Margin'), pct(profit / p * 100)], [T('Markup'), c ? pct(profit / c * 100) : '—']] };
  },
  markup(_, o, T) {
    const c = N(o.cost), r = N(o.pct) / 100; if (isNaN(c) || isNaN(r)) return bad(T);
    if (o.as === 'margin' && r >= 1) return bad(T, T('A margin must be below 100%.'));
    const price = o.as === 'margin' ? c / (1 - r) : c * (1 + r), profit = price - c;
    return { stats: [[T('Selling price'), money(price)], [T('Profit'), money(profit)], [T('Margin'), pct(profit / price * 100)], [T('Markup'), c ? pct(profit / c * 100) : '—']] };
  },
  breakeven(_, o, T) {
    const f = N(o.fixed), p = N(o.price), v = N(o.var); if ([f, p, v].some(isNaN)) return bad(T);
    if (p <= v) return bad(T, T('The price must be higher than the cost per unit, or you never break even.'));
    const units = Math.ceil(f / (p - v));
    return { stats: [[T('Units to sell'), fmt(units, 0)], [T('Sales needed'), money(units * p)], [T('Contribution per unit'), money(p - v)], [T('Contribution margin'), pct((p - v) / p * 100)]] };
  },
  roi(_, o, T) {
    const a = N(o.in), b = N(o.out), y = N(o.years); if (!a || isNaN(b)) return bad(T);
    const roi = (b - a) / a, ann = y > 0 && b > 0 ? Math.pow(b / a, 1 / y) - 1 : NaN;
    return { stats: [[T('Return on investment'), pct(roi * 100)], [T('Profit'), money(b - a)], [T('Per year (compound)'), isNaN(ann) ? '—' : pct(ann * 100)]] };
  },
  cagr(_, o, T) {
    const a = N(o.a), b = N(o.b), y = N(o.years); if (!(a > 0) || !(b > 0) || !(y > 0)) return bad(T, T('Use values above zero.'));
    const g = Math.pow(b / a, 1 / y) - 1;
    return { stats: [['CAGR', pct(g * 100)], [T('Total growth'), pct((b / a - 1) * 100)], [T('Doubling time'), g > 0 ? fmt(Math.log(2) / Math.log(1 + g), 1) + ' ' + T('years') : '—']] };
  },
  rate(_, o, T) {
    const inc = N(o.income), costs = N(o.costs) || 0, tax = (N(o.tax) || 0) / 100, h = N(o.hours), off = N(o.weeks) || 0;
    if (isNaN(inc) || !(h > 0) || tax >= 1) return bad(T);
    const weeks = Math.max(1, 52 - off), hours = weeks * h, gross = inc / (1 - tax) + costs, r = gross / hours;
    return { stats: [[T('Hourly rate'), money(r)], [T('Day rate (8 hours)'), money(r * 8)], [T('Yearly turnover needed'), money(gross)], [T('Billable hours a year'), fmt(hours, 0)]], note: T('Billable hours are the hours clients pay for; admin and selling time are not included.') };
  },
  overtime(_, o, T) {
    const r = N(o.rate), reg = N(o.reg) || 0, ot = N(o.ot) || 0, m = Number(o.mult) || 1.5; if (isNaN(r)) return bad(T);
    return { stats: [[T('Total pay'), money(r * reg + r * m * ot)], [T('Regular pay'), money(r * reg)], [T('Overtime pay'), money(r * m * ot)], [T('Overtime rate'), money(r * m)]] };
  },
  raise(_, o, T) {
    const old = N(o.old), v = N(o.v); if (!old || isNaN(v)) return bad(T);
    const neu = o.mode === 'pct' ? old * (1 + v / 100) : v, p = (neu - old) / old * 100;
    return { stats: [[T('New pay'), money(neu)], [T('Raise'), pct(p)], [T('Difference'), money(neu - old)], [T('Per month'), money((neu - old) / 12)]] };
  },
  commission(_, o, T) {
    const s = N(o.sales), r = N(o.rate), b = N(o.base) || 0; if (isNaN(s) || isNaN(r)) return bad(T);
    const c = s * r / 100;
    return { stats: [[T('Commission'), money(c)], [T('Total pay'), money(c + b)]] };
  },
  meeting(_, o, T) {
    const p = N(o.people), r = N(o.rate), m = N(o.min), w = N(o.week) || 0; if ([p, r, m].some(isNaN)) return bad(T);
    const one = p * r * m / 60;
    return { stats: [[T('This meeting'), money(one)], [T('Per week'), money(one * w)], [T('Per year'), money(one * w * 52)], [T('Person-hours a year'), fmt(p * m / 60 * w * 52, 0)]] };
  },
  unitprice(_, o, T) {
    const rows = [];
    for (const line of String(o.list).split('\n')) {
      const m = line.trim().match(/^([\d.,]+)\s+([\d.,]+)\s*([a-zA-Z]+)?$/); if (!m) continue;
      const price = parseFloat(m[1].replace(',', '.')), qty = parseFloat(m[2].replace(',', '.')), u = (m[3] || 'pc').toLowerCase(), def = UNITS[u];
      if (!def || !qty) continue;
      const baseQty = qty * def[1], per = def[0] === 'pc' ? price / baseQty : price / baseQty * 1000, label = def[0] === 'g' ? '/ kg' : def[0] === 'ml' ? '/ l' : def[0] === 'm' ? '/ m' : '/ ' + T('piece');
      rows.push([line.trim(), per, label, def[0]]);
    }
    if (!rows.length) return { table: { head: [], rows: [] }, note: T('Write one product per line, like: 4.50 500g') };
    const best = {}; rows.forEach(r => { if (!(r[3] in best) || r[1] < best[r[3]]) best[r[3]] = r[1]; });
    return { table: { head: [T('Product'), T('Price per unit'), ''], rows: rows.sort((a, b) => a[1] - b[1]).map(r => [r[0], money(r[1]) + ' ' + r[2], r[1] === best[r[3]] ? '✓ ' + T('Cheapest') : '+' + pct((r[1] / best[r[3]] - 1) * 100, 0)]) } };
  },
  inflation(_, o, T) {
    const a = N(o.amount), r = N(o.rate) / 100, y = N(o.years); if ([a, r, y].some(isNaN)) return bad(T);
    const f = Math.pow(1 + r, y);
    return { stats: [[T('Same things will cost'), money(a * f)], [T('Today\'s money will buy'), money(a / f)], [T('Value lost'), pct((1 - 1 / f) * 100, 1)]] };
  },
  depreciation(_, o, T) {
    const c = N(o.cost), s = N(o.salvage) || 0, y = Math.round(N(o.years)); if (isNaN(c) || !(y > 0) || y > 100) return bad(T);
    const rows = []; let book = c;
    for (let i = 1; i <= y; i++) {
      let d = o.method === 'line' ? (c - s) / y : Math.max(0, Math.min(book * 2 / y, book - s));
      if (o.method !== 'line' && i === y) d = Math.max(0, book - s);
      book -= d; rows.push([i, money(d), money(book)]);
    }
    return { table: { head: [T('Year'), T('Depreciation'), T('Value at year end')], rows } };
  },
  amort(_, o, T) {
    const p = N(o.amount), r = N(o.rate) / 1200, n = Math.round(N(o.years) * 12); if (!(p > 0) || !(n > 0) || n > 600) return bad(T);
    const m = r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n; let bal = p, ti = 0; const rows = [], csv = [];
    const head = [T('Month'), T('Payment'), T('Principal'), T('Interest'), T('Balance')], q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    for (let i = 1; i <= n; i++) { const int = bal * r, pr = Math.min(bal, m - int); bal = Math.max(0, bal - pr); ti += int; rows.push([i, money(m), money(pr), money(int), money(bal)]); csv.push([i, m.toFixed(2), pr.toFixed(2), int.toFixed(2), bal.toFixed(2)].join(',')); }
    const blob = new Blob(['\ufeff' + head.map(q).join(',') + '\n' + csv.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
    return { table: { head, rows }, note: T('Total interest') + ': ' + money(ti), blob, name: 'loan-schedule.csv' };
  },
  rd(_, o, T) {
    const m = N(o.monthly), r = N(o.rate) / 100, y = N(o.years); if ([m, r, y].some(isNaN)) return bad(T);
    // Banks in South Asia usually add interest quarterly on recurring deposits; each instalment grows from its own date.
    const n = Math.round(y * 12); let total = 0;
    for (let k = 0; k < n; k++) { const monthsLeft = n - k; total += m * Math.pow(1 + r / 4, monthsLeft / 3); }
    return { stats: [[T('At maturity'), money(total)], [T('You deposit'), money(m * n)], [T('Interest earned'), money(total - m * n)]], note: T('Interest added quarterly, as most banks do. Your bank\'s exact figure may differ slightly, and tax on interest is not included.') };
  },
  fd(_, o, T) {
    const p = N(o.p), r = N(o.rate) / 100, y = N(o.years), n = Number(o.n) || 4; if ([p, r, y].some(isNaN)) return bad(T);
    const v = p * Math.pow(1 + r / n, n * y);
    return { stats: [[T('At maturity'), money(v)], [T('Interest earned'), money(v - p)], [T('Effective yearly rate'), pct((Math.pow(1 + r / n, n) - 1) * 100)]], note: T('Tax on interest is not included.') };
  },
  zakat(_, o, T) {
    const assets = ['cash', 'gold', 'invest', 'stock', 'owed'].reduce((a, k) => a + (N(o[k]) || 0), 0), net = assets - (N(o.debts) || 0), nisab = N(o.nisab) || 0;
    if (!nisab) return { stats: [[T('Zakatable wealth'), money(net)], [T('Zakat at 2.5%'), money(Math.max(0, net) * 0.025)]], note: T('Enter today\'s nisab (the value of 85 g of gold or 595 g of silver) to check if zakat is due. Ask a scholar you trust about your own situation.') };
    const due = net >= nisab;
    return { stats: [[T('Zakatable wealth'), money(net)], [T('Above the nisab?'), due ? T('Yes') : T('No')], [T('Zakat due'), money(due ? net * 0.025 : 0)]], note: T('Zakat is due when this wealth has stayed above the nisab for a full lunar year. Ask a scholar you trust about your own situation.') };
  },
  runway(_, o, T) {
    const c = N(o.cash), s = N(o.spend), i = N(o.income) || 0; if (isNaN(c) || isNaN(s)) return bad(T);
    const burn = s - i;
    if (burn <= 0) return { stats: [[T('Monthly burn'), money(burn)], [T('Runway'), T('Not running out')]] };
    const months = c / burn, end = new Date(); end.setMonth(end.getMonth() + Math.floor(months));
    return { stats: [[T('Runway'), fmt(months, 1) + ' ' + T('months')], [T('Monthly burn'), money(burn)], [T('Money lasts until about'), end.toLocaleDateString(LANG, { month: 'long', year: 'numeric' })]] };
  },
  ltv(_, o, T) {
    const a = N(o.order), f = N(o.per), y = N(o.years), m = N(o.margin) / 100, cac = N(o.cac) || 0; if ([a, f, y, m].some(isNaN)) return bad(T);
    const rev = a * f * y, ltv = rev * m;
    return { stats: [[T('Lifetime value (profit)'), money(ltv)], [T('Lifetime revenue'), money(rev)], ['LTV : CAC', cac ? fmt(ltv / cac, 1) + ' : 1' : '—'], [T('Months to win back CAC'), cac && a * f * m ? fmt(cac / (a * f * m / 12), 1) : '—']], note: cac ? (ltv / cac >= 3 ? T('3 : 1 or better is usually seen as healthy.') : T('Below 3 : 1 often means winning customers costs too much.')) : '' };
  },
  conversion(_, o, T) {
    const v = N(o.visits), c = N(o.conv), t = N(o.target); if (!(v > 0) || isNaN(c)) return bad(T);
    const r = c / v * 100;
    return { stats: [[T('Conversion rate'), pct(r)], [T('Conversions for the target'), isNaN(t) ? '—' : fmt(Math.ceil(v * t / 100), 0)], [T('Visitors per conversion'), c ? fmt(v / c, 1) : '—']] };
  },
  ads(_, o, T) {
    const cost = N(o.cost), v = N(o.views), cl = N(o.clicks), cv = N(o.conv); if (isNaN(cost)) return bad(T);
    return { stats: [['CPM', v ? money(cost / v * 1000) : '—'], ['CPC', cl ? money(cost / cl) : '—'], ['CTR', v ? pct(cl / v * 100) : '—'], [T('Cost per conversion'), cv ? money(cost / cv) : '—'], [T('Conversion rate'), cl && cv ? pct(cv / cl * 100) : '—']] };
  },
  abtest(_, o, T) {
    const va = N(o.va), ca = N(o.ca), vb = N(o.vb), cb = N(o.cb); if (!(va > 0) || !(vb > 0) || ca > va || cb > vb) return bad(T, T('Conversions cannot be more than visitors.'));
    const pa = ca / va, pb = cb / vb, pp = (ca + cb) / (va + vb), se = Math.sqrt(pp * (1 - pp) * (1 / va + 1 / vb)), z = se ? (pb - pa) / se : 0, p = 2 * (1 - phi(Math.abs(z)));
    const sig = p < 0.05;
    return { stats: [[T('A converts'), pct(pa * 100)], [T('B converts'), pct(pb * 100)], [T('Change'), pa ? (pb >= pa ? '+' : '') + pct((pb - pa) / pa * 100, 1) : '—'], ['p', fmt(p, 4)], [T('Confidence'), pct((1 - p) * 100, 1)], [T('Result'), sig ? (pb > pa ? T('B is better') : T('A is better')) : T('Not sure yet')]], note: sig ? T('The difference is unlikely to be chance (95% confidence, two-sided test).') : T('The difference could still be chance. Keep the test running for more visitors.') };
  },
  nps(_, o, T) {
    const p = N(o.pro) || 0, s = N(o.pas) || 0, d = N(o.det) || 0, n = p + s + d; if (!n) return bad(T);
    const score = (p - d) / n * 100;
    return { stats: [['NPS', fmt(score, 0)], [T('Promoters'), pct(p / n * 100, 0)], [T('Passives'), pct(s / n * 100, 0)], [T('Detractors'), pct(d / n * 100, 0)], [T('Answers'), n]], note: T('NPS runs from −100 to +100. Above 0 is good, above 50 is excellent.') };
  },
  late(_, o, T) {
    const a = N(o.amount), r = N(o.rate) / 100, d1 = pd(o.due), d2 = pd(o.paid), fee = N(o.fee) || 0; if (isNaN(a) || !d1 || !d2) return bad(T);
    const days = Math.max(0, Math.round((d2 - d1) / 86400000)), int = a * r * days / 365;
    return { stats: [[T('Days late'), days], [T('Interest'), money(int)], [T('Late fee'), money(fee)], [T('Total to pay'), money(a + int + fee)]] };
  },
};
