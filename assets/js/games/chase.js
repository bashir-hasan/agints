// Maze chase: eat every dot, dodge four monsters, power dots let you chase them. 20 levels, new maze each level.
export default function chase(ctx) {
  const C = 21, R = 21, T = 26, W = C * T, H = R * T, TOTAL = 20;
  const { g, c } = ctx.canvas(W, H);
  const V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, OPP = { U: 'D', D: 'U', L: 'R', R: 'L' };
  const GC = ['#ff4d4d', '#ff9ee0', '#18c1c9', '#ffa63d'];
  let level, wall, dots, power, pl, ghosts, lives, score, state, fright, mode, modeT, eatChain, readyT;

  function genMaze(n) {
    const r = ctx.rng('maze' + n), hw = Math.ceil(C / 2), w = Array.from({ length: R }, () => new Array(C).fill(true));
    const cw = (hw - 1) / 2 | 0, ch = (R - 1) / 2;
    const seen = Array.from({ length: ch }, () => new Array(cw + 1).fill(false)), st = [[0, 0]]; seen[0][0] = true;
    const open = (x, y) => { w[y][x] = false; w[y][C - 1 - x] = false; };
    open(1, 1);
    while (st.length) {
      const [cx, cy] = st[st.length - 1]; const ns = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx <= cw && ny < ch && !seen[ny][nx]; });
      if (!ns.length) { st.pop(); continue; }
      const [dx, dy] = ns[Math.floor(r() * ns.length)], nx = cx + dx, ny = cy + dy; seen[ny][nx] = true;
      open(1 + cx * 2 + dx, 1 + cy * 2 + dy); open(1 + nx * 2, 1 + ny * 2); st.push([nx, ny]);
    }
    // remove dead ends and add loops
    for (let pass = 0; pass < 3; pass++) for (let y = 1; y < R - 1; y++) for (let x = 1; x < hw; x++) {
      if (w[y][x]) continue; const ex = Object.values(V).filter(([dx, dy]) => !w[y + dy][x + dx]).length;
      if (ex <= 1 || r() < .06) { const opts = Object.values(V).filter(([dx, dy]) => w[y + dy][x + dx] && y + dy * 2 > 0 && y + dy * 2 < R - 1 && x + dx * 2 > 0 && x + dx * 2 < C - 1); if (opts.length) { const [dx, dy] = opts[Math.floor(r() * opts.length)]; open(x + dx, y + dy); } }
    }
    for (let y = 9; y <= 11; y++) for (let x = 8; x <= 12; x++) w[y][x] = false; // ghost yard
    for (let x = 1; x < C - 1; x++) w[R - 2][x] = w[R - 2][x] && x % 4 === 0 && x > 2 && x < C - 3; // long bottom corridor
    w[15][10] = false; w[15][9] = false; w[15][11] = false;
    return w;
  }
  function start(n, keepScore = false) {
    level = n; wall = genMaze(n); dots = new Set(); power = new Set();
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (!wall[y][x] && !(y >= 9 && y <= 11 && x >= 8 && x <= 12)) dots.add(y * C + x);
    for (const [x, y] of [[1, 1], [C - 2, 1], [1, R - 2], [C - 2, R - 2]]) { let bx = x, by = y; while (wall[by][bx]) { bx += x < C / 2 ? 1 : -1; } power.add(by * C + bx); dots.delete(by * C + bx); }
    if (!keepScore) { score = 0; lives = 3; }
    dots.delete(15 * C + 10); reset();
    ctx.hud({ level: n, score, extra: '❤'.repeat(lives), extraLabel: ctx.str('lives'), scoreLabel: ctx.str('score') });
  }
  function reset() {
    pl = { x: 10, y: 15, px: 10, py: 15, dir: 'L', want: 'L', t: 0, mouth: 0 };
    ghosts = GC.map((col, i) => ({ x: 9 + (i % 3), y: 10, px: 9 + (i % 3), py: 10, dir: 'U', t: 0, col, i, out: i * 3, dead: false }));
    fright = 0; mode = 'scatter'; modeT = 6; state = 'ready'; readyT = 1.6; eatChain = 0;
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, (n) => start(n)); }
  ctx.menu = menu;
  const can = (x, y) => x >= 0 && y >= 0 && x < C && y < R && !wall[y][x];
  const pSpeed = () => 6.2 + level * .08, gSpeed = (gh) => gh.dead ? 12 : fright > 0 ? 3.6 : 5.2 + level * .14;
  function stepActor(a, sp, dt, choose) {
    a.t += sp * dt;
    while (a.t >= 1) {
      a.t -= 1; a.px = a.x; a.py = a.y;
      const d = choose(a); if (d) a.dir = d;
      const [dx, dy] = V[a.dir]; if (can(a.x + dx, a.y + dy)) { a.x += dx; a.y += dy; } else { a.t = 0; break; }
    }
  }
  function ghostChoice(gh) {
    if (gh.out > 0) return null;
    let tx, ty;
    if (gh.dead) { tx = 10; ty = 10; if (gh.x === 10 && gh.y === 10) gh.dead = false; }
    else if (fright > 0) { const opts = Object.keys(V).filter((d) => d !== OPP[gh.dir] && can(gh.x + V[d][0], gh.y + V[d][1])); return opts.length ? opts[Math.floor(Math.random() * opts.length)] : OPP[gh.dir]; }
    else if (mode === 'scatter') { [tx, ty] = [[C - 2, 0], [1, 0], [C - 2, R - 1], [1, R - 1]][gh.i]; }
    else if (gh.i === 0) { tx = pl.x; ty = pl.y; }
    else if (gh.i === 1) { tx = pl.x + V[pl.dir][0] * 4; ty = pl.y + V[pl.dir][1] * 4; }
    else if (gh.i === 2) { tx = pl.x * 2 - ghosts[0].x; ty = pl.y * 2 - ghosts[0].y; }
    else { const d = Math.hypot(gh.x - pl.x, gh.y - pl.y); [tx, ty] = d > 7 ? [pl.x, pl.y] : [1, R - 1]; }
    let best = null, bd = 1e9;
    for (const d of ['U', 'L', 'D', 'R']) { if (d === OPP[gh.dir]) continue; const nx = gh.x + V[d][0], ny = gh.y + V[d][1]; if (!can(nx, ny)) continue; const dist = (nx - tx) ** 2 + (ny - ty) ** 2; if (dist < bd) { bd = dist; best = d; } }
    return best || OPP[gh.dir];
  }
  function update(dt) {
    if (state === 'ready') { readyT -= dt; if (readyT <= 0) state = 'play'; return; }
    if (state !== 'play') return;
    pl.mouth += dt * 12; fright = Math.max(0, fright - dt);
    if (!fright) { modeT -= dt; if (modeT <= 0) { mode = mode === 'scatter' ? 'chase' : 'scatter'; modeT = mode === 'chase' ? 20 : 6; ghosts.forEach((gh) => { if (!gh.dead) gh.dir = OPP[gh.dir]; }); } }
    stepActor(pl, pSpeed(), dt, (a) => { if (can(a.x + V[a.want][0], a.y + V[a.want][1])) return a.want; return null; });
    if (pl.t === 0 && can(pl.x + V[pl.want][0], pl.y + V[pl.want][1])) pl.dir = pl.want;
    const k = pl.y * C + pl.x;
    if (dots.delete(k)) { score += 10; ctx.sound.play('move', 1.5 + (dots.size % 2) * .2); ctx.hud({ score }); }
    if (power.delete(k)) { score += 50; fright = Math.max(3, 9 - level * .3); eatChain = 0; ghosts.forEach((gh) => { if (!gh.dead) gh.dir = OPP[gh.dir]; }); ctx.sound.play('coin'); ctx.hud({ score }); }
    for (const gh of ghosts) {
      if (gh.out > 0) { gh.out -= dt; if (gh.out <= 0) { gh.x = 10; gh.y = 9; gh.px = 10; gh.py = 9; gh.dir = 'U'; } continue; }
      stepActor(gh, gSpeed(gh), dt, ghostChoice);
      if (Math.abs(gh.x + (gh.x - gh.px) * 0 - pl.x) + Math.abs(gh.y - pl.y) === 0 || (gh.x === pl.px && gh.y === pl.py && gh.px === pl.x && gh.py === pl.y)) {
        if (gh.dead) continue;
        if (fright > 0) { gh.dead = true; eatChain++; score += 200 * Math.pow(2, eatChain - 1); ctx.sound.play('pop', 1.4); ctx.hud({ score }); }
        else return caught();
      }
    }
    if (!dots.size && !power.size) {
      state = 'won'; const stars = lives >= 3 ? 3 : lives === 2 ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.best(score); ctx.sound.play('win');
      ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '👾', title: ctx.str('cleared'), stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1, true) }, { label: ctx.str('levels'), fn: menu }] });
    }
  }
  function caught() {
    lives--; ctx.sound.play('lose'); ctx.hud({ extra: '❤'.repeat(Math.max(0, lives)) });
    if (lives <= 0) { state = 'over'; const nb = ctx.best(score); ctx.overlay({ icon: '👾', title: ctx.str('caught'), text: ctx.str('score') + ' ' + score + (nb ? ' · ' + ctx.str('newBest') : ''), buttons: [{ label: ctx.str('retry'), fn: () => start(level) }, { label: ctx.str('levels'), fn: menu }] }); return; }
    reset();
  }
  const lerp = (a) => [(a.px + (a.x - a.px) * Math.min(1, a.t)) * T + T / 2, (a.py + (a.y - a.py) * Math.min(1, a.t)) * T + T / 2];
  function draw() {
    g.fillStyle = '#0d1410'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (wall[y][x]) {
      g.fillStyle = '#3b2a5c'; g.fillRect(x * T, y * T, T, T);
      g.strokeStyle = '#b48cff'; g.lineWidth = 2;
      for (const [d, [dx, dy]] of Object.entries(V)) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < C && ny < R && !wall[ny][nx]) { g.beginPath(); if (d === 'U') { g.moveTo(x * T, y * T + 1); g.lineTo(x * T + T, y * T + 1); } if (d === 'D') { g.moveTo(x * T, y * T + T - 1); g.lineTo(x * T + T, y * T + T - 1); } if (d === 'L') { g.moveTo(x * T + 1, y * T); g.lineTo(x * T + 1, y * T + T); } if (d === 'R') { g.moveTo(x * T + T - 1, y * T); g.lineTo(x * T + T - 1, y * T + T); } g.stroke(); } }
    }
    g.fillStyle = '#ffe48a'; for (const k of dots) { g.beginPath(); g.arc(k % C * T + T / 2, Math.floor(k / C) * T + T / 2, 3, 0, 7); g.fill(); }
    const pb = 6 + Math.sin(performance.now() / 150) * 2; for (const k of power) { g.beginPath(); g.arc(k % C * T + T / 2, Math.floor(k / C) * T + T / 2, pb, 0, 7); g.fill(); }
    for (const gh of ghosts) {
      const [x, y] = gh.out > 0 ? [gh.x * T + T / 2, gh.y * T + T / 2 + Math.sin(performance.now() / 200 + gh.i) * 3] : lerp(gh), r = T * .42;
      const fr = fright > 0 && !gh.dead, blink = fr && fright < 2 && Math.floor(fright * 6) % 2;
      if (!gh.dead) {
        g.fillStyle = fr ? (blink ? '#fff' : '#8fa3c7') : gh.col; g.beginPath();
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + performance.now() / 400, rr = i % 2 ? r : r * 1.18; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
        g.closePath(); g.fill();
      }
      g.fillStyle = '#fff'; [-1, 1].forEach((sd) => { g.beginPath(); g.ellipse(x + sd * 4.5, y - 2, 3.6, 4.4, 0, 0, 7); g.fill(); });
      g.fillStyle = '#16151d'; const [ex, ey] = V[gh.dir]; [-1, 1].forEach((sd) => { g.beginPath(); g.arc(x + sd * 4.5 + ex * 1.4, y - 2 + ey * 1.6, 1.9, 0, 7); g.fill(); });
      if (!fr && !gh.dead) { g.strokeStyle = '#16151d'; g.lineWidth = 2; [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(x + sd * 8, y - 8); g.lineTo(x + sd * 2, y - 6); g.stroke(); }); }
    }
    if (state !== 'over') {
      const [x, y] = lerp(pl), sq = 1 + Math.sin(pl.mouth) * .06, [dx, dy] = V[pl.dir];
      g.fillStyle = '#2bd38a'; g.beginPath(); g.ellipse(x, y, T * .44 * sq, T * .44 / sq, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - 4, y - 5, 3, 0, 7); g.fill();
      g.fillStyle = '#fff'; [-1, 1].forEach((sd) => { g.beginPath(); g.arc(x + sd * 4 + dx * 3, y - 2 + dy * 3, 3.4, 0, 7); g.fill(); });
      g.fillStyle = '#16151d'; [-1, 1].forEach((sd) => { g.beginPath(); g.arc(x + sd * 4 + dx * 4.4, y - 2 + dy * 4.4, 1.8, 0, 7); g.fill(); });
    }
    if (state === 'ready') { g.fillStyle = '#2bd38a'; g.font = '800 20px Bricolage,Inter,sans-serif'; g.textAlign = 'center'; g.fillText(ctx.str('level') + ' ' + level, W / 2, 13 * T + 18); }
  }
  ctx.onKey((e) => { const d = ctx.DIR[e.key]; if (d) pl.want = d; });
  ctx.later(ctx.onSwipe(c, (d) => { pl.want = d; }, 16));
  ctx.dpad((d) => { pl.want = d; });
  ctx.test = { win: () => { dots.clear(); power.clear(); state = 'play'; }, lose: () => { lives = 1; state = 'play'; caught(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(update, draw);
}
