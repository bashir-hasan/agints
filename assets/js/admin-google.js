// Admin dashboard: "N on the site now" chip from Google Analytics.
(function () {
  var c = document.querySelector('[data-glive-chip]'); if (!c) return;
  function go() { if (document.hidden) return; fetch('/admin/google/live', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json(); })
    .then(function (j) { c.querySelector('[data-n]').textContent = j.error ? '?' : j.now5; }).catch(function () {}); }
  go(); setInterval(go, 30000);
})();
// Admin → Google data: live visitors from Google Analytics, refreshed every 30 seconds while the tab is visible.
(function () {
  var box = document.querySelector('[data-glive]'); if (!box) return;
  var $ = function (k) { return box.querySelector('[data-g="' + k + '"]'); };
  function list(el, rows) {
    el.replaceChildren();
    if (!rows || !rows.length) { var p = document.createElement('p'); p.className = 'small muted'; p.textContent = 'Nobody right now.'; el.append(p); return; }
    var max = Math.max.apply(null, rows.map(function (r) { return r.m[0]; }).concat([1]));
    rows.forEach(function (r) {
      var row = document.createElement('div'); row.className = 'hbar';
      var l = document.createElement('span'); l.className = 'hl'; l.textContent = r.d[0] && r.d[0] !== '(not set)' ? r.d[0] : 'Unknown'; l.title = l.textContent;
      var t = document.createElement('span'); t.className = 'ht'; var i = document.createElement('i'); i.style.width = Math.round(r.m[0] / max * 100) + '%'; t.append(i);
      var n = document.createElement('span'); n.className = 'hn'; n.textContent = r.m[0];
      row.append(l, t, n); el.append(row);
    });
  }
  function load() {
    if (document.hidden) return;
    fetch('/admin/google/live', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var err = $('err');
      if (j.error) { err.hidden = false; err.textContent = 'Live numbers could not be read: ' + j.error; return; }
      err.hidden = true;
      $('now5').textContent = j.now5; $('now30').textContent = j.now30; $('at').textContent = j.at;
      var m = $('minutes'), max = Math.max.apply(null, j.minutes.concat([1])); m.replaceChildren();
      j.minutes.forEach(function (v, k) { var i = document.createElement('i'); i.style.height = Math.max(3, Math.round(v / max * 100)) + '%'; i.title = (29 - k) + ' min ago: ' + v; m.append(i); });
      list($('pages'), j.pages); list($('countries'), j.countries); list($('devices'), j.devices);
    }).catch(function () {});
  }
  load(); setInterval(load, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
})();
