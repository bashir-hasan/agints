// Agints games: daily puzzles (Five, Crowns, Zip, Sun & Moon), Block drop, Colour sort, 2048, Snake, Memory match, Tic-tac-toe.
// Touch, mouse and keyboard. Everything runs on this device; scores and streaks stay in this browser.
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


/* ---------- shared: daily puzzles ---------- */
// The same puzzle for everyone on the same calendar day (your local date). Results stay on this device.
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayNo = () => Math.floor((new Date(today() + 'T00:00:00Z') - new Date('2026-01-01T00:00:00Z')) / 864e5) + 1;
function rng(seedStr) { let h = 1779033703 ^ seedStr.length; for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } let a = h >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (arr, r) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const daily = {
  get(k) { try { return JSON.parse(localStorage.getItem('agints.daily.' + k)) || { last: '', streak: 0, played: 0, best: 0 }; } catch (e) { return { last: '', streak: 0, played: 0, best: 0 }; } },
  done(k, result) {
    const s = daily.get(k), t = today(); if (s.last === t) return s;
    const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    s.streak = s.last === yd ? s.streak + 1 : 1; s.last = t; s.played++; s.best = Math.max(s.best, s.streak); s.result = result;
    try { localStorage.setItem('agints.daily.' + k, JSON.stringify(s)); } catch (e) {} return s;
  },
};
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const fmtTime = (ms) => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function modeBar(onPick, label = 'Daily puzzle') {
  const bar = el('div', 'gmode'); let mode = 'daily';
  const b1 = el('button', '', label), b2 = el('button', '', 'Practice'); b2.dataset.m = 'practice';
  [b1, b2].forEach((b, i) => { b.type = 'button'; b.setAttribute('aria-pressed', i ? 'false' : 'true'); b.addEventListener('click', () => { mode = i ? 'practice' : 'daily'; b1.setAttribute('aria-pressed', String(!i)); b2.setAttribute('aria-pressed', String(!!i)); onPick(mode); }); bar.append(b); });
  return bar;
}
function shareBtn(text) {
  const b = el('button', 'btn sm', 'Share result'); b.type = 'button';
  b.addEventListener('click', async () => { try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } } catch (e) {} });
  return b;
}
function timer(onTick) { const t0 = Date.now(); const id = setInterval(() => onTick(Date.now() - t0), 1000); return { stop: () => { clearInterval(id); return Date.now() - t0; } }; }

