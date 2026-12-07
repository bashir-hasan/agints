// Box pusher: 60 levels made by pulling boxes backwards from their targets, so every level can be solved.
export default async function sokoban(ctx) {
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

  const k3 = await ctx.three({ aspect: 1.25, bg: 0x17151f, fov: 38, sky: 0xfff3e0, ground: 0x2a2236, sunPos: [5, 14, 8], shadowSize: 10, real: true, env: 1, bloom: 0, ao: 1, aoRadius: .6 });
  const { roundedBox } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas;
  await k3.hdri('/assets/real/hdri/studio.hdr', { intensity: .9 }).catch(() => {}); k3.sun.intensity = 1.8; k3.sun.color.set(0xfff1dc);
  const brick = k3.pbr('red_brick_03', { repeat: [1, 1] }), floorMat = k3.pbr('concrete_floor_02', { repeat: [1, 1] });
  let crateModel = null, duckModel = null;
  try { const [cm, dm] = await Promise.all([k3.model('cardboard_box_01'), k3.model('rubber_duck_toy')]); const fitTo = (m, size) => { m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3()), ct = b.getCenter(new THREE.Vector3()), sc = size / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(sc); m.position.set(-ct.x * sc, -b.min.y * sc, -ct.z * sc); const g = new THREE.Group(); g.add(m); return g; }; crateModel = fitTo(cm, .86); duckModel = fitTo(dm, .9); duckModel.rotation.y = Math.PI / 2; } catch (e) {}
  let lvlG = null, boxMs = new Map(), boxPos = new Map();
  const wx = (x) => x - L.w / 2 + .5, wz = (y) => y - L.h / 2 + .5;
  const brickBox = new THREE.BoxGeometry(1, 1, 1), wallGeo = roundedBox(THREE, 1, 1, 1, .1), floorGeo = new THREE.BoxGeometry(1, .2, 1), boxGeo = roundedBox(THREE, .8, .8, .8, .1), goalGeo = new THREE.RingGeometry(.22, .34, 28).rotateX(-Math.PI / 2);
  const crate = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#c98a3e'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8a5a22'; g.lineWidth = 12; g.strokeRect(6, 6, 116, 116); g.lineWidth = 10; g.beginPath(); g.moveTo(12, 12); g.lineTo(116, 116); g.stroke(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const boxMat = new THREE.MeshStandardMaterial({ map: crate, roughness: .7 }), boxOkMat = new THREE.MeshStandardMaterial({ map: crate, color: 0x9dffb8, emissive: 0x1a8a44, emissiveIntensity: .45, roughness: .6 });
  // player: round body with eyes
  const me = new THREE.Group(); scene.add(me); if (duckModel) me.add(duckModel);
  const meB = duckModel || k3.mesh(new THREE.CapsuleGeometry(.26, .3, 6, 16), 0xff5b2e, { parent: me, mat: { roughness: .35 } }); if (!duckModel) meB.position.y = .45;
  if (!duckModel) for (const sd of [-1, 1]) { const e = k3.mesh(new THREE.SphereGeometry(.08, 10, 8), 0xffffff, { parent: me }); e.position.set(.2, .62, sd * .1); const pu = k3.mesh(new THREE.SphereGeometry(.04, 8, 6), 0x16151d, { parent: e }); pu.position.x = .05; }
  const ROT = { R: 0, D: -Math.PI / 2, L: Math.PI, U: Math.PI / 2 }; let face = 'D';
  function build() {
    if (lvlG) scene.remove(lvlG); lvlG = new THREE.Group(); scene.add(lvlG); boxMs.forEach((m) => scene.remove(m)); boxMs = new Map();
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      if (L.wall[y][x]) { const m = k3.mesh(brickBox, brick, { parent: lvlG, receive: true }); m.position.set(wx(x), .5, wz(y)); m.rotation.y = ((x * 7 + y * 3) % 4) * Math.PI / 2; continue; }
      const f = k3.mesh(floorGeo, floorMat, { parent: lvlG, receive: true, cast: false }); f.position.set(wx(x), -.1, wz(y));
      if (L.goals.has(key(x, y))) { const gm = k3.mesh(goalGeo, 0x2bb673, { parent: lvlG, cast: false, mat: { emissive: 0x2bb673, emissiveIntensity: .5 } }); gm.position.set(wx(x), .012, wz(y)); }
    }
    const s = Math.max(L.w, L.h * 1.25); camera.position.set(0, s * 1.15, s * .78); camera.lookAt(0, 0, .3);
    me.position.set(wx(px), 0, wz(py));
  }
  function sync() {
    const gone = [...boxMs.keys()].filter((k) => !boxes.has(k)), added = [...boxes].filter((k) => !boxMs.has(k));
    gone.forEach((k, i) => { const m = boxMs.get(k); boxMs.delete(k); if (added[i] != null) boxMs.set(added[i], m); else scene.remove(m); });
    added.slice(gone.length).forEach((k) => { const m = crateModel ? crateModel.clone(true) : k3.mesh(boxGeo, boxMat); if (crateModel) scene.add(m); m.position.set(wx(k % 100), crateModel ? 0 : .4, wz(Math.floor(k / 100))); boxMs.set(k, m); });
    boxMs.forEach((m, k) => { const ok = L.goals.has(k); if (m.isMesh) m.material = ok ? boxOkMat : boxMat; else m.traverse((o) => { if (o.isMesh) { if (!o.userData.base) o.userData.base = o.material; o.material = ok ? (o.userData.okMat || (o.userData.okMat = Object.assign(o.userData.base.clone(), { emissive: new THREE.Color(0x1a8a44), emissiveIntensity: .55 }))) : o.userData.base; } }); });
  }
  function draw() { sync(); ctx.hud({ score: moves }); }
  const tmp = new THREE.Vector3();
  function render() {
    if (!L) return; const t = performance.now() / 1000;
    tmp.set(wx(px), 0, wz(py)); me.position.lerp(tmp, .35); const moving = me.position.distanceTo(tmp) > .02;
    meB.position.y = (duckModel ? 0 : .45) + (moving ? Math.abs(Math.sin(t * 20)) * .08 : Math.sin(t * 3) * .02);
    me.rotation.y += (((ROT[face] - me.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * .3;
    boxMs.forEach((m, k) => { tmp.set(wx(k % 100), crateModel ? 0 : .4, wz(Math.floor(k / 100))); m.position.lerp(tmp, .35); });
    k3.render();
  }
  function step(dir) {
    if (won) return false; face = dir; const [dx, dy] = D[dir], nx = px + dx, ny = py + dy;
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
  c.addEventListener('click', (e) => {
    if (Date.now() - swiped < 300 || won) return;
    const p = k3.pick(e, 0); if (!p) return; const tx = Math.floor(p.x + L.w / 2), ty = Math.floor(p.z + L.h / 2);
    if (tx < 0 || ty < 0 || tx >= L.w || ty >= L.h) return;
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
  ctx.later(ctx.onSwipe(c, (d) => { swiped = Date.now(); step(d); }, 28));
  ctx.dpad((d) => step(d), [['↶', undo, ctx.str('undo')], ['⟲', () => start(level), ctx.str('restartLevel')]]);
  ctx.test = { win: () => { boxes = new Set(L.goals); draw(); check(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(() => {}, render);
}
