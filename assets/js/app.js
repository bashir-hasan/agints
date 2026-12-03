// Agints: shared page behaviour. No inline scripts (CSP: script-src 'self').
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // Anonymous usage count: when a task finishes, send only the tool's name. Never file names or content.
  let lastUse = 0;
  const used = () => {
    const now = Date.now(); if (now - lastUse < 3000) return; lastUse = now;
    const slug = location.pathname.replace(/^\/|\/$/g, ''); if (!slug || !navigator.sendBeacon) return;
    try { navigator.sendBeacon('/api/used', new Blob([JSON.stringify({ t: slug })], { type: 'application/json' })); } catch (e) {}
  };
  window.agintsUsed = used;
  const nativeClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download && /^blob:/.test(this.href)) used(); return nativeClick.call(this); };
  document.addEventListener('click', (ev) => { const a = ev.target.closest && ev.target.closest('a[download]'); if (a && /^blob:/.test(a.href)) used(); }, true);

  // Service worker for offline use and installing as an app
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

  // Install button (Android/desktop). iPhone gets instructions instead.
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); deferred = ev; $$('[data-install]').forEach(b => b.hidden = false); });
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (isIOS && !standalone) $$('[data-install]').forEach(b => b.hidden = false);
  document.addEventListener('click', async (ev) => {
    const t = ev.target.closest('[data-install]');
    if (!t) return;
    ev.preventDefault();
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $$('[data-install]').forEach(b => b.hidden = true); }
    else if (isIOS) alert('To install Agints: tap the Share button at the bottom of Safari, then "Add to Home Screen".');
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
