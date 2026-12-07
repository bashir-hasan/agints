// Stacker: falling blocks with hold, next pieces, ghost and wall kicks. Faster every 10 lines.
export default function stacker(ctx) {
  const COLS = 10, ROWS = 20, CS = 30, W = 480, H = 600, MAXL = 15;
  const { g, c } = ctx.canvas(W, H);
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
  function cell(x, y, col, a = 1, size = CS) {
    g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.roundRect(x + 1, y + 1, size - 2, size - 2, 5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 4, y + 4, size - 8, 4); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 4, y + size - 7, size - 8, 3); g.globalAlpha = 1;
  }
  function mini(k, x, y) { if (!k) return; const s = shape(k, 0), sz = 20, w = (k === 'I' ? 4 : k === 'O' ? 4 : 3); const ox = x + (100 - (k === 'O' ? 2 : w) * sz) / 2 - (k === 'O' ? sz : 0); s.forEach(([a, b]) => cell(ox + a * sz, y + b * sz, COL[k], 1, sz)); }
  function draw() {
    g.fillStyle = '#121019'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#1b1828'; g.fillRect(0, 0, COLS * CS, ROWS * CS);
    g.strokeStyle = 'rgba(255,255,255,.04)'; for (let x = 1; x < COLS; x++) { g.beginPath(); g.moveTo(x * CS, 0); g.lineTo(x * CS, H); g.stroke(); } for (let y = 1; y < ROWS; y++) { g.beginPath(); g.moveTo(0, y * CS); g.lineTo(COLS * CS, y * CS); g.stroke(); }
    if (!board) return;
    board.forEach((row, y) => row.forEach((k, x) => { if (k) cell(x * CS, y * CS, flashRows.includes(y) ? '#fff' : COL[k]); }));
    if (state === 'play' && piece && clearing <= 0) {
      let gy = piece.y; while (fits(piece.k, piece.r, piece.x, gy + 1)) gy++;
      shape(piece.k, piece.r).forEach(([a, b]) => { if (gy + b >= 0) { g.strokeStyle = COL[piece.k]; g.globalAlpha = .45; g.lineWidth = 2; g.strokeRect((piece.x + a) * CS + 3, (gy + b) * CS + 3, CS - 6, CS - 6); g.globalAlpha = 1; } });
      shape(piece.k, piece.r).forEach(([a, b]) => { if (piece.y + b >= 0) cell((piece.x + a) * CS, (piece.y + b) * CS, COL[piece.k]); });
    }
    const sx = COLS * CS + 20; g.fillStyle = '#9a96ad'; g.font = '700 12px Inter,sans-serif'; g.textAlign = 'left';
    g.fillText(ctx.str('nextP').toUpperCase(), sx, 24); next.forEach((k, i) => mini(k, sx + 20, 36 + i * 62));
    g.fillStyle = '#9a96ad'; g.fillText(ctx.str('hold').toUpperCase() + ' (C)', sx, 250); mini(hold, sx + 20, 262);
    g.fillStyle = '#fff'; g.font = '800 26px Bricolage,Inter,sans-serif'; g.fillText(String(lines), sx, 380); g.fillStyle = '#9a96ad'; g.font = '700 12px Inter,sans-serif'; g.fillText(ctx.str('lines').toUpperCase(), sx, 398);
    g.fillStyle = '#fff'; g.font = '800 26px Bricolage,Inter,sans-serif'; g.fillText(String(level), sx, 450); g.fillStyle = '#9a96ad'; g.font = '700 12px Inter,sans-serif'; g.fillText(ctx.str('level').toUpperCase(), sx, 468);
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
    if (!t0) return; const cw = c.getBoundingClientRect().width / W * CS;
    const dx = Math.trunc((e.clientX - t0.x) / cw) - t0.mx; if (dx) { for (let i = 0; i < Math.abs(dx); i++) move(Math.sign(dx)); t0.mx += dx; t0.moved = true; }
    const dy = Math.trunc((e.clientY - t0.y) / cw) - t0.my; if (dy > 0) { for (let i = 0; i < dy; i++) soft(); t0.my += dy; t0.moved = true; }
  });
  c.addEventListener('pointerup', (e) => { if (!t0) return; const dt = performance.now() - t0.t, dy = e.clientY - t0.y; if (dy > 60 && dt < 220) hard(); else if (!t0.moved && dt < 300) { const r = c.getBoundingClientRect(); if ((e.clientX - r.left) / r.width * W > COLS * CS) doHold(); else rotate(1); } t0 = null; });
  ctx.test = { lose: () => over() };
  start(1);
  ctx.loop(update, draw);
}
