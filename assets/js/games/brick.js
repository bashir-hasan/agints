// Brick breaker: 50 generated levels, power-ups, mouse/touch/keyboard paddle.
export default async function brick(ctx) {
  const W = 480, H = 640, TOTAL = 50;
  const k3 = await ctx.three({ aspect: W / H, bg: 0x141127, fov: 42, sky: 0xcfd8ff, ground: 0x1a1430, sunPos: [4, 16, 10], shadowSize: 10 });
  const { roundedBox } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas;
  camera.position.set(0, 22.5, 10.5); camera.lookAt(0, 0, .9);
  const X = (x) => (x - W / 2) / 40, Z = (y) => (y - H / 2) / 40;
  const hint = document.createElement('div'); hint.className = 'g3hint'; hint.textContent = ctx.str('tapStart'); ctx.stage.append(hint);
  // arena
  k3.mesh(new THREE.PlaneGeometry(13, 17.2).rotateX(-Math.PI / 2), 0x221d3d, { receive: true, cast: false }).position.set(0, -.3, 0);
  const grid = new THREE.GridHelper(17, 34, 0x3b3366, 0x2a2450); grid.position.y = -.29; grid.scale.x = 13 / 17; scene.add(grid);
  const wallM = { mat: { color: 0x3b2f6b, roughness: .4, metalness: .2 } };
  for (const [w, d, x, z] of [[.4, 17.2, -6.5, 0], [.4, 17.2, 6.5, 0], [13.4, .4, 0, -8.6]]) k3.mesh(new THREE.BoxGeometry(w, .9, d), 0x3b2f6b, Object.assign({ receive: true }, wallM)).position.set(x, .15, z);
  const brickGeo = roundedBox(THREE, 44 / 40 - .04, 18 / 40 - .04, .5, .07), padGeo = roundedBox(THREE, 1, .38, .4, .16), ballGeo = new THREE.SphereGeometry(.19, 20, 14), dropGeo = new THREE.TorusGeometry(.26, .1, 10, 20), partGeo = new THREE.BoxGeometry(.12, .12, .12);
  const padMesh = k3.mesh(padGeo, new THREE.MeshStandardMaterial({ color: 0xff7a45, emissive: 0xff5b2e, emissiveIntensity: .35, roughness: .3 }));
  const ballMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1c9, emissiveIntensity: .9 });
  const pool = (geo, mk) => { const list = []; return { get(i, m) { while (list.length <= i) { const me = k3.mesh(geo, m || mk()); list.push(me); } list[i].visible = true; return list[i]; }, hide(n) { for (let i = n; i < list.length; i++) list[i].visible = false; } }; };
  const bP = pool(brickGeo, () => 0xffffff), baP = pool(ballGeo, () => ballMat), dP = pool(dropGeo, () => 0xffffff), pP = pool(partGeo, () => 0xffffff);
  const DROPC = { W: 0x3d8bff, M: 0xa259ff, S: 0x18c1c9, L: 0xff6fb5 };
  const COLS = 10, BW = 44, BH = 18, GAP = 2, OX = (W - COLS * (BW + GAP) + GAP) / 2, OY = 70;
  const HUE = ['#ff5b2e', '#ffc83d', '#2bb673', '#3d8bff', '#a259ff', '#ff6fb5', '#18c1c9'];
  let level = 1, bricks = [], balls = [], drops = [], parts = [], paddle, lives, score, lost, state, wideT = 0, slowT = 0, shake = 0;

  function layout(n) {
    const r = ctx.rng('brick' + n), rows = Math.min(9, 4 + Math.floor(n / 6)), kind = n % 8, out = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < COLS; x++) {
      let on = true;
      if (kind === 1) on = (x + y) % 2 === 0;
      else if (kind === 2) on = Math.abs(x - 4.5) <= y + .5;
      else if (kind === 3) on = Math.abs(x - 4.5) + Math.abs(y - rows / 2) <= rows / 2 + 1.5;
      else if (kind === 4) on = y % 2 === 0 || x === 0 || x === COLS - 1;
      else if (kind === 5) on = r() > .25;
      else if (kind === 6) on = !(x > 2 && x < 7 && y > 0 && y < rows - 1);
      else if (kind === 7) on = (x % 3 !== 1) || y === 0;
      if (!on) continue;
      let hp = 1 + (r() < Math.min(.6, n / 50) ? 1 : 0) + (n > 20 && r() < .2 ? 1 : 0);
      const steel = n >= 8 && r() < Math.min(.12, n / 300) && y > 0;
      out.push({ x: OX + x * (BW + GAP), y: OY + y * (BH + GAP), hp: steel ? 99 : hp, max: hp, steel, col: HUE[(y + (n % 7)) % 7] });
    }
    if (!out.some((b) => !b.steel)) out[0].steel = false;
    return out;
  }
  const speed = () => (300 + level * 6) * (slowT > 0 ? .7 : 1);
  function newBall(stuck = true) { return { x: paddle.x, y: paddle.y - 10, vx: 0, vy: 0, r: 7, stuck }; }
  function startLevel(n) {
    level = n; bricks = layout(n); lives = 3; lost = 0; score = 0; drops = []; parts = []; wideT = slowT = 0;
    paddle = { x: W / 2, y: H - 40, w: 90, h: 14 }; balls = [newBall()]; state = 'ready';
    ctx.hud({ level: n, score: 0, extra: '❤'.repeat(lives), extraLabel: ctx.str('lives') });
  }
  function launch() { balls.forEach((b) => { if (b.stuck) { b.stuck = false; const a = -Math.PI / 2 + (Math.random() - .5) * .6; b.vx = Math.cos(a) * speed(); b.vy = Math.sin(a) * speed(); } }); if (state === 'ready') state = 'play'; ctx.sound.play('jump', 1.4); }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, startLevel); }
  ctx.menu = menu;

  function burst(x, y, col, n = 8) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 260, vy: (Math.random() - .5) * 260, t: .5, col }); }
  function hitBrick(b) {
    if (b.steel) { ctx.sound.play('hit', .6); return; }
    b.hp--; score += 10; ctx.sound.play('hit', 1 + (bricks.length % 5) * .08);
    if (b.hp <= 0) { score += 15; burst(b.x + BW / 2, b.y + BH / 2, b.col); bricks.splice(bricks.indexOf(b), 1); if (Math.random() < .13) drops.push({ x: b.x + BW / 2, y: b.y, k: 'WMSL'[Math.floor(Math.random() * (lives < 3 ? 4 : 3))] }); }
    ctx.hud({ score });
    if (!bricks.some((x) => !x.steel)) win();
  }
  function win() {
    state = 'won'; const stars = lost === 0 ? 3 : lost === 1 ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.best(score + level * 1000); ctx.sound.play('win');
    ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] }
      : { icon: '🎉', title: ctx.str('cleared'), stars, buttons: [{ label: ctx.str('next'), fn: () => startLevel(level + 1) }, { label: ctx.str('levels'), fn: menu }] });
  }
  function loseBall() {
    lives--; lost++; shake = .3; ctx.sound.play('bad'); ctx.hud({ extra: '❤'.repeat(Math.max(0, lives)) });
    if (lives <= 0) { state = 'over'; ctx.sound.play('lose'); ctx.overlay({ icon: '💥', title: ctx.str('gameOver'), buttons: [{ label: ctx.str('retry'), fn: () => startLevel(level) }, { label: ctx.str('levels'), fn: menu }] }); return; }
    paddle.w = 90; wideT = 0; balls = [newBall()]; state = 'ready';
  }
  function update(dt) {
    if (state !== 'play' && state !== 'ready') return;
    const kd = (ctx.held.has('ArrowLeft') || ctx.held.has('a') ? -1 : 0) + (ctx.held.has('ArrowRight') || ctx.held.has('d') ? 1 : 0);
    paddle.x += kd * 520 * dt;
    paddle.w = wideT > 0 ? 140 : 90; wideT -= dt; slowT -= dt; shake = Math.max(0, shake - dt);
    paddle.x = Math.max(paddle.w / 2, Math.min(W - paddle.w / 2, paddle.x));
    for (const b of [...balls]) {
      if (b.stuck) { b.x = paddle.x; b.y = paddle.y - b.r - paddle.h / 2; continue; }
      const sp = Math.hypot(b.vx, b.vy), want = speed(); b.vx *= want / sp; b.vy *= want / sp;
      const steps = Math.ceil(sp * dt / 5);
      for (let s = 0; s < steps; s++) {
        b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y < b.r + 40) { b.y = b.r + 40; b.vy = Math.abs(b.vy); }
        if (b.vy > 0 && b.y + b.r >= paddle.y - paddle.h / 2 && b.y < paddle.y + paddle.h / 2 && Math.abs(b.x - paddle.x) < paddle.w / 2 + b.r) {
          const off = (b.x - paddle.x) / (paddle.w / 2), a = -Math.PI / 2 + off * 1.05; b.vx = Math.cos(a) * want; b.vy = Math.sin(a) * want; b.y = paddle.y - paddle.h / 2 - b.r; ctx.sound.play('move', 1.2);
        }
        for (const k of bricks) {
          if (b.x + b.r < k.x || b.x - b.r > k.x + BW || b.y + b.r < k.y || b.y - b.r > k.y + BH) continue;
          const ox = Math.min(b.x + b.r - k.x, k.x + BW - (b.x - b.r)), oy = Math.min(b.y + b.r - k.y, k.y + BH - (b.y - b.r));
          if (ox < oy) b.vx = b.x < k.x + BW / 2 ? -Math.abs(b.vx) : Math.abs(b.vx); else b.vy = b.y < k.y + BH / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
          hitBrick(k); break;
        }
        if (state === 'won') return;
      }
      if (b.y > H + 20) balls.splice(balls.indexOf(b), 1);
    }
    if (!balls.length) loseBall();
    for (const d of [...drops]) {
      d.y += 150 * dt;
      if (d.y > paddle.y - 14 && d.y < paddle.y + 14 && Math.abs(d.x - paddle.x) < paddle.w / 2 + 12) {
        drops.splice(drops.indexOf(d), 1); ctx.sound.play('coin'); score += 50; ctx.hud({ score });
        if (d.k === 'W') wideT = 12; else if (d.k === 'S') slowT = 10; else if (d.k === 'L') { lives = Math.min(5, lives + 1); ctx.hud({ extra: '❤'.repeat(lives) }); }
        else if (d.k === 'M') { const src = balls.find((x) => !x.stuck) || balls[0]; if (src) for (const a of [-.5, .5]) { const sp = Math.hypot(src.vx, src.vy) || speed(); const ang = Math.atan2(src.vy || -1, src.vx) + a; balls.push({ x: src.x, y: src.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 7, stuck: false }); } }
      } else if (d.y > H) drops.splice(drops.indexOf(d), 1);
    }
    for (const p of [...parts]) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.t -= dt; if (p.t <= 0) parts.splice(parts.indexOf(p), 1); }
  }
  function draw() {
    if (!paddle) return;
    const t = performance.now() / 1000;
    bricks.forEach((k, i) => { const m = bP.get(i, k3.mat(k.steel ? '#8a90a0' : k.col, k.steel ? { metalness: .8, roughness: .25 } : { roughness: .45 })); m.position.set(X(k.x + BW / 2), k.hp < k.max ? .05 : .2, Z(k.y + BH / 2)); m.scale.y = k.hp < k.max ? .6 : 1; });
    bP.hide(bricks.length);
    padMesh.scale.x = paddle.w / 40; padMesh.position.set(X(paddle.x), .2, Z(paddle.y));
    balls.forEach((b, i) => { const m = baP.get(i); m.position.set(X(b.x), .25, Z(b.y)); }); baP.hide(balls.length);
    drops.forEach((d, i) => { const m = dP.get(i, k3.mat('#' + DROPC[d.k].toString(16).padStart(6, '0'), { emissive: DROPC[d.k], emissiveIntensity: .5 })); m.position.set(X(d.x), .4, Z(d.y)); m.rotation.set(t * 3, t * 2, 0); }); dP.hide(drops.length);
    parts.forEach((p, i) => { const m = pP.get(i, k3.mat(p.col, { emissive: p.col, emissiveIntensity: .4 })); m.position.set(X(p.x), .3 + (.5 - p.t), Z(p.y)); m.scale.setScalar(Math.max(.01, p.t * 2)); }); pP.hide(parts.length);
    camera.position.x = shake > 0 ? (Math.random() - .5) * shake : 0;
    hint.hidden = state !== 'ready';
    k3.render();
  }

  const move = (e) => { if (!paddle) return; const p = k3.pick(e, .2); if (p) paddle.x = p.x * 40 + W / 2; };
  c.addEventListener('pointermove', move);
  c.addEventListener('pointerdown', (e) => { move(e); if (state === 'ready') launch(); });
  ctx.onKey((e) => { if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') && state === 'ready') launch(); });
  ctx.test = { win, lose: () => { lives = 1; loseBall(); } };
  startLevel(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(update, draw);
}
