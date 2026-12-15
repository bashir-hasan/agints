// Site-wide helpers: the search sheet, tool history, the star and share buttons on tool pages,
// and handing a file from the home page to a tool. Everything is kept in this browser only.
(function () {
  'use strict';
  var L = document.documentElement.lang || 'en';
  var LP = /^(es|fr|de|hi|bn|ar|zh|ja)$/.test(L) ? '/' + L : '';
  var get = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var tr = function (s) { return (window.agintsT && window.agintsT(s)) || s; };
  var idx = null;
  window.agintsIndex = function () { return idx || (idx = fetch('/tools/index.json?l=' + L + '&v=' + (document.documentElement.dataset.v || '')).then(function (r) { return r.json(); }).catch(function () { return []; })); };
  window.agintsHref = function (s) { return s.charAt(0) === '/' ? LP + s : LP + '/tools/' + s; };
  var GLYPH = { text: 'Aa', utilities: '±', security: '🔒', developer: '</>', data: '▦', images: '▣', pdf: '¶', design: '◐', business: '₿', social: '#', media: '▶', files: '⇩', main: '★' };
  window.agintsIcon = function (t, small) {
    var s = document.createElement('span'); s.className = 'ah-ic' + (small ? ' sm' : '') + ' g-' + (t[5] || t[3]);
    if (t[4]) { s.innerHTML = '<svg width="' + (small ? 18 : 24) + '" height="' + (small ? 18 : 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path></path></svg>'; s.querySelector('path').setAttribute('d', t[4]); }
    else { s.textContent = GLYPH[t[3]] || '•'; s.setAttribute('aria-hidden', 'true'); }
    return s;
  };

  /* ---------- Tool history and star/share on tool pages ---------- */
  var tool = document.body.dataset.tool;
  if (tool) {
    var h = get('agints.hist', []).filter(function (x) { return x && x.s !== tool; });
    h.unshift({ s: tool, t: Date.now() }); set('agints.hist', h.slice(0, 20));
    var h1 = document.querySelector('main h1, h1');
    if (h1 && !document.querySelector('[data-fav]')) {
      var fav = document.createElement('button'); fav.type = 'button'; fav.className = 'favbtn'; fav.dataset.fav = tool;
      var paint = function () { var on = get('agints.fav', []).indexOf(tool) >= 0; fav.textContent = on ? '★' : '☆'; fav.setAttribute('aria-pressed', on); };
      fav.setAttribute('aria-label', tr('Add to favourites')); fav.title = tr('Add to favourites');
      fav.addEventListener('click', function () { var f = get('agints.fav', []); f = f.indexOf(tool) >= 0 ? f.filter(function (x) { return x !== tool; }) : [tool].concat(f); set('agints.fav', f.slice(0, 40)); paint(); });
      paint();
      var wrap = document.createElement('div'); wrap.className = 'kit-head'; h1.parentNode.insertBefore(wrap, h1); wrap.append(h1, fav);
    }
    var head = document.querySelector('.kit-head');
    if (head && !head.querySelector('[data-share]')) {
      var sh = document.createElement('button'); sh.type = 'button'; sh.className = 'favbtn'; sh.dataset.share = '';
      sh.setAttribute('aria-label', tr('Share this tool')); sh.title = tr('Share this tool');
      sh.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7M16 6l-4-4-4 4M12 2v14"/></svg>';
      sh.addEventListener('click', function () {
        var data = { title: document.title, url: location.href };
        if (navigator.share) navigator.share(data).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { sh.classList.add('ok'); sh.title = tr('Link copied'); setTimeout(function () { sh.classList.remove('ok'); }, 1500); });
      });
      head.append(sh);
    }
  }

  /* ---------- A file handed over from the home page ---------- */
  function idb(fn) { try { var r = indexedDB.open('agints', 1); r.onupgradeneeded = function () { r.result.createObjectStore('handoff'); }; r.onsuccess = function () { fn(r.result); }; } catch (e) {} }
  window.agintsHandoff = function (file, url) {
    idb(function (db) { var tx = db.transaction('handoff', 'readwrite'); tx.objectStore('handoff').put({ file: file, t: Date.now() }, 'f'); tx.oncomplete = function () { location.href = url; }; tx.onerror = function () { location.href = url; }; });
  };
  if (tool) idb(function (db) {
    if (!db.objectStoreNames.contains('handoff')) return;
    var tx = db.transaction('handoff', 'readwrite'), st = tx.objectStore('handoff'), g = st.get('f');
    g.onsuccess = function () {
      var v = g.result; st.delete('f');
      if (!v || !v.file || Date.now() - v.t > 5 * 60000) return;
      var give = function () {
        setTimeout(function () {
          var ev = new CustomEvent('agints-file', { detail: v.file, cancelable: true }); window.dispatchEvent(ev); if (ev.defaultPrevented) return;
          var input = document.querySelector('[data-kit] input[type=file], [data-pick] input[type=file], .drop input[type=file], input[type=file]'); if (!input) return;
          try { var dt = new DataTransfer(); dt.items.add(v.file); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
        }, 300);
      };
      if (document.readyState === 'complete') give(); else window.addEventListener('load', give, { once: true });
    };
  });

  /* ---------- Search sheet ---------- */
  var sheet = null, input, list, chipsBox, countEl, cat = '', last = null;
  var CATS = [['', 'All'], ['pdf', 'PDF'], ['images', 'Images'], ['text', 'Text'], ['utilities', 'Calculators & utilities'], ['security', 'Privacy & security'], ['developer', 'Developer'], ['data', 'Data'], ['main', 'More']];
  var norm = function (s) { return String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, ''); };
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function build() {
    sheet = el('div', 'ssheet'); sheet.hidden = true;
    var shade = el('div', 'ssheet-shade'); shade.addEventListener('click', close);
    var box = el('section', 'ssheet-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', tr('Search tools'));
    var grip = el('div', 'ssheet-grip'); grip.setAttribute('aria-hidden', 'true');
    var lab = el('label', 'ssheet-q');
    lab.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    var sr = el('span', 'sr', tr('Search tools')); input = el('input'); input.type = 'search'; input.autocomplete = 'off'; input.placeholder = tr('Search tools…');
    var esc = el('button', 'ssheet-x', tr('Close')); esc.type = 'button'; esc.addEventListener('click', close);
    lab.append(sr, input);
    var top = el('div', 'ssheet-top'); top.append(lab, esc);
    chipsBox = el('div', 'ssheet-chips'); chipsBox.setAttribute('role', 'group'); chipsBox.setAttribute('aria-label', tr('Filter tools'));
    CATS.forEach(function (c) { var b = el('button', '', tr(c[1])); b.type = 'button'; b.dataset.c = c[0]; b.setAttribute('aria-pressed', c[0] === '' ? 'true' : 'false'); b.addEventListener('click', function () { cat = c[0]; chipsBox.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); render(); }); chipsBox.append(b); });
    countEl = el('h2', 'ssheet-n'); countEl.setAttribute('aria-live', 'polite');
    list = el('div', 'ssheet-list');
    var foot = el('p', 'ssheet-foot'); var a = el('a', '', tr('See all tools')); a.href = LP + '/tools'; foot.append(a);
    // The chips row scrolls sideways: mouse wheel, drag with the mouse, or the arrow buttons at each end.
    var cw = el('div', 'ssheet-cw'), prev = el('button', 'ssheet-arr l', '‹'), next = el('button', 'ssheet-arr r', '›');
    prev.type = next.type = 'button'; prev.tabIndex = next.tabIndex = -1; prev.setAttribute('aria-hidden', 'true'); next.setAttribute('aria-hidden', 'true');
    cw.append(prev, chipsBox, next);
    var edges = function () { var max = chipsBox.scrollWidth - chipsBox.clientWidth; cw.classList.toggle('at-start', chipsBox.scrollLeft <= 2); cw.classList.toggle('at-end', chipsBox.scrollLeft >= max - 2); cw.classList.toggle('fits', max <= 2); };
    var step = function (d) { chipsBox.scrollBy({ left: d * Math.max(160, chipsBox.clientWidth * .7), behavior: 'smooth' }); };
    prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
    chipsBox.addEventListener('scroll', edges, { passive: true }); window.addEventListener('resize', edges);
    chipsBox.addEventListener('wheel', function (e) { if (chipsBox.scrollWidth <= chipsBox.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); chipsBox.scrollLeft += e.deltaY; }, { passive: false });
    var drag = null;
    chipsBox.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = { x: e.clientX, left: chipsBox.scrollLeft, moved: false, id: e.pointerId }; });
    chipsBox.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; chipsBox.classList.add('dragging'); try { chipsBox.setPointerCapture(drag.id); } catch (x) {} } if (drag.moved) chipsBox.scrollLeft = drag.left - dx; });
    var justDragged = false;
    var endDrag = function () { if (drag && drag.moved) { chipsBox.classList.remove('dragging'); justDragged = true; setTimeout(function () { justDragged = false; }, 60); } drag = null; };
    chipsBox.addEventListener('click', function (e) { if (justDragged) { e.stopPropagation(); e.preventDefault(); } }, true);
    chipsBox.addEventListener('pointerup', endDrag); chipsBox.addEventListener('pointercancel', function () { chipsBox.classList.remove('dragging'); drag = null; });
    chipsBox.addEventListener('lostpointercapture', endDrag);
    chipsBox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }); });
    window.__agChipEdges = edges;
    box.append(grip, top, cw, countEl, list, foot); sheet.append(shade, box); document.body.append(sheet);
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      var items = [].slice.call(list.querySelectorAll('a')), i = items.indexOf(document.activeElement);
      if (e.key === 'Enter') { var f = list.querySelector('a'); if (f) { remember(); location.href = f.href; } }
      if (e.key === 'ArrowDown' && items[0]) { e.preventDefault(); items[0].focus(); }
    });
    list.addEventListener('keydown', function (e) {
      var items = [].slice.call(list.querySelectorAll('a')), i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && items[i + 1]) { e.preventDefault(); items[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || input).focus(); }
    });
    sheet.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); if (e.key === 'Tab') { var f = [].slice.call(box.querySelectorAll('input,button,a')).filter(function (x) { return x.offsetParent; }); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });
  }
  function remember() { var v = input.value.trim(); if (!v) return; var r = get('agints.searches', []).filter(function (x) { return x !== v; }); r.unshift(v); set('agints.searches', r.slice(0, 6)); }
  function row(t, terms) {
    var a = el('a', 'ssheet-item'); a.href = window.agintsHref(t[0]); a.addEventListener('click', remember);
    var txt = el('span', 'ssheet-t'), b = el('b'), d = el('span');
    b.textContent = t[1]; d.textContent = t[2]; txt.append(b, d);
    a.append(window.agintsIcon(t, true), txt); return a;
  }
  function render() {
    window.agintsIndex().then(function (all) {
      var v = norm(input.value.trim()), terms = v ? v.split(/\s+/) : [];
      var pool = all.filter(function (t) { return !cat || t[3] === cat; });
      var res;
      if (!terms.length) {
        var hist = get('agints.hist', []).map(function (x) { return x.s; }), favs = get('agints.fav', []), by = {};
        all.forEach(function (t) { by[t[0].replace(/^\//, '/')] = t; });
        var pick = favs.concat(hist).filter(function (s, i, arr) { return by[s] && arr.indexOf(s) === i; }).map(function (s) { return by[s]; }).filter(function (t) { return !cat || t[3] === cat; });
        res = (pick.length ? pick : pool.filter(function (t) { return t[0].charAt(0) === '/' || cat; })).slice(0, 12);
        countEl.textContent = pick.length ? tr('Your tools') : tr('Popular tools');
      } else {
        res = pool.map(function (t) { var n = norm(t[1]), d = norm(t[2]), s = norm(t[0]), sc = 0; for (var i = 0; i < terms.length; i++) { var w = terms[i]; if (n.indexOf(w) === 0) sc += 5; else if (n.indexOf(w) >= 0) sc += 3; else if (s.indexOf(w) >= 0) sc += 2; else if (d.indexOf(w) >= 0) sc += 1; else return [t, 0]; } return [t, sc + (t[0].charAt(0) === '/' ? 0.5 : 0)]; })
          .filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 30).map(function (x) { return x[0]; });
        countEl.textContent = res.length + ' ' + tr(res.length === 1 ? 'tool' : 'tools');
      }
      list.replaceChildren.apply(list, res.map(function (t) { return row(t, terms); }));
      if (!terms.length) {
        var rs = get('agints.searches', []);
        if (rs.length) {
          var h = el('h2', 'ssheet-n', tr('Recent searches')), box = el('div', 'ssheet-recent');
          rs.forEach(function (q) { var b = el('button', '', q); b.type = 'button'; b.addEventListener('click', function () { input.value = q; render(); input.focus(); }); box.append(b); });
          list.append(h, box);
        }
      } else if (!res.length) list.append(el('p', 'muted', tr('Nothing found.')));
    });
  }
  function open() {
    if (!sheet) build();
    last = document.activeElement; sheet.hidden = false; if (window.__agChipEdges) requestAnimationFrame(window.__agChipEdges); document.documentElement.classList.add('ssheet-open');
    input.value = ''; render(); setTimeout(function () { input.focus(); }, 30);
  }
  function close() { if (!sheet) return; sheet.hidden = true; document.documentElement.classList.remove('ssheet-open'); if (last && last.focus) last.focus(); }
  window.agintsSearch = open;
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-search-open]'); if (b) { e.preventDefault(); open(); } });
})();
