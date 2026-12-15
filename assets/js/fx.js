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
