// Snake quest: 20 maze levels; eat the target number of fruit to open the next level.
export default async function snake(ctx) {
  const N = 20, S = 560, CS = S / N, TOTAL = 20;
  const k3 = await ctx.three({ aspect: 1, bg: 0x0d1f14, fov: 40, sky: 0xe6fff0, ground: 0x10251a, sunPos: [5, 16, 9], shadowSize: 13 });
  const { roundedBox, pool, ui } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas;
  camera.position.set(0, 27.5, 15); camera.lookAt(0, 0, 1);
  const wx = (i) => i % N - N / 2 + .5, wz = (i) => Math.floor(i / N) - N / 2 + .5;
  const pos = (e) => { const p = k3.pick(e, 0); return p ? { x: (p.x + N / 2) * CS, y: (p.z + N / 2) * CS } : { x: -1e3, y: -1e3 }; };
  // checker board
  const cv = document.createElement('canvas'); cv.width = cv.height = N * 8; const cg = cv.getContext('2d');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { cg.fillStyle = (x + y) % 2 ? '#2a6a3c' : '#245f35'; cg.fillRect(x * 8, y * 8, 8, 8); }
  const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
  k3.mesh(new THREE.BoxGeometry(N, .4, N), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 }), { receive: true, cast: false }).position.y = -.2;
  k3.mesh(new THREE.BoxGeometry(N + .8, .8, N + .8), 0x1a3a25, { receive: true, cast: false }).position.y = -.62;
  const wallGeo = roundedBox(THREE, .96, .96, .9, .12), wallMat = k3.mat('#7a6550', { roughness: .85 });
  let wallMesh = null, wallsFor = null;
  function buildWalls() { if (wallMesh) { scene.remove(wallMesh); wallMesh.dispose(); } const list = [...walls]; wallMesh = new THREE.InstancedMesh(wallGeo, wallMat, Math.max(1, list.length)); wallMesh.castShadow = !k3.low; wallMesh.receiveShadow = !k3.low; const m4 = new THREE.Matrix4(); list.forEach((i, k) => { m4.makeTranslation(wx(i), .45, wz(i)); wallMesh.setMatrixAt(k, m4); }); wallMesh.count = list.length; scene.add(wallMesh); wallsFor = walls; }
  const segGeo = roundedBox(THREE, .86, .86, .62, .28), headGeo = roundedBox(THREE, .94, .94, .72, .34);
  const bodyP = pool(k3, segGeo, 0xffffff), partP = pool(k3, new THREE.BoxGeometry(.16, .16, .16), 0x4fd69c);
  const head = new THREE.Group(); scene.add(head); const headM = k3.mesh(headGeo, 0x4fd69c, { parent: head }); headM.position.y = .36;
  const eyes = [-1, 1].map((sd) => { const e = k3.mesh(new THREE.SphereGeometry(.15, 12, 10), 0xffffff, { parent: head }); const pu = k3.mesh(new THREE.SphereGeometry(.075, 8, 8), 0x16151d, { parent: e }); pu.position.x = .1; e.position.set(.22, .74, sd * .22); return e; });
  const fruitG = new THREE.Group(); scene.add(fruitG); k3.mesh(new THREE.SphereGeometry(.38, 20, 14), 0xff4d4d, { parent: fruitG, mat: { roughness: .3 } }).position.y = .4; const leaf = k3.mesh(new THREE.SphereGeometry(.14, 8, 6), 0x2bb673, { parent: fruitG }); leaf.scale.set(1.4, .4, .7); leaf.position.set(.1, .82, 0);
  const starM = k3.mesh(new THREE.OctahedronGeometry(.4), 0xffc83d, { mat: { emissive: 0x8a6000, emissiveIntensity: .6, metalness: .4, roughness: .3 } });
  const hint = ui(ctx.stage, 'g3hint');
  const ROT = { R: 0, D: -Math.PI / 2, L: Math.PI, U: Math.PI / 2 };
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
    const t = performance.now() / 1000;
    if (wallsFor !== walls) buildWalls();
    const alive = state !== 'dead';
    head.visible = alive && body.length > 0;
    if (head.visible) { head.position.set(wx(body[0]), 0, wz(body[0])); head.rotation.y = ROT[dir]; headM.material = k3.mat('#4fd69c'); }
    bodyP.sync(alive ? body.slice(1) : [], (m, i, k) => { const tt = (k + 1) / Math.max(1, body.length - 1); m.material = k3.mat(`hsl(${Math.round(140 - tt * 40)},70%,${Math.round(55 - tt * 15)}%)`); m.position.set(wx(i), .31, wz(i)); m.scale.setScalar(1 - tt * .18); });
    fruitG.visible = fruit >= 0; if (fruit >= 0) { fruitG.position.set(wx(fruit), Math.sin(t * 3) * .08, wz(fruit)); fruitG.rotation.y = t; }
    starM.visible = !!bonus && (bonus.t >= 2 || Math.floor(bonus.t * 6) % 2 === 0); if (bonus) { starM.position.set(wx(bonus.i), .55 + Math.sin(t * 4) * .1, wz(bonus.i)); starM.rotation.y = t * 2; }
    partP.sync(parts, (m, p) => { m.position.set(p.x / CS - N / 2, .4 + (1 - p.t), p.y / CS - N / 2); m.scale.setScalar(Math.max(.01, p.t * 1.5)); });
    hint.hidden = state !== 'ready'; if (state === 'ready') hint.textContent = ctx.str('eatN', goal) + ' · ' + ctx.str('tapStart');
    k3.render();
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