/* ---------- Five: guess the 5-letter word ---------- */
let WORDS = null;
async function words() { if (!WORDS) { const r = await fetch('/assets/data/words5.json'); const j = await r.json(); const v = new Set(); for (let i = 0; i < j.valid.length; i += 5) v.add(j.valid.slice(i, i + 5)); WORDS = { answers: j.answers, valid: v }; } return WORDS; }
function five() {
  help.textContent = 'Guess the hidden 5-letter word in 6 tries. Green: right letter, right spot. Yellow: in the word, wrong spot. Grey: not in the word.';
  let off = false, keyH = null;
  const wrap = el('div', 'gfive'); box.replaceChildren(wrap);
  const start = async (mode) => {
    const W = await words(); if (off) return;
    const ord = shuffle([...W.answers], rng('five-order'));
    const ans = mode === 'daily' ? ord[(dayNo() - 1) % ord.length] : ord[Math.floor(Math.random() * ord.length)];
    const st = daily.get('five'), already = mode === 'daily' && st.last === today();
    let row = 0, cur = '', over = false; const rows = [];
    const grid = el('div', 'fgrid'), kb = el('div', 'fkb'), keys = {};
    for (let r = 0; r < 6; r++) { const rr = el('div', 'frow'); const cells = []; for (let c = 0; c < 5; c++) { const t = el('div', 'ft'); rr.append(t); cells.push(t); } grid.append(rr); rows.push(cells); }
    ['qwertyuiop', 'asdfghjkl', '+zxcvbnm-'].forEach(line => { const kr = el('div', 'fkr'); [...line].forEach(ch => { const k = el('button', ch === '+' || ch === '-' ? 'wide' : '', ch === '+' ? 'Enter' : ch === '-' ? '⌫' : ch); k.type = 'button'; k.setAttribute('aria-label', ch === '+' ? 'Enter' : ch === '-' ? 'Delete' : ch); k.addEventListener('click', () => press(ch === '+' ? 'Enter' : ch === '-' ? 'Backspace' : ch)); kr.append(k); if (ch.length === 1 && /[a-z]/.test(ch)) keys[ch] = k; }); kb.append(kr); });
    wrap.replaceChildren(modeBar(m => { cleanupFive(); start(m); }, 'Word of the day'), grid, kb);
    [...wrap.querySelectorAll('.gmode button')].forEach(b => b.setAttribute('aria-pressed', String((b.dataset.m === 'practice') === (mode === 'practice'))));
    const paint = () => rows[row].forEach((t, i) => { t.textContent = cur[i] || ''; t.classList.toggle('typed', !!cur[i]); });
    const score = (g) => { const res = Array(5).fill('b'), left = {}; [...ans].forEach((c, i) => { if (g[i] === c) res[i] = 'g'; else left[c] = (left[c] || 0) + 1; }); [...g].forEach((c, i) => { if (res[i] !== 'g' && left[c]) { res[i] = 'y'; left[c]--; } }); return res; };
    const rank = { b: 1, y: 2, g: 3 }; const history = [];
    const reveal = (g, res, r) => { rows[r].forEach((t, i) => { t.textContent = g[i]; setTimeout(() => { t.classList.remove('typed'); t.classList.add(res[i], 'flip'); }, i * 120); const k = keys[g[i]]; if (k && (rank[res[i]] > (rank[k.dataset.s] || 0))) { k.dataset.s = res[i]; setTimeout(() => { k.className = res[i]; }, 600); } }); history.push(res); };
    const finish = (won) => {
      over = true; const tries = won ? row : 'X';
      const grid = history.map(r => r.map(c => ({ g: '🟩', y: '🟨', b: '⬜' }[c])).join('')).join('\n');
      if (mode === 'daily') { const s = daily.done('five', tries); scoreEl.textContent = s.streak; bestEl.textContent = s.best; }
      msg.replaceChildren(won ? el('span', '', '🎉 Got it in ' + row + (row === 1 ? ' try!' : ' tries!')) : (() => { const sp = el('span'); sp.append(el('span', '', 'The word was'), ' ', el('b', '', ans.toUpperCase())); return sp; })(), ' ');
      if (mode === 'daily') msg.append(shareBtn('Agints Five #' + dayNo() + ' ' + tries + '/6\n' + grid + '\nhttps://agints.tech/games#five'));
    };
    function press(k) {
      if (over) return;
      if (k === 'Enter') {
        if (cur.length < 5) { msg.textContent = 'Not enough letters'; return; }
        if (!W.valid.has(cur)) { msg.textContent = 'Not in the word list'; rows[row][0].parentNode.classList.add('shake'); setTimeout(() => rows[row][0].parentNode.classList.remove('shake'), 400); return; }
        msg.textContent = ''; const g = cur, res = score(g); reveal(g, res, row); row++; cur = '';
        if (g === ans) setTimeout(() => finish(true), 700); else if (row === 6) setTimeout(() => finish(false), 700);
        return;
      }
      if (k === 'Backspace') { cur = cur.slice(0, -1); paint(); return; }
      if (/^[a-z]$/i.test(k) && cur.length < 5) { cur += k.toLowerCase(); paint(); }
    }
    keyH = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter' || e.key === 'Backspace' || /^[a-z]$/i.test(e.key)) { e.preventDefault(); press(e.key); } };
    window.addEventListener('keydown', keyH);
    scoreEl.textContent = st.streak; bestEl.textContent = st.best; msg.textContent = '';
    if (already) { over = true; msg.textContent = st.result === 'X' ? 'You didn\'t solve today\'s word. A new one comes at midnight. Try Practice meanwhile.' : 'You solved today\'s word in ' + st.result + '/6. A new one comes at midnight. Try Practice meanwhile.'; }
  };
  const cleanupFive = () => { if (keyH) window.removeEventListener('keydown', keyH); keyH = null; };
  start('daily');
  return () => { off = true; cleanupFive(); };
}

