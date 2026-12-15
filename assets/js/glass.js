// Liquid glass: moves the soft highlight and prism rim to where the pointer is on the hovered control.
// One listener for the whole page, at most one style update per frame.
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const SEL = '.btn,.theme-btn,.hx-search,.hx-pill,.hx-cta,.kcats a,.kchips a,.tab-fab,.menu-btn,.kx-view,.hx-go,.gl';
  let el = null, ev = null, raf = 0;
  const paint = () => {
    raf = 0; if (!el || !ev) return;
    const r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    el.style.setProperty('--mx', x.toFixed(0) + 'px'); el.style.setProperty('--my', y.toFixed(0) + 'px');
    el.style.setProperty('--ga', (Math.atan2(y - r.height / 2, x - r.width / 2) * 57.3).toFixed(0));
  };
  document.addEventListener('pointerover', (e) => { const t = e.target.closest && e.target.closest(SEL); if (t !== el) el = t; }, { passive: true });
  document.addEventListener('pointermove', (e) => { if (!el) return; ev = e; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
})();

// Liquid nav: one glass drop slides to whichever menu link the pointer (or keyboard) is on.
// The leading edge moves first and the trailing edge catches up, so it stretches like a drop of liquid.
(() => {
  const nav = document.querySelector('.top .nav');
  if (!nav) return;
  const wide = matchMedia('(min-width: 861px)');
  const links = () => [...nav.querySelectorAll(':scope > a:not(.btn):not(.navdemo)')];
  const blob = document.createElement('span'); blob.className = 'lq-blob'; blob.setAttribute('aria-hidden', 'true');
  nav.prepend(blob); nav.classList.add('lq');
  let cur = null, timer = 0;
  function go(a, rest) {
    if (!wide.matches || !a) return;
    const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    const L = r.left - n.left, R = n.right - r.right;
    if (cur && cur !== a) {
      const right = r.left > cur.getBoundingClientRect().left;
      blob.style.setProperty('--tl', right ? '.55s' : '.32s');
      blob.style.setProperty('--tr', right ? '.32s' : '.55s');
      blob.classList.add('squish'); clearTimeout(timer); timer = setTimeout(() => blob.classList.remove('squish'), 180);
    } else if (!cur) {
      // first appearance: start as a small drop in the middle of the link, then spread out
      blob.style.setProperty('--tl', '0s'); blob.style.setProperty('--tr', '0s');
      blob.style.setProperty('--l', (L + r.width / 2 - 4) + 'px'); blob.style.setProperty('--r', (R + r.width / 2 - 4) + 'px');
      void blob.offsetWidth;
      blob.style.setProperty('--tl', '.45s'); blob.style.setProperty('--tr', '.45s');
    }
    blob.style.setProperty('--t', (r.top - n.top) + 'px'); blob.style.setProperty('--h', r.height + 'px');
    blob.style.setProperty('--l', L + 'px'); blob.style.setProperty('--r', R + 'px');
    blob.classList.add('on'); blob.classList.toggle('rest', !!rest);
    links().forEach(x => x.classList.toggle('lq-at', x === a));
    cur = a;
  }
  const home = () => nav.querySelector(':scope > a.on:not(.btn)');
  function settle() { const h = home(); if (h) go(h, true); else { blob.classList.remove('on'); links().forEach(x => x.classList.remove('lq-at')); cur = null; } }
  nav.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a && links().includes(a)) go(a); });
  nav.addEventListener('pointermove', (e) => { const b = blob.getBoundingClientRect(); blob.style.setProperty('--mx', (e.clientX - b.left) + 'px'); blob.style.setProperty('--my', (e.clientY - b.top) + 'px'); }, { passive: true });
  nav.addEventListener('pointerleave', settle);
  nav.addEventListener('focusin', (e) => { if (links().includes(e.target)) go(e.target); });
  nav.addEventListener('focusout', () => setTimeout(() => { if (!nav.contains(document.activeElement)) settle(); }, 0));
  addEventListener('resize', () => { if (cur) go(cur, blob.classList.contains('rest')); else settle(); }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle); else settle();
})();

// The same liquid drop for vertical menus: the admin sidebar and the account menu.
(() => {
  function liquidV(nav, itemSel, wideQ) {
    if (!nav) return;
    const wide = matchMedia(wideQ);
    const items = () => [...nav.querySelectorAll(itemSel)];
    const blob = document.createElement('span'); blob.className = 'lq-vblob'; blob.setAttribute('aria-hidden', 'true');
    nav.prepend(blob); nav.classList.add('lqv');
    let cur = null, hovering = false;
    function go(a, rest) {
      if (!wide.matches || !a || a.offsetParent === null) { blob.classList.remove('on'); return; }
      const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect(), st = nav.scrollTop;
      const T = r.top - n.top + st, B = n.height - (r.bottom - n.top) - st;
      if (cur && cur !== a) {
        const down = r.top > cur.getBoundingClientRect().top;
        blob.style.setProperty('--tt', down ? '.55s' : '.3s'); blob.style.setProperty('--tb', down ? '.3s' : '.55s');
      } else if (!cur) {
        blob.style.setProperty('--tt', '0s'); blob.style.setProperty('--tb', '0s');
        blob.style.setProperty('--t', (T + r.height / 2 - 3) + 'px'); blob.style.setProperty('--b', (B + r.height / 2 - 3) + 'px'); void blob.offsetWidth;
        blob.style.setProperty('--tt', '.45s'); blob.style.setProperty('--tb', '.45s');
      }
      blob.style.setProperty('--l', (r.left - n.left) + 'px'); blob.style.setProperty('--r', (n.right - r.right) + 'px');
      blob.style.setProperty('--t', T + 'px'); blob.style.setProperty('--b', B + 'px');
      blob.classList.add('on'); blob.classList.toggle('rest', !!rest); cur = a;
      nav.querySelectorAll('.lq-at').forEach(x => x !== a && x.classList.remove('lq-at')); a.classList.toggle('lq-at', !!rest);
    }
    const home = () => nav.querySelector(itemSel.split(',').map(s => s.trim() + '.on').join(','));
    const settle = () => { const h = home(); if (h) go(h, true); else { blob.classList.remove('on'); cur = null; } };
    nav.addEventListener('pointerover', (e) => { const a = e.target.closest(itemSel); if (a && nav.contains(a)) { hovering = true; go(a); } });
    nav.addEventListener('pointerleave', () => { hovering = false; settle(); });
    nav.addEventListener('pointermove', (e) => { const b = blob.getBoundingClientRect(); blob.style.setProperty('--mx', (e.clientX - b.left) + 'px'); blob.style.setProperty('--my', (e.clientY - b.top) + 'px'); }, { passive: true });
    nav.addEventListener('focusin', (e) => { const a = e.target.closest(itemSel); if (a) go(a); });
    nav.addEventListener('scroll', () => { if (cur) go(cur, !hovering); }, { passive: true });
    const hasOn = (v) => /(^|\s)on(\s|$)/.test(v || '');
    new MutationObserver((ms) => { if (!hovering && ms.some(m => m.target !== blob && hasOn(m.oldValue) !== m.target.classList.contains('on'))) settle(); }).observe(nav, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class'] });
    addEventListener('resize', () => settle(), { passive: true });
    new ResizeObserver(() => { if (cur) go(cur, !hovering); }).observe(nav);
    settle();
  }
  liquidV(document.querySelector('.adm-nav'), 'a', '(min-width: 861px)');
  liquidV(document.querySelector('.shell > .side'), 'a', '(min-width: 861px)');
})();
