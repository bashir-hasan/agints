// Physics sandbox: a photo-real 3D table with a real rigid-body engine (cannon-es).
// Scanned wood, a real studio light (HDRI), glass walls, real footballs, baseballs, rubber ducks and crates (Poly Haven, CC0).
// "Realistic photo" renders the current moment with true light bouncing (path tracing).
export default async function physics(lab) {
  const [CANNON, kit, { RoundedBoxGeometry }] = await Promise.all([import('/assets/vendor/cannon/cannon-es.js'), import('/assets/js/games/three-kit.js' + (lab.v || '')), import('/assets/vendor/three/addons/RoundedBoxGeometry.js')]);
  const dark = lab.isDark(), AR = innerWidth < 620 ? 4 / 3 : 16 / 10;
  lab.msg(lab.str('loadingReal'));
  const k3 = await kit.scene3d(lab.stage, { aspect: AR, bg: dark ? 0x14121c : 0xe9e4da, fov: 40, keep: true, cls: 'lx-canvas g3d', sunPos: [5, 14, 7], shadowSize: 9, env: 1, bloom: 0, real: true, ao: .8, aoRadius: .35 });
  lab.later(k3.dispose); lab.stage.style.setProperty('--ar', AR);
  const { THREE, scene, camera, renderer } = k3, c = k3.canvas; c.setAttribute('aria-label', lab.str('physics'));
  camera.position.set(0, AR < 1.5 ? 11.5 : 9.6, AR < 1.5 ? 13 : 11.6); camera.lookAt(0, .4, 0);
  await k3.hdri('/assets/real/hdri/studio.hdr', { background: true, blur: .3, intensity: dark ? .75 : 1 }).catch(() => {});
  k3.sun.intensity = 1.6; k3.sun.color.set(0xfff3e4);
  const A = 7, B = 4.5;

  // ---------- world ----------
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82 * 1.6, 0) });
  world.broadphase = new CANNON.SAPBroadphase(world); world.allowSleep = true;
  world.defaultContactMaterial.friction = .4; world.defaultContactMaterial.contactEquationStiffness = 1e7;
  const floorMat = new CANNON.Material({ friction: .5, restitution: 1 });
  const ground = new CANNON.Body({ mass: 0, material: floorMat }); ground.addShape(new CANNON.Plane()); ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0); world.addBody(ground);
  const wallB = (x, y, z, hx, hy, hz) => { const b = new CANNON.Body({ mass: 0, material: floorMat }); b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz))); b.position.set(x, y, z); world.addBody(b); };
  wallB(-A - .5, 4, 0, .5, 4, B + 1); wallB(A + .5, 4, 0, .5, 4, B + 1); wallB(0, 4, -B - .5, A + 1, 4, .5); wallB(0, 4, B + .5, A + 1, 4, .5); wallB(0, 8.5, 0, A + 1, .5, B + 1);

  // ---------- the table: scanned wood, a thick top and a frame, glass sides ----------
  const wood = k3.pbr('wood_table_001', { repeat: [3, 2], mat: { roughness: .9 } });
  k3.mesh(new THREE.BoxGeometry(A * 2, .5, B * 2), wood, { receive: true, cast: false }).position.y = -.25;
  const frameWood = k3.pbr('wood_table_001', { repeat: [4, .25], color: 0x8a6a50 });
  for (const [w, d, x, z] of [[.4, B * 2 + .8, -A - .2, 0], [.4, B * 2 + .8, A + .2, 0], [A * 2, .4, 0, -B - .2], [A * 2, .4, 0, B + .2]]) k3.mesh(new THREE.BoxGeometry(w, .9, d), frameWood, { receive: true }).position.set(x, -.05, z);
  const glass = k3.low ? new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .1, depthWrite: false }) : new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: .05, roughness: .02, ior: 1.5, metalness: 0 });
  for (const [w, d, x, z] of [[.05, B * 2, -A + .03, 0], [.05, B * 2, A - .03, 0], [A * 2, .05, 0, -B + .03], [A * 2, .05, 0, B - .03]]) k3.mesh(new THREE.BoxGeometry(w, 1.1, d), glass, { cast: false }).position.set(x, .55, z);

  // ---------- things ----------
  const things = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const diceMats = (() => { const pips = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.27, .25], [.73, .25], [.27, .5], [.73, .5], [.27, .75], [.73, .75]] };
    return [1, 6, 2, 5, 3, 4].map((n) => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 256, 256); for (const [x, y] of pips[n]) { const r = n === 1 ? 34 : 24, gr = g.createRadialGradient(x * 256 - 4, y * 256 - 4, 2, x * 256, y * 256, r); gr.addColorStop(0, n === 1 ? '#8a1010' : '#000'); gr.addColorStop(1, n === 1 ? '#c42020' : '#26242a'); g.fillStyle = gr; g.beginPath(); g.arc(x * 256, y * 256, r, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshPhysicalMaterial({ map: t, roughness: .32, clearcoat: 1, clearcoatRoughness: .08 }); }); })();
  // rounded dice: split the rounded box into the six faces (+x -x +y -y +z -z) so each face gets its own pips
  const diceGeo = (() => { const g = new RoundedBoxGeometry(1, 1, 1, 4, .12), src = g.index ? g.toNonIndexed() : g, P = src.attributes.position, N = src.attributes.normal, UV = src.attributes.uv, buckets = [[], [], [], [], [], []];
    for (let t = 0; t < P.count; t += 3) { let nx = 0, ny = 0, nz = 0; for (let v = 0; v < 3; v++) { nx += N.getX(t + v); ny += N.getY(t + v); nz += N.getZ(t + v); } const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz); const f = ax >= ay && ax >= az ? (nx > 0 ? 0 : 1) : ay >= az ? (ny > 0 ? 2 : 3) : (nz > 0 ? 4 : 5); buckets[f].push(t); }
    const out = new THREE.BufferGeometry(), pos = [], nor = [], uv = []; let start = 0;
    buckets.forEach((list, f) => { for (const t of list) for (let v = 0; v < 3; v++) { const i = t + v; pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const [u, w] = f < 2 ? [f === 0 ? -z : z, y] : f < 4 ? [x, f === 2 ? -z : z] : [f === 4 ? x : -x, y]; uv.push(u + .5, w + .5); } out.addGroup(start, list.length * 3, f); start += list.length * 3; });
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return out; })();
  const sphereGeo = new THREE.SphereGeometry(1, 48, 32);
  // real scanned models, sized and centred
  const MODELS = {};
  async function prep(name, size) {
    const m = await k3.model(name); if (name === 'football') m.traverse((o) => { if (/deflated/i.test(o.name)) o.visible = false; });
    m.updateMatrixWorld(true); const box = new THREE.Box3(); m.traverse((o) => { if (o.isMesh && o.visible) box.expandByObject(o); });
    const sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3()), s = size / Math.max(sz.x, sz.y, sz.z);
    m.position.copy(ctr).multiplyScalar(-s); m.scale.setScalar(s); const g = new THREE.Group(); g.add(m); return { g, half: sz.clone().multiplyScalar(s / 2) };
  }
  await Promise.all([['football', .62], ['baseball_01', .5], ['rubber_duck_toy', .75], ['wooden_crate_01', 1.1]].map(async ([n, s]) => { try { MODELS[n] = await prep(n, s); } catch (e) { console.warn(n, e); } }));
  const clone = (n) => MODELS[n].g.clone(true);
  const KIND = {
    ball: () => {
      if (MODELS.football && Math.random() < .5) { const h = MODELS.football.half; return { obj: clone('football'), shape: new CANNON.Sphere(Math.min(h.x, h.y, h.z) * 1.05), mass: .45, e: .6 }; }
      if (MODELS.baseball_01) return { obj: clone('baseball_01'), shape: new CANNON.Sphere(.25), mass: .15, e: .5 };
      const r = rnd(.28, .4); return { r, shape: new CANNON.Sphere(r), mass: r * r * 8, e: .45, mat: new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(Math.random(), .75, .5), roughness: .35 }) };
    },
    bouncy: () => { const r = rnd(.22, .33); return { r, shape: new CANNON.Sphere(r), mass: r * r * 4, e: .92, mat: new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setHSL(Math.random(), .85, .5), roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }) }; },
    heavy: () => { const r = rnd(.38, .5); return { r, shape: new CANNON.Sphere(r), mass: r * r * 60, e: .12, mat: new THREE.MeshStandardMaterial({ color: 0xe8eaef, roughness: .06, metalness: 1 }) }; },
    crate: () => { if (MODELS.wooden_crate_01) { const h = MODELS.wooden_crate_01.half; return { obj: clone('wooden_crate_01'), shape: new CANNON.Box(new CANNON.Vec3(h.x, h.y, h.z)), mass: 4, e: .05 }; } const s = .9; return { s, shape: new CANNON.Box(new CANNON.Vec3(s / 2, s / 2, s / 2)), mass: 4, e: .1, mat: wood }; },
    dice: () => ({ s: .6, geo: diceGeo, shape: new CANNON.Box(new CANNON.Vec3(.3, .3, .3)), mass: 1, e: .35, mat: diceMats }),
    duck: () => { if (!MODELS.rubber_duck_toy) return KIND.bouncy(); const h = MODELS.rubber_duck_toy.half, r = Math.min(h.x, h.z); return { obj: clone('rubber_duck_toy'), compound: [[new CANNON.Sphere(r * .95), new CANNON.Vec3(0, -h.y * .35, 0)], [new CANNON.Sphere(r * .6), new CANNON.Vec3(0, h.y * .45, 0)]], mass: .3, e: .55 }; },
  };
  function add(kind, x, z, y = rnd(3.5, 6), vel) {
    const K = KIND[kind](); const body = new CANNON.Body({ mass: K.mass, material: new CANNON.Material({ friction: kind === 'heavy' ? .3 : .45, restitution: K.e }), linearDamping: .05, angularDamping: .08, sleepSpeedLimit: .15 });
    if (K.compound) K.compound.forEach(([s, o]) => body.addShape(s, o)); else body.addShape(K.shape);
    body.position.set(x, y, z); body.quaternion.setFromEuler(rnd(0, 6), rnd(0, 6), rnd(0, 6));
    if (vel) body.velocity.set(vel.x, vel.y, vel.z); body.angularVelocity.set(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)); world.addBody(body);
    let mesh; if (K.obj) { mesh = K.obj; scene.add(mesh); } else { mesh = k3.mesh(K.geo || sphereGeo, K.mat); mesh.scale.setScalar(K.r || K.s); }
    things.push({ body, mesh, kind }); if (things.length > 120) remove(things[0]);
  }
  function remove(t) { world.removeBody(t.body); scene.remove(t.mesh); things.splice(things.indexOf(t), 1); }
  const ramps = [];
  const rampMat = new THREE.MeshPhysicalMaterial({ color: dark ? 0x3d3a52 : 0x2c2a38, roughness: .3, metalness: .6, clearcoat: .5 }), legMat = new THREE.MeshStandardMaterial({ color: 0xcfd3da, metalness: 1, roughness: .2 });
  function addRamp(x, z) {
    const len = 3.2, ang = rnd(.25, .4) * (x > 0 ? -1 : 1), body = new CANNON.Body({ mass: 0, material: new CANNON.Material({ friction: .3, restitution: .3 }) });
    body.addShape(new CANNON.Box(new CANNON.Vec3(len / 2, .08, .7))); body.position.set(x, 1.2, z); body.quaternion.setFromEuler(0, 0, ang); world.addBody(body);
    const mesh = k3.mesh(new RoundedBoxGeometry(len, .16, 1.4, 3, .05), rampMat, { receive: true }); mesh.position.set(x, 1.2, z); mesh.rotation.z = ang; const legs = [];
    for (const sx of [-1, 1]) { const h = 1.2 + Math.sin(ang) * sx * len / 2; if (h > .1) { const l = k3.mesh(new THREE.CylinderGeometry(.045, .045, h, 12), legMat); l.position.set(x + Math.cos(ang) * sx * len / 2 * .9, h / 2, z); legs.push(l); } }
    ramps.push({ body, mesh, legs });
  }
  function seed() { addRamp(-3.2, -1.2); addRamp(3, 1.4); ['ball', 'duck', 'dice', 'crate', 'heavy', 'dice', 'bouncy'].forEach((k, i) => { for (let n = 0; n < (k === 'crate' ? 2 : 3); n++) add(k, rnd(-A + 1, A - 1), rnd(-B + 1, B - 1), 2 + i * .8 + n); }); }

  // ---------- photo mode: a path-traced still of the current moment ----------
  let pt = null, photo = false;
  const PT_TARGET = 300;
  const shotEl = document.createElement('div'); shotEl.className = 'g3hint lx-ptinfo'; shotEl.hidden = true; lab.stage.append(shotEl);
  let photoBtn = null;
  async function photoOn() {
    if (photo) return photoOff();
    lab.msg(lab.str('preparing'));
    try {
      const { WebGLPathTracer } = await import('/assets/vendor/pathtracer/pathtracer.js');
      if (!pt) { pt = new WebGLPathTracer(renderer); pt.tiles.set(2, 2); pt.bounces = 6; pt.transmissiveBounces = 6; pt.filterGlossyFactor = .4; pt.minSamples = 1; pt.renderDelay = 0; pt.fadeDuration = 300; pt.renderScale = Math.min(1, 1.5 / (window.devicePixelRatio || 1)); lab.later(() => pt.dispose()); }
      handMark.visible = false; pt.setScene(scene, camera); photo = true; photoBtn.classList.add('on'); lab.msg('');
    } catch (e) { console.error(e); lab.msg(lab.str('noPhoto')); }
  }
  function photoOff() { photo = false; shotEl.hidden = true; if (photoBtn) photoBtn.classList.remove('on'); }

  // ---------- controls ----------
  let tool = 'ball', grav = 'down', tilt = null, drag = null;
  const G = 9.82 * 1.6;
  function setGravity() {
    if (grav === 'zero') world.gravity.set(0, 0, 0);
    else if (grav === 'tilt' && tilt) world.gravity.set(tilt.x * G / 9, -G * .8, tilt.y * G / 9);
    else if (grav.startsWith('k')) { const [, dx, dz] = grav.split(':').map(Number); world.gravity.set(dx * G * .7, -G * .7, dz * G * .7); }
    else world.gravity.set(0, -G, 0);
    things.forEach((t) => t.body.wakeUp());
  }
  const hand = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC }); hand.collisionResponse = false; world.addBody(hand);
  const handMark = k3.mesh(new THREE.RingGeometry(.25, .32, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5b2e }), { cast: false }); handMark.visible = false;
  const owner = (o) => { while (o && !things.some((t) => t.mesh === o) && !ramps.some((r) => r.mesh === o)) o = o.parent; return o; };
  let last = [];
  c.addEventListener('pointerdown', (e) => {
    if (photo) { photoOff(); return; }
    c.setPointerCapture(e.pointerId);
    const hit = k3.pickObj(e, things.map((t) => t.mesh).concat(ramps.map((r) => r.mesh))), o = hit && owner(hit.object);
    if (tool === 'erase') { if (o) { const t = things.find((t) => t.mesh === o); if (t) remove(t); else { const r = ramps.find((r) => r.mesh === o); if (r) { world.removeBody(r.body); scene.remove(r.mesh); r.legs.forEach((l) => scene.remove(l)); ramps.splice(ramps.indexOf(r), 1); } } } return; }
    const t = o && things.find((x) => x.mesh === o);
    if (t) {
      const p = hit.point; hand.position.set(p.x, p.y, p.z);
      const local = t.body.pointToLocalFrame(new CANNON.Vec3(p.x, p.y, p.z));
      const con = new CANNON.PointToPointConstraint(t.body, local, hand, new CANNON.Vec3(0, 0, 0), t.body.mass * 40 + 20); world.addConstraint(con);
      drag = { t, con, h: Math.max(1.4, p.y + .6) }; t.body.wakeUp(); t.body.angularDamping = .6; last = []; return;
    }
    const p = k3.pick(e, 0); if (!p || Math.abs(p.x) > A - .3 || Math.abs(p.z) > B - .3) return;
    if (tool === 'ramp') addRamp(p.x, p.z); else add(tool, p.x, p.z);
  });
  c.addEventListener('pointermove', (e) => {
    if (!drag) return; const p = k3.pick(e, drag.h); if (!p) return;
    hand.position.set(Math.max(-A + .4, Math.min(A - .4, p.x)), drag.h, Math.max(-B + .4, Math.min(B - .4, p.z)));
    last.push({ x: hand.position.x, z: hand.position.z, t: performance.now() }); if (last.length > 6) last.shift();
  });
  const release = () => {
    if (!drag) return; world.removeConstraint(drag.con); drag.t.body.angularDamping = .08;
    if (last.length > 1) { const a = last[0], b = last[last.length - 1], dt = Math.max(16, b.t - a.t) / 1000; drag.t.body.velocity.set((b.x - a.x) / dt, 3, (b.z - a.z) / dt); }
    drag = null; handMark.visible = false;
  };
  c.addEventListener('pointerup', release); c.addEventListener('pointercancel', release);

  function onTilt(e) { if (e.gamma == null) return; const o = (screen.orientation && screen.orientation.angle) || window.orientation || 0; let x = e.gamma, y = e.beta; if (o === 90) { x = e.beta; y = -e.gamma; } else if (o === -90 || o === 270) { x = -e.beta; y = e.gamma; } tilt = { x: Math.max(-45, Math.min(45, x)) / 4.5, y: Math.max(-45, Math.min(45, y - 30)) / 4.5 }; if (grav === 'tilt') setGravity(); }
  async function wantTilt() { try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return; } window.addEventListener('deviceorientation', onTilt); lab.later(() => window.removeEventListener('deviceorientation', onTilt)); } catch (e) {} }
  lab.group('', [['ball', '🏈 ' + lab.str('ball')], ['duck', '🦆 ' + lab.str('duck')], ['bouncy', '🩷 ' + lab.str('bouncy')], ['heavy', '⚫ ' + lab.str('heavy')], ['crate', '📦 ' + lab.str('crate')], ['dice', '🎲 ' + lab.str('dice')], ['ramp', '📐 ' + lab.str('ramp')], ['erase', '🧽 ' + lab.str('eraser')]], tool, (k) => { tool = k; });
  lab.group(lab.str('gravity'), [['down', '⬇️ ' + lab.str('gravity')], ['zero', '🛰️ ' + lab.str('zeroG')], ['tilt', '📱 ' + lab.str('tilt')]], grav, (k) => { grav = k; if (k === 'tilt') wantTilt(); setGravity(); });
  lab.button(lab.str('rollDice'), () => { photoOff(); things.filter((t) => t.kind === 'dice').forEach((t) => { t.body.wakeUp(); t.body.velocity.set(rnd(-4, 4), rnd(7, 10), rnd(-3, 3)); t.body.angularVelocity.set(rnd(-15, 15), rnd(-15, 15), rnd(-15, 15)); }); if (!things.some((t) => t.kind === 'dice')) { add('dice', -1, 0, 3); add('dice', 1, 0, 3); } }, { icon: '🎲', primary: true });
  photoBtn = lab.button(lab.str('realPhoto'), photoOn, { icon: '✨' });
  lab.button(lab.str('shake'), () => { photoOff(); things.forEach((t) => { t.body.wakeUp(); t.body.velocity.set(rnd(-3, 3), rnd(4, 8), rnd(-3, 3)); }); }, { icon: '🫨' });
  lab.button(lab.str('clear'), () => { photoOff(); [...things].forEach(remove); ramps.forEach((r) => { world.removeBody(r.body); scene.remove(r.mesh); r.legs.forEach((l) => scene.remove(l)); }); ramps.length = 0; }, { icon: '🧹' });
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'physics'), { icon: '📸' });
  lab.onKey((e) => {
    if (photo) { if (e.key === 'Escape') photoOff(); return; }
    const k = { ArrowLeft: 'k:-1:0', ArrowRight: 'k:1:0', ArrowUp: 'k:0:-1', ArrowDown: 'k:0:1' }[e.key];
    if (k) { e.preventDefault(); grav = k; setGravity(); }
    else if (e.key === ' ') { e.preventDefault(); for (let i = 0; i < 5; i++) add(['ball', 'duck', 'dice', 'crate', 'heavy'][i], rnd(-A + 1, A - 1), rnd(-B + 1, B - 1)); }
    else if (e.key === 'Delete' || e.key === 'Backspace') [...things].forEach(remove);
    else if (e.key === 'g' || e.key === 'G') { grav = 'down'; setGravity(); }
  });
  seed(); lab.msg('');
  lab.loop((dt) => {
    if (photo && pt) {
      if (pt.samples < PT_TARGET) pt.renderSample();
      shotEl.hidden = false; shotEl.textContent = pt.samples < PT_TARGET ? lab.str('rendering') + ' ' + Math.floor(pt.samples / PT_TARGET * 100) + '%' : lab.str('photoReady');
      return;
    }
    world.step(1 / 60, Math.min(dt, .05), 4);
    for (const t of things) { t.mesh.position.copy(t.body.position); t.mesh.quaternion.copy(t.body.quaternion); if (t.body.position.y < -5) t.body.position.set(0, 4, 0); }
    if (drag) { handMark.visible = true; handMark.position.set(hand.position.x, .02, hand.position.z); }
    k3.render();
  });
}
