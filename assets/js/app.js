// Agints: shared page behaviour. No inline scripts (CSP: script-src 'self').
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // Free plan: a daily number of finished tasks. A task = one finished job; files saved within a minute of each other
  // on the same tool count once. Only the tool's name is sent to the server, never file names or content.
  const slug = location.pathname.replace(/^\/|\/$/g, '').replace(/^embed\//, '');
  const onTool = !!slug && !!document.querySelector('.page-head .tag');
  const embedded = document.body.classList.contains('embedded');
  const today = () => new Date().toISOString().slice(0, 10);
  const local = () => { const d = store.get('agints.uses', {}); return d.day === today() ? d.n : 0; };
  let quota = { unlimited: embedded, limit: 10, used: null }, lastCount = 0;
  const badge = () => { const b = document.querySelector('[data-quota]'); if (!b) return; const l = left(); b.hidden = false; b.textContent = l === Infinity ? 'Unlimited tasks' : Math.max(0, l) + ' of ' + quota.limit + ' free tasks left today'; };
  if (onTool && !embedded) fetch('/api/quota', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(q => { if (q) quota = q; badge(); }).catch(badge);
  const used = () => quota.plan === 'demo' ? (quota.used || 0) : Math.max(local(), quota.used || 0);
  const left = () => quota.unlimited ? Infinity : Math.min(quota.limit - used(), quota.ipLeft == null ? Infinity : quota.ipLeft - (quota.ipSpent || 0));
  const withinTask = () => Date.now() - lastCount < 60000;
  function limitDialog() {
    let d = document.getElementById('quota-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'quota-dlg'; d.className = 'sigdlg';
      d.innerHTML = '<h3>You\'ve used today\'s free tasks</h3><p class="muted"></p><div class="sbtns"><a class="btn coral" href="/pricing#pro">Get unlimited with Pro</a><button class="btn ghost" type="button">Not now</button></div><p class="small muted">Your free tasks come back tomorrow.</p>';
      d.querySelector('button').addEventListener('click', () => d.close()); document.body.append(d);
    }
    d.querySelector('p').textContent = quota.plan === 'demo' ? 'The demo allows ' + quota.limit + ' tasks a day. Sign up to keep using Agints.' : 'The free plan includes ' + quota.limit + ' tasks a day on each device and network. Pro gives you unlimited use of every tool. Your files still never leave your device.';
    d.showModal ? d.showModal() : d.setAttribute('open', '');
  }
  function toast(text) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; document.body.append(t); setTimeout(() => t.remove(), 4000); }
  // Batch mode (Pro): free plans process up to FREE_BATCH files at once. Returns true if this many files may run together.
  const FREE_BATCH = 3;
  window.agintsBatch = (n) => {
    if (embedded || quota.batch || n <= FREE_BATCH) return true;
    let d = document.getElementById('batch-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'batch-dlg'; d.className = 'sigdlg';
      d.innerHTML = '<h3>Batch mode is part of Pro</h3><p class="muted"></p><div class="sbtns"><a class="btn coral" href="/pricing#pro">Get Pro</a><button class="btn ghost" type="button">OK</button></div>';
      d.querySelector('button').addEventListener('click', () => d.close()); document.body.append(d);
    }
    d.querySelector('p').textContent = 'The free plan handles up to ' + FREE_BATCH + ' files at a time. You chose ' + n + '. Pro handles any number at once, with one ZIP download. Your files still never leave your device.';
    d.showModal ? d.showModal() : d.setAttribute('open', ''); return false;
  };
  window.agintsBatchMax = () => (embedded || quota.batch) ? Infinity : FREE_BATCH;
  // Check before starting a task (does not count it)
  window.agintsAllow = () => { if (!onTool || quota.unlimited || withinTask() || left() > 0) return true; limitDialog(); return false; };
  // Count a finished task
  window.agintsUsed = () => {
    if (!onTool || withinTask()) return;
    lastCount = Date.now();
    if (!quota.unlimited) { store.set('agints.uses', { day: today(), n: local() + 1 }); if (quota.used !== null) quota.used++; quota.ipSpent = (quota.ipSpent || 0) + 1; const l = left(); badge(); if (l <= 3 && l >= 0) toast(l === 0 ? 'That was your last free task today.' : l + ' free task' + (l > 1 ? 's' : '') + ' left today'); }
    try { navigator.sendBeacon && navigator.sendBeacon('/api/used', new Blob([JSON.stringify(document.body.dataset.ekey ? { t: slug, k: document.body.dataset.ekey } : { t: slug })], { type: 'application/json' })); } catch (e) {}
  };
  // Saving a result counts as a task
  const nativeClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download && /^blob:/.test(this.href) && !this.dataset.counted) { if (!window.agintsAllow()) return; this.dataset.counted = '1'; window.agintsUsed(); }
    return nativeClick.call(this);
  };
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest && ev.target.closest('a[download]');
    if (!a || !/^blob:/.test(a.href) || a.dataset.counted) return;
    if (!window.agintsAllow()) { ev.preventDefault(); ev.stopPropagation(); return; }
    a.dataset.counted = '1'; window.agintsUsed();
  }, true);

  // Service worker for offline use and installing as an app
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

  // Install button (Android/desktop). iPhone gets instructions instead.
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); deferred = ev; $$('[data-install]').forEach(b => b.hidden = false); });
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (isIOS && !standalone) $$('[data-install]').forEach(b => b.hidden = false);
  document.addEventListener('click', async (ev) => {
    const t = ev.target.closest('[data-install-btn]');
    if (!t) return;
    ev.preventDefault();
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $$('[data-install]').forEach(b => b.hidden = true); }
    else if (isIOS) { const m = 'To install Agints: tap the Share button at the bottom of Safari, then "Add to Home Screen".'; alert(window.agintsT ? window.agintsT(m) : m); }
  });

  // Copy, share, paste, print
  const flashBtn = (btn, txt) => { const o = btn.textContent; btn.textContent = txt; setTimeout(() => btn.textContent = o, 1500); };
  const copy = async (text, btn) => {
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    if (btn) flashBtn(btn, 'Copied');
  };
  document.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button,a'); if (!b) return;
    if (b.dataset.copy) copy($('#' + b.dataset.copy).value, b);
    else if (b.dataset.copyText) copy(b.dataset.copyText, b);
    else if (b.dataset.copyEl) copy($('#' + b.dataset.copyEl).innerText, b);
    else if (b.dataset.share) {
      if (navigator.share) { try { await navigator.share({ title: b.dataset.shareTitle || 'Agints', url: b.dataset.share }); } catch (e) {} }
      else copy(b.dataset.share, b);
    } else if (b.dataset.paste) {
      try { $('#' + b.dataset.paste).value = await navigator.clipboard.readText(); } catch (e) { flashBtn(b, 'Paste with Ctrl+V'); }
    } else if ('print' in b.dataset) window.print();
  });

  // Confirm destructive forms
  document.addEventListener('submit', (ev) => {
    const f = ev.target;
    if (f.dataset.confirm && !confirm(f.dataset.confirm)) ev.preventDefault();
    if ((f.getAttribute('method') || '').toLowerCase() === 'dialog') return; // dialogs are used again, so their buttons must stay usable
    const btn = f.querySelector('button[type=submit],button:not([type])');
    if (!ev.defaultPrevented && btn) setTimeout(() => btn.disabled = true, 0);
  });

  // Remember private links on this device (no accounts)
  const rem = $('[data-remember]');
  if (rem) {
    const list = store.get('agints.saved', []).filter(x => x.url !== rem.dataset.url);
    list.unshift({ title: rem.dataset.remember, url: rem.dataset.url, at: Date.now() });
    store.set('agints.saved', list.slice(0, 20));
  }
  const saved = $('[data-saved]');
  if (saved) {
    const list = store.get('agints.saved', []);
    if (list.length) {
      saved.classList.remove('hidden');
      const ul = $('ul', saved);
      list.forEach(x => {
        const li = document.createElement('li'), a = document.createElement('a'), sp = document.createElement('span');
        a.href = x.url; a.textContent = x.title;
        sp.textContent = new Date(x.at).toLocaleDateString(); a.appendChild(sp); li.appendChild(a); ul.appendChild(li);
      });
    }
  }

  // Sensible defaults
  const tz = $('[data-tz]');
  if (tz) { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z && [...tz.options].some(o => o.value === z || o.text === z)) tz.value = z; } catch (e) {} }
  $$('[data-today]').forEach(i => { if (!i.value) i.value = new Date().toISOString().slice(0, 10); });
  const res = $('#result'); if (res) res.focus();
})();

