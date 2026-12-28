// Live visitor counter. This browser keeps a random ID in its own storage; the server stores only a salted hash
// of it. We ping once the page has been visible for a few seconds, then every 20 seconds while it stays open, so the numbers update by themselves.
(function () {
  var lang = document.documentElement.lang || 'en', nf;
  try { nf = new Intl.NumberFormat(lang); } catch (e) { nf = { format: String }; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var id = get('agints.vid');
  if (!/^[a-f0-9]{32}$/.test(id || '')) {
    var b = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(b);
    id = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); set('agints.vid', id);
  }
  // Automated browsers and people who said no to counting are not counted (they still see the numbers).
  var count = !navigator.webdriver && get('agints.analytics') !== 'no';
  var last = 0, timer = 0;
  function show(j) {
    if (!j || j.off) return;
    document.querySelectorAll('[data-live-online]').forEach(function (el) { var v = nf.format(j.online); if (el.textContent !== v) { el.textContent = v; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
    if (j.day != null) document.querySelectorAll('[data-live-day]').forEach(function (el) { el.textContent = nf.format(j.day); });
    document.querySelectorAll('[data-live-total]').forEach(function (el) { el.textContent = nf.format(j.total); });
    if (j.chat != null) {
      document.querySelectorAll('[data-chat-online]').forEach(function (el) { var v = nf.format(j.chat); if (el.textContent !== v) { el.textContent = v; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
      document.querySelectorAll('[data-chat-online-wrap]').forEach(function (el) { el.hidden = !(j.chat > 0); });
    }
  }
  function ping() {
    clearTimeout(timer);
    if (document.hidden) return;
    last = Date.now();
    fetch('/api/live', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ id: id, count: count }) })
      .then(function (r) { return r.json(); }).then(show).catch(function () {});
    timer = setTimeout(ping, 20000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - last > 10000) { clearTimeout(timer); timer = setTimeout(ping, 1500); } });
  timer = setTimeout(ping, 3000);

  // Blog post views: counted once the post has been on screen for 5 seconds (once per browser per post per day).
  var pv = document.querySelector('[data-post-views]');
  if (pv && count) {
    var shown = 0, sent = false, tick = null;
    var step = function () {
      if (sent) return;
      if (!document.hidden) shown += 1;
      if (shown >= 5) {
        sent = true; clearInterval(tick);
        fetch('/api/view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ slug: pv.dataset.postViews, id: id }) })
          .then(function (r) { return r.json(); }).then(function (j) { if (j && j.views != null) { var n = pv.querySelector('[data-pv-n]'); if (n) n.textContent = nf.format(j.views); } }).catch(function () {});
      }
    };
    tick = setInterval(step, 1000);
  }
})();