/* ---------- Crowns: one per row, column and colour, never touching ---------- */
const REGION_COLORS = ['#f7b2a5', '#ffd88a', '#b7e4c7', '#a9d6f5', '#d7c4f2', '#f5c2e0', '#c9e3a3', '#f2cfa0', '#b5ead7', '#e2d2c3'];
function crownsSolve(n, reg, limit = 2) {
  const sols = []; const cols = Array(n).fill(false), regs = Array(n).fill(false), pos = [];
  const go = (r) => {
    if (sols.length >= limit) return; if (r === n) { sols.push(pos.slice()); return; }
    for (let c = 0; c < n; c++) { const g = reg[r * n + c]; if (cols[c] || regs[g]) continue; if (r && Math.abs(pos[r - 1] - c) <= 1) continue; cols[c] = regs[g] = true; pos[r] = c; go(r + 1); cols[c] = regs[g] = false; }
  };
  go(0); return { count: sols.length, sols };
}
function crownsConnected(n, reg, g) {
  const cells = []; reg.forEach((v, i) => { if (v === g) cells.push(i); }); if (!cells.length) return false;
  const seen = new Set([cells[0]]), st = [cells[0]];
  while (st.length) { const i = st.pop(), x = i % n, y = Math.floor(i / n); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy, j = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && reg[j] === g && !seen.has(j)) { seen.add(j); st.push(j); } }); }
  return seen.size === cells.length;
}
function crownsMake(n, r) {
  for (let tries = 0; tries < 60; tries++) {
    const q = []; const used = Array(n).fill(false);
    const place = (row) => { if (row === n) return true; const opts = shuffle([...Array(n).keys()], r); for (const c of opts) { if (used[c] || (row && Math.abs(q[row - 1] - c) <= 1)) continue; used[c] = true; q[row] = c; if (place(row + 1)) return true; used[c] = false; } return false; };
    if (!place(0)) continue;
    const reg = Array(n * n).fill(-1), queenCell = new Set(); q.forEach((c, row) => { reg[row * n + c] = row; queenCell.add(row * n + c); });
    let left = n * n - n;
    while (left) {
      const g = Math.floor(r() * n), fr = [];
      reg.forEach((v, i) => { if (v !== g) return; const x = i % n, y = Math.floor(i / n); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && reg[Y * n + X] === -1) fr.push(Y * n + X); }); });
      if (!fr.length) continue; reg[fr[Math.floor(r() * fr.length)]] = g; left--;
    }
    // Repair: while another solution exists, hand one of its crown squares to a neighbouring colour.
    for (let it = 0; it < 400; it++) {
      const { count, sols } = crownsSolve(n, reg, 2);
      if (count === 1) return { reg, q };
      const alt = sols.find(s => s.some((c, row) => c !== q[row])); if (!alt) break;
      const cand = shuffle(alt.map((c, row) => row * n + c).filter(i => !queenCell.has(i)), r); let changed = false;
      for (const i of cand) {
        const x = i % n, y = Math.floor(i / n), old = reg[i];
        const nb = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([X, Y]) => X >= 0 && Y >= 0 && X < n && Y < n).map(([X, Y]) => reg[Y * n + X]).filter(g => g !== old), r);
        for (const g of nb) { reg[i] = g; if (crownsConnected(n, reg, old)) { changed = true; break; } reg[i] = old; }
        if (changed) break;
      }
      if (!changed) break;
    }
  }
  return null;
}
function crowns() {
  help.textContent = 'Place one crown in every row, every column and every colour area. Crowns can\'t touch, not even corner to corner. Tap once for ✕ (a note), twice for a crown.';
  let off = false, tm = null; const wrap = el('div', 'gcrowns'); box.replaceChildren(wrap);
  const start = (mode) => {
    if (tm) tm.stop();
    const seed = mode === 'daily' ? 'crowns-' + today() : 'crowns-' + Math.random();
    const r = rng(seed); const n = mode === 'daily' ? [6, 7, 7, 8, 7, 8, 9][new Date().getDay()] : 6 + Math.floor(r() * 3);
    const pz = crownsMake(n, r); if (!pz || off) return;
    const st = daily.get('crowns'), already = mode === 'daily' && st.last === today();
    const state = Array(n * n).fill(0); let done = false;
    const board = el('div', 'cboard'); board.style.gridTemplateColumns = board.style.gridTemplateRows = `repeat(${n},1fr)`;
    const cells = state.map((_, i) => {
      const b = el('button', 'cc'); b.type = 'button'; const x = i % n, y = Math.floor(i / n), g = pz.reg[i];
      b.style.background = REGION_COLORS[g % REGION_COLORS.length];
      if (x < n - 1 && pz.reg[i + 1] !== g) b.classList.add('br'); if (y < n - 1 && pz.reg[i + n] !== g) b.classList.add('bb');
      b.setAttribute('aria-label', `Row ${y + 1}, column ${x + 1}`);
      b.addEventListener('click', () => { if (done) return; state[i] = (state[i] + 1) % 3; draw(); check(); });
      board.append(b); return b;
    });
    const t = el('span', 'small muted', '0:00');
    wrap.replaceChildren(modeBar(m => start(m)), board, t);
    [...wrap.querySelectorAll('.gmode button')].forEach(b => b.setAttribute('aria-pressed', String((b.dataset.m === 'practice') === (mode === 'practice'))));
    tm = timer(ms => { t.textContent = fmtTime(ms); });
    function bad() {
      const b = new Set(), crownsAt = state.map((v, i) => v === 2 ? i : -1).filter(i => i >= 0);
      for (let a = 0; a < crownsAt.length; a++) for (let c = a + 1; c < crownsAt.length; c++) {
        const i = crownsAt[a], j = crownsAt[c], xi = i % n, yi = Math.floor(i / n), xj = j % n, yj = Math.floor(j / n);
        if (xi === xj || yi === yj || pz.reg[i] === pz.reg[j] || (Math.abs(xi - xj) <= 1 && Math.abs(yi - yj) <= 1)) { b.add(i); b.add(j); }
      }
      return b;
    }
    function draw() { const b = bad(); cells.forEach((c, i) => { c.textContent = state[i] === 2 ? '👑' : state[i] === 1 ? '✕' : ''; c.classList.toggle('x', state[i] === 1); c.classList.toggle('bad', b.has(i)); }); }
    function check() {
      const crownsN = state.filter(v => v === 2).length;
      if (crownsN === n && !bad().size) {
        done = true; const ms = tm.stop(); board.classList.add('won');
        msg.replaceChildren(el('span', '', '🎉 Solved in ' + fmtTime(ms) + '! '));
        if (mode === 'daily') { const s = daily.done('crowns', fmtTime(ms)); scoreEl.textContent = s.streak; bestEl.textContent = s.best; msg.append(shareBtn('Agints Crowns #' + dayNo() + ' 👑 ' + fmtTime(ms) + '\nhttps://agints.tech/games#crowns')); }
      }
    }
    scoreEl.textContent = st.streak; bestEl.textContent = st.best; msg.textContent = already ? 'You solved today\'s board' + (st.result ? ' in ' + st.result : '') + '. You can play it again, or try Practice.' : '';
    draw();
  };
  start('daily');
  return () => { off = true; if (tm) tm.stop(); };
}

