// Box pusher: 60 levels made by pulling boxes backwards from their targets, so every level can be solved.
export default function sokoban(ctx) {
  const TOTAL = 60, D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  let L, level, px, py, boxes, hist, moves, won, par;
  const key = (x, y) => y * 100 + x;

  function gen(n) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const r = ctx.rng('sok' + n + ':' + attempt);
      const w = Math.min(10, 6 + Math.floor(n / 12)), h = Math.min(9, 6 + Math.floor(n / 15)), nb = Math.min(5, 2 + Math.floor(n / 14));
      const W = w + 2, H = h + 2, wall = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => x === 0 || y === 0 || x === W - 1 || y === H - 1));
      const nw = Math.floor(w * h * (.12 + r() * .1));
      for (let i = 0; i < nw; i++) wall[1 + Math.floor(r() * h)][1 + Math.floor(r() * w)] = true;
      const floor = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (!wall[y][x]) floor.push([x, y]);
      if (floor.length < nb * 4 + 6) continue;
      // keep the biggest connected area
      const seen = new Set(), comp = []; const [sx, sy] = floor[Math.floor(r() * floor.length)]; const q = [[sx, sy]]; seen.add(key(sx, sy));
      while (q.length) { const [x, y] = q.pop(); comp.push([x, y]); for (const [dx, dy] of Object.values(D)) { const k = key(x + dx, y + dy); if (!wall[y + dy][x + dx] && !seen.has(k)) { seen.add(k); q.push([x + dx, y + dy]); } } }
      if (comp.length < floor.length * .7) continue;
      for (const [x, y] of floor) if (!seen.has(key(x, y))) wall[y][x] = true;
      const pick = comp.slice(); for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
      const goals = pick.slice(0, nb), bx = new Set(goals.map(([x, y]) => key(x, y)));
      let [ppx, ppy] = pick[nb]; let steps = 0, pulls = 0;
      const free = (x, y) => !wall[y] || wall[y][x] === undefined ? false : !wall[y][x] && !bx.has(key(x, y));
      const target = 40 + n * 5;
      for (let i = 0; i < target * 6 && pulls < target; i++) {
        const dir = Object.values(D)[Math.floor(r() * 4)], nx = ppx + dir[0], ny = ppy + dir[1];
        if (!free(nx, ny)) continue;
        const bxx = ppx - dir[0], byy = ppy - dir[1], doPull = bx.has(key(bxx, byy)) && r() < .7;
        if (doPull) { bx.delete(key(bxx, byy)); bx.add(key(ppx, ppy)); pulls++; }
        ppx = nx; ppy = ny; steps++;
      }
      const onGoal = goals.filter(([x, y]) => bx.has(key(x, y))).length;
      if (onGoal > 0 || pulls < 8 + n) continue;
      return { w: W, h: H, wall, goals: new Set(goals.map(([x, y]) => key(x, y))), boxes: bx, px: ppx, py: ppy, par: steps };
    }
    return null;
  }
  const g0 = {};
  function start(n) {
    level = n; L = g0[n] || (g0[n] = gen(n)); if (!L) L = gen(n + 1000);
    px = L.px; py = L.py; boxes = new Set(L.boxes); hist = []; moves = 0; won = false; par = L.par;
    ctx.hud({ level: n, score: 0, scoreLabel: ctx.str('moves') }); build(); draw();
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;

  const board = document.createElement('div'); board.className = 'sok'; ctx.stage.append(board);
  let cells = [];
  function build() {
    board.style.gridTemplateColumns = 'repeat(' + L.w + ',1fr)'; board.style.aspectRatio = L.w + ' / ' + L.h; board.replaceChildren(); cells = [];
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const d = document.createElement('div'); d.className = 'sk ' + (L.wall[y][x] ? 'sk-wall' : 'sk-floor');
      if (L.goals.has(key(x, y))) d.classList.add('sk-goal');
      d.dataset.x = x; d.dataset.y = y; board.append(d); cells.push(d);
    }
  }
  function draw() {
    cells.forEach((d) => { const k = key(+d.dataset.x, +d.dataset.y); d.classList.toggle('sk-box', boxes.has(k)); d.classList.toggle('sk-ok', boxes.has(k) && L.goals.has(k)); d.classList.toggle('sk-me', +d.dataset.x === px && +d.dataset.y === py); });
    ctx.hud({ score: moves });
  }
  function step(dir) {
    if (won) return false; const [dx, dy] = D[dir], nx = px + dx, ny = py + dy;
    if (L.wall[ny][nx]) return false;
    const k = key(nx, ny);
    if (boxes.has(k)) { const bx = nx + dx, by = ny + dy, bk = key(bx, by); if (L.wall[by][bx] || boxes.has(bk)) { ctx.sound.play('bad'); return false; } hist.push([px, py, k, bk]); boxes.delete(k); boxes.add(bk); ctx.sound.play(L.goals.has(bk) ? 'coin' : 'hit', .8); }
    else { hist.push([px, py]); ctx.sound.play('move'); }
    px = nx; py = ny; moves++; draw(); check(); return true;
  }
  function undo() { const h = hist.pop(); if (!h) return; px = h[0]; py = h[1]; if (h[2] != null) { boxes.delete(h[3]); boxes.add(h[2]); } moves = Math.max(0, moves - 1); ctx.sound.play('click'); draw(); }
  function check() {
    for (const b of boxes) if (!L.goals.has(b)) return;
    won = true; const stars = moves <= par * 1.15 ? 3 : moves <= par * 2 ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
    setTimeout(() => ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '📦', title: ctx.str('cleared'), text: ctx.str('solvedIn', moves), stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] }), 350);
  }
  // click: walk to a square (shortest path, no pushing) or push a box next to you
  let swiped = 0;
  board.addEventListener('click', (e) => {
    if (Date.now() - swiped < 300) return;
    const d = e.target.closest('.sk'); if (!d || won) return; const tx = +d.dataset.x, ty = +d.dataset.y;
    const adj = Math.abs(tx - px) + Math.abs(ty - py) === 1;
    if (adj) { step(tx > px ? 'R' : tx < px ? 'L' : ty > py ? 'D' : 'U'); return; }
    if (L.wall[ty][tx] || boxes.has(key(tx, ty))) return;
    const prev = new Map([[key(px, py), null]]), q = [[px, py]];
    while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (const [dn, [dx, dy]] of Object.entries(D)) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (!L.wall[ny][nx] && !boxes.has(k) && !prev.has(k)) { prev.set(k, [key(x, y), dn]); q.push([nx, ny]); } } }
    if (!prev.has(key(tx, ty))) return;
    const path = []; let k = key(tx, ty); while (prev.get(k)) { const [pk, dn] = prev.get(k); path.unshift(dn); k = pk; }
    let i = 0; const walk = () => { if (i < path.length && !won && step(path[i++])) setTimeout(walk, 70); }; walk();
  });
  ctx.onKey((e) => {
    const d = ctx.DIR[e.key]; if (d) { step(d); return; }
    if (e.key === 'z' || e.key === 'Z' || e.key === 'u' || e.key === 'U' || e.key === 'Backspace') undo();
    else if (e.key === 'r' || e.key === 'R') start(level);
  });
  ctx.later(ctx.onSwipe(board, (d) => { swiped = Date.now(); step(d); }, 28));
  ctx.dpad((d) => step(d), [['↶', undo, ctx.str('undo')], ['⟲', () => start(level), ctx.str('restartLevel')]]);
  ctx.test = { win: () => { boxes = new Set(L.goals); draw(); check(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
}
