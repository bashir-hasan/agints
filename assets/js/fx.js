// Small touches for dashboards: numbers count up when they come into view, and chart bars show their values on hover.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
  // Count up: works on any element with class "v" inside a .kpi, keeping its prefix, suffix and number format.
  const nums = [...document.querySelectorAll('.kpi .v')];
  if (!still && nums.length && 'IntersectionObserver' in window) {
    const run = (el) => {
      const txt = el.textContent, m = txt.match(/^(\D*?)(-?[\d,.]+)(.*)$/s); if (!m) return;
      const raw = m[2], dec = (raw.split('.')[1] || '').length, target = parseFloat(raw.replace(/,/g, '')); if (!isFinite(target) || target === 0) return;
      const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }), t0 = performance.now(), D = 900;
      const step = (t) => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = m[1] + fmt(target * e) + m[3]; if (k < 1) requestAnimationFrame(step); else el.textContent = txt; };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }));
    nums.forEach(n => io.observe(n));
  }
  // Chart tooltips
  document.querySelectorAll('.vchart').forEach((ch) => {
    const tip = document.createElement('span'); tip.className = 'vtip'; tip.hidden = true; ch.append(tip);
    ch.querySelectorAll('.vcol').forEach((c) => { if (c.title) { c.dataset.tip = c.title; c.removeAttribute('title'); } });
    ch.addEventListener('pointerover', (e) => {
      const c = e.target.closest('.vcol'); if (!c || !c.dataset.tip) return;
      tip.textContent = c.dataset.tip; tip.hidden = false;
      const r = ch.getBoundingClientRect(), b = c.getBoundingClientRect();
      tip.style.left = Math.min(r.width - 70, Math.max(70, b.left - r.left + b.width / 2)) + 'px';
    });
    ch.addEventListener('pointerleave', () => { tip.hidden = true; });
  });
})();

// Back to top: appears after scrolling down a screen and a half, shows how far down the page you are, and glides up.
(() => {
  const b = document.querySelector('[data-totop]'); if (!b) return;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
  let on = false, tick = false;
  const upd = () => {
    tick = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight, show = y > innerHeight * 1.5;
    if (show !== on) { on = show; b.classList.toggle('on', on); b.tabIndex = on ? 0 : -1; b.setAttribute('aria-hidden', on ? 'false' : 'true'); }
    b.style.setProperty('--p', max > 0 ? Math.min(100, y / max * 100).toFixed(1) : 0);
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('resize', upd, { passive: true });
  b.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' });
    const t = document.querySelector('main h1, h1, a.brand, .brand'); // move keyboard focus to the top too
    const skip = document.querySelector('a[href="#main"], .skip');
    (skip || t)?.focus?.({ preventScroll: true });
  });
  upd();
})();