/* v3 interface: mobile menu, scroll reveal, tool filters, billing switch, drag-over */
(function () {
  'use strict';
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var btn = document.querySelector('[data-menu]'), nav = document.getElementById('nav');
    if (btn && nav) {
      // A dimmed layer behind the open menu: tap it to close.
      var scrim = document.createElement('div'); scrim.className = 'nav-scrim'; scrim.setAttribute('aria-hidden', 'true'); document.body.appendChild(scrim);
      Array.prototype.forEach.call(nav.children, function (c, i) { c.style.setProperty('--ni', i); });
      var last = 0;
      var set = function (open) {
        if (open === nav.classList.contains('open')) return;
        last = Date.now();
        nav.classList.toggle('open', open); scrim.classList.toggle('on', open);
        document.documentElement.classList.toggle('nav-is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        if (open) nav.scrollTop = 0;
      };
      // Ignore a second tap that lands within 350 ms (a double tap would open and shut it at once).
      btn.addEventListener('click', function () { if (Date.now() - last < 350) return; set(!nav.classList.contains('open')); });
      scrim.addEventListener('click', function () { set(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
      addEventListener('pageshow', function () { set(false); });
      // Desktop: if the menu would wrap onto a second line (long languages), tighten it step by step,
      // and as a last resort use the tablet menu button. Classes: navt, navf, navd, navh, navc (see app.css 3.64.2 and 3.71).
      var root = document.documentElement, wrap = nav.parentNode, steps = ['navt', 'navf', 'navd', 'navh', 'navc'];
      var fits = function () {
        var kids = Array.prototype.filter.call(nav.children, function (c) { return c.offsetParent && getComputedStyle(c).position !== 'absolute'; });
        if (wrap.scrollWidth > wrap.clientWidth + 1) return false;
        if (!kids.length) return true;
        var first = kids[0].getBoundingClientRect();
        return kids.every(function (c) { return c.getBoundingClientRect().top < first.bottom - 2; });
      };
      var fit = function () {
        root.classList.remove('navt', 'navf', 'navd', 'navh', 'navc');
        if (innerWidth <= 1100) return;
        for (var i = 0; i < steps.length && !fits(); i++) root.classList.add(steps[i]);
        if (!root.classList.contains('navc')) set(false);
      };
      var fitQ = 0;
      fit();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      addEventListener('resize', function () {
        cancelAnimationFrame(fitQ); fitQ = requestAnimationFrame(fit);
        if (innerWidth <= 1100) return;
        if (!root.classList.contains('navc')) set(false);
      });
    }
    var items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
      items.forEach(function (el) { io.observe(el); });
    } else items.forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = b.getAttribute('data-filter');
        document.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var q0 = document.querySelector('[data-toolq]'); if (q0) q0.value = '';
        var sa = document.querySelector('[data-toolq-all]'); if (sa) sa.hidden = true;
        document.querySelectorAll('.tcard[data-group]').forEach(function (c) { c.hidden = g ? c.getAttribute('data-group') !== g : c.hasAttribute('data-extra'); if (!c.hidden) c.classList.add('in'); });
        if (window.__agMore) window.__agMore(g);
      });
    });
    document.querySelectorAll('[data-period]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-period');
        document.querySelectorAll('[data-period]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-period') === p ? 'true' : 'false'); });
        document.querySelectorAll('[data-month][data-year]').forEach(function (el) { el.textContent = el.getAttribute('data-' + p); });
        document.querySelectorAll('input[name=period]').forEach(function (i) { i.value = p; });
        document.querySelectorAll('[data-save]').forEach(function (el) { el.hidden = p !== 'year'; });
      });
    });
    document.querySelectorAll('.drop').forEach(function (d) {
      ['dragenter', 'dragover'].forEach(function (t) { d.addEventListener(t, function () { d.classList.add('over'); }); });
      ['dragleave', 'drop'].forEach(function (t) { d.addEventListener(t, function () { d.classList.remove('over'); }); });
    });
  });
})();

