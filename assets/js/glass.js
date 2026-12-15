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