/* ---------- Sun & Moon: balance every row and column ---------- */
function smValid(g, n) {
  for (let k = 0; k < n; k++) {
    let rs = 0, rm = 0, cs = 0, cm = 0;
    for (let i = 0; i < n; i++) {
      const a = g[k * n + i], b = g[i * n + k];
      if (a === 1) rs++; if (a === 2) rm++; if (b === 1) cs++; if (b === 2) cm++;
      if (i >= 2) { if (a && a === g[k * n + i - 1] && a === g[k * n + i - 2]) return false; if (b && b === g[(i - 1) * n + k] && b === g[(i - 2) * n + k]) return false; }
    }
    if (rs > n / 2 || rm > n / 2 || cs > n / 2 || cm > n / 2) return false;
  }
  return true;
}
function smSolve(g, n, limit = 2) {
  let count = 0, sol = null; const a = g.slice();
  const go = (i) => { if (count >= limit) return; while (i < n * n && a[i]) i++; if (i === n * n) { count++; if (!sol) sol = a.slice(); return; } for (const v of [1, 2]) { a[i] = v; if (smValid(a, n)) go(i + 1); a[i] = 0; } };
  go(0); return { count, sol };
}
function smMake(n, r) {
  const g = Array(n * n).fill(0);
  const fill = (i) => { if (i === n * n) return true; for (const v of shuffle([1, 2], r)) { g[i] = v; if (smValid(g, n) && fill(i + 1)) return true; } g[i] = 0; return false; };
  fill(0); const full = g.slice(), pz = g.slice();
  for (const i of shuffle([...Array(n * n).keys()], r)) { const keep = pz[i]; pz[i] = 0; if (smSolve(pz, n).count !== 1) pz[i] = keep; }
  return { pz, full };
}
function sunmoon() {
  help.textContent = 'Fill the grid with ☀️ and 🌙. Each row and column has the same number of each, and never more than two of the same side by side. Tap a square to change it.';
  let off = false, tm = null; const wrap = el('div', 'gsm'); box.replaceChildren(wrap);
  const start = (mode) => {
    if (tm) tm.stop();
    const r = rng(mode === 'daily' ? 'sunmoon-' + today() : 'sunmoon-' + Math.random()), n = 6;
    const { pz } = smMake(n, r); if (off) return;
    const st = daily.get('sunmoon'), already = mode === 'daily' && st.last === today();
    const g = pz.slice(); let done = false;
    const board = el('div', 'smboard'); board.style.gridTemplateColumns = board.style.gridTemplateRows = `repeat(${n},1fr)`;
    const cells = g.map((v, i) => { const b = el('button', pz[i] ? 'given' : ''); b.type = 'button'; b.setAttribute('aria-label', `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}`); if (!pz[i]) b.addEventListener('click', () => { if (done) return; g[i] = (g[i] + 1) % 3; draw(); check(); }); board.append(b); return b; });
    const t = el('span', 'small muted', '0:00');
    wrap.replaceChildren(modeBar(m => start(m)), board, t);
    [...wrap.querySelectorAll('.gmode button')].forEach(b => b.setAttribute('aria-pressed', String((b.dataset.m === 'practice') === (mode === 'practice'))));
    tm = timer(ms => { t.textContent = fmtTime(ms); });
    function bad() {
      const b = new Set();
      for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) {
        const ri = k * n + i, ci = i * n + k;
        if (i >= 2) { if (g[ri] && g[ri] === g[ri - 1] && g[ri] === g[ri - 2]) [ri, ri - 1, ri - 2].forEach(x => b.add(x)); if (g[ci] && g[ci] === g[ci - n] && g[ci] === g[ci - 2 * n]) [ci, ci - n, ci - 2 * n].forEach(x => b.add(x)); }
      }
      for (let k = 0; k < n; k++) for (const v of [1, 2]) {
        const row = [...Array(n).keys()].map(i => k * n + i), col = [...Array(n).keys()].map(i => i * n + k);
        if (row.filter(x => g[x] === v).length > n / 2) row.forEach(x => g[x] === v && b.add(x));
        if (col.filter(x => g[x] === v).length > n / 2) col.forEach(x => g[x] === v && b.add(x));
      }
      return b;
    }
    function draw() { const b = bad(); cells.forEach((c, i) => { c.textContent = g[i] === 1 ? '☀️' : g[i] === 2 ? '🌙' : ''; c.classList.toggle('bad', b.has(i)); }); }
    function check() {
      if (g.includes(0) || bad().size) return;
      done = true; const ms = tm.stop(); board.classList.add('won');
      msg.replaceChildren(el('span', '', '🎉 Balanced in ' + fmtTime(ms) + '! '));
      if (mode === 'daily') { const s = daily.done('sunmoon', fmtTime(ms)); scoreEl.textContent = s.streak; bestEl.textContent = s.best; msg.append(shareBtn('Agints Sun & Moon #' + dayNo() + ' ☀️🌙 ' + fmtTime(ms) + '\nhttps://agints.tech/games#sunmoon')); }
    }
    scoreEl.textContent = st.streak; bestEl.textContent = st.best; msg.textContent = already ? 'You solved today\'s grid' + (st.result ? ' in ' + st.result : '') + '. Try Practice for more.' : '';
    draw();
  };
  start('daily');
  return () => { off = true; if (tm) tm.stop(); };
}