// Files and text handed over by the Agints browser extension. The extension's helper on this site posts the file
// into this page; nothing goes through a server. Tools can listen for "agints-file" and call preventDefault();
// otherwise the file is put into the tool's own file picker.
(() => {
  const toPicker = (file) => {
    const ev = new CustomEvent('agints-file', { detail: file, cancelable: true });
    window.dispatchEvent(ev); if (ev.defaultPrevented) return;
    const input = document.querySelector('[data-pick] input[type=file], .drop input[type=file], input[type=file]');
    if (!input) return;
    try { const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
  };
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.type !== 'agints-ext-file' || !(e.data.file instanceof Blob)) return;
    const go = () => setTimeout(() => toPicker(e.data.file), 150);
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    window.postMessage({ type: 'agints-ext-ack' }, location.origin);
  });
  // Text or a link from the extension: #agints-text=...
  const m = location.hash.match(/^#agints-text=(.*)$/);
  if (m) {
    let text = ''; try { text = decodeURIComponent(m[1]).slice(0, 5000); } catch (e) {}
    history.replaceState(null, '', location.pathname + location.search);
    const fill = () => {
      const isUrl = /^https?:\/\/\S+$/.test(text);
      let el = isUrl && document.querySelector('[data-f="url"]');
      if (!el) { const tb = document.querySelector('[data-tabs] [data-t="text"]'); if (tb) tb.click(); el = document.querySelector('[data-f="text"], [data-text], textarea'); }
      if (!el) return; el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); el.focus();
    };
    if (document.readyState === 'complete') setTimeout(fill, 150); else window.addEventListener('load', () => setTimeout(fill, 150), { once: true });
  }
})();

