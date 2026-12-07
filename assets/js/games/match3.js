// Gem swap: match three or more, with line gems (4 in a row) and bombs (5 in a row). 40 levels with goals.
export default function match3(ctx) {
  const N = 8, S = 560, CS = S / N, TOTAL = 40;
  const { g, c, pos } = ctx.canvas(S, S);
  const COL = ['#ff5b6e', '#ffc83d', '#2bb673', '#3d8bff', '#a259ff', '#ff9a3d'], NAMES = ['❤', '★', '♣', '◆', '●', '▲'];
  let hintC = null, grid, fall, level, goal, movesLeft, score, collected, sel, cur = [3, 3], kbd = false, busy = false, won, pops = [], hintT = 0;
  const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N) ? grid[y * N + x] : null;

  function goalFor(n) {
    const r = ctx.rng('m3' + n), moves = Math.max(14, 26 - Math.floor(n / 4));
    if (n % 3 === 0) { const color = Math.floor(r() * 6), cnt = 15 + n * 2; return { kind: 'gems', color, cnt, moves, colors: n > 20 ? 6 : 5 }; }
    return { kind: 'score', target: 1500 + n * 380, moves, colors: n > 12 ? 6 : 5 };
  }
  function rnd(nc) { return { t: Math.floor(Math.random() * nc), sp: 0 }; }
  function fill() { grid = []; for (let i = 0; i < N * N; i++) { let gm; do { gm = rnd(goal.colors); grid[i] = gm; } while (runAt(i % N, Math.floor(i / N))); } fall = new Array(N * N).fill(0); }
  function runAt(x, y) { const t = at(x, y).t; return (x >= 2 && at(x - 1, y).t === t && at(x - 2, y).t === t) || (y >= 2 && at(x, y - 1).t === t && at(x, y - 2).t === t); }
  function findMatches() {
    const hit = new Set(), specials = [];
    for (const horiz of [true, false]) for (let a = 0; a < N; a++) {
      let run = 1;
      for (let b = 1; b <= N; b++) {
        const p = horiz ? at(b, a) : at(a, b), q = horiz ? at(b - 1, a) : at(a, b - 1);
        if (b < N && p && q && p.t === q.t && p.t >= 0) run++;
        else { if (run >= 3) { for (let k = b - run; k < b; k++) hit.add(horiz ? a * N + k : k * N + a); if (run >= 4) specials.push({ i: horiz ? a * N + (b - 2) : (b - 2) * N + a, sp: run >= 5 ? 2 : 1, t: q.t, horiz }); } run = 1; }
      }
    }
    return { hit, specials };
  }
  function explode(i, hit) {
    const gm = grid[i]; if (!gm || hit.has('x' + i)) return; hit.add('x' + i);
    const x = i % N, y = Math.floor(i / N);
    if (gm.sp === 1) for (let k = 0; k < N; k++) { const j = gm.horiz ? y * N + k : k * N + x; hit.add(j); explode(j, hit); }
    if (gm.sp === 2) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (at(x + dx, y + dy)) { const j = (y + dy) * N + x + dx; hit.add(j); explode(j, hit); } }
  }
  async function resolve(swapA) {
    busy = true; let chain = 0;
    for (;;) {
      const { hit, specials } = findMatches(); if (!hit.size) break; chain++;
      [...hit].forEach((i) => explode(i, hit));
      const cells = [...hit].filter((i) => typeof i === 'number');
      const keep = new Set();
      specials.forEach((s) => { const i = swapA != null && cells.includes(swapA) && chain === 1 ? swapA : s.i; if (!keep.has(i)) { keep.add(i); grid[i] = { t: s.t, sp: s.sp, horiz: s.horiz }; } });
      for (const i of cells) {
        if (keep.has(i)) continue;
        const gm = grid[i]; if (!gm) continue;
        if (goal.kind === 'gems' && gm.t === goal.color) collected++;
        score += 20 * chain; pops.push({ x: (i % N + .5) * CS, y: (Math.floor(i / N) + .5) * CS, t: .35, col: COL[gm.t] }); grid[i] = null;
      }
      ctx.sound.play('pop', 1 + chain * .12);
      for (let x = 0; x < N; x++) {
        let w = N - 1;
        for (let y = N - 1; y >= 0; y--) if (grid[y * N + x]) { if (w !== y) { grid[w * N + x] = grid[y * N + x]; grid[y * N + x] = null; fall[w * N + x] = (w - y) * CS; } w--; }
        for (let y = w; y >= 0; y--) { grid[y * N + x] = rnd(goal.colors); fall[y * N + x] = (w + 1) * CS + 20; }
      }
      updHud(); await wait(260); swapA = null;
    }
    busy = false;
    if (checkEnd()) return;
    if (!anyMove()) { ctx.overlay(null); fill(); ctx.sound.play('move'); }
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function anyMove() { for (let i = 0; i < N * N; i++) for (const j of [i + 1, i + N]) { if (j >= N * N || (j === i + 1 && j % N === 0)) continue; swap(i, j); const ok = findMatches().hit.size > 0; swap(i, j); if (ok) return [i, j]; } return null; }
  const swap = (i, j) => { const t = grid[i]; grid[i] = grid[j]; grid[j] = t; };
  async function trySwap(i, j) {
    if (busy || won) return; const xi = i % N, yi = Math.floor(i / N), xj = j % N, yj = Math.floor(j / N); if (Math.abs(xi - xj) + Math.abs(yi - yj) !== 1) return;
    hintT = 0; swap(i, j); const both = grid[i].sp === 2 && grid[j].sp === 2;
    if (!findMatches().hit.size && !(grid[i].sp && grid[j].sp)) { ctx.sound.play('bad'); busy = true; await wait(160); swap(i, j); busy = false; return; }
    movesLeft--; ctx.sound.play('move');
    if (grid[i].sp && grid[j].sp) { const hit = new Set([i, j]); explode(i, hit); explode(j, hit); if (both) for (let k = 0; k < N * N; k++) hit.add(k); [...hit].filter((x) => typeof x === 'number').forEach((k) => { const gm = grid[k]; if (gm) { if (goal.kind === 'gems' && gm.t === goal.color) collected++; score += 30; grid[k] = { t: -1, sp: 0 }; } }); for (let k = 0; k < N * N; k++) if (grid[k] && grid[k].t === -1) grid[k] = null; for (let x = 0; x < N; x++) { let w = N - 1; for (let y = N - 1; y >= 0; y--) if (grid[y * N + x]) { if (w !== y) { grid[w * N + x] = grid[y * N + x]; grid[y * N + x] = null; fall[w * N + x] = (w - y) * CS; } w--; } for (let y = w; y >= 0; y--) { grid[y * N + x] = rnd(goal.colors); fall[y * N + x] = (w + 1) * CS + 20; } } ctx.sound.play('boom'); updHud(); await wait(260); }
    await resolve(j);
  }
  function updHud() { ctx.hud({ score, extra: movesLeft, extraLabel: ctx.str('moves') }); }
  function goalText() { return goal.kind === 'score' ? ctx.str('goalScore', goal.target, goal.moves) : ctx.str('goalGems', goal.cnt, NAMES[goal.color], goal.moves); }
  function checkEnd() {
    const done = goal.kind === 'score' ? score >= goal.target : collected >= goal.cnt;
    if (done) {
      won = true; const stars = movesLeft >= goal.moves * .35 ? 3 : movesLeft >= goal.moves * .15 ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.best(score); ctx.sound.play('win');
      ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '💎', title: ctx.str('cleared'), stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] }); return true;
    }
    if (movesLeft <= 0) { won = true; ctx.sound.play('lose'); ctx.overlay({ icon: '😮', title: ctx.str('outOfMoves'), text: goalText(), buttons: [{ label: ctx.str('retry'), fn: () => start(level) }, { label: ctx.str('levels'), fn: menu }] }); return true; }
    return false;
  }
  function start(n) {
    level = n; goal = goalFor(n); movesLeft = goal.moves; score = 0; collected = 0; sel = null; won = false; busy = false; fill(); hintT = 0;
    ctx.hud({ level: n, scoreLabel: ctx.str('score') }); updHud();
    ctx.overlay({ icon: '🎯', title: ctx.str('level') + ' ' + n, text: goalText(), buttons: [{ label: ctx.str('play'), fn: () => ctx.overlay(null) }] });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;

  function gem(x, y, gm, size) {
    const col = COL[gm.t]; g.save(); g.translate(x, y);
    const gr = g.createRadialGradient(-size * .3, -size * .3, size * .1, 0, 0, size); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, col); gr.addColorStop(1, shade(col));
    g.fillStyle = gr; g.beginPath();
    const k = gm.t;
    if (k === 0) { g.arc(-size * .45, -size * .2, size * .5, 0, 7); g.arc(size * .45, -size * .2, size * .5, 0, 7); g.moveTo(-size * .92, 0); g.lineTo(0, size * .95); g.lineTo(size * .92, 0); }
    else if (k === 1) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? size * .45 : size; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } }
    else if (k === 2) { g.arc(0, 0, size * .9, 0, 7); }
    else if (k === 3) { g.moveTo(0, -size); g.lineTo(size * .8, 0); g.lineTo(0, size); g.lineTo(-size * .8, 0); }
    else if (k === 4) { g.roundRect(-size * .8, -size * .8, size * 1.6, size * 1.6, size * .35); }
    else { g.moveTo(0, -size); g.lineTo(size * .95, size * .75); g.lineTo(-size * .95, size * .75); }
    g.closePath(); g.fill();
    if (gm.sp === 1) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); if (gm.horiz) { g.moveTo(-size, -4); g.lineTo(size, -4); g.moveTo(-size, 4); g.lineTo(size, 4); } else { g.moveTo(-4, -size); g.lineTo(-4, size); g.moveTo(4, -size); g.lineTo(4, size); } g.stroke(); }
    if (gm.sp === 2) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, size * 1.05, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, size * .22, 0, 7); g.fill(); }
    g.restore();
  }
  function shade(h) { const n = parseInt(h.slice(1), 16), f = (v) => Math.max(0, Math.round(v * .55)); return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; }
  function draw() {
    g.fillStyle = '#1c1630'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.fillStyle = (x + y) % 2 ? '#2a2245' : '#251e3e'; g.fillRect(x * CS, y * CS, CS, CS); }
    if (!grid) return;
    hintT += .016; if (hintT < 6 || busy || won) hintC = null; else if (!hintC) hintC = anyMove() || []; const hint = hintC;
    for (let i = 0; i < N * N; i++) {
      const gm = grid[i]; if (!gm) continue; fall[i] = Math.max(0, fall[i] - 14);
      const x = (i % N + .5) * CS, y = (Math.floor(i / N) + .5) * CS - fall[i];
      const pulse = (sel === i || (hint && hint.includes(i))) ? 1 + Math.sin(performance.now() / 120) * .08 : 1;
      if (sel === i) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i % N * CS + 2, Math.floor(i / N) * CS + 2, CS - 4, CS - 4); }
      gem(x, y, gm, CS * .34 * pulse);
    }
    for (const p of [...pops]) { p.t -= .016; if (p.t <= 0) { pops.splice(pops.indexOf(p), 1); continue; } g.strokeStyle = p.col; g.globalAlpha = p.t * 2.5; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, CS * (.6 - p.t), 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (kbd) { g.strokeStyle = '#ffc83d'; g.lineWidth = 4; g.strokeRect(cur[0] * CS + 3, cur[1] * CS + 3, CS - 6, CS - 6); }
    if (goal && goal.kind === 'gems') { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(8, 8, 130, 32, 10); g.fill(); g.fillStyle = COL[goal.color]; g.font = '800 18px Inter,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(NAMES[goal.color] + ' ' + Math.min(collected, goal.cnt) + ' / ' + goal.cnt, 18, 25); }
    if (goal && goal.kind === 'score') { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(8, 8, 150, 32, 10); g.fill(); g.fillStyle = '#ffc83d'; g.font = '800 16px Inter,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('🎯 ' + Math.min(score, goal.target) + ' / ' + goal.target, 18, 25); }
  }
  let down = null;
  const cellAt = (e) => { const p = pos(e); const x = Math.floor(p.x / CS), y = Math.floor(p.y / CS); return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1; };
  c.addEventListener('pointerdown', (e) => { kbd = false; const i = cellAt(e); if (i < 0) return; down = { i, x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) { const i = down.i, j = Math.abs(dx) > Math.abs(dy) ? (dx > 0 && i % N < N - 1 ? i + 1 : dx < 0 && i % N > 0 ? i - 1 : -1) : (dy > 0 && i + N < N * N ? i + N : dy < 0 && i - N >= 0 ? i - N : -1); down = null; sel = null; if (j >= 0) trySwap(i, j); } });
  c.addEventListener('pointerup', () => { if (!down) return; const i = down.i; down = null; if (sel === null) { sel = i; ctx.sound.play('click'); } else if (sel === i) sel = null; else { const a = sel; sel = null; trySwap(a, i); } });
  ctx.onKey((e) => {
    const d = ctx.DIR[e.key];
    if (d) { kbd = true; if (sel !== null) { const i = sel, j = d === 'L' ? (i % N ? i - 1 : -1) : d === 'R' ? (i % N < N - 1 ? i + 1 : -1) : d === 'U' ? i - N : i + N; sel = null; if (j >= 0 && j < N * N) { cur = [j % N, Math.floor(j / N)]; trySwap(i, j); } return; } cur[0] = Math.max(0, Math.min(N - 1, cur[0] + (d === 'R') - (d === 'L'))); cur[1] = Math.max(0, Math.min(N - 1, cur[1] + (d === 'D') - (d === 'U'))); return; }
    if (e.key === ' ' || e.key === 'Enter') { kbd = true; const i = cur[1] * N + cur[0]; sel = sel === i ? null : i; ctx.sound.play('click'); }
  });
  ctx.test = { win: () => { score = goal.target || 0; collected = goal.cnt || 0; checkEnd(); }, lose: () => { movesLeft = 0; checkEnd(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(() => {}, draw);
}
