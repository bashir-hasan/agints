// Physics sandbox in 3D: a real rigid-body engine (cannon-es) with mass, friction, bounce and spin.
// Drop balls, crates, dice and ramps; grab and throw; tilt the phone or use the arrow keys to tip gravity.

export default async function physics(lab) {
  const [CANNON, { scene3d, roundedBox }] = await Promise.all([import('/assets/vendor/cannon/cannon-es.js'), import('/assets/js/games/three-kit.js' + (lab.v || ''))]);
  const dark = lab.isDark(), AR = innerWidth < 620 ? 4 / 3 : 16 / 10;
  const k3 = await scene3d(lab.stage, { aspect: AR, bg: dark ? 0x14121c : 0xf3eee4, fov: 42, keep: true, cls: 'lx-canvas g3d', sunPos: [6, 16, 8], shadowSize: 9, env: .6, bloom: 0 });
  lab.later(k3.dispose); lab.stage.style.setProperty('--ar', AR);
  const { THREE, scene, camera } = k3, c = k3.canvas; c.setAttribute('aria-label', lab.str('physics'));
  camera.position.set(0, AR < 1.5 ? 12.5 : 10.5, AR < 1.5 ? 14 : 12.5); camera.lookAt(0, .6, 0);
  const A = 7, B = 4.5; // half size of the floor (x, z)

  // ---------- world ----------
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82 * 1.6, 0) });
  world.broadphase = new CANNON.SAPBroadphase(world); world.allowSleep = true;
  world.defaultContactMaterial.friction = .4; world.defaultContactMaterial.contactEquationStiffness = 1e7;
  const floorMat = new CANNON.Material({ friction: .5, restitution: 1 });
  const ground = new CANNON.Body({ mass: 0, material: floorMat }); ground.addShape(new CANNON.Plane()); ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0); world.addBody(ground);
  // invisible walls and a lid keep things on the table
  const wallB = (x, y, z, hx, hy, hz) => { const b = new CANNON.Body({ mass: 0, material: floorMat }); b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz))); b.position.set(x, y, z); world.addBody(b); };
  wallB(-A - .5, 4, 0, .5, 4, B + 1); wallB(A + .5, 4, 0, .5, 4, B + 1); wallB(0, 4, -B - .5, A + 1, 4, .5); wallB(0, 4, B + .5, A + 1, 4, .5); wallB(0, 8.5, 0, A + 1, .5, B + 1);

  // ---------- room ----------
  const wood = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d'); const base = dark ? [58, 44, 36] : [196, 160, 118];
    for (let i = 0; i < 8; i++) { const y = i * 64; const v = (Math.random() - .5) * 18; g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`; g.fillRect(0, y, 512, 64); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 512, 2); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(0,0,0,${.03 + Math.random() * .05})`; g.beginPath(); const yy = y + Math.random() * 64; g.moveTo(0, yy); g.bezierCurveTo(170, yy + (Math.random() - .5) * 8, 340, yy + (Math.random() - .5) * 8, 512, yy); g.stroke(); } }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  k3.mesh(new THREE.BoxGeometry(A * 2, .4, B * 2), new THREE.MeshStandardMaterial({ map: wood, roughness: .55, metalness: 0 }), { receive: true, cast: false }).position.y = -.2;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .08, roughness: .05, metalness: 0, depthWrite: false });
  for (const [w, d, x, z] of [[.06, B * 2, -A, 0], [.06, B * 2, A, 0], [A * 2, .06, 0, -B], [A * 2, .06, 0, B]]) k3.mesh(new THREE.BoxGeometry(w, 1.2, d), glass, { cast: false }).position.set(x, .6, z);
  const rimM = k3.mat(dark ? '#3b3450' : '#d9cfc0', { roughness: .4, metalness: .2 });
  for (const [w, d, x, z] of [[.12, B * 2 + .12, -A, 0], [.12, B * 2 + .12, A, 0], [A * 2 + .12, .12, 0, -B], [A * 2 + .12, .12, 0, B]]) k3.mesh(new THREE.BoxGeometry(w, .08, d), rimM, { cast: false }).position.set(x, 1.22, z);

  // ---------- things ----------
  const things = []; // { body, mesh, kind }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const diceTex = (() => { const pips = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.27, .25], [.73, .25], [.27, .5], [.73, .5], [.27, .75], [.73, .75]] };
    return [1, 6, 2, 5, 3, 4].map((n) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, 128, 128); g.fillStyle = n === 1 ? '#d12a2a' : '#16151d'; for (const [x, y] of pips[n]) { g.beginPath(); g.arc(x * 128, y * 128, n === 1 ? 17 : 12, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshPhysicalMaterial({ map: t, roughness: .25, clearcoat: .8, clearcoatRoughness: .1 }); }); })();
  const crateTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#b97c3b'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(80,40,10,${.05 + Math.random() * .08})`; g.beginPath(); const y = Math.random() * 256; g.moveTo(0, y); g.lineTo(256, y + (Math.random() - .5) * 10); g.stroke(); } g.strokeStyle = '#7a4c1c'; g.lineWidth = 22; g.strokeRect(11, 11, 234, 234); g.lineWidth = 18; g.beginPath(); g.moveTo(20, 20); g.lineTo(236, 236); g.stroke(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const crateMat = new THREE.MeshStandardMaterial({ map: crateTex, roughness: .8 });
  const sphereGeo = new THREE.SphereGeometry(1, 32, 22), boxGeo = new THREE.BoxGeometry(1, 1, 1), diceGeo = new THREE.BoxGeometry(1, 1, 1);
  const KIND = {
    ball: () => { const r = rnd(.28, .45); return { r, shape: new CANNON.Sphere(r), mass: r * r * 8, e: .45, mat: new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(Math.random(), .75, .55), roughness: .35 }) }; },
    bouncy: () => { const r = rnd(.24, .36); return { r, shape: new CANNON.Sphere(r), mass: r * r * 4, e: .92, mat: new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setHSL(.9 + Math.random() * .1, .85, .6), roughness: .2, clearcoat: 1, clearcoatRoughness: .05 }) }; },
    heavy: () => { const r = rnd(.42, .55); return { r, shape: new CANNON.Sphere(r), mass: r * r * 60, e: .12, mat: new THREE.MeshStandardMaterial({ color: 0xc9ced8, roughness: .18, metalness: 1 }) }; },
    crate: () => { const s = rnd(.6, .9); return { s, shape: new CANNON.Box(new CANNON.Vec3(s / 2, s / 2, s / 2)), mass: s * s * s * 6, e: .1, mat: crateMat }; },
    dice: () => ({ s: .62, shape: new CANNON.Box(new CANNON.Vec3(.31, .31, .31)), mass: 1, e: .35, mat: diceTex }),
  };
  function add(kind, x, z, y = rnd(3.5, 6), vel) {
    const K = KIND[kind](); const body = new CANNON.Body({ mass: K.mass, material: new CANNON.Material({ friction: kind === 'heavy' ? .3 : .45, restitution: K.e }), linearDamping: .05, angularDamping: .08, sleepSpeedLimit: .15 });
    body.addShape(K.shape); body.position.set(x, y, z); body.quaternion.setFromEuler(rnd(0, 6), rnd(0, 6), rnd(0, 6));
    if (vel) body.velocity.set(vel.x, vel.y, vel.z); body.angularVelocity.set(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)); world.addBody(body);
    const mesh = k3.mesh(K.r ? sphereGeo : kind === 'dice' ? diceGeo : boxGeo, K.mat); mesh.scale.setScalar(K.r || K.s);
    things.push({ body, mesh, kind }); if (things.length > 140) remove(things[0]);
  }
  function remove(t) { world.removeBody(t.body); scene.remove(t.mesh); things.splice(things.indexOf(t), 1); }
  const ramps = [];
  function addRamp(x, z) {
    const len = 3.2, ang = rnd(.25, .4) * (x > 0 ? -1 : 1), body = new CANNON.Body({ mass: 0, material: new CANNON.Material({ friction: .3, restitution: .3 }) });
    body.addShape(new CANNON.Box(new CANNON.Vec3(len / 2, .08, .7))); body.position.set(x, 1.2, z); body.quaternion.setFromEuler(0, 0, ang); world.addBody(body);
    const mesh = k3.mesh(roundedBox(THREE, len, 1.4, .16, .05), k3.mat(dark ? '#6d6290' : '#4a4060', { roughness: .45, metalness: .3 }), { receive: true });
    mesh.position.set(x, 1.2, z); mesh.rotation.z = ang; mesh.geometry.translate(0, 0, 0); const legs = [];
    for (const sx of [-1, 1]) { const h = 1.2 + Math.sin(ang) * sx * len / 2; if (h > .1) { const l = k3.mesh(new THREE.CylinderGeometry(.05, .05, h, 8), 0x8d89a0); l.position.set(x + Math.cos(ang) * sx * len / 2 * .9, h / 2, z); legs.push(l); } }
    ramps.push({ body, mesh, legs });
  }
  function seed() { addRamp(-3.2, -1.2); addRamp(3, 1.4); ['ball', 'bouncy', 'dice', 'crate', 'heavy', 'dice'].forEach((k, i) => { for (let n = 0; n < 3; n++) add(k, rnd(-A + 1, A - 1), rnd(-B + 1, B - 1), 2 + i * .8 + n); }); }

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
  let last = [];
  c.addEventListener('pointerdown', (e) => {
    c.setPointerCapture(e.pointerId);
    const hit = k3.pickObj(e, things.map((t) => t.mesh).concat(ramps.map((r) => r.mesh)));
    if (tool === 'erase') { if (hit) { const t = things.find((t) => t.mesh === hit.object); if (t) remove(t); else { const r = ramps.find((r) => r.mesh === hit.object); if (r) { world.removeBody(r.body); scene.remove(r.mesh); r.legs.forEach((l) => scene.remove(l)); ramps.splice(ramps.indexOf(r), 1); } } } return; }
    const t = hit && things.find((x) => x.mesh === hit.object);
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
  lab.group('', [['ball', '⚪ ' + lab.str('ball')], ['bouncy', '🩷 ' + lab.str('bouncy')], ['heavy', '⚫ ' + lab.str('heavy')], ['crate', '📦 ' + lab.str('crate')], ['dice', '🎲 ' + lab.str('dice')], ['ramp', '📐 ' + lab.str('ramp')], ['erase', '🧽 ' + lab.str('eraser')]], tool, (k) => { tool = k; });
  lab.group(lab.str('gravity'), [['down', '⬇️ ' + lab.str('gravity')], ['zero', '🛰️ ' + lab.str('zeroG')], ['tilt', '📱 ' + lab.str('tilt')]], grav, (k) => { grav = k; if (k === 'tilt') wantTilt(); setGravity(); });
  lab.button(lab.str('rollDice'), () => { things.filter((t) => t.kind === 'dice').forEach((t) => { t.body.wakeUp(); t.body.velocity.set(rnd(-4, 4), rnd(7, 10), rnd(-3, 3)); t.body.angularVelocity.set(rnd(-15, 15), rnd(-15, 15), rnd(-15, 15)); }); if (!things.some((t) => t.kind === 'dice')) { add('dice', -1, 0, 3); add('dice', 1, 0, 3); } }, { icon: '🎲', primary: true });
  lab.button(lab.str('shake'), () => { things.forEach((t) => { t.body.wakeUp(); t.body.velocity.set(rnd(-3, 3), rnd(4, 8), rnd(-3, 3)); }); }, { icon: '🫨' });
  lab.button(lab.str('clear'), () => { [...things].forEach(remove); ramps.forEach((r) => { world.removeBody(r.body); scene.remove(r.mesh); r.legs.forEach((l) => scene.remove(l)); }); ramps.length = 0; }, { icon: '🧹' });
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'physics'), { icon: '📸' });
  lab.onKey((e) => {
    const k = { ArrowLeft: 'k:-1:0', ArrowRight: 'k:1:0', ArrowUp: 'k:0:-1', ArrowDown: 'k:0:1' }[e.key];
    if (k) { e.preventDefault(); grav = k; setGravity(); }
    else if (e.key === ' ') { e.preventDefault(); for (let i = 0; i < 5; i++) add(['ball', 'bouncy', 'dice', 'crate', 'heavy'][i], rnd(-A + 1, A - 1), rnd(-B + 1, B - 1)); }
    else if (e.key === 'Delete' || e.key === 'Backspace') [...things].forEach(remove);
    else if (e.key === 'g' || e.key === 'G') { grav = 'down'; setGravity(); }
  });
  seed();
  lab.loop((dt) => {
    world.step(1 / 60, Math.min(dt, .05), 4);
    for (const t of things) { t.mesh.position.copy(t.body.position); t.mesh.quaternion.copy(t.body.quaternion); if (t.body.position.y < -5) t.body.position.set(0, 4, 0); }
    if (drag) { handMark.visible = true; handMark.position.set(hand.position.x, .02, hand.position.z); }
    k3.render();
  });
}
