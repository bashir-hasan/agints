// Subscription finder. Runs only in the browser: the statement never leaves the device.
(() => {
  const $ = (s) => document.querySelector(s);
  const out = $('#subs-out');
  let csvText = '';

  const KNOWN = [
    ['netflix', 'Netflix'], ['spotify', 'Spotify'], ['amazon prime', 'Amazon Prime'], ['amzn prime', 'Amazon Prime'], ['prime video', 'Prime Video'],
    ['apple.com/bill', 'Apple'], ['apple com bill', 'Apple'], ['itunes', 'Apple'], ['icloud', 'iCloud'], ['youtube', 'YouTube Premium'], ['google one', 'Google One'],
    ['google storage', 'Google One'], ['disney', 'Disney+'], ['hulu', 'Hulu'], ['hbo', 'Max'], ['paramount', 'Paramount+'], ['peacock', 'Peacock'],
    ['adobe', 'Adobe'], ['microsoft', 'Microsoft'], ['xbox', 'Xbox'], ['playstation', 'PlayStation'], ['nintendo', 'Nintendo'], ['dropbox', 'Dropbox'],
    ['openai', 'ChatGPT'], ['chatgpt', 'ChatGPT'], ['anthropic', 'Claude'], ['canva', 'Canva'], ['duolingo', 'Duolingo'], ['audible', 'Audible'],
    ['patreon', 'Patreon'], ['linkedin', 'LinkedIn'], ['tinder', 'Tinder'], ['bumble', 'Bumble'], ['crunchyroll', 'Crunchyroll'], ['deezer', 'Deezer'],
    ['tidal', 'Tidal'], ['nytimes', 'New York Times'], ['notion', 'Notion'], ['zoom', 'Zoom'], ['grammarly', 'Grammarly'], ['gym', 'Gym'], ['fitness', 'Gym'],
    ['uber one', 'Uber One'], ['doordash', 'DoorDash'], ['dashpass', 'DashPass'], ['github', 'GitHub'], ['godaddy', 'GoDaddy'], ['norton', 'Norton'], ['mcafee', 'McAfee']
  ];
  const NOISE = /\b(pos|card|purchase|debit|credit|visa|mastercard|mc|dd|direct|recurring|payment|pmt|ach|online|internet|ref|reference|transaction|txn|contactless|bill|billing|subscription|sub|www|com|inc|ltd|llc|gb|us|usa|uk|eur|usd|gbp)\b/g;

  const num = (s) => {
    s = String(s || '').replace(/[^\d.,\-()]/g, '');
    if (!s) return NaN;
    const neg = /^\(.*\)$/.test(s) || s.includes('-');
    s = s.replace(/[()\-]/g, '');
    if (/,\d{2}$/.test(s) && !/\.\d{2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/,/g, '');
    const v = parseFloat(s);
    return isNaN(v) ? NaN : (neg ? -v : v);
  };
  const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  const usFirst = /^en-US/i.test(navigator.language);
  let order = null; // 'dmy' or 'mdy', decided per statement
  const parseDate = (s) => {
    s = String(s || '').trim();
    let m;
    if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) return new Date(+m[1], +m[2] - 1, +m[3]);
    if ((m = s.match(/^(\d{1,2})[-/. ]([A-Za-z]{3})[a-z]*[-/. ,]+(\d{2,4})/))) return new Date(+(m[3].length === 2 ? '20' + m[3] : m[3]), MON[m[2].toLowerCase()], +m[1]);
    if ((m = s.match(/^([A-Za-z]{3})[a-z]* (\d{1,2}),? (\d{4})/))) return new Date(+m[3], MON[m[1].toLowerCase()], +m[2]);
    if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/))) {
      const y = +(m[3].length === 2 ? '20' + m[3] : m[3]);
      const dmy = order ? order === 'dmy' : (+m[1] > 12 ? true : (+m[2] > 12 ? false : !usFirst));
      return dmy ? new Date(y, +m[2] - 1, +m[1]) : new Date(y, +m[1] - 1, +m[2]);
    }
    return null;
  };
  const looksDate = (s) => /^\s*(\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/. ][A-Za-z]{3}|[A-Za-z]{3}[a-z]* \d{1,2},? \d{4}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})/.test(s || '');
  const decideOrder = (dates) => {
    order = null;
    for (const d of dates) { const m = String(d).match(/^(\d{1,2})[-/.](\d{1,2})[-/.]/); if (!m) continue; if (+m[1] > 12) { order = 'dmy'; return; } if (+m[2] > 12) { order = 'mdy'; return; } }
    order = usFirst ? 'mdy' : 'dmy';
  };

  function parseCSV(text) {
    const first = text.split(/\r?\n/).find(l => l.trim()) || '';
    const delim = [',', ';', '\t', '|'].map(d => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === delim) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const data = rows.filter(r => r.some(c => c.trim()));
    if (data.length < 2) return [];
    // Find columns from the first rows that hold data
    const sample = data.slice(0, 40);
    const width = Math.max(...sample.map(r => r.length));
    const score = (fn) => [...Array(width).keys()].map(i => sample.filter(r => fn(r[i])).length);
    const dateCol = score(looksDate).reduce((b, v, i, a) => v > a[b] ? i : b, 0);
    const header = data[0].map(h => (h || '').toLowerCase());
    const findH = (re) => header.findIndex(h => re.test(h));
    let debitCol = findH(/debit|paid out|withdraw|money out|outflow/), creditCol = findH(/credit|paid in|deposit|money in|inflow/);
    let amtCol = findH(/^amount|amount$|value|sum/);
    const numScore = score(v => /\d/.test(v || '') && !isNaN(num(v)) && !looksDate(v));
    if (amtCol < 0 && debitCol < 0) amtCol = numScore.reduce((b, v, i, a) => (i !== dateCol && v > (a[b] ?? -1)) ? i : b, -1);
    let descCol = findH(/desc|merchant|payee|narrative|details|name|memo|particulars|reference/);
    if (descCol < 0) descCol = [...Array(width).keys()].filter(i => i !== dateCol && i !== amtCol && i !== debitCol)
      .map(i => [i, sample.reduce((s, r) => s + (r[i] || '').replace(/[\d\s.,-]/g, '').length, 0)]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 1;
    decideOrder(data.map(r => r[dateCol]));
    const tx = [];
    let anyNeg = false;
    for (const r of data) {
      const d = parseDate(r[dateCol]); if (!d || isNaN(d)) continue;
      let a;
      if (debitCol >= 0) { a = Math.abs(num(r[debitCol])); if (isNaN(a) || a === 0) continue; a = -a; }
      else { a = num(r[amtCol]); if (isNaN(a) || a === 0) continue; }
      if (a < 0) anyNeg = true;
      tx.push({ d, a, desc: (r[descCol] || '').trim() });
    }
    // If the statement uses minus for money out, keep only those
    return tx.filter(t => anyNeg ? t.a < 0 : true).map(t => ({ ...t, a: Math.abs(t.a) }));
  }

  function parsePaste(text) {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    decideOrder(lines.map(l => (l.match(/\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/) || [''])[0]));
    const tx = [];
    for (const l of lines) {
      const dm = l.match(/(\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/. ][A-Za-z]{3}[a-z]*[-/. ,]+\d{2,4}|[A-Za-z]{3}[a-z]* \d{1,2},? \d{4}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})/);
      if (!dm) continue;
      const rest = l.replace(dm[0], ' ');
      const nums = [...rest.matchAll(/-?\(?[\d,]*\d[.,]\d{2}\)?/g)];
      if (!nums.length) continue;
      const a = Math.abs(num(nums[0][0]));
      const d = parseDate(dm[0]);
      if (!d || isNaN(d) || !a) continue;
      tx.push({ d, a, desc: rest.replace(nums[0][0], ' ').replace(/\s+/g, ' ').trim() });
    }
    return tx;
  }

  const keyOf = (desc) => {
    const low = desc.toLowerCase();
    for (const [k, name] of KNOWN) if (low.includes(k)) return { key: name.toLowerCase(), name, known: true };
    const k = low.replace(/[*#]/g, ' ').replace(/\d+/g, ' ').replace(/[^a-z& ]/g, ' ').replace(NOISE, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ');
    const name = k.replace(/\b\w/g, c => c.toUpperCase());
    return { key: k, name: name || desc.slice(0, 30), known: false };
  };
  const median = (a) => { const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const KINDS = [['Weekly', 5, 9, 52], ['Monthly', 26, 35, 12], ['Every 3 months', 84, 96, 4], ['Yearly', 350, 380, 1]];

  function detect(tx) {
    const groups = new Map();
    for (const t of tx) { const k = keyOf(t.desc); if (!k.key) continue; if (!groups.has(k.key)) groups.set(k.key, { ...k, tx: [] }); groups.get(k.key).tx.push(t); }
    const found = [];
    for (const g of groups.values()) {
      if (g.tx.length < 2) continue;
      g.tx.sort((a, b) => a.d - b.d);
      const gaps = []; for (let i = 1; i < g.tx.length; i++) gaps.push(Math.round((g.tx[i].d - g.tx[i - 1].d) / 864e5));
      const gm = median(gaps);
      const kind = KINDS.find(k => gm >= k[1] && gm <= k[2]);
      if (!kind) continue;
      const fit = gaps.filter(x => x >= kind[1] && x <= kind[2]).length / gaps.length;
      const am = median(g.tx.map(t => t.a));
      const steady = g.tx.filter(t => Math.abs(t.a - am) <= Math.max(0.1 * am, 0.5)).length / g.tx.length;
      if (fit < 0.6 || steady < 0.7) continue;
      const last = g.tx[g.tx.length - 1];
      found.push({ name: g.name, known: g.known, kind: kind[0], amount: last.a, yearly: am * kind[3], count: g.tx.length, last: last.d,
        next: new Date(+last.d + gm * 864e5), sure: g.tx.length >= 3 || g.known });
    }
    return found.sort((a, b) => b.yearly - a.yearly);
  }

  const fmt = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v); } kids.forEach(c => e.append(c)); return e; };

  function show(tx) {
    out.innerHTML = '';
    if (!tx.length) { out.append(el('div', { class: 'flash', text: 'No transactions could be read. Try the CSV export from your bank, or paste lines that each have a date, a description and an amount.' })); return; }
    if (window.agintsAllow && !window.agintsAllow()) return;
    const subs = detect(tx); window.agintsUsed && window.agintsUsed();
    const total = subs.reduce((s, x) => s + x.yearly, 0);
    const head = el('div', { class: 'verdict ' + (subs.length ? 'careful' : 'unclear') },
      el('h2', { text: subs.length ? `${subs.length} repeating charge${subs.length > 1 ? 's' : ''} · about ${fmt(total)} a year` : 'No repeating charges found' }),
      el('p', { text: `Read ${tx.length} payments from ${tx[0] ? new Date(Math.min(...tx.map(t => t.d))).toLocaleDateString() : ''} to ${new Date(Math.max(...tx.map(t => t.d))).toLocaleDateString()}. Tick the ones you want to cancel to see what you would save.` }));
    out.append(head);
    if (!subs.length) return;
    const tb = el('tbody');
    const saving = el('strong', { text: fmt(0) });
    const upd = () => { let s = 0; tb.querySelectorAll('input:checked').forEach(c => s += +c.dataset.y); saving.textContent = fmt(s); };
    subs.forEach(s => {
      const cb = el('input', { type: 'checkbox', 'aria-label': 'Cancel ' + s.name }); cb.dataset.y = s.yearly; cb.addEventListener('change', upd);
      const how = el('a', { href: 'https://duckduckgo.com/?q=' + encodeURIComponent('how to cancel ' + s.name + ' subscription'), target: '_blank', rel: 'noopener', text: 'How to cancel' });
      tb.append(el('tr', {}, el('td', {}, cb),
        el('td', {}, el('strong', { text: s.name }), el('br'), el('span', { class: 'small muted', text: `${s.kind} · ${s.count} payments · last ${s.last.toLocaleDateString()}${s.sure ? '' : ' · possible'}` })),
        el('td', { class: 'num', text: fmt(s.amount) }), el('td', { class: 'num', text: fmt(s.yearly) }), el('td', { class: 'num' }, how)));
    });
    out.append(el('div', { class: 'card' }, el('div', { class: 'tbl' }, el('table', {},
      el('thead', {}, el('tr', {}, el('th', { text: 'Cancel?' }), el('th', { text: 'Charge' }), el('th', { class: 'num', text: 'Each time' }), el('th', { class: 'num', text: 'Per year' }), el('th'))), tb))),
      el('p', {}, 'You would save about ', saving, ' a year.'));
  }

  const run = () => {
    const pasted = $('#paste').value.trim();
    const tx = csvText ? parseCSV(csvText) : parsePaste(pasted);
    show(tx);
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const drop = document.querySelector('[data-drop]'), file = document.querySelector('[data-file]');
  const load = (f) => { if (!f) return; const r = new FileReader(); r.onload = () => { csvText = String(r.result); drop.querySelector('strong').textContent = f.name + ' loaded'; run(); }; r.readAsText(f); };
  drop.addEventListener('click', () => file.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
  file.addEventListener('change', () => load(file.files[0]));
  ['dragover', 'dragenter'].forEach(t => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => load(e.dataTransfer.files[0]));
  $('#paste').addEventListener('input', () => { csvText = ''; });
  document.querySelector('[data-subs-run]').addEventListener('click', run);
  document.querySelector('[data-subs-demo]').addEventListener('click', () => {
    const lines = [], t = new Date(); t.setDate(1);
    const add = (mAgo, day, d, a) => { const x = new Date(t.getFullYear(), t.getMonth() - mAgo, day); lines.push(x.toISOString().slice(0, 10) + '  ' + d + '  -' + a.toFixed(2)); };
    for (let m = 6; m >= 1; m--) { add(m, 3, 'NETFLIX.COM 866-579-7172', 15.49); add(m, 12, 'SPOTIFY P2A4C9D1', 11.99); add(m, 20, 'PURE GYM LTD DD', 29.99); add(m, 8, 'TESCO STORES 3321', 20 + Math.random() * 60); add(m, 25, 'APPLE.COM/BILL', 2.99); }
    add(13, 14, 'ADOBE *CREATIVE CLOUD', 239.88); add(1, 14, 'ADOBE *CREATIVE CLOUD', 239.88);
    $('#paste').value = lines.sort().join('\n'); csvText = ''; run();
  });
})();
