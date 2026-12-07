// Snake quest: 20 maze levels; eat the target number of fruit to open the next level.
export default function snake(ctx) {
  const N = 20, S = 560, CS = S / N, TOTAL = 20;
  const { g, c, pos } = ctx.canvas(S, S);
  const V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, OPP = { U: 'D', D: 'U', L: 'R', R: 'L' };
  let level, walls, body, dir, queue, fruit, bonus, eaten, goal, stepT, state, time, wrap, parts;

  function maze(n) {
    const r = ctx.rng('snk' + n), w = new Set(); wrap = n <= 3;
    if (!wrap) for (let i = 0; i < N; i++) { w.add(i); w.add((N - 1) * N + i); w.add(i * N); w.add(i * N + N - 1); }
    const patterns = n <= 3 ? 0 : 2 + Math.floor(n / 3);
    for (let p = 0; p < patterns; p++) {
      const horiz = r() < .5, len = 3 + Math.floor(r() * 6), x = 2 + Math.floor(r() * (N / 2 - 3)), y = 2 + Math.floor(r() * (N - 4));
      for (let k = 0; k < len; k++) { const ax = horiz ? x + k : x, ay = horiz ? y : y + k; if (ax < N / 2 && ay < N - 1) { w.add(ay * N + ax); w.add(ay * N + (N - 1 - ax)); } }
    }
    for (let y = 8; y <= 11; y++) for (let x = 2; x <= 12; x++) w.delete(y * N + x);
    return w;
  }
  function free(i) { return !walls.has(i) && !body.includes(i); }
  function reachableFree() {
    const seen = new Set([body[0]]), q = [body[0]], out = [];
    while (q.length) { const i = q.shift(), x = i % N, y = Math.floor(i / N); for (const [dx, dy] of Object.values(V)) { let nx = x + dx, ny = y + dy; if (wrap) { nx = (nx + N) % N; ny = (ny + N) % N; } if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (!seen.has(j) && !walls.has(j)) { seen.add(j); q.push(j); if (!body.includes(j)) out.push(j); } } }
    return out;
  }
  function place() { const f = reachableFree(); return f.length ? f[Math.floor(Math.random() * f.length)] : -1; }
  function start(n) {
    level = n; walls = maze(n); body = [10 * N + 6, 10 * N + 5, 10 * N + 4]; dir = 'R'; queue = []; eaten = 0; goal = 8 + n; stepT = 0; state = 'ready'; time = 0; bonus = null; parts = [];
    fruit = place(); ctx.hud({ level: n, score: 0, scoreLabel: '🍎', extra: '0 / ' + goal, extraLabel: ctx.str('goal') });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  const delay = () => Math.max(.055, .15 - level * .0045 - eaten * .0012);
  function turn(d) { if (state === 'ready') state = 'play'; if (state !== 'play') return; const last = queue.length ? queue[queue.length - 1] : dir; if (d !== last && d !== OPP[last] && queue.length < 3) queue.push(d); }
  function die() {
    state = 'dead'; ctx.sound.play('lose'); for (const i of body) parts.push({ x: (i % N + .5) * CS, y: (Math.floor(i / N) + .5) * CS, vx: (Math.random() - .5) * 200, vy: (Math.random() - .5) * 200, t: .8 });
    setTimeout(() => ctx.overlay({ icon: '🐍', title: ctx.str('crashed'), text: '🍎 ' + eaten + ' / ' + goal, buttons: [{ label: ctx.str('retry'), fn: () => start(level) }, { label: ctx.str('levels'), fn: menu }] }), 700);
  }
  function update(dt) {
    for (const p of [...parts]) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; if (p.t <= 0) parts.splice(parts.indexOf(p), 1); }
    if (state !== 'play') return; time += dt; stepT += dt;
    if (bonus) { bonus.t -= dt; if (bonus.t <= 0) bonus = null; }
    if (stepT < delay()) return; stepT = 0;
    if (queue.length) dir = queue.shift();
    const h = body[0]; let x = h % N + V[dir][0], y = Math.floor(h / N) + V[dir][1];
    if (wrap) { x = (x + N) % N; y = (y + N) % N; } else if (x < 0 || y < 0 || x >= N || y >= N) return die();
    const ni = y * N + x;
    if (walls.has(ni) || body.slice(0, -1).includes(ni)) return die();
    body.unshift(ni);
    if (ni === fruit) {
      eaten++; ctx.sound.play('coin'); fruit = place(); ctx.hud({ score: eaten, extra: eaten + ' / ' + goal });
      if (!bonus && Math.random() < .25) { const b = place(); if (b >= 0 && b !== fruit) bonus = { i: b, t: 6 }; }
      if (eaten >= goal) return win();
    } else if (bonus && ni === bonus.i) { bonus = null; ctx.sound.play('win'); body.pop(); body.pop(); if (body.length < 3) body.push(body[body.length - 1]); time = Math.max(0, time - 5); }
    else body.pop();
  }
  function win() {
    state = 'won'; const par = goal * 3.2, stars = time <= par ? 3 : time <= par * 1.5 ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
    ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🐍', title: ctx.str('cleared'), text: Math.round(time) + 's', stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] });
  }
  function draw() {
    g.fillStyle = '#16301f'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) { g.fillStyle = '#1a3a25'; g.fillRect(x * CS, y * CS, CS, CS); }
    for (const i of walls) { const x = i % N * CS, y = Math.floor(i / N) * CS; g.fillStyle = '#5b4b3a'; g.fillRect(x, y, CS, CS); g.fillStyle = '#7a6550'; g.fillRect(x + 2, y + 2, CS - 4, CS / 2 - 3); }
    if (fruit >= 0) { const fx = (fruit % N + .5) * CS, fy = (Math.floor(fruit / N) + .5) * CS, b = 1 + Math.sin(performance.now() / 200) * .06; g.fillStyle = '#ff4d4d'; g.beginPath(); g.arc(fx, fy + 2, CS * .38 * b, 0, 7); g.fill(); g.fillStyle = '#2bb673'; g.beginPath(); g.ellipse(fx + 4, fy - CS * .32, 5, 3, -.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(fx - 5, fy - 3, 3, 0, 7); g.fill(); }
    if (bonus) { const bx = (bonus.i % N + .5) * CS, by = (Math.floor(bonus.i / N) + .5) * CS; g.globalAlpha = bonus.t < 2 ? (Math.floor(bonus.t * 6) % 2 ? .3 : 1) : 1; g.fillStyle = '#ffc83d'; g.font = `${CS * .8}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', bx, by + 1); g.globalAlpha = 1; }
    if (state !== 'dead') body.forEach((i, k) => {
      const x = i % N * CS, y = Math.floor(i / N) * CS, t = k / Math.max(1, body.length - 1);
      g.fillStyle = `hsl(${140 - t * 40},70%,${55 - t * 15}%)`; g.beginPath(); g.roundRect(x + 2, y + 2, CS - 4, CS - 4, k === 0 ? 10 : 7); g.fill();
      if (k === 0) { const [dx, dy] = V[dir]; g.fillStyle = '#fff'; [-1, 1].forEach((s) => { const ex = x + CS / 2 + dx * 6 + dy * s * 6, ey = y + CS / 2 + dy * 6 - dx * s * 6; g.beginPath(); g.arc(ex, ey, 4, 0, 7); g.fill(); g.fillStyle = '#16151d'; g.beginPath(); g.arc(ex + dx * 1.5, ey + dy * 1.5, 2, 0, 7); g.fill(); g.fillStyle = '#fff'; }); }
    });
    for (const p of parts) { g.globalAlpha = Math.max(0, p.t); g.fillStyle = '#4fd69c'; g.fillRect(p.x, p.y, 6, 6); } g.globalAlpha = 1;
    if (state === 'ready') { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(S / 2 - 200, S - 90, 400, 44, 12); g.fill(); g.fillStyle = '#fff'; g.font = '600 15px Inter,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ctx.str('eatN', goal) + ' · ' + ctx.str('tapStart'), S / 2, S - 68); }
  }
  ctx.onKey((e) => { const d = ctx.DIR[e.key]; if (d) turn(d); else if (e.key === ' ' && state === 'ready') state = 'play'; });
  let swiped = 0;
  ctx.later(ctx.onSwipe(c, (d) => { swiped = Date.now(); turn(d); }, 20));
  c.addEventListener('click', (e) => {
    if (Date.now() - swiped < 250) return; if (state === 'ready') { state = 'play'; return; }
    const p = pos(e), h = body[0], hx = (h % N + .5) * CS, hy = (Math.floor(h / N) + .5) * CS, dx = p.x - hx, dy = p.y - hy;
    const cur = queue.length ? queue[queue.length - 1] : dir;
    if (cur === 'L' || cur === 'R') turn(dy < 0 ? 'U' : 'D'); else turn(dx < 0 ? 'L' : 'R');
  });
  ctx.test = { win: () => { state = 'play'; win(); }, lose: () => { state = 'play'; die(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(update, draw);
}
