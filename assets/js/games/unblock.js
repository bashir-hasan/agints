// Unblock: slide cars to free the red car. 40 levels, each checked by a solver for its shortest solution.
export default async function unblock(ctx) {
  const N = 6, ROW = 2, TOTAL = 40;
  const COLORS = ['#3d8bff', '#2bb673', '#ffc83d', '#a259ff', '#18c1c9', '#ff6fb5', '#8b5a2b', '#7a8394', '#f08c2e', '#5b6cff', '#3fa58a', '#d05cff'];
  let level, cars, moves, best, won, sel = 0, hist;

  // car: [x, y, len, horizontal]
  function occ(cs, skip = -1) { const g = new Array(36).fill(-1); cs.forEach((c, i) => { if (i === skip) return; for (let k = 0; k < c[2]; k++) g[(c[1] + (c[3] ? 0 : k)) * N + c[0] + (c[3] ? k : 0)] = i; }); return g; }
  function solve(cs, cap = 30000) {
    const enc = (p) => p.join(','), fixed = cs.map((c) => [c[2], c[3]]), start = cs.map((c) => c[3] ? c[0] : c[1]);
    const seen = new Set([enc(start)]); let frontier = [start];
    for (let d = 0; d < 60 && frontier.length; d++) {
      const next = [];
      for (const p of frontier) {
        if (p[0] === N - 2) return d;
        const grid = new Array(36).fill(false);
        p.forEach((v, i) => { const [len, h] = fixed[i]; for (let k = 0; k < len; k++) grid[h ? cs[i][1] * N + v + k : (v + k) * N + cs[i][0]] = true; });
        for (let i = 0; i < p.length; i++) {
          const [len, h] = fixed[i], v = p[i];
          for (const dir of [-1, 1]) {
            for (let s = 1; s < N; s++) {
              const nv = v + dir * s, edge = dir < 0 ? nv : nv + len - 1;
              if (edge < 0 || edge >= N) break;
              const cell = h ? cs[i][1] * N + edge : edge * N + cs[i][0]; if (grid[cell]) break;
              const q = p.slice(); q[i] = nv; const k = enc(q); if (!seen.has(k)) { seen.add(k); next.push(q); if (seen.size > cap) return -1; }
            }
          }
        }
      }
      frontier = next;
    }
    return -1;
  }
  async function gen(n) {
    const want = Math.min(4 + Math.floor(n / 3), 16); let bestP = null, bestM = -1;
    for (let a = 0; a < 260; a++) {
      const r = ctx.rng('unb' + n + ':' + a);
      const cs = [[Math.floor(r() * 3), ROW, 2, true]];
      const count = 7 + Math.floor(r() * 5) + Math.min(3, Math.floor(n / 12));
      for (let t = 0; t < 120 && cs.length < count; t++) {
        const h = r() < .5, len = r() < .25 ? 3 : 2, x = Math.floor(r() * (h ? N - len + 1 : N)), y = Math.floor(r() * (h ? N : N - len + 1));
        if (h && y === ROW) continue;
        const g = occ(cs); let ok = true; for (let k = 0; k < len; k++) if (g[(y + (h ? 0 : k)) * N + x + (h ? k : 0)] >= 0) ok = false;
        if (ok) cs.push([x, y, len, h]);
      }
      const m = solve(cs);
      if (m > bestM) { bestM = m; bestP = cs; }
      if (m >= want) break;
      if (a % 25 === 24) await new Promise((res) => setTimeout(res, 0));
    }
    return { cars: bestP, min: bestM };
  }

  const wrap = document.createElement('div'); wrap.className = 'ub-wrap ub3';
  const board = document.createElement('div'); board.className = 'ub-sr'; wrap.append(board);
  const note = document.createElement('p'); note.className = 'small muted'; note.style.margin = '0'; ctx.stage.append(wrap, note);
  const k3 = await ctx.three({ aspect: 1.15, bg: 0x1d1a2b, fov: 36, sky: 0xf4f0ff, ground: 0x2a2236, sunPos: [4, 12, 6], shadowSize: 6 });
  const { roundedBox } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas; wrap.prepend(c);
  camera.position.set(0, 9.6, 6.6); camera.lookAt(0, 0, .35);
  // board with rails and an exit gap on the right of the red car's row
  k3.mesh(new THREE.BoxGeometry(N, .3, N), 0x26213a, { receive: true, cast: false, mat: { roughness: .9 } }).position.y = -.15;
  const gl = []; for (let i = 1; i < N; i++) gl.push(i - N / 2, .005, -N / 2, i - N / 2, .005, N / 2, -N / 2, .005, i - N / 2, N / 2, .005, i - N / 2);
  const lgeo = new THREE.BufferGeometry(); lgeo.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3)); scene.add(new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1 })));
  const rim = (w, d, x, z) => k3.mesh(new THREE.BoxGeometry(w, .5, d), 0x3a3350, { receive: true, mat: { roughness: .6 } }).position.set(x, .1, z);
  rim(N + .6, .3, 0, -N / 2 - .15); rim(N + .6, .3, 0, N / 2 + .15); rim(.3, N, -N / 2 - .15, 0);
  rim(.3, ROW, N / 2 + .15, -N / 2 + ROW / 2); rim(.3, N - ROW - 1, N / 2 + .15, N / 2 - (N - ROW - 1) / 2);
  const arrow = k3.mesh(new THREE.ConeGeometry(.22, .5, 3).rotateZ(-Math.PI / 2), 0xff5b2e, { mat: { emissive: 0xff5b2e, emissiveIntensity: .6 } }); arrow.position.set(N / 2 + .55, .2, ROW + .5 - N / 2);
  const wheelGeo = new THREE.CylinderGeometry(.16, .16, .1, 16).rotateX(Math.PI / 2), glassMat = new THREE.MeshStandardMaterial({ color: 0x33415c, roughness: .08, metalness: .6, emissive: 0x0d1626, emissiveIntensity: .3 });
  const selRing = k3.mesh(new THREE.BoxGeometry(1, .04, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 }), { cast: false });
  let meshes = [], vis = [], exitT = 0, dragI = -1;
  function carMesh(c, i) {
    const [, , len, h] = c, gq = new THREE.Group(); scene.add(gq); const col = i === 0 ? 0xff3b30 : COLORS[i % COLORS.length];
    const L = len - .14, body = k3.mesh(roundedBox(THREE, L, .84, .38, .14), col, { parent: gq, mat: { roughness: .35, metalness: .15 } }); body.position.y = .3;
    const cab = k3.mesh(roundedBox(THREE, L * (len > 2 ? .3 : .42), .66, .24, .1), glassMat, { parent: gq }); cab.position.set(len > 2 ? -L * .22 : -L * .04, .56, 0);
    if (len > 2) { const tr = k3.mesh(roundedBox(THREE, L * .45, .76, .24, .08), col, { parent: gq, mat: { roughness: .5 } }); tr.position.set(L * .2, .55, 0); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = k3.mesh(wheelGeo, 0x16151d, { parent: gq }); w.position.set(sx * (L / 2 - .3), .16, sz * .42); }
    gq.rotation.y = h ? 0 : -Math.PI / 2; gq.userData.i = i; return gq;
  }
  const center = (c, v) => { const [x, y, len, h] = c, px = h ? v : x, py = h ? y : v; return [px + (h ? len : 1) / 2 - N / 2, py + (h ? 1 : len) / 2 - N / 2]; };
  let els = [];
  const cache = {};
  async function start(n) {
    level = n; won = false; moves = 0; hist = []; board.replaceChildren(); note.textContent = '…'; exitT = 0;
    const L = cache[n] || (cache[n] = await gen(n)); if (level !== n) return;
    cars = L.cars.map((c) => c.slice()); best = L.min; sel = 0;
    note.textContent = ctx.str('minMoves', best) + ' · ' + ctx.str('redOut');
    ctx.hud({ level: n, score: 0, scoreLabel: ctx.str('moves') });
    meshes.forEach((m) => scene.remove(m)); meshes = cars.map(carMesh); vis = cars.map((c) => c[3] ? c[0] : c[1]);
    meshes.forEach((m, i) => { const [x, z] = center(cars[i], vis[i]); m.position.set(x, 0, z); });
    els = cars.map((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ub-car';
      b.setAttribute('aria-label', (i === 0 ? 'Red car' : 'Car ' + i) + (c[3] ? ', slides left and right' : ', slides up and down'));
      b.addEventListener('focus', () => { sel = i; mark(); }); board.append(b); return b;
    });
    place(); mark();
  }
  function place() { if (dragI < 0) vis = cars.map((c) => c[3] ? c[0] : c[1]); }
  function mark() {}
  function render() {
    if (!cars || !meshes.length) { k3.render(); return; }
    meshes.forEach((m, i) => { const [x, z] = center(cars[i], vis[i]); m.position.x += ((x + (i === 0 ? exitT : 0)) - m.position.x) * .35; m.position.z += (z - m.position.z) * .35; m.position.y = i === dragI ? .12 : i === sel && !won ? .05 : 0; });
    if (won) exitT = Math.min(exitT + .25, 6);
    const sm = meshes[sel]; selRing.visible = !won && !!sm; if (sm) { const [, , len, h] = cars[sel]; selRing.scale.set((h ? len : 1) + .02, 1, (h ? 1 : len) + .02); selRing.position.set(sm.position.x, .005, sm.position.z); }
    arrow.position.x = N / 2 + .55 + Math.sin(performance.now() / 200) * .08;
    k3.render();
  }
  function range(i) { const g = occ(cars, i), [x, y, len, h] = cars[i]; let lo = h ? x : y, hi = lo; while (lo - 1 >= 0 && g[h ? y * N + lo - 1 : (lo - 1) * N + x] < 0) lo--; while (hi + len < N && g[h ? y * N + hi + len : (hi + len) * N + x] < 0) hi++; return [lo, hi]; }
  function setPos(i, v, count = true) {
    const c = cars[i], old = c[3] ? c[0] : c[1]; if (v === old) return;
    if (count) { hist.push([i, old]); moves++; ctx.hud({ score: moves }); ctx.sound.play('move'); }
    if (c[3]) c[0] = v; else c[1] = v; place(); if (i === 0 && cars[0][0] === N - 2) win();
  }
  function win() {
    won = true; const stars = moves <= best ? 3 : moves <= Math.ceil(best * 1.5) ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
    setTimeout(() => ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🚗', title: ctx.str('cleared'), text: ctx.str('solvedIn', moves) + ' · ' + ctx.str('minMoves', best), stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] }), 500);
  }
  // drag a car on the 3D board (mouse or finger)
  c.addEventListener('pointerdown', (e) => {
    if (won || !cars) return; const hit = k3.pickObj(e, meshes); if (!hit) return;
    let o = hit.object; while (o && o.userData.i == null) o = o.parent; if (!o) return;
    const i = o.userData.i; e.preventDefault(); c.setPointerCapture(e.pointerId); sel = i; dragI = i;
    const [lo, hi] = range(i), h = cars[i][3], st = h ? cars[i][0] : cars[i][1], p0 = k3.pick(e, .3); if (!p0) { dragI = -1; return; }
    const at = (ev) => { const p = k3.pick(ev, .3); if (!p) return st; return Math.max(lo, Math.min(hi, st + (h ? p.x - p0.x : p.z - p0.z))); };
    const mv = (ev) => { vis[i] = at(ev); };
    const up = (ev) => { c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); const v = Math.round(at(ev)); dragI = -1; setPos(i, v); place(); };
    c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  });
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  ctx.onKey((e) => {
    if (won || !cars) return;
    if (e.key === 'z' || e.key === 'Z' || e.key === 'u' || e.key === 'U') { const h = hist.pop(); if (h) { moves--; setPos(h[0], h[1], false); ctx.hud({ score: moves }); } return; }
    if (e.key === 'Tab') { e.preventDefault(); sel = (sel + (e.shiftKey ? cars.length - 1 : 1)) % cars.length; if (els[sel]) els[sel].focus({ preventScroll: true }); mark(); return; }
    const d = ctx.DIR[e.key]; if (!d) return;
    const c = cars[sel], h = c[3]; if (h && (d === 'U' || d === 'D')) return; if (!h && (d === 'L' || d === 'R')) return;
    const [lo, hi] = range(sel), v = (h ? c[0] : c[1]) + (d === 'L' || d === 'U' ? -1 : 1); if (v >= lo && v <= hi) setPos(sel, v); else ctx.sound.play('bad');
  });
  ctx.test = { win: () => { if (cars) { cars[0][0] = N - 2; place(); win(); } } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(() => {}, render);
}