/* ---------- Zip: one line through every square, numbers in order ---------- */
function zipMake(n, r) {
  // Start from a snake path and shuffle it with "backbite" moves: always a path that covers every square.
  let p = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) p.push([y % 2 ? n - 1 - x : x, y]);
  const key = (c) => c[1] * n + c[0];
  for (let it = 0; it < n * n * 60; it++) {
    if (r() < 0.5) p.reverse();
    const [hx, hy] = p[0]; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [hx + dx, hy + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n);
    const c = nb[Math.floor(r() * nb.length)], pos = new Map(p.map((q, i) => [key(q), i])), j = pos.get(key(c));
    if (j > 1) p = p.slice(0, j).reverse().concat(p.slice(j));
  }
  const k = Math.max(4, Math.round(n * 1.4)), marks = [0];
  for (let i = 1; i < k - 1; i++) marks.push(Math.round(i * (n * n - 1) / (k - 1)) + Math.floor((r() - 0.5) * 2));
  marks.push(n * n - 1);
  const nums = new Map(); [...new Set(marks)].sort((a, b) => a - b).forEach((m, i) => nums.set(key(p[m]), i + 1));
  return { nums, total: nums.size };
}
function zip() {
  help.textContent = 'Draw one line from 1 through every number in order, filling every square. Drag through the squares; drag back to undo.';
  let off = false, tm = null; const wrap = el('div', 'gzip'); box.replaceChildren(wrap); let detach = () => {};
  const start = (mode) => {
    if (tm) tm.stop(); detach();
    const r = rng(mode === 'daily' ? 'zip-' + today() : 'zip-' + Math.random()), n = mode === 'daily' ? [5, 6, 6, 7, 6, 7, 7][new Date().getDay()] : 5 + Math.floor(r() * 3);
    const { nums, total } = zipMake(n, r);
    const st = daily.get('zip'), already = mode === 'daily' && st.last === today();
    const path = []; let done = false;
    const board = el('div', 'zboard'); board.style.gridTemplateColumns = board.style.gridTemplateRows = `repeat(${n},1fr)`;
    const cells = [...Array(n * n).keys()].map(i => { const c = el('div', 'zc'); c.dataset.i = i; if (nums.has(i)) { c.append(el('b', '', nums.get(i))); c.classList.add('num'); } board.append(c); return c; });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `0 0 ${n} ${n}`); svg.classList.add('zline');
    const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); svg.append(pl); board.append(svg);
    const t = el('span', 'small muted', '0:00');
    wrap.replaceChildren(modeBar(m => start(m)), board, t);
    [...wrap.querySelectorAll('.gmode button')].forEach(b => b.setAttribute('aria-pressed', String((b.dataset.m === 'practice') === (mode === 'practice'))));
    tm = timer(ms => { t.textContent = fmtTime(ms); });
    const adj = (a, b) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1;
    const nextNum = () => { let k = 0; path.forEach(i => { if (nums.has(i)) k = nums.get(i); }); return k + 1; };
    const draw = () => { cells.forEach((c, i) => c.classList.toggle('on', path.includes(i))); pl.setAttribute('points', path.map(i => `${i % n + 0.5},${Math.floor(i / n) + 0.5}`).join(' ')); };
    const visit = (i) => {
      if (done || i == null) return;
      if (!path.length) { if (nums.get(i) === 1) { path.push(i); draw(); } return; }
      const last = path[path.length - 1]; if (i === last) return;
      const at = path.indexOf(i); if (at >= 0) { path.length = at + 1; draw(); return; }
      if (!adj(last, i)) return;
      if (nums.has(i) && nums.get(i) !== nextNum()) { board.classList.add('shake'); setTimeout(() => board.classList.remove('shake'), 300); return; }
      path.push(i); draw();
      if (path.length === n * n && nums.get(i) === total) {
        done = true; const ms = tm.stop(); board.classList.add('won');
        msg.replaceChildren(el('span', '', '🎉 Zipped in ' + fmtTime(ms) + '! '));
        if (mode === 'daily') { const s = daily.done('zip', fmtTime(ms)); scoreEl.textContent = s.streak; bestEl.textContent = s.best; msg.append(shareBtn('Agints Zip #' + dayNo() + ' ⚡ ' + fmtTime(ms) + '\nhttps://agints.tech/games#zip')); }
      }
    };
    const cellAt = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); const c = t && t.closest && t.closest('.zc'); return c && board.contains(c) ? +c.dataset.i : null; };
    let drag = false;
    const down = (e) => { drag = true; board.setPointerCapture && board.setPointerCapture(e.pointerId); const i = cellAt(e); if (i != null && path.length && i !== path[path.length - 1] && path.includes(i)) { path.length = path.indexOf(i) + 1; draw(); } else visit(i); };
    const move = (e) => { if (drag) visit(cellAt(e)); };
    const up = () => { drag = false; };
    board.addEventListener('pointerdown', down); board.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    // Keyboard: arrows draw from the end of the line (starting at 1), Backspace steps back.
    board.tabIndex = 0; board.setAttribute('role', 'application'); board.setAttribute('aria-label', `Zip board, ${n} by ${n}. Arrow keys draw the line from 1, Backspace steps back.`);
    const key = (e) => {
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (e.key === 'Backspace') { e.preventDefault(); if (!done && path.length > 1) { path.pop(); draw(); } return; }
      if (!d) return; e.preventDefault();
      if (!path.length) { const s = [...nums].find(([, v]) => v === 1); if (s) visit(s[0]); }
      const last = path[path.length - 1], x = last % n + d[0], y = Math.floor(last / n) + d[1];
      if (x < 0 || y < 0 || x >= n || y >= n) return; const i = y * n + x;
      if (path.length > 1 && path[path.length - 2] === i) { path.pop(); draw(); } else visit(i);
      msg.textContent = done ? msg.textContent : `${path.length} of ${n * n} squares`;
    };
    board.addEventListener('keydown', key);
    detach = () => { board.removeEventListener('pointerdown', down); board.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); board.removeEventListener('keydown', key); };
    const undo = el('button', 'btn sm ghost', 'Clear line'); undo.type = 'button'; undo.addEventListener('click', () => { if (!done) { path.length = 0; draw(); } }); wrap.append(undo);
    scoreEl.textContent = st.streak; bestEl.textContent = st.best; msg.textContent = already ? 'You zipped today\'s board' + (st.result ? ' in ' + st.result : '') + '. Try Practice for more.' : '';
    draw();
  };
  start('daily');
  return () => { off = true; if (tm) tm.stop(); detach(); };
}

