// Agints Lab games: 2048, Snake, Memory match, Tic-tac-toe. Touch, mouse and keyboard. Best scores stay on this device.
const $ = (s) => document.querySelector(s);
const box = $('[data-gbox]'), scoreEl = $('[data-gscore]'), bestEl = $('[data-gbest]'), msg = $('[data-gmsg]'), help = $('[data-ghelp]'), title = $('[data-gtitle]');
const store = { get: (k) => { try { return +localStorage.getItem('agints.best.' + k) || 0; } catch (e) { return 0; } }, set: (k, v) => { try { localStorage.setItem('agints.best.' + k, v); } catch (e) {} } };
let game = null, cleanup = () => {};
function score(n, key) { scoreEl.textContent = n; if (n > store.get(key)) store.set(key, n); bestEl.textContent = store.get(key); }
// Swipe on the board, or arrow keys / WASD while the board is focused.
function onDirection(fn) {
  let sx = 0, sy = 0, t = false;
  const down = (e) => { t = true; sx = e.clientX; sy = e.clientY; }, up = (e) => { if (!t) return; t = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); };
  const key = (e) => { const d = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D' }[e.key]; if (d) { e.preventDefault(); fn(d); } };
  box.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); box.addEventListener('keydown', key);
  return () => { box.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); box.removeEventListener('keydown', key); };
}

/* ---------- 2048 ---------- */
const COLORS = { 2: '#efe6d8', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
function g2048() {
  help.textContent = 'Swipe or use the arrow keys. Tiles with the same number join. Reach 2048!';
  let g = Array(16).fill(0), sc = 0, won = false; const el = document.createElement('div'); el.className = 'g2048'; box.replaceChildren(el);
  const add = () => { const e = g.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) g[e[Math.floor(Math.random() * e.length)]] = Math.random() < 0.9 ? 2 : 4; };
  const draw = (pop = []) => { el.replaceChildren(...g.map((v, i) => { const d = document.createElement('div'); d.textContent = v || ''; if (v) { d.style.background = COLORS[v] || '#3c3a32'; d.style.color = v > 4 ? '#fff' : '#3a332b'; if (v >= 1024) d.style.fontSize = 'clamp(.9rem,4.5vw,1.5rem)'; } if (pop.includes(i)) d.className = 'pop'; d.setAttribute('aria-label', v ? String(v) : 'empty'); return d; })); score(sc, '2048'); };
  const line = (idx) => { const vals = idx.map(i => g[i]).filter(Boolean), out = [], merged = []; for (let k = 0; k < vals.length; k++) { if (vals[k] === vals[k + 1]) { out.push(vals[k] * 2); sc += vals[k] * 2; merged.push(idx[out.length - 1]); if (vals[k] * 2 === 2048 && !won) { won = true; msg.textContent = '🎉 2048! Keep going for a higher score.'; } k++; } else out.push(vals[k]); } while (out.length < 4) out.push(0); let moved = false; idx.forEach((i, k) => { if (g[i] !== out[k]) moved = true; g[i] = out[k]; }); return { moved, merged }; };
  const move = (d) => {
    let moved = false, pop = [];
    for (let r = 0; r < 4; r++) { const idx = [0, 1, 2, 3].map(c => d === 'L' ? r * 4 + c : d === 'R' ? r * 4 + 3 - c : d === 'U' ? c * 4 + r : (3 - c) * 4 + r); const res = line(idx); moved = moved || res.moved; pop = pop.concat(res.merged); }
    if (!moved) return; add(); draw(pop);
    const stuck = !g.includes(0) && !g.some((v, i) => (i % 4 < 3 && v === g[i + 1]) || (i < 12 && v === g[i + 4]));
    if (stuck) msg.textContent = 'No more moves. Score ' + sc + '. Press New game to play again.';
  };
  add(); add(); draw(); msg.textContent = '';
  return onDirection(move);
}

