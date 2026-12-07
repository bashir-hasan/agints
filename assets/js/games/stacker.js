// Stacker: falling blocks with hold, next pieces, ghost and wall kicks. Faster every 10 lines.
export default async function stacker(ctx) {
  const COLS = 10, ROWS = 20, CS = 30, W = 480, H = 600, MAXL = 15, VW = 18.4;
  const k3 = await ctx.three({ aspect: W / H, bg: 0x121019, fov: 42, sky: 0xdfe4ff, ground: 0x1b1828, hemi: 1.2, sunPos: [6, 10, 16], shadowSize: 13 });
  const { roundedBox, label } = k3.kit;
  const { THREE, scene, camera } = k3, c = k3.canvas;
  camera.position.set(3.2, 2.4, 30); camera.lookAt(3.2, 0, 0);
  const CX = (x) => x - COLS / 2 + .5, CY = (y) => ROWS / 2 - y - .5;
  // the well
  k3.mesh(new THREE.BoxGeometry(COLS, ROWS, .3), 0x1b1828, { receive: true, cast: false, mat: { roughness: .95 } }).position.set(0, 0, -.65);
  const lines3 = []; for (let x = 1; x < COLS; x++) lines3.push(CX(x) - .5, -ROWS / 2, -.49, CX(x) - .5, ROWS / 2, -.49); for (let y = 1; y < ROWS; y++) lines3.push(-COLS / 2, y - ROWS / 2, -.49, COLS / 2, y - ROWS / 2, -.49);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lines3, 3)); scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .05 })));
  for (const [w, h, x, y] of [[.4, ROWS + .4, -COLS / 2 - .2, -.2], [.4, ROWS + .4, COLS / 2 + .2, -.2], [COLS + .8, .4, 0, -ROWS / 2 - .2]]) k3.mesh(new THREE.BoxGeometry(w, h, 1.3), 0x3b2f6b, { receive: true, mat: { roughness: .4, metalness: .3 } }).position.set(x, y, -.15);
  const cubeGeo = roundedBox(THREE, .94, .94, .94, .14).rotateX(Math.PI / 2);
  const cubeMat = new THREE.MeshStandardMaterial({ roughness: .35, metalness: .05 });
  const inst = new THREE.InstancedMesh(cubeGeo, cubeMat, COLS * ROWS + 4 + 16); inst.castShadow = !k3.low; inst.receiveShadow = !k3.low; inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(inst);
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false });
  const ghosts = Array.from({ length: 4 }, () => k3.mesh(cubeGeo, ghostMat, { cast: false }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3(), col3 = new THREE.Color();
  let ni = 0;
  const put = (x, y, z, s, hex) => { pv.set(x, y, z); sc.setScalar(s); m4.compose(pv, q, sc); inst.setMatrixAt(ni, m4); inst.setColorAt(ni, col3.set(hex)); ni++; };
  const L = (t, y, big) => { const m = label(k3, { w: 4.6, h: big ? 1.2 : .6, color: big ? '#ffffff' : '#9a96ad', weight: 800 }); m.position.set(8.2, y, 0); m.set(t); return m; };
  const lbNext = L('', 9.2), lbHold = L('', 1.4), lbLines = L('0', -4.6, 1), lbLinesT = L('', -5.6), lbLevel = L('1', -7.4, 1), lbLevelT = L('', -8.4);
  const P = {
    I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]], T: [[1, 0], [0, 1], [1, 1], [2, 1]],
    S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]],
  };
  const COL = { I: '#18c1c9', O: '#ffc83d', T: '#a259ff', S: '#2bb673', Z: '#ff5b6e', J: '#3d8bff', L: '#ff9a3d' };
  let board, piece, bag, next, hold, canHold, lines, level, startLevel, score, dropT, lockT, state, clearing, flashRows;

  const shape = (k, r) => { let s = P[k].map((p) => p.slice()); const n = k === 'I' ? 4 : k === 'O' ? 4 : 3; for (let i = 0; i < r; i++) s = s.map(([x, y]) => [n - 1 - y, x]); return s; };
  function fits(k, r, x, y) { return shape(k, r).every(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && X < COLS && Y < ROWS && (Y < 0 || !board[Y][X]); }); }
  function fromBag() { if (!bag.length) bag = Object.keys(P).sort(() => Math.random() - .5); return bag.pop(); }
  function spawn(k) {
    k = k || next.shift(); next.push(fromBag());
    piece = { k, r: 0, x: 3, y: k === 'I' ? -1 : 0 }; canHold = canHold === undefined ? true : canHold; lockT = 0;
    if (!fits(piece.k, piece.r, piece.x, piece.y)) over();
  }
  function start(lv) {
    startLevel = lv; level = lv; lines = 0; score = 0; board = Array.from({ length: ROWS }, () => new Array(COLS).fill(null));
    bag = []; next = [fromBag(), fromBag(), fromBag()]; hold = null; canHold = true; dropT = 0; state = 'play'; clearing = 0; flashRows = [];
    spawn(); ctx.hud({ level: lv, score: 0, extra: 0, extraLabel: ctx.str('lines'), scoreLabel: ctx.str('score') });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(MAXL, d.unlocked || 1, null, start, { title: ctx.str('chooseLevel') }); }
  ctx.menu = menu;
  const speed = () => Math.max(.045, .85 * Math.pow(.83, level - 1));
  function over() {
    state = 'over'; ctx.sound.play('lose'); const nb = ctx.best(score);
    ctx.overlay({ icon: '🧱', title: ctx.str('gameOver'), text: ctx.str('score') + ' ' + score + ' · ' + ctx.str('lines') + ' ' + lines + (nb ? ' · ' + ctx.str('newBest') : ''), buttons: [{ label: ctx.str('again'), fn: () => start(startLevel) }, { label: ctx.str('levels'), fn: menu }] });
  }
  function lock() {
    shape(piece.k, piece.r).forEach(([a, b]) => { if (piece.y + b >= 0) board[piece.y + b][piece.x + a] = piece.k; });
    if (shape(piece.k, piece.r).some(([, b]) => piece.y + b < 0)) return over();
    const full = []; board.forEach((row, y) => { if (row.every(Boolean)) full.push(y); });
    if (full.length) {
      flashRows = full; clearing = .22; ctx.sound.play(full.length === 4 ? 'win' : 'pop', 1 + full.length * .1);
      score += [0, 100, 300, 500, 800][full.length] * level; lines += full.length;
      const nl = startLevel + Math.floor(lines / 10);
      if (nl > level) { level = nl; ctx.sound.play('coin'); const d = ctx.save(); if ((d.unlocked || 1) < Math.min(MAXL, level)) { d.unlocked = Math.min(MAXL, level); ctx.store(d); } }
      ctx.hud({ level, score, extra: lines });
    } else ctx.sound.play('hit', .7);
    canHold = true; spawn();
  }
  function move(dx) { if (state === 'play' && fits(piece.k, piece.r, piece.x + dx, piece.y)) { piece.x += dx; lockT = 0; ctx.sound.play('move', 1.4); } }
  function rotate(dir) {
    if (state !== 'play' || piece.k === 'O') return; const r = (piece.r + (dir > 0 ? 1 : 3)) % 4;
    for (const [kx, ky] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]]) if (fits(piece.k, r, piece.x + kx, piece.y + ky)) { piece.r = r; piece.x += kx; piece.y += ky; lockT = 0; ctx.sound.play('click'); return; }
  }
  function soft() { if (state !== 'play') return; if (fits(piece.k, piece.r, piece.x, piece.y + 1)) { piece.y++; score += 1; ctx.hud({ score }); dropT = 0; } }
  function hard() { if (state !== 'play') return; let n = 0; while (fits(piece.k, piece.r, piece.x, piece.y + 1)) { piece.y++; n++; } score += n * 2; ctx.hud({ score }); lock(); }
  function doHold() { if (state !== 'play' || !canHold) return; const k = piece.k; if (hold) { const h = hold; hold = k; piece = { k: h, r: 0, x: 3, y: h === 'I' ? -1 : 0 }; } else { hold = k; spawn(); } canHold = false; ctx.sound.play('move'); }
  function update(dt) {
    if (state !== 'play') return;
    if (clearing > 0) { clearing -= dt; if (clearing <= 0) { flashRows.forEach((y) => { board.splice(y, 1); board.unshift(new Array(COLS).fill(null)); }); flashRows = []; } return; }
    dropT += dt;
    if (dropT >= speed()) { dropT = 0; if (fits(piece.k, piece.r, piece.x, piece.y + 1)) piece.y++; }
    if (!fits(piece.k, piece.r, piece.x, piece.y + 1)) { lockT += dt; if (lockT > .5) lock(); }
  }
  function mini(k, x, y) { if (!k) return; const sh = shape(k, 0), w = k === 'I' ? 4 : 3, ox = k === 'O' ? -1 : 0; sh.forEach(([a, b]) => put(x + (a + ox - (w - 1) / 2) * .62, y - b * .62, 0, .6, COL[k])); }
  function draw() {
    if (!board) return;
    ni = 0; const t = performance.now() / 1000;
    board.forEach((row, y) => row.forEach((k, x) => { if (k) put(CX(x), CY(y), 0, flashRows.includes(y) ? 1 + Math.sin(t * 40) * .06 : 1, flashRows.includes(y) ? '#ffffff' : COL[k]); }));
    let gshow = false;
    if (state === 'play' && piece && clearing <= 0) {
      let gy = piece.y; while (fits(piece.k, piece.r, piece.x, gy + 1)) gy++;
      const sh = shape(piece.k, piece.r); ghostMat.color.set(COL[piece.k]); gshow = gy !== piece.y;
      sh.forEach(([a, b], i) => { ghosts[i].visible = gshow && gy + b >= 0; ghosts[i].position.set(CX(piece.x + a), CY(gy + b), 0); });
      sh.forEach(([a, b]) => { if (piece.y + b >= 0) put(CX(piece.x + a), CY(piece.y + b), .08, 1, COL[piece.k]); });
    }
    if (!gshow) ghosts.forEach((g) => { g.visible = false; });
    next.forEach((k, i) => mini(k, 7.4, 7.6 - i * 2.2));
    mini(hold, 7.4, -.2);
    lbNext.set(ctx.str('nextP').toUpperCase()); lbHold.set(ctx.str('hold').toUpperCase() + ' (C)'); lbLines.set(String(lines)); lbLinesT.set(ctx.str('lines').toUpperCase()); lbLevel.set(String(level)); lbLevelT.set(ctx.str('level').toUpperCase());
    inst.count = ni; inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    k3.render();
  }
  ctx.onKey((e) => {
    switch (e.key) {
      case 'ArrowLeft': case 'a': case 'A': move(-1); break; case 'ArrowRight': case 'd': case 'D': move(1); break;
      case 'ArrowDown': case 's': case 'S': soft(); break; case 'ArrowUp': case 'x': case 'X': case 'w': case 'W': rotate(1); break;
      case 'z': case 'Z': rotate(-1); break; case ' ': if (!e.repeat) hard(); break; case 'c': case 'C': case 'Shift': doHold(); break;
    }
  });
  // touch / mouse: tap rotates, drag sideways moves, drag down drops faster, quick flick down drops
  let t0 = null;
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); t0 = { x: e.clientX, y: e.clientY, t: performance.now(), mx: 0, my: 0, moved: false }; });
  c.addEventListener('pointermove', (e) => {
    if (!t0) return; const cw = c.getBoundingClientRect().width / VW;
    const dx = Math.trunc((e.clientX - t0.x) / cw) - t0.mx; if (dx) { for (let i = 0; i < Math.abs(dx); i++) move(Math.sign(dx)); t0.mx += dx; t0.moved = true; }
    const dy = Math.trunc((e.clientY - t0.y) / cw) - t0.my; if (dy > 0) { for (let i = 0; i < dy; i++) soft(); t0.my += dy; t0.moved = true; }
  });
  c.addEventListener('pointerup', (e) => { if (!t0) return; const dt = performance.now() - t0.t, dy = e.clientY - t0.y; if (dy > 60 && dt < 220) hard(); else if (!t0.moved && dt < 300) { const r = c.getBoundingClientRect(); if ((e.clientX - r.left) / r.width > .6) doHold(); else rotate(1); } t0 = null; });
  ctx.test = { lose: () => over() };
  start(1);
  ctx.loop(update, draw);
}