/* ---------- Colour sort ---------- */
const SORT_COLORS = ['#ff5b2e', '#ffc83d', '#2bb673', '#3d8bff', '#a259ff', '#ff6fb5', '#18c1c9', '#8b5a2b', '#9aa0a6'];
function sortSolvable(tubes, cap, limit = 40000) {
  const seen = new Set(); let nodes = 0;
  const done = (t) => t.every(x => !x.length || (x.length === cap && x.every(c => c === x[0])));
  const go = (t) => {
    if (done(t)) return true; if (++nodes > limit) return false;
    const k = t.map(x => x.join(',')).sort().join('|'); if (seen.has(k)) return false; seen.add(k);
    for (let a = 0; a < t.length; a++) { if (!t[a].length) continue; const top = t[a][t[a].length - 1];
      for (let b = 0; b < t.length; b++) { if (a === b || t[b].length >= cap || (t[b].length && t[b][t[b].length - 1] !== top)) continue; if (!t[b].length && t[a].every(c => c === top)) continue;
        const nt = t.map(x => x.slice()); let moved = 0; while (nt[a].length && nt[a][nt[a].length - 1] === top && nt[b].length < cap) { nt[b].push(nt[a].pop()); moved++; } if (go(nt)) return true; } }
    return false;
  };
  return go(tubes);
}
function colorsort() {
  help.textContent = 'Tap a tube, then another, to pour the top colour across. A colour can only go on the same colour or into an empty tube. Fill each tube with one colour.';
  const cap = 4; let level = store.get('sortlevel') || 1; let tubes, hist, sel = -1, moves = 0;
  const wrap = el('div', 'gsort'); box.replaceChildren(wrap);
  const make = () => {
    const k = Math.min(3 + Math.floor((level - 1) / 2), SORT_COLORS.length);
    for (let tries = 0; tries < 60; tries++) {
      const balls = shuffle([...Array(k * cap).keys()].map(i => i % k), Math.random);
      const t = [...Array(k).keys()].map(i => balls.slice(i * cap, i * cap + cap)); t.push([], []);
      if (t.slice(0, k).some(x => x.every(c => c === x[0]))) continue;
      if (sortSolvable(t, cap)) return t;
    }
    return null;
  };
  const start = () => { tubes = make(); hist = []; sel = -1; moves = 0; draw(); scoreEl.textContent = level; bestEl.textContent = store.get('sortbest') || level; msg.textContent = 'Level ' + level; };
  const solved = () => tubes.every(x => !x.length || (x.length === cap && x.every(c => c === x[0])));
  function tap(i) {
    if (sel < 0) { if (tubes[i].length) sel = i; draw(); return; }
    if (sel === i) { sel = -1; draw(); return; }
    const a = tubes[sel], b = tubes[i], top = a[a.length - 1];
    if (b.length < cap && (!b.length || b[b.length - 1] === top)) { hist.push(tubes.map(x => x.slice())); while (a.length && a[a.length - 1] === top && b.length < cap) b.push(a.pop()); moves++; sel = -1; draw();
      if (solved()) { msg.textContent = '🎉 Level ' + level + ' done in ' + moves + ' moves!'; level++; store.set('sortlevel', level); if (level > (store.get('sortbest') || 0)) store.set('sortbest', level); scoreEl.textContent = level; bestEl.textContent = store.get('sortbest'); setTimeout(start, 1400); }
    } else { sel = i; if (!tubes[i].length) sel = -1; draw(); }
  }
  function draw() {
    const row = el('div', 'stubes');
    tubes.forEach((t, i) => { const b = el('button', 'stube' + (sel === i ? ' sel' : '')); b.type = 'button'; b.setAttribute('aria-label', 'Tube ' + (i + 1) + (t.length ? ', ' + t.length + ' of ' + cap : ', empty')); t.forEach(c => { const d = el('i'); d.style.background = SORT_COLORS[c]; b.append(d); }); b.addEventListener('click', () => tap(i)); row.append(b); });
    const tools = el('div', 'sbtns'); tools.style.justifyContent = 'center';
    const u = el('button', 'btn sm ghost', 'Undo'); u.type = 'button'; u.disabled = !hist.length; u.addEventListener('click', () => { if (hist.length) { tubes = hist.pop(); sel = -1; draw(); } });
    const rs = el('button', 'btn sm ghost', 'Restart level'); rs.type = 'button'; rs.addEventListener('click', () => { if (hist.length) { tubes = hist[0]; hist = []; sel = -1; moves = 0; draw(); } });
    tools.append(u, rs); wrap.replaceChildren(row, tools);
  }
  start();
  return () => {};
}