/* ---------- Snake ---------- */
function snake() {
  help.textContent = 'Swipe, use the arrow keys, or the buttons. Eat the dots, don\'t hit yourself. Walls wrap around.';
  const N = 18, cv = document.createElement('canvas'), pad = document.createElement('div'); cv.className = 'snakecv'; cv.width = cv.height = 540; pad.className = 'gpad';
  [['', ''], ['U', '↑'], ['', ''], ['L', '←'], ['D', '↓'], ['R', '→']].forEach(([d, t]) => { const b = document.createElement(d ? 'button' : 'span'); if (d) { b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', { U: 'Up', D: 'Down', L: 'Left', R: 'Right' }[d]); b.addEventListener('pointerdown', (e) => { e.preventDefault(); turn(d); }); } pad.append(b); });
  box.replaceChildren(cv, pad);
  const c = cv.getContext('2d'), S = cv.width / N;
  let body, dir, next, food, sc, timer, over, speed;
  const place = () => { do { food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; } while (body.some(p => p.x === food.x && p.y === food.y)); };
  const turn = (d) => { const opp = { U: 'D', D: 'U', L: 'R', R: 'L' }; if (d !== opp[dir]) next = d; if (over) reset(); };
  const reset = () => { body = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }]; dir = next = 'R'; sc = 0; over = false; speed = 140; place(); score(0, 'snake'); msg.textContent = ''; clearInterval(timer); timer = setInterval(step, speed); };
  function step() {
    dir = next; const h = body[0], v = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[dir];
    const n = { x: (h.x + v[0] + N) % N, y: (h.y + v[1] + N) % N };
    if (body.some(p => p.x === n.x && p.y === n.y)) { over = true; clearInterval(timer); msg.textContent = 'Game over! Score ' + sc + '. Swipe or press a key to play again.'; draw(); return; }
    body.unshift(n);
    if (n.x === food.x && n.y === food.y) { sc++; score(sc, 'snake'); place(); if (speed > 70) { speed -= 4; clearInterval(timer); timer = setInterval(step, speed); } } else body.pop();
    draw();
  }
  function draw() {
    c.fillStyle = '#16151d'; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = '#ffc83d'; c.beginPath(); c.arc(food.x * S + S / 2, food.y * S + S / 2, S * 0.35, 0, 7); c.fill();
    body.forEach((p, i) => { c.fillStyle = i ? '#ff5b2e' : '#ff8a63'; c.beginPath(); c.roundRect ? c.roundRect(p.x * S + 2, p.y * S + 2, S - 4, S - 4, 6) : c.rect(p.x * S + 2, p.y * S + 2, S - 4, S - 4); c.fill(); });
    if (over) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff'; c.font = '800 44px Bricolage,sans-serif'; c.textAlign = 'center'; c.fillText('Game over', cv.width / 2, cv.height / 2); }
  }
  reset(); draw();
  const off = onDirection(turn);
  return () => { clearInterval(timer); off(); };
}

/* ---------- Memory match ---------- */
function memory() {
  help.textContent = 'Turn over two cards at a time and find all the pairs in as few moves as you can.';
  const icons = ['🍕', '🚀', '🐱', '🌈', '🎧', '⚽', '🍩', '🌵'], deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
  const el = document.createElement('div'); el.className = 'gmem'; box.replaceChildren(el);
  let open = [], moves = 0, found = 0, lock = false; scoreEl.textContent = 0; bestEl.textContent = store.get('memory') ? store.get('memory') + ' moves' : '–';
  deck.forEach((ic, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = ic; b.setAttribute('aria-label', 'Card ' + (i + 1));
    b.addEventListener('click', () => {
      if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
      b.classList.add('open'); b.setAttribute('aria-label', 'Card ' + (i + 1) + ': ' + ic); open.push(b);
      if (open.length < 2) return;
      moves++; scoreEl.textContent = moves;
      const [a, c] = open; open = [];
      if (a.textContent === c.textContent) { a.classList.add('done'); c.classList.add('done'); found++; if (found === icons.length) { const best = store.get('memory'); if (!best || moves < best) store.set('memory', moves); bestEl.textContent = store.get('memory') + ' moves'; msg.textContent = '🎉 All pairs found in ' + moves + ' moves!'; } }
      else { lock = true; setTimeout(() => { a.classList.remove('open'); c.classList.remove('open'); a.setAttribute('aria-label', 'Card'); c.setAttribute('aria-label', 'Card'); lock = false; }, 750); }
    });
    el.append(b);
  });
  msg.textContent = '';
  return () => {};
}

/* ---------- Tic-tac-toe ---------- */
function ttt() {
  help.textContent = 'You are X. Get three in a row before the computer does. It is good, but not perfect.';
  const el = document.createElement('div'); el.className = 'gttt'; box.replaceChildren(el);
  const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  let b = Array(9).fill(''), done = false, wins = store.get('ttt'); scoreEl.textContent = wins; bestEl.textContent = wins;
  const cells = b.map((_, i) => { const c = document.createElement('button'); c.type = 'button'; c.setAttribute('aria-label', 'Square ' + (i + 1)); c.addEventListener('click', () => play(i)); el.append(c); return c; });
  const win = (bd) => L.find(l => bd[l[0]] && bd[l[0]] === bd[l[1]] && bd[l[1]] === bd[l[2]]);
  const mm = (bd, me) => { const w = win(bd); if (w) return bd[w[0]] === 'O' ? 10 : -10; if (!bd.includes('')) return 0; let best = me ? -99 : 99; bd.forEach((v, i) => { if (v) return; bd[i] = me ? 'O' : 'X'; const s = mm(bd, !me); bd[i] = ''; best = me ? Math.max(best, s) : Math.min(best, s); }); return best; };
  const draw = () => cells.forEach((c, i) => { c.textContent = b[i]; c.className = b[i] === 'O' ? 'o' : ''; c.setAttribute('aria-label', 'Square ' + (i + 1) + (b[i] ? ': ' + b[i] : '')); });
  const end = () => { const w = win(b); if (w) { w.forEach(i => cells[i].classList.add('win')); done = true; if (b[w[0]] === 'X') { wins++; store.set('ttt', wins); scoreEl.textContent = wins; bestEl.textContent = wins; msg.textContent = '🎉 You win!'; } else msg.textContent = 'The computer wins this time.'; return true; } if (!b.includes('')) { done = true; msg.textContent = 'A draw!'; return true; } return false; };
  function play(i) {
    if (done || b[i]) return; b[i] = 'X'; draw(); if (end()) return;
    const free = b.map((v, k) => v ? -1 : k).filter(k => k >= 0);
    let pick = free[Math.floor(Math.random() * free.length)];
    if (Math.random() > 0.18) { let best = -99; for (const k of free) { b[k] = 'O'; const s = mm(b, false); b[k] = ''; if (s > best) { best = s; pick = k; } } } // sometimes it slips up
    setTimeout(() => { b[pick] = 'O'; draw(); end(); }, 260);
  }
  draw(); msg.textContent = ''; return () => {};
}

/* ---------- switching ---------- */
const GAMES = { g2048: ['2048', g2048, '2048'], snake: ['Snake', snake, 'snake'], memory: ['Memory match', memory, 'memory'], ttt: ['Tic-tac-toe', ttt, 'ttt'] };
function start(k) { cleanup(); game = k; const [name, fn, key] = GAMES[k]; title.textContent = name; scoreEl.textContent = 0; bestEl.textContent = store.get(key); cleanup = fn() || (() => {}); }
document.querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('[data-game]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); start(b.dataset.game); box.focus({ preventScroll: true }); }));
$('[data-gnew]').addEventListener('click', () => { start(game); box.focus({ preventScroll: true }); });
let begun = false;
export function showGames() { if (!begun) { begun = true; start('g2048'); } }
