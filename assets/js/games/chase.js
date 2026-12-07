// Maze chase: eat every dot, dodge four monsters, power dots let you chase them. 20 levels, new maze each level.
export default async function chase(ctx) {
  const C = 21, R = 21, T = 26, W = C * T, H = R * T, TOTAL = 20;
  const k3 = await ctx.three({ aspect: 1, bg: 0x0b0a14, fov: 40, sky: 0xe5dcff, ground: 0x120d1e, sunPos: [4, 18, 9], shadowSize: 14 });
  const { roundedBox, pool, ui } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas;
  camera.position.set(0, 30.5, 16); camera.lookAt(0, 0, 1);
  const PX = (px) => px / T - C / 2, PZ = (py) => py / T - R / 2, cx = (x) => x - C / 2 + .5, cz = (y) => y - R / 2 + .5;
  k3.mesh(new THREE.BoxGeometry(C + .6, .4, R + .6), 0x0d1410, { receive: true, cast: false, mat: { roughness: 1 } }).position.y = -.2;
  const wallGeo = roundedBox(THREE, 1, 1, .8, .1), wallMat = new THREE.MeshStandardMaterial({ color: 0x3b2a5c, roughness: .35, metalness: .2, emissive: 0x2a1650, emissiveIntensity: .35 });
  let wallMesh = null, wallFor = null;
  function buildWalls() { if (wallMesh) { scene.remove(wallMesh); wallMesh.dispose(); } const list = []; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (wall[y][x]) list.push([x, y]); wallMesh = new THREE.InstancedMesh(wallGeo, wallMat, list.length); wallMesh.castShadow = wallMesh.receiveShadow = !k3.low; const m4 = new THREE.Matrix4(); list.forEach(([x, y], i) => { m4.makeTranslation(cx(x), .4, cz(y)); wallMesh.setMatrixAt(i, m4); }); scene.add(wallMesh); wallFor = wall; }
  const dotMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffe48a, emissive: 0xffc83d, emissiveIntensity: .6 }), C * R); scene.add(dotMesh);
  const powP = pool(k3, new THREE.SphereGeometry(.28, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffe48a, emissive: 0xffc83d, emissiveIntensity: 1 }));
  // player: a green blob with eyes
  const plG = new THREE.Group(); scene.add(plG);
  const plB = k3.mesh(new THREE.SphereGeometry(.42, 22, 16), 0x2bd38a, { parent: plG, mat: { roughness: .3 } }); plB.position.y = .42;
  const eyes = (parent, y, r) => [-1, 1].map((sd) => { const e = k3.mesh(new THREE.SphereGeometry(r, 12, 10), 0xffffff, { parent }); const pu = k3.mesh(new THREE.SphereGeometry(r * .5, 8, 8), 0x16151d, { parent: e }); pu.position.x = r * .62; e.position.set(.3, y, sd * .16); return e; });
  eyes(plG, .6, .12);
  // monsters: spiky balls
  const spikeGeo = new THREE.IcosahedronGeometry(.36, 0), coreGeo = new THREE.SphereGeometry(.34, 18, 12);
  function makeGhost() { const gq = new THREE.Group(); scene.add(gq); const b = new THREE.Group(); gq.add(b); const core = k3.mesh(coreGeo, 0xffffff, { parent: b }); const sp = k3.mesh(spikeGeo, 0xffffff, { parent: b }); sp.scale.setScalar(1.25); b.position.y = .45; const e = new THREE.Group(); gq.add(e); eyes(e, .56, .11); gq.userData = { b, core, sp, e }; return gq; }
  const ghostP = pool(k3, () => makeGhost());
  const readyEl = ui(ctx.stage, 'g3banner');
  const ROT = { R: 0, D: -Math.PI / 2, L: Math.PI, U: Math.PI / 2 };
  const dm4 = new THREE.Matrix4();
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
    const now = performance.now();
    if (wallFor !== wall) buildWalls();
    let n = 0; for (const k of dots) { dm4.makeTranslation(cx(k % C), .3, cz(Math.floor(k / C))); dotMesh.setMatrixAt(n++, dm4); } dotMesh.count = n; dotMesh.instanceMatrix.needsUpdate = true;
    const pb = 1 + Math.sin(now / 150) * .25; powP.sync([...power], (m, k) => { m.position.set(cx(k % C), .35, cz(Math.floor(k / C))); m.scale.setScalar(pb); });
    ghostP.sync(ghosts, (gq, gh) => {
      const [x, y] = gh.out > 0 ? [gh.x * T + T / 2, gh.y * T + T / 2 + Math.sin(now / 200 + gh.i) * 3] : lerp(gh), u = gq.userData;
      const fr = fright > 0 && !gh.dead, blink = fr && fright < 2 && Math.floor(fright * 6) % 2;
      u.b.visible = !gh.dead; const col = fr ? (blink ? '#ffffff' : '#8fa3c7') : gh.col; u.core.material = u.sp.material = k3.mat(col, { roughness: .4, flatShading: true });
      gq.position.set(PX(x), 0, PZ(y)); u.b.rotation.y = now / 400 + gh.i; u.b.position.y = .45 + Math.abs(Math.sin(now / 160 + gh.i)) * .1; u.e.rotation.y = ROT[gh.dir];
    });
    plG.visible = state !== 'over';
    if (plG.visible) { const [x, y] = lerp(pl), sq = 1 + Math.sin(pl.mouth) * .1; plG.position.set(PX(x), 0, PZ(y)); plG.rotation.y = ROT[pl.dir]; plB.scale.set(1 / sq, sq, 1 / sq); }
    readyEl.hidden = state !== 'ready'; if (state === 'ready') readyEl.textContent = ctx.str('level') + ' ' + level;
    k3.render();
  }
  ctx.onKey((e) => { const d = ctx.DIR[e.key]; if (d) pl.want = d; });
  ctx.later(ctx.onSwipe(c, (d) => { pl.want = d; }, 16));
  ctx.dpad((d) => { pl.want = d; });
  ctx.test = { win: () => { dots.clear(); power.clear(); state = 'play'; }, lose: () => { lives = 1; state = 'play'; caught(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(update, draw);
}