/* ---------- Block drop ---------- */
const SHAPES = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]]];
const BLOCK_COLORS = ['#ff5b2e', '#ffc83d', '#2bb673', '#3d8bff', '#a259ff', '#ff6fb5', '#18c1c9'];
function blocks() {
  help.textContent = 'Drag the pieces onto the board. Fill a whole row or column to clear it. Clear several at once for bonus points. The game ends when no piece fits.';
  const N = 8; let g = Array(N * N).fill(0), hand = [], sc = 0, over = false;
  const wrap = el('div', 'gblocks'), board = el('div', 'bboard'), tray = el('div', 'btray'); wrap.append(board, tray); box.replaceChildren(wrap);
  const cells = g.map(() => { const c = el('div', 'bc'); board.append(c); return c; });
  const fits = (sh, x, y) => sh.every(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < N && Y < N && !g[Y * N + X]; });
  const anyFit = (sh) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (fits(sh, x, y)) return true; return false; };
  const deal = () => { hand = [0, 1, 2].map(() => ({ sh: SHAPES[Math.floor(Math.random() * SHAPES.length)], c: 1 + Math.floor(Math.random() * BLOCK_COLORS.length) })); };
  const drawBoard = (ghost = null) => cells.forEach((c, i) => { c.style.background = g[i] ? BLOCK_COLORS[g[i] - 1] : ''; c.className = 'bc' + (g[i] ? ' full' : '') + (ghost && ghost.cells.has(i) ? (ghost.ok ? ' ghost' : ' noghost') : '') + (ghost && ghost.clear.has(i) ? ' willclear' : ''); });
  function drawTray() {
    tray.replaceChildren(...hand.map((p, k) => {
      const slot = el('div', 'bslot'); if (!p) return slot;
      const w = Math.max(...p.sh.map(s => s[0])) + 1, h = Math.max(...p.sh.map(s => s[1])) + 1;
      const pc = el('div', 'bpiece' + (anyFit(p.sh) ? '' : ' nofit')); pc.style.gridTemplateColumns = `repeat(${w},1fr)`; pc.style.width = (w * 22) + 'px';
      const set = new Set(p.sh.map(([x, y]) => y * w + x));
      for (let i = 0; i < w * h; i++) { const d = el('i'); if (set.has(i)) d.style.background = BLOCK_COLORS[p.c - 1]; else d.style.visibility = 'hidden'; pc.append(d); }
      pc.addEventListener('pointerdown', (e) => startDrag(e, k, pc));
      pc.tabIndex = 0; pc.setAttribute('role', 'button'); pc.setAttribute('aria-label', `Piece ${k + 1}, ${p.sh.length} blocks. Press Enter to place it with the arrow keys.`);
      pc.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kbPick(k); } });
      slot.append(pc); return slot;
    }));
  }
  function lines(tmp) { const full = new Set(); let n = 0; for (let y = 0; y < N; y++) if ([...Array(N).keys()].every(x => tmp[y * N + x])) { n++; for (let x = 0; x < N; x++) full.add(y * N + x); } for (let x = 0; x < N; x++) if ([...Array(N).keys()].every(y => tmp[y * N + x])) { n++; for (let y = 0; y < N; y++) full.add(y * N + x); } return { full, n }; }
  function startDrag(e, k, pc) {
    if (over) return; e.preventDefault(); const p = hand[k]; const rect = board.getBoundingClientRect(), cs = rect.width / N;
    const fl = pc.cloneNode(true); fl.classList.add('bfloat'); fl.style.width = (Math.max(...p.sh.map(s => s[0])) + 1) * cs + 'px'; document.body.append(fl); pc.style.opacity = '.25';
    const lift = e.pointerType === 'touch' ? cs * 2.2 : 0; let pos = null;
    const at = (ev) => { fl.style.left = (ev.clientX - fl.offsetWidth / 2) + 'px'; fl.style.top = (ev.clientY - fl.offsetHeight / 2 - lift) + 'px';
      const r = fl.getBoundingClientRect(); const x = Math.round((r.left - rect.left) / cs), y = Math.round((r.top - rect.top) / cs);
      if (x < -2 || y < -2 || x > N || y > N) { pos = null; drawBoard(); return; }
      const ok = fits(p.sh, x, y); const set = new Set(p.sh.map(([dx, dy]) => (y + dy) * N + x + dx).filter((i, j) => { const X = x + p.sh[j][0], Y = y + p.sh[j][1]; return X >= 0 && Y >= 0 && X < N && Y < N; }));
      let clear = new Set(); if (ok) { const tmp = g.slice(); set.forEach(i => { tmp[i] = 1; }); clear = lines(tmp).full; }
      pos = ok ? { x, y } : null; drawBoard({ cells: set, ok, clear }); };
    const mv = (ev) => at(ev);
    const upH = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', upH); fl.remove(); pc.style.opacity = '';
      if (pos) { p.sh.forEach(([dx, dy]) => { g[(pos.y + dy) * N + pos.x + dx] = p.c; }); sc += p.sh.length; const { full, n } = lines(g); if (n) { full.forEach(i => { g[i] = 0; }); sc += n * 10 * n; board.classList.add('flash'); setTimeout(() => board.classList.remove('flash'), 250); }
        hand[k] = null; if (hand.every(h => !h)) deal(); score(sc, 'blocks'); }
      drawBoard(); drawTray(); if (hand.every(h => !h || !anyFit(h.sh))) { over = true; msg.textContent = 'No more room! Score ' + sc + '. Press New game to play again.'; } };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', upH); at(e);
  }
  // Keyboard placing
  let kb = null; board.tabIndex = -1; board.setAttribute('aria-label', 'Block board, 8 by 8');
  const kbShow = () => { const p = hand[kb.k]; const ok = fits(p.sh, kb.x, kb.y); const set = new Set(p.sh.map(([dx, dy]) => (kb.y + dy) * N + kb.x + dx)); let clear = new Set(); if (ok) { const tmp = g.slice(); set.forEach(i => { tmp[i] = 1; }); clear = lines(tmp).full; } drawBoard({ cells: set, ok, clear }); msg.textContent = `Row ${kb.y + 1}, column ${kb.x + 1}${ok ? '' : ': does not fit'}. Enter places, Esc cancels.`; };
  function kbPick(k) { if (over || !hand[k]) return; kb = { k, x: 0, y: 0 }; board.focus(); kbShow(); }
  board.addEventListener('keydown', (e) => {
    if (!kb) return; const p = hand[kb.k], w = Math.max(...p.sh.map(s => s[0])), h = Math.max(...p.sh.map(s => s[1]));
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d) { e.preventDefault(); kb.x = Math.min(N - 1 - w, Math.max(0, kb.x + d[0])); kb.y = Math.min(N - 1 - h, Math.max(0, kb.y + d[1])); kbShow(); return; }
    if (e.key === 'Escape') { e.preventDefault(); kb = null; drawBoard(); msg.textContent = ''; const f = tray.querySelector('.bpiece'); if (f) f.focus(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && fits(p.sh, kb.x, kb.y)) {
      e.preventDefault(); p.sh.forEach(([dx, dy]) => { g[(kb.y + dy) * N + kb.x + dx] = p.c; }); sc += p.sh.length; const { full, n } = lines(g); if (n) { full.forEach(i => { g[i] = 0; }); sc += n * 10 * n; }
      hand[kb.k] = null; if (hand.every(x => !x)) deal(); score(sc, 'blocks'); kb = null; drawBoard(); drawTray(); msg.textContent = n ? `Cleared ${n} line${n > 1 ? 's' : ''}! Score ${sc}.` : `Placed. Score ${sc}.`;
      if (hand.every(x => !x || !anyFit(x.sh))) { over = true; msg.textContent = 'No more room! Score ' + sc + '. Press New game to play again.'; } else { const f = tray.querySelector('.bpiece'); if (f) f.focus(); }
    }
  });
  deal(); drawBoard(); drawTray(); score(0, 'blocks'); msg.textContent = '';
  return () => { document.querySelectorAll('.bfloat').forEach(x => x.remove()); };
}

