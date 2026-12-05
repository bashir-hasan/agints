// Admin → Settings → Payments: Polar connection test, product picker and webhook setup.
(function () {
  var box = document.querySelector('[data-polar]'); if (!box) return;
  var out = box.querySelector('[data-polar-out]'), list = box.querySelector('[data-polar-list]'), csrf = box.querySelector('[data-csrf]').value;
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  box.querySelectorAll('[data-polar-do]').forEach(function (b) {
    b.addEventListener('click', function () {
      var what = b.getAttribute('data-polar-do'); b.disabled = true; out.textContent = 'Working…'; list.replaceChildren();
      fetch('/admin/polar', { method: 'POST', credentials: 'same-origin', body: new URLSearchParams({ do: what, _csrf: csrf }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          var j = res.j; b.disabled = false;
          if (!res.ok) { out.textContent = j.error || 'Something went wrong.'; return; }
          if (what === 'products') {
            out.textContent = j.items.length ? 'Pick a product for each field (it fills the box above), then Save.' : 'No products found in Polar.';
            var fields = document.querySelectorAll('input[data-product]');
            fields.forEach(function (f) {
              if (!j.items.length) return;
              var sel = el('select'); sel.setAttribute('aria-label', 'Choose a Polar product for ' + (f.labels[0] ? f.labels[0].textContent : f.name));
              sel.append(new Option('Choose from Polar…', ''));
              j.items.forEach(function (p) { sel.append(new Option(p.name + (p.interval ? ' (' + p.interval + ')' : '') + (p.price ? ' · ' + p.price : '') + ' · ' + p.id.slice(0, 8) + '…', p.id, false, p.id === f.value)); });
              sel.addEventListener('change', function () { if (sel.value) f.value = sel.value; });
              var old = f.parentNode.querySelector('select'); if (old) old.remove(); sel.style.marginTop = '6px'; f.after(sel);
            });
          } else if (what === 'webhooks') {
            var ours = j.items.filter(function (w) { return w.ours; });
            out.textContent = ours.length ? 'Your webhook is set up in Polar.' : 'No webhook points to this site yet. Press "Create webhook".';
            j.items.forEach(function (w) { list.append(el('p', (w.ours ? '✓ ' : '') + w.url + ' · ' + w.events + ' events' + (w.enabled ? '' : ' · turned off'), 'small')); });
          } else out.textContent = j.message || 'Done.';
        }).catch(function () { b.disabled = false; out.textContent = 'Network error. Try again.'; });
    });
  });
})();

// Admin → Blog: address from the title, and confirm before deleting.
(function () {
  var t = document.querySelector('[data-title]'), s = document.querySelector('[data-slug]'), show = document.querySelector('[data-slug-show]');
  if (t && s && !s.readOnly) {
    var touched = s.value !== '';
    s.addEventListener('input', function () { touched = true; show.textContent = s.value || '…'; });
    t.addEventListener('input', function () { if (touched) return; s.value = t.value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80); show.textContent = s.value || '…'; });
  }
  document.querySelectorAll('[data-confirm]').forEach(function (b) { b.addEventListener('click', function (e) { if (!window.confirm(b.getAttribute('data-confirm'))) e.preventDefault(); }); });
})();

// Admin → Settings → Google data: test the connection.
(function () {
  var box = document.querySelector('[data-gtest]'); if (!box) return;
  var out = box.querySelector('[data-gtest-out]'), b = box.querySelector('[data-gtest-go]'), csrf = box.querySelector('[data-csrf]').value;
  b.addEventListener('click', function () {
    b.disabled = true; out.textContent = 'Asking Google…';
    fetch('/admin/google/test', { method: 'POST', credentials: 'same-origin', body: new URLSearchParams({ _csrf: csrf }) })
      .then(function (r) { return r.json(); }).then(function (j) { b.disabled = false; out.textContent = j.message || j.error || 'Done.'; })
      .catch(function () { b.disabled = false; out.textContent = 'Network error. Try again.'; });
  });
})();
