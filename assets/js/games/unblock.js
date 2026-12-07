// Unblock: slide cars to free the red car. 40 levels, each checked by a solver for its shortest solution.
export default function unblock(ctx) {
  const N = 6, ROW = 2, TOTAL = 40;
  const COLORS = ['#3d8bff', '#2bb673', '#ffc83d', '#a259ff', '#18c1c9', '#ff6fb5', '#8b5a2b', '#7a8394', '#f08c2e', '#5b6cff', '#3fa58a', '#d05cff'];
  let level, cars, moves, best, won, sel = 0, hist;

  // car: [x, y, len, horizontal]
  function occ(cs, skip = -1) { const g = new Array(36).fill(-1); cs.forEach((c, i) => { if (i === skip) return; for (let k = 0; k < c[2]; k++) g[(c[1] + (c[3] ? 0 : k)) * N + c[0] + (c[3] ? k : 0)] = i; }); return g; }
  function solve(cs, cap = 30000) {
    const enc = (p) => p.join(','), fixed = cs.map((c) => [c[2], c[3]]), start = cs.map((c) => c[3] ? c[0] : c[1]);
    const seen = new Set([enc(start)]); let frontier = [start];
    for (let d = 0; d < 60 && frontier.length; d++) {
      const next = [];
      for (const p of frontier) {
        if (p[0] === N - 2) return d;
        const grid = new Array(36).fill(false);
        p.forEach((v, i) => { const [len, h] = fixed[i]; for (let k = 0; k < len; k++) grid[h ? cs[i][1] * N + v + k : (v + k) * N + cs[i][0]] = true; });
        for (let i = 0; i < p.length; i++) {
          const [len, h] = fixed[i], v = p[i];
          for (const dir of [-1, 1]) {
            for (let s = 1; s < N; s++) {
              const nv = v + dir * s, edge = dir < 0 ? nv : nv + len - 1;
              if (edge < 0 || edge >= N) break;
              const cell = h ? cs[i][1] * N + edge : edge * N + cs[i][0]; if (grid[cell]) break;
              const q = p.slice(); q[i] = nv; const k = enc(q); if (!seen.has(k)) { seen.add(k); next.push(q); if (seen.size > cap) return -1; }
            }
          }
        }
      }
      frontier = next;
    }
    return -1;
  }
  async function gen(n) {
    const want = Math.min(4 + Math.floor(n / 3), 16); let bestP = null, bestM = -1;
    for (let a = 0; a < 260; a++) {
      const r = ctx.rng('unb' + n + ':' + a);
      const cs = [[Math.floor(r() * 3), ROW, 2, true]];
      const count = 7 + Math.floor(r() * 5) + Math.min(3, Math.floor(n / 12));
      for (let t = 0; t < 120 && cs.length < count; t++) {
        const h = r() < .5, len = r() < .25 ? 3 : 2, x = Math.floor(r() * (h ? N - len + 1 : N)), y = Math.floor(r() * (h ? N : N - len + 1));
        if (h && y === ROW) continue;
        const g = occ(cs); let ok = true; for (let k = 0; k < len; k++) if (g[(y + (h ? 0 : k)) * N + x + (h ? k : 0)] >= 0) ok = false;
        if (ok) cs.push([x, y, len, h]);
      }
      const m = solve(cs);
      if (m > bestM) { bestM = m; bestP = cs; }
      if (m >= want) break;
      if (a % 25 === 24) await new Promise((res) => setTimeout(res, 0));
    }
    return { cars: bestP, min: bestM };
  }

  const wrap = document.createElement('div'); wrap.className = 'ub-wrap';
  const board = document.createElement('div'); board.className = 'ub'; wrap.append(board);
  const exit = document.createElement('div'); exit.className = 'ub-exit'; exit.textContent = '➜'; wrap.append(exit);
  const note = document.createElement('p'); note.className = 'small muted'; note.style.margin = '0'; ctx.stage.append(wrap, note);
  let els = [];
  const cache = {};
  async function start(n) {
    level = n; won = false; moves = 0; hist = []; board.replaceChildren(); note.textContent = '…';
    const L = cache[n] || (cache[n] = await gen(n)); if (level !== n) return;
    cars = L.cars.map((c) => c.slice()); best = L.min; sel = 0;
    note.textContent = ctx.str('minMoves', best) + ' · ' + ctx.str('redOut');
    ctx.hud({ level: n, score: 0, scoreLabel: ctx.str('moves') });
    els = cars.map((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ub-car' + (i === 0 ? ' red' : '') + (c[3] ? ' h' : ' v');
      b.style.setProperty('--c', i === 0 ? '#ff3b30' : COLORS[i % COLORS.length]); b.setAttribute('aria-label', (i === 0 ? 'Red car' : 'Car ' + i) + (c[3] ? ', slides left and right' : ', slides up and down'));
      b.addEventListener('focus', () => { sel = i; mark(); }); board.append(b); drag(b, i); return b;
    });
    place(); mark();
  }
  function place() { els.forEach((b, i) => { const [x, y, len, h] = cars[i]; b.style.left = (x / N * 100) + '%'; b.style.top = (y / N * 100) + '%'; b.style.width = ((h ? len : 1) / N * 100) + '%'; b.style.height = ((h ? 1 : len) / N * 100) + '%'; }); }
  function mark() { els.forEach((b, i) => b.classList.toggle('sel', i === sel)); }
  function range(i) { const g = occ(cars, i), [x, y, len, h] = cars[i]; let lo = h ? x : y, hi = lo; while (lo - 1 >= 0 && g[h ? y * N + lo - 1 : (lo - 1) * N + x] < 0) lo--; while (hi + len < N && g[h ? y * N + hi + len : (hi + len) * N + x] < 0) hi++; return [lo, hi]; }
  function setPos(i, v, count = true) {
    const c = cars[i], old = c[3] ? c[0] : c[1]; if (v === old) return;
    if (count) { hist.push([i, old]); moves++; ctx.hud({ score: moves }); ctx.sound.play('move'); }
    if (c[3]) c[0] = v; else c[1] = v; place(); if (i === 0 && cars[0][0] === N - 2) win();
  }
  function win() {
    won = true; els[0].classList.add('out'); const stars = moves <= best ? 3 : moves <= Math.ceil(best * 1.5) ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
    setTimeout(() => ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🚗', title: ctx.str('cleared'), text: ctx.str('solvedIn', moves) + ' · ' + ctx.str('minMoves', best), stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] }), 500);
  }
  function drag(b, i) {
    b.addEventListener('pointerdown', (e) => {
      if (won) return; e.preventDefault(); b.setPointerCapture(e.pointerId); sel = i; mark();
      const rect = board.getBoundingClientRect(), cell = rect.width / N, [lo, hi] = range(i), h = cars[i][3], start = h ? cars[i][0] : cars[i][1], s0 = h ? e.clientX : e.clientY;
      const mv = (ev) => { const d = ((h ? ev.clientX : ev.clientY) - s0) / cell; const v = Math.max(lo, Math.min(hi, start + d)); b.style[h ? 'left' : 'top'] = (v / N * 100) + '%'; };
      const up = (ev) => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); const d = ((h ? ev.clientX : ev.clientY) - s0) / cell; setPos(i, Math.round(Math.max(lo, Math.min(hi, start + d)))); place(); };
      b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  ctx.onKey((e) => {
    if (won || !cars) return;
    if (e.key === 'z' || e.key === 'Z' || e.key === 'u' || e.key === 'U') { const h = hist.pop(); if (h) { moves--; setPos(h[0], h[1], false); ctx.hud({ score: moves }); } return; }
    if (e.key === 'Tab') { e.preventDefault(); sel = (sel + (e.shiftKey ? cars.length - 1 : 1)) % cars.length; els[sel].focus(); mark(); return; }
    const d = ctx.DIR[e.key]; if (!d) return;
    const c = cars[sel], h = c[3]; if (h && (d === 'U' || d === 'D')) return; if (!h && (d === 'L' || d === 'R')) return;
    const [lo, hi] = range(sel), v = (h ? c[0] : c[1]) + (d === 'L' || d === 'U' ? -1 : 1); if (v >= lo && v <= hi) setPos(sel, v); else ctx.sound.play('bad');
  });
  ctx.test = { win: () => { if (cars) { cars[0][0] = N - 2; place(); win(); } } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
}