/* ---------- switching ---------- */
const GAMES = {
  five: ['Five', five, null], crowns: ['Crowns', crowns, null], zip: ['Zip', zip, null], sunmoon: ['Sun & Moon', sunmoon, null],
  blocks: ['Block drop', blocks, 'blocks'], colorsort: ['Colour sort', colorsort, 'sortbest'],
  g2048: ['2048', g2048, '2048'], snake: ['Snake', snake, 'snake'], memory: ['Memory match', memory, 'memory'], ttt: ['Tic-tac-toe', ttt, 'ttt'],
};
const LABELS = { five: ['Streak', 'Best streak'], crowns: ['Streak', 'Best streak'], zip: ['Streak', 'Best streak'], sunmoon: ['Streak', 'Best streak'], colorsort: ['Level', 'Best level'] };
function start(k) {
  if (!GAMES[k]) k = 'five'; cleanup(); game = k; const [name, fn, key] = GAMES[k];
  title.textContent = name; scoreEl.textContent = 0; bestEl.textContent = key ? store.get(key) : 0; msg.textContent = '';
  const [l1, l2] = LABELS[k] || ['Score', 'Best']; document.querySelector('[data-gl1]').textContent = l1; document.querySelector('[data-gl2]').textContent = l2;
  document.querySelector('[data-gnew]').hidden = ['five', 'crowns', 'zip', 'sunmoon'].includes(k);
  document.querySelectorAll('[data-game]').forEach(x => x.setAttribute('aria-pressed', x.dataset.game === k ? 'true' : 'false'));
  cleanup = fn() || (() => {});
}
document.querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => { start(b.dataset.game); history.replaceState(null, '', '#' + b.dataset.game); document.querySelector('.gamecard').scrollIntoView({ behavior: 'smooth', block: 'start' }); box.focus({ preventScroll: true }); }));
$('[data-gnew]').addEventListener('click', () => { start(game); box.focus({ preventScroll: true }); });
start(location.hash.slice(1));
window.addEventListener('hashchange', () => { const k = location.hash.slice(1); if (GAMES[k] && k !== game) start(k); });
