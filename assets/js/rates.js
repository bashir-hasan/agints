// Exchange rates: the moving ticker on the home page and the /rates page (converter, tables, search).
// Data comes from our own server inside the page. Live mode (off unless the visitor turns it on) connects
// this browser to Binance's public price feed for per-second crypto prices.
(() => {
  const ticker = document.querySelector('[data-ticker]'), page = document.querySelector('[data-rates]');
  if (!ticker && !page) return;
  const lang = document.documentElement.lang || 'en';
  const T = (s) => (window.agintsT ? window.agintsT(s) : s);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
  const num = (v, max) => {
    const a = Math.abs(v);
    const o = a >= 1000 ? { maximumFractionDigits: 2, minimumFractionDigits: 2 } : a >= 1 ? { maximumFractionDigits: max ?? 4, minimumFractionDigits: 2 } : { maximumSignificantDigits: 4 };
    return new Intl.NumberFormat(lang, o).format(v);
  };
  const pct = (ch) => (ch >= 0 ? '▲ ' : '▼ ') + new Intl.NumberFormat(lang, { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(Math.abs(ch)) + '%';
  const flash = (el, up) => { if (!el || still()) return; el.classList.remove('fl-up', 'fl-dn'); void el.offsetWidth; el.classList.add(up ? 'fl-up' : 'fl-dn'); };

  /* ---------- live crypto (Binance public feed, every second) ---------- */
  const srcEl = (page && page.querySelector('[data-ratesfull]')) || (ticker && ticker.querySelector('[data-ratesjson]'));
  let base = {}; try { base = JSON.parse(srcEl.dataset.ratesfull || srcEl.dataset.ratesjson); } catch (e) { return; }
  const usdt = base.usdt || 1, LIVE = base.live || ['BTC'];
  const listeners = [];
  let ws = null, liveOn = store.get('agints.live') === '1', retry = 0, retryT = 0;
  const dots = () => document.querySelectorAll('[data-livedot]');
  function setDots(on) { dots().forEach((d) => d.classList.toggle('on', on)); }
  function connect() {
    if (ws || !liveOn || document.hidden || !('WebSocket' in window)) return;
    const streams = LIVE.map((s) => s.toLowerCase() + 'usdt@miniTicker').join('/');
    try { ws = new WebSocket('wss://data-stream.binance.vision/stream?streams=' + streams); } catch (e) { ws = null; return; }
    ws.onopen = () => { retry = 0; setDots(true); };
    ws.onmessage = (m) => {
      let d; try { d = JSON.parse(m.data).data; } catch (e) { return; }
      if (!d || !d.s) return;
      const sym = d.s.replace(/USDT$/, ''), c = +d.c, o = +d.o; if (!(c > 0)) return;
      const tick = { sym, usd: c * usdt, ch: o > 0 ? (c / o - 1) * 100 : null };
      listeners.forEach((f) => f(tick));
    };
    ws.onclose = () => { ws = null; setDots(false); if (liveOn && !document.hidden) { clearTimeout(retryT); retryT = setTimeout(connect, Math.min(30000, 1500 * 2 ** retry++)); } };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }
  function disconnect() { clearTimeout(retryT); if (ws) { const w = ws; ws = null; w.onclose = null; try { w.close(); } catch (e) {} } setDots(false); }
  function setLive(on) {
    liveOn = on; store.set('agints.live', on ? '1' : '0');
    document.querySelectorAll('[data-live]').forEach((b) => b.setAttribute('aria-pressed', on ? 'true' : 'false'));
    document.querySelectorAll('[data-livenote]').forEach((n) => { n.hidden = !on; });
    on ? connect() : disconnect();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) disconnect(); else if (liveOn) connect(); });
  addEventListener('pagehide', disconnect);

  /* ---------- ticker ---------- */
  if (ticker) {
    const view = ticker.querySelector('[data-tview]'), list = ticker.querySelector('[data-tlist]'), pause = ticker.querySelector('[data-tpause]');
    const orig = [...list.children];
    orig.forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); list.append(c); });
    const speed = () => { list.style.setProperty('--dur', Math.max(20, list.scrollWidth / 2 / 55) + 's'); };
    speed(); addEventListener('resize', speed, { passive: true });
    const setPause = (p) => { ticker.classList.toggle('paused', p); pause.setAttribute('aria-pressed', p ? 'true' : 'false'); pause.title = T(p ? 'Play' : 'Pause'); pause.setAttribute('aria-label', T(p ? 'Play the moving rates' : 'Pause the moving rates')); pause.innerHTML = p ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'; };
    setPause(store.get('agints.tpause') === '1');
    pause.addEventListener('click', () => { const p = !ticker.classList.contains('paused'); setPause(p); store.set('agints.tpause', p ? '1' : '0'); });
    view.addEventListener('focusin', () => ticker.classList.add('hold')); view.addEventListener('focusout', () => ticker.classList.remove('hold'));
    listeners.push((t) => {
      list.querySelectorAll('[data-cx="' + t.sym + '"]').forEach((li) => {
        const v = li.querySelector('[data-v]'), ch = li.querySelector('[data-ch]'), before = parseFloat(v.dataset.raw || '0');
        v.textContent = '$' + num(t.usd); v.dataset.raw = t.usd;
        if (ch && t.ch !== null) { ch.textContent = pct(t.ch); ch.classList.toggle('up', t.ch >= 0); ch.classList.toggle('dn', t.ch < 0); }
        if (before && before !== t.usd) flash(v, t.usd > before);
      });
    });
  }

  /* ---------- the /rates page ---------- */
  if (page) {
    const fiat = base.fiat || {}, fch = base.fiatCh || {}, coins = base.coins || [];
    const $ = (s) => page.querySelector(s);
    let names = null; try { names = new Intl.DisplayNames([lang], { type: 'currency' }); } catch (e) {}
    const fname = (k) => { try { return names ? names.of(k) : ''; } catch (e) { return ''; } };
    const codes = Object.keys(fiat).filter((k) => k !== 'USD');
    const main = base.main || [];
    codes.sort((a, b) => { const ia = main.indexOf(a), ib = main.indexOf(b); if (ia > -1 || ib > -1) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib); return a.localeCompare(b); });
    const coinBy = {}; coins.forEach((c) => { coinBy[c.sym] = Object.assign({}, c); });
    const flag = (k) => { let cc = k.slice(0, 2); if (k === 'EUR') cc = 'EU'; if (!/^[A-Z]{2}$/.test(cc) || /^(XAF|XOF|XCD|XPF|XDR|XAG|XAU|ANG|XCG)$/.test(k)) return '¤'; return String.fromCodePoint(...[...cc].map((ch) => 0x1F1E6 + ch.charCodeAt(0) - 65)); };
    const money = (v, cur) => { try { return new Intl.NumberFormat(lang, { style: 'currency', currency: cur, maximumFractionDigits: Math.abs(v) >= 1 ? 2 : undefined, maximumSignificantDigits: Math.abs(v) < 1 ? 4 : undefined }).format(v); } catch (e) { return num(v) + ' ' + cur; } };
    const fill = (sel, val) => {
      sel.textContent = '';
      const gC = document.createElement('optgroup'); gC.label = T('Crypto');
      coins.forEach((c) => { const o = new Option(c.sym + ' · ' + c.name, c.sym); gC.append(o); });
      const gF = document.createElement('optgroup'); gF.label = T('Currencies');
      ['USD'].concat(codes).forEach((k) => gF.append(new Option(k + ' · ' + (fname(k) || k), k)));
      if (coins.length) sel.append(gC); sel.append(gF); sel.value = val;
      if (sel.value !== val) sel.value = 'USD';
    };
    const homeCur = { bn: 'BDT', hi: 'INR', ar: 'SAR', zh: 'CNY', ja: 'JPY' }[lang] || 'EUR';
    const amt = $('[data-amt]'), from = $('[data-from]'), to = $('[data-to]'), out = $('[data-out]'), baseSel = $('[data-base]'), q = $('[data-q]');
    fill(from, store.get('agints.rfrom') || 'USD'); fill(to, store.get('agints.rto') || homeCur);
    ['USD'].concat(codes).forEach((k) => baseSel.append(new Option(k + ' · ' + (fname(k) || k), k)));
    baseSel.value = store.get('agints.rbase') || 'USD'; if (!fiat[baseSel.value]) baseSel.value = 'USD';
    const usdOf = (k) => (coinBy[k] ? coinBy[k].usd : fiat[k] ? 1 / fiat[k] : NaN);
    function convert() {
      const a = parseFloat(amt.value), f = from.value, t = to.value, r = a * usdOf(f) / usdOf(t);
      out.textContent = isFinite(r) ? num(a, 6) + ' ' + f + ' = ' + num(r, 6) + ' ' + t : '';
      store.set('agints.rfrom', f); store.set('agints.rto', t);
    }
    [amt, from, to].forEach((x) => x.addEventListener('input', convert));
    $('[data-swap]').addEventListener('click', () => { const f = from.value; from.value = to.value; to.value = f; convert(); });

    const cBody = page.querySelector('[data-ctable] tbody'), fBody = page.querySelector('[data-ftable] tbody'), fnote = $('[data-fnote]');
    const capCell = (v, cur) => { if (!v) return ''; const n = v * (fiat[cur] || 1); try { return new Intl.NumberFormat(lang, { style: 'currency', currency: cur, notation: 'compact', maximumFractionDigits: 2 }).format(n); } catch (e) { return num(n); } };
    const chSpan = (ch) => (ch === null || ch === undefined || Math.abs(ch) < .005 ? '' : '<span class="rt-ch ' + (ch >= 0 ? 'up' : 'dn') + '">' + pct(ch) + '</span>');
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function renderCoins() {
      if (!coins.length) return;
      const b = baseSel.value, r = fiat[b] || 1;
      cBody.innerHTML = coins.map((c) => { const x = coinBy[c.sym]; return '<tr data-row="' + esc(c.sym) + '" data-find="' + esc((c.sym + ' ' + c.name).toLowerCase()) + '"><td><span class="rt-b rt-c' + (c.sym === 'BTC' ? ' btc' : '') + '" aria-hidden="true">' + esc(c.sym[0]) + '</span> <b>' + esc(c.sym) + '</b> <span class="muted">' + esc(c.name) + '</span></td><td class="num" data-v>' + money(x.usd * r, b) + '</td><td class="num" data-ch>' + chSpan(x.ch) + '</td><td class="num rx-cap">' + capCell(c.cap, b) + '</td></tr>'; }).join('');
    }
    function renderFiat() {
      if (codes.length < 1) return;
      const b = baseSel.value, rb = fiat[b], cb = (fch[b] ?? 0) / 100;
      fnote.textContent = T('How much 1 {base} buys. The change is since the previous daily update.').replace('{base}', b + (fname(b) ? ' (' + fname(b) + ')' : ''));
      fBody.innerHTML = ['USD'].concat(codes).filter((k) => k !== b).map((k) => {
        const ck = k === 'USD' ? 0 : fch[k], ch = ck === undefined ? null : ((1 + ck / 100) / (1 + cb) - 1) * 100;
        return '<tr data-row="' + k + '" data-find="' + esc((k + ' ' + fname(k)).toLowerCase()) + '"><td><span class="rt-b" aria-hidden="true">' + flag(k) + '</span> <b>' + k + '</b> <span class="muted">' + esc(fname(k)) + '</span></td><td class="num">' + num(fiat[k] / rb, 6) + '</td><td class="num">' + (fch[b] === undefined && b !== 'USD' ? '' : chSpan(ch)) + '</td></tr>';
      }).join('');
    }
    function filter() { const s = q.value.trim().toLowerCase(); page.querySelectorAll('[data-find]').forEach((tr) => { tr.hidden = !!s && !tr.dataset.find.includes(s); }); }
    baseSel.addEventListener('change', () => { store.set('agints.rbase', baseSel.value); renderCoins(); renderFiat(); filter(); });
    q.addEventListener('input', filter);
    const ago = () => page.querySelectorAll('[data-ago]').forEach((t) => {
      const s = +t.dataset.ago; if (!s) return; const d = Math.round((Date.now() / 1000 - s) / 60);
      let txt; try { const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }); txt = d < 60 ? rtf.format(-Math.max(0, d), 'minute') : d < 1440 ? rtf.format(-Math.round(d / 60), 'hour') : rtf.format(-Math.round(d / 1440), 'day'); } catch (e) { txt = t.textContent; }
      t.textContent = txt; t.title = new Date(s * 1000).toLocaleString(lang);
    });
    const go = () => { renderCoins(); renderFiat(); convert(); ago(); };
    if (window.agintsT || !document.documentElement.lang || lang === 'en') go(); else { go(); setTimeout(go, 1200); }
    setInterval(ago, 30000);
    listeners.push((t) => {
      const x = coinBy[t.sym]; if (!x) return; const before = x.usd; x.usd = t.usd; if (t.ch !== null) x.ch = t.ch;
      const tr = cBody.querySelector('[data-row="' + t.sym + '"]'); if (!tr) return;
      const b = baseSel.value, v = tr.querySelector('[data-v]'); v.textContent = money(t.usd * (fiat[b] || 1), b); tr.querySelector('[data-ch]').innerHTML = chSpan(x.ch);
      if (before !== t.usd) flash(v, t.usd > before);
      if (from.value === t.sym || to.value === t.sym) convert();
    });
    page.querySelectorAll('[data-live]').forEach((b) => b.addEventListener('click', () => setLive(b.getAttribute('aria-pressed') !== 'true')));
  }
  setLive(liveOn);
})();
