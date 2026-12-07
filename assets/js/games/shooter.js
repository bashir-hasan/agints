// Star defender: 30 waves, a boss every fifth wave, power-ups. Auto-fire; move with keys, mouse or finger.
export default async function shooter(ctx) {
  const W = 480, H = 640, TOTAL = 30;
  const k3 = await ctx.three({ aspect: W / H, bg: 0x07060d, fov: 44, sky: 0xbfc8ff, ground: 0x120f22, hemi: 1.3, sunPos: [3, 14, 6], shadowSize: 10 });
  const { pool, ui } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas;
  camera.position.set(0, 20, 11); camera.lookAt(0, 0, 1.1);
  const X = (x) => (x - W / 2) / 40, Z = (y) => (y - H / 2) / 40;
  // starfield streaming past below the play area
  const SN = 420, sp = new Float32Array(SN * 3); for (let i = 0; i < SN; i++) { sp[i * 3] = (Math.random() - .5) * 30; sp[i * 3 + 1] = -2 - Math.random() * 14; sp[i * 3 + 2] = (Math.random() - .5) * 34; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starPts = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .09, sizeAttenuation: true })); scene.add(starPts);
  const planet = k3.mesh(new THREE.SphereGeometry(3, 32, 20), 0x3b2f6b, { cast: false, mat: { roughness: .9, emissive: 0x1a1240, emissiveIntensity: .5 } }); planet.position.set(-8.5, -14, -7);
  // ship
  const shipG = new THREE.Group(); scene.add(shipG);
  const hull = k3.mesh(new THREE.ConeGeometry(.34, 1.1, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4), 0xe8ecf5, { parent: shipG, mat: { metalness: .5, roughness: .3 } }); hull.scale.y = .5;
  const wing = k3.mesh(new THREE.BoxGeometry(1, .06, .38), 0xc7cde0, { parent: shipG, mat: { metalness: .5, roughness: .35 } }); wing.position.z = .22;
  const cock = k3.mesh(new THREE.SphereGeometry(.13, 14, 10), 0x3d8bff, { parent: shipG, mat: { emissive: 0x1d5bd0, emissiveIntensity: .6 } }); cock.position.set(0, .12, -.08); cock.scale.z = 1.8;
  const flame = k3.mesh(new THREE.ConeGeometry(.13, .5, 10).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff9a3d }), { parent: shipG, cast: false }); flame.position.z = .7;
  const shieldM = k3.mesh(new THREE.SphereGeometry(.75, 24, 16), new THREE.MeshBasicMaterial({ color: 0x18c1c9, transparent: true, opacity: .25 }), { parent: shipG, cast: false });
  // enemies
  const foeGeo = new THREE.SphereGeometry(.4, 18, 12), finGeo = new THREE.BoxGeometry(.16, .1, .28), eyeGeo = new THREE.SphereGeometry(.08, 8, 8);
  function makeFoe() { const gq = new THREE.Group(); scene.add(gq); const b = k3.mesh(foeGeo, 0xffffff, { parent: gq }); b.scale.set(1, .6, .7); const f1 = k3.mesh(finGeo, 0xffffff, { parent: gq }); f1.position.x = -.48; const f2 = k3.mesh(finGeo, 0xffffff, { parent: gq }); f2.position.x = .48; const e1 = k3.mesh(eyeGeo, 0xffffff, { parent: gq }); e1.position.set(-.15, .15, .2); const e2 = k3.mesh(eyeGeo, 0xffffff, { parent: gq }); e2.position.set(.15, .15, .2); gq.userData = { b, f1, f2, e1, e2 }; return gq; }
  const boss = new THREE.Group(); scene.add(boss); boss.visible = false;
  { const b = k3.mesh(new THREE.SphereGeometry(1, 28, 18), 0xa259ff, { parent: boss, mat: { metalness: .3, roughness: .35 } }); b.scale.set(1.5, .5, .75); const d = k3.mesh(new THREE.SphereGeometry(.6, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0xffc83d, { parent: boss, mat: { emissive: 0x6b4a00, emissiveIntensity: .5 } }); d.position.y = .2; for (const o of [-.75, 0, .75]) { const gun = k3.mesh(new THREE.CylinderGeometry(.1, .12, .5, 10).rotateX(Math.PI / 2), 0x16151d, { parent: boss }); gun.position.set(o, -.1, .7); } }
  const foeP = pool(k3, () => makeFoe()), shotP = pool(k3, new THREE.BoxGeometry(.08, .08, .4), new THREE.MeshBasicMaterial({ color: 0xffd27a })), bombP = pool(k3, new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff5b6e }));
  const DROPG = { P: new THREE.OctahedronGeometry(.3), S: new THREE.IcosahedronGeometry(.28), L: new THREE.TorusKnotGeometry(.16, .07, 40, 6) }, DROPC = { P: 0xffc83d, S: 0x18c1c9, L: 0xff6fb5 };
  const dropP = pool(k3, (d) => k3.mesh(DROPG.P, 0xffffff)), partP = pool(k3, new THREE.BoxGeometry(.09, .09, .09), 0xffffff);
  const bannerEl = ui(ctx.stage, 'g3banner'), bossBar = ui(ctx.stage, 'g3bar g3boss'), bossIn = document.createElement('i'); bossBar.append(bossIn);
  let wave, ship, shots, foes, bombs, drops, parts, lives, score, fireT, state, banner, inv, power, powerT, target, shield;
  const ENEMY = [['#ff6fb5', '#ffd1e8'], ['#3d8bff', '#bcd7ff'], ['#2bb673', '#c4f0d8'], ['#ffc83d', '#fff0c2']];

  function startWave(n) {
    wave = n; foes = []; bombs = []; banner = 1.8;
    if (n % 5 === 0) {
      foes.push({ boss: true, x: W / 2, y: -80, ty: 120, hp: 60 + n * 12, max: 60 + n * 12, w: 120, h: 60, t: 0, fire: 0 });
      banner = 2.2; ctx.sound.play('boom');
    } else {
      const rows = Math.min(5, 2 + Math.floor(n / 4)), cols = Math.min(8, 5 + Math.floor(n / 6));
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        const hp = 1 + (r === 0 && n > 6 ? 1 : 0) + (n > 15 && r < 2 ? 1 : 0);
        foes.push({ hx: 60 + k * ((W - 120) / Math.max(1, cols - 1)), hy: 80 + r * 46, x: W / 2, y: -40 - r * 40, hp, kind: r % 4, dive: null, t: Math.random() * 6 });
      }
    }
    const d = ctx.save(); if ((d.unlocked || 1) < n) { d.unlocked = Math.min(TOTAL, n); ctx.store(d); }
    ctx.hud({ level: n });
  }
  function start(n) {
    ship = { x: W / 2, y: H - 70 }; shots = []; drops = []; parts = []; lives = 3; score = 0; fireT = 0; state = 'play'; inv = 2; power = 1; powerT = 0; target = null; shield = 0;
    ctx.hud({ score: 0, extra: '❤'.repeat(lives), extraLabel: ctx.str('lives'), scoreLabel: ctx.str('score') });
    startWave(n);
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, null, start, { title: ctx.str('wave') }); }
  ctx.menu = menu;
  const boom = (x, y, col, n = 14) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 300, vy: (Math.random() - .5) * 300, t: .6, col }); };

  function hurt() {
    if (inv > 0) return; if (shield > 0) { shield = 0; inv = 1; ctx.sound.play('hit', .5); return; }
    lives--; inv = 2; boom(ship.x, ship.y, '#ffd27a', 26); ctx.sound.play('boom'); ctx.hud({ extra: '❤'.repeat(Math.max(0, lives)) }); power = 1;
    if (lives <= 0) {
      state = 'over'; ctx.sound.play('lose'); const nb = ctx.best(score);
      ctx.overlay({ icon: '💥', title: ctx.str('gameOver'), text: ctx.str('shots', wave) + ' · ' + ctx.str('score') + ' ' + score + (nb ? ' · ' + ctx.str('newBest') : ''), buttons: [{ label: ctx.str('retry'), fn: () => start(wave) }, { label: ctx.str('levels'), fn: menu }] });
    }
  }
  function update(dt) {
    if (state !== 'play') return;
        banner -= dt; inv -= dt; powerT -= dt; if (powerT <= 0) power = 1;
    let mx = (ctx.held.has('ArrowRight') || ctx.held.has('d') ? 1 : 0) - (ctx.held.has('ArrowLeft') || ctx.held.has('a') ? 1 : 0);
    let my = (ctx.held.has('ArrowDown') || ctx.held.has('s') ? 1 : 0) - (ctx.held.has('ArrowUp') || ctx.held.has('w') ? 1 : 0);
    if (mx || my) { target = null; ship.x += mx * 330 * dt; ship.y += my * 330 * dt; }
    else if (target) { const dx = target.x - ship.x, dy = target.y - ship.y, d = Math.hypot(dx, dy), st = Math.min(d, 520 * dt); if (d > 1) { ship.x += dx / d * st; ship.y += dy / d * st; } }
    ship.x = Math.max(20, Math.min(W - 20, ship.x)); ship.y = Math.max(H * .45, Math.min(H - 30, ship.y));
    fireT -= dt;
    if (fireT <= 0) { fireT = .2; ctx.sound.play('shoot'); const xs = power >= 3 ? [-14, 0, 14] : power === 2 ? [-8, 8] : [0]; xs.forEach((o, i) => shots.push({ x: ship.x + o, y: ship.y - 20, vx: power >= 3 ? (i - 1) * 60 : 0 })); }
    for (const s of [...shots]) { s.y -= 620 * dt; s.x += s.vx * dt; if (s.y < -10) shots.splice(shots.indexOf(s), 1); }
    const t = performance.now() / 1000, lvl = Math.min(1, wave / 25);
    for (const f of [...foes]) {
      if (f.boss) {
        f.t += dt; f.y += (f.ty - f.y) * Math.min(1, dt * 2); f.x = W / 2 + Math.sin(f.t * .9) * 150; f.fire -= dt;
        if (f.fire <= 0) { f.fire = Math.max(.35, 1.1 - wave / 40); const n = 5 + Math.floor(wave / 10) * 2; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i - (n - 1) / 2) * .22 + Math.sin(f.t) * .3; bombs.push({ x: f.x, y: f.y + 30, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170 }); } }
      } else if (f.dive) {
        f.dive.t += dt; f.x += f.dive.vx * dt; f.y += (220 + 120 * lvl) * dt; f.x += Math.sin(f.dive.t * 4) * 120 * dt;
        if (f.y > H + 30) { f.y = -30; f.dive = null; }
      } else {
        const sway = Math.sin(t * .8) * 40; f.x += (f.hx + sway - f.x) * Math.min(1, dt * 3); f.y += (f.hy + Math.sin(t * 2 + f.hx) * 4 - f.y) * Math.min(1, dt * 3);
        if (Math.random() < dt * (.04 + lvl * .12)) f.dive = { t: 0, vx: (ship.x - f.x) * .4 };
        if (Math.random() < dt * (.08 + lvl * .25)) bombs.push({ x: f.x, y: f.y + 10, vx: 0, vy: 200 + lvl * 120 });
      }
      for (const s of shots) {
        const hw = f.boss ? f.w / 2 : 18, hh = f.boss ? f.h / 2 : 14;
        if (Math.abs(s.x - f.x) < hw && Math.abs(s.y - f.y) < hh) {
          shots.splice(shots.indexOf(s), 1); f.hp--; score += f.boss ? 5 : 10;
          if (f.hp <= 0) {
            foes.splice(foes.indexOf(f), 1); boom(f.x, f.y, f.boss ? '#ffc83d' : ENEMY[f.kind][0], f.boss ? 60 : 14); ctx.sound.play(f.boss ? 'win' : 'pop'); score += f.boss ? 500 : 20;
            if (Math.random() < (f.boss ? 1 : .07)) drops.push({ x: f.x, y: f.y, k: f.boss ? 'P' : 'PSL'[Math.floor(Math.random() * 3)] });
          } else ctx.sound.play('hit', 1.5);
          ctx.hud({ score }); break;
        }
      }
      if (foes.includes(f) && !f.boss && Math.abs(f.x - ship.x) < 26 && Math.abs(f.y - ship.y) < 24) { foes.splice(foes.indexOf(f), 1); boom(f.x, f.y, '#fff'); hurt(); }
    }
    for (const b of [...bombs]) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > H + 10 || b.x < -10 || b.x > W + 10) bombs.splice(bombs.indexOf(b), 1); else if (Math.abs(b.x - ship.x) < 12 && Math.abs(b.y - ship.y) < 16) { bombs.splice(bombs.indexOf(b), 1); hurt(); } }
    for (const d of [...drops]) { d.y += 120 * dt; if (Math.abs(d.x - ship.x) < 24 && Math.abs(d.y - ship.y) < 24) { drops.splice(drops.indexOf(d), 1); ctx.sound.play('coin'); if (d.k === 'P') { power = Math.min(3, power + 1); powerT = 15; } else if (d.k === 'S') shield = 1; else { lives = Math.min(5, lives + 1); ctx.hud({ extra: '❤'.repeat(lives) }); } } else if (d.y > H) drops.splice(drops.indexOf(d), 1); }
    for (const p of [...parts]) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; if (p.t <= 0) parts.splice(parts.indexOf(p), 1); }
    if (state === 'play' && !foes.length) {
      if (wave >= TOTAL) { state = 'won'; ctx.best(score); ctx.sound.play('win'); ctx.overlay({ icon: '🏆', title: ctx.str('allDone'), text: ctx.str('score') + ' ' + score, buttons: [{ label: ctx.str('again'), fn: () => start(1) }] }); }
      else { score += 100; ctx.hud({ score }); startWave(wave + 1); }
    }
  }
  function draw() {
    const t = performance.now() / 1000;
    const arr = starPts.geometry.attributes.position.array; for (let i = 0; i < SN; i++) { arr[i * 3 + 2] += (state === 'play' ? .06 : .02) * (1 + (i % 3)); if (arr[i * 3 + 2] > 17) arr[i * 3 + 2] = -17; } starPts.geometry.attributes.position.needsUpdate = true;
    planet.rotation.y = t * .05;
    shipG.visible = state === 'play' && (inv <= 0 || Math.floor(inv * 10) % 2 === 0);
    shipG.position.set(X(ship.x), .3, Z(ship.y)); shipG.rotation.z += ((target ? (target.x - ship.x) * -.004 : 0) - shipG.rotation.z) * .2;
    flame.scale.z = .8 + Math.random() * .5; shieldM.visible = shield > 0;
    const regular = foes.filter((f) => !f.boss), bf = foes.find((f) => f.boss);
    foeP.sync(regular, (gq, f) => { const [a, b] = ENEMY[f.kind], u = gq.userData; u.b.material = k3.mat(a, { emissive: f.hp > 1 ? 0xffffff : 0x000000, emissiveIntensity: f.hp > 1 ? .18 : 0 }); u.f1.material = u.f2.material = k3.mat(a); u.e1.material = u.e2.material = k3.mat(b, { emissive: b, emissiveIntensity: .5 }); gq.position.set(X(f.x), .3 + Math.sin(t * 3 + f.t) * .08, Z(f.y)); const wob = Math.sin(t * 5 + (f.hx || 0)) * .4; u.f1.rotation.z = wob; u.f2.rotation.z = -wob; gq.rotation.x = f.dive ? .5 : 0; gq.rotation.y = f.dive ? Math.sin(f.dive.t * 4) * .6 : 0; });
    boss.visible = !!bf; bossBar.hidden = !bf;
    if (bf) { boss.position.set(X(bf.x), .4, Z(bf.y)); boss.rotation.y = Math.sin(bf.t) * .2; bossIn.style.width = (100 * bf.hp / bf.max) + '%'; }
    shotP.sync(shots, (m, s) => m.position.set(X(s.x), .3, Z(s.y)));
    bombP.sync(bombs, (m, b) => m.position.set(X(b.x), .3, Z(b.y)));
    dropP.sync(drops, (m, d) => { m.geometry = DROPG[d.k]; m.material = k3.mat('#' + DROPC[d.k].toString(16).padStart(6, '0'), { emissive: DROPC[d.k], emissiveIntensity: .45 }); m.position.set(X(d.x), .4, Z(d.y)); m.rotation.set(t * 2, t * 3, 0); });
    partP.sync(parts, (m, p) => { m.material = k3.mat(p.col, { emissive: p.col, emissiveIntensity: .6 }); m.position.set(X(p.x), .3 + (.6 - p.t), Z(p.y)); m.scale.setScalar(Math.max(.01, p.t * 2)); });
    bannerEl.hidden = !(banner > 0); if (banner > 0) { bannerEl.style.opacity = Math.min(1, banner); bannerEl.textContent = wave % 5 === 0 ? ctx.str('boss') : ctx.str('shots', wave); }
    k3.render();
  }
  const tgt = (e) => { const p = k3.pick(e, .3); if (!p) return; target = { x: p.x * 40 + W / 2, y: p.z * 40 + H / 2 - (e.pointerType === 'touch' ? 60 : 0) }; };
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); tgt(e); });
  c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) tgt(e); });
  ctx.test = { win: () => { foes = []; }, lose: () => { lives = 1; inv = 0; shield = 0; hurt(); } };
  start(1);
  ctx.loop(update, draw);
}