// Dark / light mode switch (dark is the default). Saved on this device only.
document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('agints.theme', next); } catch (e) {}
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', next === 'dark' ? '#0f0e15' : '#f7f4ee');
}));

// Accessibility panel, keyboard shortcuts and tool search.
(() => {
  const h = document.documentElement, KEY = 'agints.a11y';
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const guide = document.querySelector('.a11y-guide');
  const apply = () => {
    [1, 2, 3].forEach(n => h.classList.toggle('a11y-size-' + n, st.size === n));
    ['contrast', 'links', 'readable', 'still', 'focus', 'guide'].forEach(k => h.classList.toggle('a11y-' + k, !!st[k]));
    document.querySelectorAll('[data-a11y]').forEach(b => b.setAttribute('aria-pressed', String(!!st[b.dataset.a11y])));
    document.querySelectorAll('[data-a11y-size]').forEach(b => b.setAttribute('aria-pressed', String((st.size || 0) === +b.dataset.a11ySize)));
    if (guide) guide.hidden = !st.guide;
  };
  document.querySelectorAll('[data-a11y]').forEach(b => b.addEventListener('click', () => { st[b.dataset.a11y] = !st[b.dataset.a11y]; save(); apply(); }));
  document.querySelectorAll('[data-a11y-size]').forEach(b => b.addEventListener('click', () => { st.size = +b.dataset.a11ySize; save(); apply(); }));
  const reset = document.querySelector('[data-a11y-reset]'); if (reset) reset.addEventListener('click', () => { st = {}; save(); apply(); });
  window.addEventListener('pointermove', (e) => { if (st.guide && guide) guide.style.top = e.clientY + 'px'; }, { passive: true });
  apply();

  // Dialogs: focus moves in, Tab stays inside, Esc closes and returns focus.
  let last = null;
  const focusables = (el) => [...el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => !x.closest('[hidden]'));
  const open = (id) => { const d = document.getElementById(id); if (!d) return; last = document.activeElement; d.hidden = false; const f = focusables(d); (f[1] || f[0] || d.querySelector('.a11y-box')).focus(); };
  const close = (d) => { d.hidden = true; if (last && last.focus) last.focus(); };
  document.querySelectorAll('[data-a11y-open]').forEach(b => b.addEventListener('click', () => open('a11y')));
  document.querySelectorAll('[data-a11y-close],[data-keys-close]').forEach(b => b.addEventListener('click', () => close(b.closest('.a11y-panel'))));
  document.querySelectorAll('.a11y-panel').forEach(d => {
    d.addEventListener('click', (e) => { if (e.target === d) close(d); });
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(d); return; }
      if (e.key !== 'Tab') return;
      const f = focusables(d); if (!f.length) return; const first = f[0], lastF = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastF.focus(); } else if (!e.shiftKey && document.activeElement === lastF) { e.preventDefault(); first.focus(); }
    });
  });

  // Tool search on the home page.
  const q = document.querySelector('[data-toolq]');
  if (q) q.addEventListener('input', () => {
    const s = q.value.trim().toLowerCase(); let n = 0;
    document.querySelectorAll('[data-filter]').forEach(x => x.setAttribute('aria-pressed', String(x.getAttribute('data-filter') === '')));
    document.querySelectorAll('.tcard[data-group]').forEach(c => { const hit = s ? !c.classList.contains('tmore') && c.textContent.toLowerCase().includes(s) : !c.hasAttribute('data-extra'); c.hidden = !hit; if (hit) { if (s) n++; c.classList.add('in'); } });
    const out = document.querySelector('[data-toolq-n]'); if (out) out.textContent = s ? n + (n === 1 ? ' tool found' : ' tools found') : '';
    const all = document.querySelector('[data-toolq-all]'), lk = document.querySelector('[data-toolq-link]');
    if (all && lk) { all.hidden = !s; lk.href = lk.href.split('?')[0] + (s ? '?q=' + encodeURIComponent(q.value.trim()) : ''); }
    if (window.__agMore) window.__agMore(s ? null : '');
  });

  // Home tool list: "Load more" in the All tab, and a link to the full tools page or category page.
  const bar = document.querySelector('[data-morebar]'), grid = document.querySelector('.v3tools .tgrid');
  if (bar && grid) {
    const btn = bar.querySelector('[data-loadmore]'), see = bar.querySelector('[data-seeall]');
    // mix the categories so each "Load more" shows a variety of tools
    const extras = [...grid.querySelectorAll('.tcard[data-extra]:not(.tmore)')], byG = {};
    extras.forEach((c) => { (byG[c.dataset.group] = byG[c.dataset.group] || []).push(c); });
    const mixed = []; let left = true; for (let i = 0; left; i++) { left = false; for (const k in byG) if (byG[k][i]) { mixed.push(byG[k][i]); left = true; } }
    mixed.forEach((c) => grid.append(c)); grid.querySelectorAll('.tcard.tmore').forEach((c) => grid.append(c));
    const STEP = 12; let shown = 0, cur = '';
    const paint = () => {
      const allTab = cur === '';
      btn.hidden = !allTab || shown >= mixed.length;
      see.querySelector('[data-l-all]').hidden = !allTab; see.querySelector('[data-l-cat]').hidden = allTab;
      see.href = allTab ? see.dataset.base : see.dataset.base + '/c/' + cur;
    };
    btn.addEventListener('click', () => {
      // fill the last row: round up to the number of columns on this screen
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length || 1, vis = grid.querySelectorAll('.tcard:not([hidden])').length;
      const step = STEP + ((cols - ((vis + STEP) % cols)) % cols);
      const next = mixed.slice(shown, shown + step); shown += next.length;
      next.forEach((c) => { c.hidden = false; c.classList.add('in'); });
      if (next[0]) next[0].focus({ preventScroll: true });
      paint();
    });
    window.__agMore = (g) => {
      if (g === null) { bar.hidden = true; return; }
      bar.hidden = false; cur = g;
      if (g === '') { shown = 0; } // the All tab starts again from the main tools
      if (g === 'access') { see.href = see.dataset.base; see.querySelector('[data-l-all]').hidden = false; see.querySelector('[data-l-cat]').hidden = true; btn.hidden = true; return; }
      paint();
    };
    paint();
  }

  // Shortcuts. Ignored while typing in a field.
  let g = 0;
  document.addEventListener('keydown', (e) => {
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyA')) { e.preventDefault(); const d = document.getElementById('a11y'); if (d && !d.hidden) close(d); else open('a11y'); return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyT')) { e.preventDefault(); const b = document.querySelector('[data-theme-toggle]'); if (b) b.click(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('.gamebox:focus, .gamebox :focus')) return; // games use their own keys
    if (e.key === '?') { e.preventDefault(); open('keys'); return; }
    if (e.key === '/') { e.preventDefault(); if (window.agintsSearch) window.agintsSearch(); else if (q) { q.focus(); q.select(); } else location.href = '/tools'; return; }
    if (e.key === 'g') { g = Date.now(); return; }
    if (Date.now() - g < 1200) {
      const to = { h: '/', t: '/#tools', g: '/games', p: '/pricing', a: '/account' }[e.key]; g = 0;
      if (to) { e.preventDefault(); location.href = to; }
    }
  });
  if (location.hash === '#tools' && q) setTimeout(() => q.focus({ preventScroll: true }), 300);
})();

