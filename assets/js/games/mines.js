// Minesweeper: 15 levels plus the three classic sizes. First click is always safe.
export default function mines(ctx) {
  const LEVELS = Array.from({ length: 15 }, (_, i) => { const w = Math.min(16, 8 + Math.floor(i / 2)), h = Math.min(16, 8 + Math.floor(i / 2)); return [w, h, Math.round(w * h * (.11 + i * .006))]; });
  const CLASSIC = { beginner: [9, 9, 10], intermediate: [16, 16, 40], expert: [30, 16, 99] };
  let W, H, M, grid, open, flag, started, over, cur = [0, 0], t0, timer, mode, level, flags;
  const wrap = document.createElement('div'); wrap.className = 'mn-wrap';
  const board = document.createElement('div'); board.className = 'mn'; wrap.append(board);
  const bar = document.createElement('div'); bar.className = 'gbar';
  const flagBtn = document.createElement('button'); flagBtn.type = 'button'; flagBtn.className = 'btn sm ghost'; flagBtn.setAttribute('aria-pressed', 'false'); flagBtn.textContent = '🚩 ' + ctx.str('flags');
  let flagMode = false; flagBtn.addEventListener('click', () => { flagMode = !flagMode; flagBtn.setAttribute('aria-pressed', flagMode ? 'true' : 'false'); });
  bar.append(flagBtn); ctx.stage.append(bar, wrap);
  let cells = [];
  const nb = (i) => { const x = i % W, y = Math.floor(i / W), out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) out.push(ny * W + nx); } return out; };

  function setup(w, h, m, md, lv) {
    W = w; H = h; M = m; mode = md; level = lv; grid = new Array(W * H).fill(0); open = new Set(); flag = new Set(); started = false; over = false; flags = 0; cur = [Math.floor(W / 2), Math.floor(H / 2)];
    clearInterval(timer); t0 = 0;
    board.style.gridTemplateColumns = `repeat(${W}, 1fr)`; board.style.width = W > 16 ? (W * 30) + 'px' : `min(100%, ${W * 40}px, calc((100dvh - 320px) * ${W / H}))`;
    board.replaceChildren(); cells = [];
    for (let i = 0; i < W * H; i++) { const b = document.createElement('button'); b.type = 'button'; b.className = 'mc'; b.dataset.i = i; b.setAttribute('aria-label', 'Square ' + (i % W + 1) + ', ' + (Math.floor(i / W) + 1)); board.append(b); cells.push(b); }
    ctx.hud({ level: md === 'level' ? lv : null, score: 0, scoreLabel: ctx.str('time'), extra: M, extraLabel: '💣' });
    paint();
  }
  function plant(safe) {
    const banned = new Set([safe, ...nb(safe)]); let n = 0;
    while (n < M) { const i = Math.floor(Math.random() * W * H); if (grid[i] === -1 || banned.has(i)) continue; grid[i] = -1; n++; }
    for (let i = 0; i < W * H; i++) if (grid[i] !== -1) grid[i] = nb(i).filter((j) => grid[j] === -1).length;
    started = true; t0 = Date.now(); timer = setInterval(() => ctx.hud({ score: Math.floor((Date.now() - t0) / 1000) }), 500);
  }
  function reveal(i) {
    if (over || flag.has(i)) return;
    if (!started) plant(i);
    if (open.has(i)) { const n = nb(i); if (grid[i] > 0 && n.filter((j) => flag.has(j)).length === grid[i]) n.forEach((j) => { if (!open.has(j) && !flag.has(j)) reveal(j); }); return; }
    if (grid[i] === -1) return lose(i);
    const st = [i]; while (st.length) { const k = st.pop(); if (open.has(k) || flag.has(k)) continue; open.add(k); if (grid[k] === 0) nb(k).forEach((j) => { if (!open.has(j)) st.push(j); }); }
    ctx.sound.play('click', 1 + Math.min(open.size, 40) / 80); paint();
    if (open.size === W * H - M) win();
  }
  function toggleFlag(i) { if (over || open.has(i)) return; if (flag.has(i)) flag.delete(i); else flag.add(i); ctx.sound.play('move'); ctx.hud({ extra: M - flag.size }); paint(); }
  function lose(i) {
    over = true; clearInterval(timer); ctx.sound.play('boom'); grid.forEach((v, k) => { if (v === -1) open.add(k); }); paint(); cells[i].classList.add('boom');
    setTimeout(() => ctx.overlay({ icon: '💥', title: ctx.str('boom'), buttons: [{ label: ctx.str('retry'), fn: () => again() }, { label: ctx.str('levels'), fn: menu }] }), 700);
  }
  function win() {
    over = true; clearInterval(timer); const secs = Math.floor((Date.now() - t0) / 1000); ctx.sound.play('win'); grid.forEach((v, k) => { if (v === -1) flag.add(k); }); paint();
    let stars = null; if (mode === 'level') { const par = W * H * .55; stars = secs <= par ? 3 : secs <= par * 2 ? 2 : 1; ctx.finishLevel(level, stars, 15); }
    else { const d = ctx.save(); d.times = d.times || {}; if (!d.times[mode] || secs < d.times[mode]) { d.times[mode] = secs; ctx.store(d); } }
    setTimeout(() => ctx.overlay({ icon: '🏁', title: ctx.str('solved'), text: ctx.str('cleanField', secs + 's'), stars, buttons: mode === 'level' && level < 15 ? [{ label: ctx.str('next'), fn: () => setup(...LEVELS[level], 'level', level + 1) }, { label: ctx.str('levels'), fn: menu }] : [{ label: ctx.str('again'), fn: () => again() }, { label: ctx.str('levels'), fn: menu }] }), 500);
  }
  const again = () => mode === 'level' ? setup(...LEVELS[level - 1], 'level', level) : setup(...CLASSIC[mode], mode, null);
  const NUMC = ['', '#3d8bff', '#2bb673', '#ff5b2e', '#7b4dff', '#b23a1a', '#18a3a9', '#16151d', '#7a8394'];
  function paint() {
    cells.forEach((b, i) => {
      const o = open.has(i), f = flag.has(i), v = grid[i];
      b.className = 'mc' + (o ? ' op' : '') + (f && !o ? ' fl' : '') + (i === cur[1] * W + cur[0] && kbd ? ' cur' : '');
      b.textContent = o ? (v === -1 ? '💣' : v || '') : f ? '🚩' : '';
      b.style.color = o && v > 0 ? NUMC[v] : '';
    });
  }
  let kbd = false, lp = null, lpFired = false;
  board.addEventListener('pointerdown', (e) => { const b = e.target.closest('.mc'); if (!b) return; kbd = false; lpFired = false; if (e.pointerType !== 'mouse') lp = setTimeout(() => { lpFired = true; toggleFlag(+b.dataset.i); if (navigator.vibrate) navigator.vibrate(20); }, 420); });
  board.addEventListener('pointerup', () => clearTimeout(lp)); board.addEventListener('pointerleave', () => clearTimeout(lp));
  board.addEventListener('click', (e) => { const b = e.target.closest('.mc'); if (!b || lpFired) return; const i = +b.dataset.i; if (flagMode && !open.has(i)) toggleFlag(i); else reveal(i); });
  board.addEventListener('contextmenu', (e) => { e.preventDefault(); const b = e.target.closest('.mc'); if (b) toggleFlag(+b.dataset.i); });
  ctx.onKey((e) => {
    const d = ctx.DIR[e.key];
    if (d && !(d === 'D' && (e.key === 's' || e.key === 'S') && false)) { kbd = true; cur[0] = Math.max(0, Math.min(W - 1, cur[0] + (d === 'R') - (d === 'L'))); cur[1] = Math.max(0, Math.min(H - 1, cur[1] + (d === 'D') - (d === 'U'))); paint(); cells[cur[1] * W + cur[0]].scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
    if (e.key === ' ' || e.key === 'Enter') { kbd = true; reveal(cur[1] * W + cur[0]); }
    else if (e.key === 'f' || e.key === 'F') { kbd = true; toggleFlag(cur[1] * W + cur[0]); }
  });
  function menu() {
    const d = ctx.save(), opts = document.createElement('div'); opts.className = 'gov-opts';
    Object.entries(CLASSIC).forEach(([k, v]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm ghost'; b.textContent = ctx.str(k) + ' ' + v[0] + '×' + v[1] + (d.times && d.times[k] ? ' · ' + d.times[k] + 's' : ''); b.addEventListener('click', () => { ctx.overlay(null); setup(...v, k, null); }); opts.append(b); });
    ctx.levelPicker(15, d.unlocked || 1, d.stars, (lv) => setup(...LEVELS[lv - 1], 'level', lv), { title: ctx.str('levelMode') });
    const box = document.querySelector('[data-gover] .gov-box'); const h = document.createElement('p'); h.textContent = ctx.str('classic'); h.style.margin = '6px 0 0'; box.insertBefore(opts, box.querySelector('.gov-btns')); box.insertBefore(h, opts);
  }
  ctx.menu = menu;
  ctx.test = { win: () => { if (!started) plant(0); for (let i = 0; i < W * H; i++) if (grid[i] !== -1) open.add(i); win(); }, lose: () => { if (!started) plant(0); lose(grid.indexOf(-1)); } };
  ctx.later(() => clearInterval(timer));
  const u = Math.min(ctx.save().unlocked || 1, 15); setup(...LEVELS[u - 1], 'level', u);
}
