// Home hero motion: Aggie's eyes follow the pointer, tips change, the search hint types itself,
// and the little tool cards count. Purely decorative; nothing here reads or sends any data.
(() => {
  const root = document.querySelector('[data-aggie]');
  if (!root) return;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
  const tr = (s) => (window.agintsT ? window.agintsT(s) : s);
  const pupils = root.querySelector('[data-pupils]'), brows = root.querySelector('[data-brows]'), mouth = root.querySelector('[data-mouth]');
  const blush = root.querySelectorAll('[data-blush]'), drop = root.querySelector('[data-drop]'), bubble = root.querySelector('[data-bubble]');

  // Eyes and mood follow the pointer
  let raf = 0, last = null;
  function look() {
    raf = 0; if (!last) return;
    const r = drop.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.42;
    const dx = last.clientX - cx, dy = last.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
    pupils.setAttribute('transform', `translate(${(dx / d * 11 * k).toFixed(1)} ${(dy / d * 11 * k).toFixed(1)})`);
    const near = Math.max(0, 1 - d / 420), happy = near > 0.55;
    brows.setAttribute('transform', `translate(0 ${happy ? -8 : 0})`);
    mouth.setAttribute('d', happy ? 'M-36 18 Q0 70 36 18 Z' : 'M-26 24 Q0 52 26 24 Z');
    blush.forEach(b => b.setAttribute('opacity', (0.4 + near * 0.5).toFixed(2)));
    if (!still() && matchMedia('(pointer: fine)').matches) {
      const b = root.getBoundingClientRect(), inside = last.clientX > b.left && last.clientX < b.right && last.clientY > b.top && last.clientY < b.bottom;
      root.style.transform = inside ? `perspective(900px) rotateX(${(-(last.clientY - (b.top + b.height / 2)) / b.height * 8).toFixed(2)}deg) rotateY(${((last.clientX - (b.left + b.width / 2)) / b.width * 8).toFixed(2)}deg)` : '';
    }
  }
  addEventListener('pointermove', (e) => { last = e; if (!raf) raf = requestAnimationFrame(look); }, { passive: true });

  // Tips in the speech bubble
  const tips = [
    'Hi! I’m Aggie. Drop a file on me and I’ll find the right tool.',
    'Psst… nothing you drop here leaves your device.',
    'Press / anywhere to search every tool.',
    'Install Agints and most tools work offline.',
    'No sign-up needed. Just pick a tool and go.'
  ];
  let ti = 0;
  function nextTip() { ti = (ti + 1) % tips.length; bubble.textContent = tr(tips[ti]); bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); }
  drop.addEventListener('pointerenter', () => { drop.classList.remove('squish'); void drop.offsetWidth; drop.classList.add('squish'); });
  if (!still()) setInterval(() => { if (!document.hidden) nextTip(); }, 7000);

  // Search hint types example tool names
  const typer = document.querySelector('[data-typer]');
  if (typer && !still()) {
    const words = (typer.dataset.words || '').split('|').filter(Boolean);
    const q = (w) => `${tr('Try')} “${w}”`;
    let wi = 0, ci = 0, dir = 1, hold = 0;
    setInterval(() => {
      if (document.hidden) return;
      const w = tr(words[wi]);
      if (hold > 0) { hold--; return; }
      ci += dir;
      if (ci >= w.length) { dir = -1; hold = 14; }
      else if (ci <= 0) { dir = 1; wi = (wi + 1) % words.length; hold = 3; }
      typer.textContent = q(w.slice(0, Math.max(0, ci)));
    }, 85);
  }

  // Compress card counts down in step with the squeeze, loan card wobbles
  const shrink = document.querySelector('[data-shrink]'), loan = document.querySelector('[data-loan]');
  if (!still()) {
    const t0 = performance.now();
    const tick = () => {
      if (!document.hidden) {
        const p = ((performance.now() - t0) % 3200) / 3200;
        const f = p < .2 ? 0 : p < .45 ? (p - .2) / .25 : p < .8 ? 1 : 1 - (p - .8) / .2;
        if (shrink) { shrink.textContent = (8.4 - 6.5 * f).toFixed(1) + ' MB'; shrink.classList.toggle('ok', f > .9); }
        if (loan) loan.textContent = '$' + (1240 + Math.round(Math.sin((performance.now() - t0) / 1000) * 60)).toLocaleString('en-US');
      }
      setTimeout(tick, 120);
    };
    tick();
  }
})();

// "New" pill at the top: shows the newest products one after another, each linking to its page.
// It pauses while pointed at or focused, and stops after three rounds so it doesn't move forever.
(() => {
  const pill = document.querySelector('[data-news]'); if (!pill) return;
  const items = [...pill.querySelectorAll('.hx-ni')]; if (items.length < 2) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still')) return;
  let i = 0, shown = 1, hold = false;
  const max = items.length * 3;
  const go = () => {
    if (hold || document.hidden) return;
    const prev = items[i]; i = (i + 1) % items.length; const next = items[i];
    prev.classList.remove('on'); prev.classList.add('out'); prev.setAttribute('aria-hidden', 'true');
    next.classList.remove('out'); next.classList.add('on'); next.removeAttribute('aria-hidden');
    setTimeout(() => prev.classList.remove('out'), 600);
    pill.href = next.dataset.href;
    if (++shown >= max) clearInterval(t);
  };
  const t = setInterval(go, 15000); // one product at a time, a new one every 15 seconds
  ['pointerenter', 'focusin'].forEach((e) => pill.addEventListener(e, () => { hold = true; }));
  ['pointerleave', 'focusout'].forEach((e) => pill.addEventListener(e, () => { hold = false; }));
})();

// Stranger chat card: a soft light follows the pointer.
(() => {
  const c = document.querySelector('[data-hxc]'); if (!c || matchMedia('(pointer: coarse)').matches) return;
  c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
})();