// Copy buttons (invite link).
document.querySelectorAll('[data-copy-btn]').forEach((b) => b.addEventListener('click', async () => {
  const src = b.closest('.panel, .row, form, div').querySelector('[data-copy-src]') || document.querySelector('[data-copy-src]'); if (!src) return;
  try { await navigator.clipboard.writeText(src.value); b.textContent = 'Copied'; } catch (e) { src.select(); }
}));

// Admin area: collapsible sidebar on desktop, slide-in menu and bottom tabs on phones.
(() => {
  const adm = document.querySelector('.adm'); if (!adm) return;
  const side = adm.querySelector('.adm-side'), scrim = adm.querySelector('.adm-scrim');
  const openers = adm.querySelectorAll('[data-adm-open]');
  let last = null;
  const setOpen = (on) => {
    adm.classList.toggle('open', on); if (scrim) scrim.hidden = !on;
    openers.forEach(b => b.setAttribute('aria-expanded', on ? 'true' : 'false'));
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) { last = document.activeElement; const f = side.querySelector('.adm-nav a.on') || side.querySelector('a'); if (f) f.focus(); }
    else if (last) last.focus();
  };
  openers.forEach(b => b.addEventListener('click', () => setOpen(true)));
  adm.querySelectorAll('[data-adm-close]').forEach(b => b.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && adm.classList.contains('open')) setOpen(false); });
  matchMedia('(min-width:961px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
  const mini = adm.querySelector('[data-adm-mini]');
  if (mini) mini.addEventListener('click', () => {
    const on = !document.documentElement.classList.contains('adm-mini');
    document.documentElement.classList.toggle('adm-mini', on);
    mini.title = on ? 'Expand menu' : 'Collapse menu';
    try { localStorage.setItem('agints.admmini', on ? '1' : ''); } catch (e) {}
  });
})();
