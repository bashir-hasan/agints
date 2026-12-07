// Dash runner: 20 levels, jump / double jump / slide, coins for stars.
export default async function runner(ctx) {
  const W = 640, H = 360, GY = 300, TOTAL = 20, S = 1 / 40;
  const k3 = await ctx.three({ aspect: W / H, bg: 0x9fc4e8, fov: 50, shadowSize: 9, far: 400, sunPos: [4, 12, 7], real: true, env: 1, bloom: .15, ao: .8, aoRadius: .4 });
  const { roundedBox } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas;
  scene.fog = new THREE.Fog(0xc9d6e2, 30, 140);
  const skyOk = await k3.hdri('/assets/real/hdri/sky.hdr', { background: true, intensity: 1 }).then(() => true, () => false);
  k3.sun.intensity = 2.4; k3.sun.color.set(0xfff0d8); k3.hemi.intensity = skyOk ? .15 : 1;
  const trail = k3.pbr('rocky_trail', { repeat: [1, 1] }), grassM = k3.pbr('leafy_grass', { repeat: [60, 12] }), crateM = k3.pbr('wood_table_001', { repeat: [1, 1], color: 0xffd2a0 });
  let duck = null, clumpSrc = null;
  try { const [dm, gm] = await Promise.all([k3.model('rubber_duck_toy'), null]); dm.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(dm), sz = b.getSize(new THREE.Vector3()), sc = 1.15 / Math.max(sz.x, sz.y, sz.z); dm.scale.setScalar(sc); dm.position.set(-b.getCenter(new THREE.Vector3()).x * sc, -b.min.y * sc, -b.getCenter(new THREE.Vector3()).z * sc); duck = new THREE.Group(); duck.add(dm); duck.rotation.y = Math.PI / 2; clumpSrc = gm; } catch (e) {}
  const ui = (cls) => { const d = document.createElement('div'); d.className = cls; ctx.stage.append(d); return d; };
  const hint = ui('g3hint'), bar = ui('g3bar'), barIn = document.createElement('i'), flashEl = ui('g3flash'); bar.append(barIn); hint.textContent = ctx.str('tapStart');
  const geos = new Map(), geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
  let world = null;
  // player
  const player = new THREE.Group(); scene.add(player);
  const bodyM = new THREE.MeshStandardMaterial({ color: 0xff5b2e, roughness: .4 });
  const body = k3.mesh(roundedBox(THREE, .62, .62, 1.05, .22), bodyM, { parent: player }); body.position.y = .35;
  const eyeW = k3.mat('#ffffff'), eyeB = k3.mat('#16151d');
  for (const z of [-.15, .15]) { const e = k3.mesh(new THREE.SphereGeometry(.11, 12, 10), eyeW, { parent: player }); e.position.set(.3, 1.05, z); const pu = k3.mesh(new THREE.SphereGeometry(.055, 8, 8), eyeB, { parent: player }); pu.position.set(.39, 1.05, z); }
  const legs = [-.15, .15].map((z) => { const l = k3.mesh(new THREE.BoxGeometry(.16, .38, .16), 0x16151d, { parent: player }); l.position.set(0, .15, z); l.geometry.translate(0, -.19, 0); l.position.y = .38; return l; });
  if (duck) { player.children.forEach((ch) => { ch.visible = false; }); player.add(duck); }
  const partGeo = new THREE.BoxGeometry(.12, .12, .12), partMat = k3.mat('#ffc021'), partMs = [];
  // grass clumps recycled around the runner (high quality only)
  const clumps = []; if (clumpSrc) for (let i = 0; i < 26; i++) { const m = clumpSrc.clone(true); m.scale.setScalar(.9 + Math.random() * .6); m.rotation.y = Math.random() * 6; m.userData.z = (i % 2 ? 1 : -1) * (2.6 + Math.random() * 7); m.userData.off = i * 2.1 + Math.random(); scene.add(m); clumps.push(m); }
  function buildWorld() {
    if (world) scene.remove(world); world = new THREE.Group(); scene.add(world);
    if (!skyOk) { const [sky, sky2] = THEMES[(level - 1) % 4]; scene.background = new THREE.Color(sky); scene.fog.color = new THREE.Color(sky2); }
    // the path: an earth bank topped with a rocky trail; gaps drop to the meadow below
    const gaps = obs.filter((o) => o.k === 'gap').sort((a, b) => a.x - b.x); let from = -600;
    const seg = (a, b) => { const w = (b - a) * S; const top = k3.mesh(new THREE.BoxGeometry(w, .3, 3.2), k3.pbr('rocky_trail', { repeat: [Math.max(1, Math.round(w / 3.2)), 1] }), { parent: world, receive: true, cast: false }); top.position.set((a + b) / 2 * S, -.15, 0); const bank = k3.mesh(new THREE.BoxGeometry(w, 2.4, 3.4), k3.pbr('rocky_trail', { repeat: [Math.max(1, Math.round(w / 2.4)), 1], color: 0x8a7560 }), { parent: world, receive: true, cast: false }); bank.position.set((a + b) / 2 * S, -1.5, 0); };
    for (const gp of gaps) { seg(from, gp.x); from = gp.x + gp.w; } seg(from, len + 1400);
    const meadow = k3.mesh(new THREE.PlaneGeometry((len + 3000) * S, 120).rotateX(-Math.PI / 2), grassM, { parent: world, receive: true, cast: false }); meadow.position.set((len / 2) * S, -2.6, 0); grassM.map.repeat.set((len + 3000) * S / 4, 30); grassM.normalMap && grassM.normalMap.repeat.set((len + 3000) * S / 4, 30); grassM.roughnessMap.repeat.set((len + 3000) * S / 4, 30);
    for (const o of obs) {
      if (o.k === 'gap') continue;
      if (o.k === 'spike') { const n = Math.round(o.w / 17); for (let i = 0; i < n; i++) { const m = k3.mesh(geo('spk', () => new THREE.ConeGeometry(.24, o.h * S * 1.3, 5)), 0x9aa0aa, { parent: world, mat: { metalness: 1, roughness: .25 } }); m.position.set((o.x + i * 17 + 8.5) * S, o.h * S * .65, (i % 2 ? .25 : -.25)); } continue; }
      if (o.k === 'bird') { const gq = new THREE.Group(); world.add(gq); const b = k3.mesh(geo('bird', () => new THREE.SphereGeometry(.4, 14, 10)), 0x3a3550, { parent: gq }); b.scale.set(1.1, .6, .7); const bk = k3.mesh(geo('beak', () => new THREE.ConeGeometry(.1, .3, 6)), 0xffc83d, { parent: gq }); bk.rotation.z = Math.PI / 2; bk.position.x = -.5; o.wings = [-1, 1].map((sd) => { const w = k3.mesh(geo('wing', () => new THREE.BoxGeometry(.4, .05, .6)), 0x4a4566, { parent: gq }); w.geometry.translate(0, 0, .3); w.scale.z = sd; return w; }); gq.position.set((o.x + o.w / 2) * S, (GY - o.y - o.h / 2) * S, 0); continue; }
      const m = k3.mesh(geo('box' + o.w + 'x' + o.h, () => new THREE.BoxGeometry(o.w * S, o.h * S, .9)), crateM, { parent: world, receive: true }); m.position.set((o.x + o.w / 2) * S, o.h * S / 2, 0);
      const st = k3.mesh(geo('str' + o.w + 'x' + o.h, () => new THREE.BoxGeometry(Math.hypot(o.w, o.h) * S * .98, .07, .94)), 0x6b4a2a, { parent: world, mat: { roughness: .8 } }); st.position.copy(m.position); st.rotation.z = Math.atan2(o.h, o.w);
    }
    for (const k of coins) { k.m = k3.mesh(geo('coin', () => new THREE.CylinderGeometry(.24, .24, .06, 20).rotateX(Math.PI / 2)), 0xffc83d, { parent: world, mat: { metalness: .7, roughness: .25, emissive: 0x6b4a00, emissiveIntensity: .4 } }); k.m.position.set(k.x * S, (GY - k.y) * S, 0); }
    const pole = k3.mesh(new THREE.CylinderGeometry(.06, .06, 2.8, 8), 0x444444, { parent: world }); pole.position.set((len + 120) * S, 1.4, -.6);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const cg = cv.getContext('2d'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { cg.fillStyle = (i + j) % 2 ? '#fff' : '#16151d'; cg.fillRect(i * 16, j * 16, 16, 16); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const flag = k3.mesh(new THREE.PlaneGeometry(1.2, .9), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide }), { parent: world }); flag.position.set((len + 120) * S + .6, 2.35, -.6);
    const arch = k3.mesh(new THREE.BoxGeometry(.2, 3, .2), 0x444444, { parent: world }); arch.position.set((len + 120) * S, 1.5, .9);
  }
  let level, obs, coins, got, totalCoins, x, len, speed, p, state, parts, flash;
  const THEMES = [['#7ec8ff', '#d7efff', '#4caf50', '#2e7d32'], ['#ffb38a', '#ffe2c9', '#c28e4a', '#8d6431'], ['#1c1838', '#3b2f6b', '#5b4b9a', '#2c2257'], ['#9be7d8', '#e6fff9', '#3fa58a', '#21705c']];

  function build(n) {
    const r = ctx.rng('run' + n); obs = []; coins = [];
    len = 2200 + n * 260; speed = 250 + n * 11;
    let at = 700;
    const kinds = ['spike', 'block'].concat(n >= 3 ? ['gap'] : [], n >= 5 ? ['bird'] : [], n >= 8 ? ['tall'] : [], n >= 11 ? ['double'] : []);
    while (at < len - 300) {
      const k = kinds[Math.floor(r() * kinds.length)];
      if (k === 'spike') obs.push({ k, x: at, w: 34 + Math.floor(r() * 2) * 26, h: 22 });
      else if (k === 'block') obs.push({ k, x: at, w: 40, h: 40 });
      else if (k === 'tall') obs.push({ k, x: at, w: 34, h: 74 });
      else if (k === 'gap') obs.push({ k, x: at, w: 80 + Math.floor(r() * 3) * 20, h: 0 });
      else if (k === 'bird') obs.push({ k, x: at, w: 38, h: 22, y: GY - 58 });
      else if (k === 'double') { obs.push({ k: 'spike', x: at, w: 34, h: 22 }); obs.push({ k: 'block', x: at + 150, w: 40, h: 40 }); at += 150; }
      const ch = r(); if (ch < .55) { const cy = k === 'bird' ? GY - 20 : GY - 70 - (k === 'tall' ? 50 : 0); for (let i = 0; i < 3; i++) coins.push({ x: at - 10 + i * 26, y: cy - Math.sin(i / 2 * Math.PI) * 14 }); }
      at += Math.max(260, 520 - n * 10) + r() * 240;
    }
    totalCoins = coins.length;
  }
  function start(n) {
    level = n; build(n); x = 0; got = 0; parts = []; flash = 0;
    p = { y: GY, vy: 0, jumps: 0, slide: 0, run: 0 }; state = 'ready'; buildWorld();
    ctx.hud({ level: n, score: 0, scoreLabel: '🪙', extra: '0%', extraLabel: ctx.str('finish') });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  function jump() {
    if (state === 'ready') { state = 'play'; }
    if (state !== 'play') return;
    if (p.jumps < 2) { p.vy = p.jumps ? -560 : -640; p.jumps++; p.slide = 0; ctx.sound.play('jump', p.jumps === 2 ? 1.3 : 1); }
  }
  function slide() { if (state === 'ready') state = 'play'; if (state === 'play') { p.slide = .65; if (p.y < GY) p.vy = Math.max(p.vy, 600); } }
  function crash() {
    state = 'dead'; flash = .4; ctx.sound.play('bad'); for (let i = 0; i < 20; i++) parts.push({ x: 120, y: p.y - 20, vx: (Math.random() - .5) * 300, vy: -Math.random() * 300, t: .7 });
    setTimeout(() => { if (state === 'dead') ctx.overlay({ icon: '🤕', title: ctx.str('crashed'), text: Math.round(x / len * 100) + '%', buttons: [{ label: ctx.str('retry'), fn: () => start(level) }, { label: ctx.str('levels'), fn: menu }] }); }, 650);
  }
  function update(dt) {
    for (const q of [...parts]) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 800 * dt; q.t -= dt; if (q.t <= 0) parts.splice(parts.indexOf(q), 1); }
    flash = Math.max(0, flash - dt);
    if (state !== 'play') return;
    x += speed * dt; p.run += dt;
    p.vy += 1900 * dt; p.y += p.vy * dt; p.slide = Math.max(0, p.slide - dt);
    const px = x + 120, ph = p.slide > 0 ? 26 : 46;
    const overGap = obs.some((o) => o.k === 'gap' && px - 8 > o.x && px + 8 < o.x + o.w);
    if (p.y >= GY && !overGap) { p.y = GY; p.vy = 0; p.jumps = 0; }
    if (p.y > H + 60) return crash();
    for (const o of obs) {
      if (o.k === 'gap') continue;
      const oy = o.y != null ? o.y : GY - o.h, top = p.y - ph;
      if (px + 12 > o.x + 4 && px - 12 < o.x + o.w - 4 && p.y > oy + 4 && top < oy + o.h - 2) return crash();
    }
    for (const k of [...coins]) if (Math.abs(k.x - px) < 22 && Math.abs(k.y - (p.y - ph / 2)) < 30) { coins.splice(coins.indexOf(k), 1); if (k.m) k.m.visible = false; got++; ctx.sound.play('coin'); ctx.hud({ score: got }); }
    ctx.hud({ extra: Math.min(100, Math.round(x / len * 100)) + '%' });
    if (x >= len) {
      state = 'won'; const f = totalCoins ? got / totalCoins : 1, stars = f >= .8 ? 3 : f >= .5 ? 2 : 1;
      ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
      ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🏁', title: ctx.str('cleared'), text: '🪙 ' + got + ' / ' + totalCoins, stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] });
    }
  }
  function draw() {
    const t = performance.now() / 1000, px = (x + 120) * S;
    player.visible = state !== 'dead'; player.position.set(px, (GY - p.y) * S, 0);
    const sl = p.slide > 0; body.scale.y = sl ? .55 : 1; body.position.y = sl ? .2 : .35; player.children.forEach((ch) => { if (ch.geometry && ch.geometry.type === 'SphereGeometry') ch.position.y = sl ? .62 : 1.05; });
    const a = p.y < GY ? .6 : Math.sin(p.run * 18) * .8; legs[0].rotation.z = sl ? 1.3 : a; legs[1].rotation.z = sl ? 1.3 : -a;
    player.rotation.z = p.y < GY ? Math.max(-.3, Math.min(.3, -p.vy / 2400)) : 0;
    if (duck) { duck.scale.set(1, sl ? .55 : 1, 1); duck.position.y = p.y < GY ? 0 : Math.abs(Math.sin(p.run * 14)) * .1; duck.rotation.x = p.y < GY ? 0 : Math.sin(p.run * 14) * .12; }
    for (const m of clumps) { const span = 56, rel = ((m.userData.off * 2.7 - px) % span + span) % span - 12; m.position.set(px + rel, -2.6, m.userData.z); }
    for (const k of coins) if (k.m) k.m.rotation.y = t * 3 + k.x;
    for (const o of obs) if (o.wings) { const f = Math.sin(t * 14) * .7; o.wings[0].rotation.x = f; o.wings[1].rotation.x = -f; }
    parts.forEach((q, i) => { if (!partMs[i]) partMs[i] = k3.mesh(partGeo, partMat); const m = partMs[i]; m.visible = true; m.position.set((x + q.x) * S, (GY - q.y) * S, (i % 5 - 2) * .1); m.scale.setScalar(Math.max(.01, q.t * 1.4)); });
    for (let i = parts.length; i < partMs.length; i++) partMs[i].visible = false;
    camera.position.set(px - 4.2, 3.1 + Math.max(0, (GY - p.y) * S) * .3, 6.2); camera.lookAt(px + 3.2, 1, 0);
    k3.sun.position.set(px + 4, 12, 7); k3.sun.target.position.set(px + 2, 0, 0);
    barIn.style.width = Math.min(100, x / len * 100) + '%';
    hint.hidden = state !== 'ready'; flashEl.style.opacity = flash;
    k3.render();
  }
  ctx.onKey((e) => { if (e.repeat) return; if ([' ', 'ArrowUp', 'w', 'W', 'Enter'].includes(e.key)) jump(); else if (['ArrowDown', 's', 'S'].includes(e.key)) slide(); });
  let sy = 0; c.addEventListener('pointerdown', (e) => { sy = e.clientY; });
  c.addEventListener('pointerup', (e) => { if (e.clientY - sy > 30) slide(); else jump(); });
  ctx.test = { win: () => { state = 'play'; x = len; obs = []; }, lose: () => { state = 'play'; crash(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(update, draw);
}
