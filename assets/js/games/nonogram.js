// Pixel logic: paint the hidden picture from the number clues. 30 pictures from 5×5 to 15×15.
export default function nonogram(ctx) {
  const P = [
    ['Heart', '.#.#.|#####|#####|.###.|..#..'], ['House', '..#..|.###.|#####|.#.#.|.###.'], ['Arrow', '..#..|.###.|#.#.#|..#..|..#..'],
    ['Smile', '.#.#.|.#.#.|.....|#...#|.###.'], ['Tree', '..#..|.###.|#####|..#..|..#..'], ['Tick', '....#|...##|#.##.|###..|.#...'],
    ['Bell', '..#..|.###.|.###.|#####|..#..'], ['Cross', '#...#|.#.#.|..#..|.#.#.|#...#'], ['Diamond', '..#..|.###.|#####|.###.|..#..'], ['Flag', '####.|#####|####.|#....|#....'],
    ['Cat', '#........#|##......##|###....###|##########|#..####..#|#.#.##.#.#|##########|###.##.###|.###..###.|..######..'],
    ['Fish', '..........|....###...|..######.#|.#########|##.#######|#########.|.#########|..######.#|....###...|..........'],
    ['Cup', '..........|.#######..|.#######.#|.########.|.#######.#|.#######..|..######..|...####...|##########|.########.'],
    ['Rocket', '....##....|...####...|...#..#...|...####...|...####...|..######..|.##.##.##.|.#..##..#.|....##....|...#..#...'],
    ['Mushroom', '...####...|.##.##.##.|##########|#.######.#|##########|...#..#...|...####...|...####...|...####...|..######..'],
    ['Note', '....######|....######|....#....#|....#....#|....#....#|....#....#|..###..###|.####.####|.####.####|..##...##.'],
    ['Apple', '.....#....|....#.....|..##.###..|.#########|##########|##########|##########|.########.|.########.|..##..##..'],
    ['Sun', '#...##...#|.#..##..#.|..######..|..######..|##########|##########|..######..|..######..|.#..##..#.|#...##...#'],
    ['Key', '.####.....|##..##....|#....#....|#....######|##..######|.####.#.#.|..........|..........|..........|..........'],
    ['Boat', '....#.....|....##....|....###...|....####..|....#####.|....#.....|##########|.########.|..######..|..........'],
    ['Umbrella', '....##....|..######..|.########.|##########|#..#..#..#|....#.....|....#.....|....#.....|.#..#.....|..##......'],
    ['Crown', '#...##...#|##.####.##|##########|##########|#.#.##.#.#|##########|##########|.########.|..........|..........'],
    ['Turtle', '...............|.....#####.....|....#.#.#.#....|...#########...|..###.###.###..|.#############.|.#.#.#.#.#.#.#.|###############|.#############.|..##.......##..|..##.......##..|...............|...............|...............|...............'],
    ['Castle', '#.#.#.....#.#.#|#####.....#####|#####.#.#.#####|#####.#####.###|.###########.#.|.###.....###...|.###.###.###...|.###.###.###...|.###########...|.#####...#####.|.#####...#####.|.#####...#####.|.#####...#####.|###############|###############'],
    ['Robot', '.......#.......|.......#.......|...#########...|..#.........#..|..#.##...##.#..|..#.##...##.#..|..#.........#..|..#..#####..#..|...#########...|.....#####.....|..###########..|.##.#######.##.|.##.#######.##.|....##...##....|...###...###...'],
    ['Butterfly', '.##.........##.|####.......####|#####.....#####|######.#.######|######.#.######|.#####.#.#####.|..####.#.####..|...###.#.###...|..####.#.####..|.#####.#.#####.|######.#.######|#####.....#####|.###.......###.|...............|...............'],
    ['Cactus', '.......##......|......####.....|......####.##..|.##...####.##..|.##...####.##..|.##...####.##..|.##...#######..|.##...######...|.#######.......|..######.......|......####.....|......####.....|......####.....|....########...|.....######....'],
    ['Leaf', '..........#####|.......########|.....##########|....#####..####|...####..######|..####..#######|..###..########|.###..#########|.##..##########|.#..##########.|#..##########..|..##########...|.#########.....|#..######......|#..............'],
    ['Anchor', '......###......|.....#...#.....|......###......|.......#.......|...#########...|.......#.......|.......#.......|.......#.......|##.....#.....##|.##....#....##.|..##...#...##..|...###.#.###...|.....#####.....|.......#.......|...............'],
    ['Moon', '.....#####.....|...####.......#|..###..........|.###...........|.##............|###............|###............|###............|###............|###............|.##............|.###.........#.|..###.......##.|...#####.####..|.....######....'],
  ];
  const TOTAL = P.length, S = 600;
  const { g, c, pos } = ctx.canvas(S, S);
  let level, n, sol, cells, rowC, colC, done, cur = [0, 0], kbd = false, mistakes, t0;
  const clue = (arr) => { const out = []; let k = 0; arr.forEach((v) => { if (v) k++; else if (k) { out.push(k); k = 0; } }); if (k) out.push(k); return out.length ? out : [0]; };
  function start(lv) {
    level = lv; const rows = P[lv - 1][1].split('|'); n = rows.length; sol = rows.map((r) => [...r.padEnd(n, '.')].slice(0, n).map((ch) => ch === '#'));
    cells = Array.from({ length: n }, () => new Array(n).fill(0)); rowC = sol.map(clue); colC = sol[0].map((_, x) => clue(sol.map((r) => r[x]))); done = false; mistakes = 0; t0 = Date.now();
    ctx.hud({ level: lv, score: n + '×' + n, scoreLabel: ctx.str('picture') });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  const lay = () => { const cl = Math.max(...rowC.map((r) => r.length), ...colC.map((r) => r.length)); const off = Math.min(S * .34, (cl * .62 + .5) * (S / (n + cl * .62))); const cs = (S - off - 6) / n; return { off, cs }; };
  function checkWin() {
    const ok = cells.every((row, y) => clue(row.map((v) => v === 1)).join() === rowC[y].join()) && sol[0].every((_, x) => clue(cells.map((r) => r[x] === 1)).join() === colC[x].join());
    if (!ok || done) return; done = true; const secs = (Date.now() - t0) / 1000, par = n * n * 1.2, stars = secs <= par ? 3 : secs <= par * 2 ? 2 : 1;
    ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
    setTimeout(() => ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🎨', title: P[level - 1][0] + '!', text: Math.round(secs) + 's', stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('levels'), fn: menu }] }), 500);
  }
  function setCell(x, y, v) { if (done || cells[y][x] === v) return; cells[y][x] = v; ctx.sound.play(v === 1 ? 'move' : 'click', v === 1 ? 1.2 : .9); checkWin(); }
  function draw() {
    const dark = document.documentElement.dataset.theme === 'dark';
    g.fillStyle = dark ? '#1c1a27' : '#fffaf0'; g.fillRect(0, 0, S, S); if (!cells) return;
    const { off, cs } = lay(), fs = Math.min(cs * .55, 18);
    const rowDone = (y) => clue(cells[y].map((v) => v === 1)).join() === rowC[y].join(), colDone = (x) => clue(cells.map((r) => r[x] === 1)).join() === colC[x].join();
    g.font = `700 ${fs}px Inter,sans-serif`; g.textBaseline = 'middle';
    rowC.forEach((r, y) => { g.fillStyle = rowDone(y) ? (dark ? '#5a576a' : '#b9b2a3') : (dark ? '#f2eee7' : '#16151d'); g.textAlign = 'right'; g.fillText(r.join('  '), off - 8, off + (y + .5) * cs); });
    colC.forEach((col, x) => { g.fillStyle = colDone(x) ? (dark ? '#5a576a' : '#b9b2a3') : (dark ? '#f2eee7' : '#16151d'); g.textAlign = 'center'; col.slice().reverse().forEach((v, i) => g.fillText(v, off + (x + .5) * cs, off - 10 - i * fs * 1.15)); });
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const X = off + x * cs, Y = off + y * cs, v = cells[y][x];
      g.fillStyle = (x === cur[0] || y === cur[1]) && kbd ? (dark ? '#2c2939' : '#f1e9d8') : (dark ? '#24222f' : '#ffffff'); g.fillRect(X, Y, cs, cs);
      if (v === 1) { g.fillStyle = done ? '#ff5b2e' : (dark ? '#f2eee7' : '#16151d'); g.fillRect(X + 1.5, Y + 1.5, cs - 3, cs - 3); }
      if (v === 2) { g.strokeStyle = '#d0473a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + cs * .28, Y + cs * .28); g.lineTo(X + cs * .72, Y + cs * .72); g.moveTo(X + cs * .72, Y + cs * .28); g.lineTo(X + cs * .28, Y + cs * .72); g.stroke(); }
    }
    g.strokeStyle = dark ? '#3c394a' : '#ddd3c2'; g.lineWidth = 1; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(off + i * cs, off); g.lineTo(off + i * cs, off + n * cs); g.moveTo(off, off + i * cs); g.lineTo(off + n * cs, off + i * cs); g.stroke(); }
    g.strokeStyle = dark ? '#8d89a0' : '#16151d'; g.lineWidth = 2; for (let i = 0; i <= n; i += 5) { g.beginPath(); g.moveTo(off + i * cs, off); g.lineTo(off + i * cs, off + n * cs); g.moveTo(off, off + i * cs); g.lineTo(off + n * cs, off + i * cs); g.stroke(); }
    if (kbd) { g.strokeStyle = '#ff5b2e'; g.lineWidth = 3; g.strokeRect(off + cur[0] * cs + 2, off + cur[1] * cs + 2, cs - 4, cs - 4); }
  }
  let paint = null;
  const cellAt = (e) => { const p = pos(e), { off, cs } = lay(), x = Math.floor((p.x - off) / cs), y = Math.floor((p.y - off) / cs); return x >= 0 && y >= 0 && x < n && y < n ? [x, y] : null; };
  c.addEventListener('contextmenu', (e) => e.preventDefault());
  c.addEventListener('pointerdown', (e) => { kbd = false; const at = cellAt(e); if (!at || done) return; c.setPointerCapture(e.pointerId); const mark = e.button === 2 || markMode; const v = cells[at[1]][at[0]], nv = mark ? (v === 2 ? 0 : 2) : (v === 1 ? 0 : 1); paint = nv; setCell(at[0], at[1], nv); });
  c.addEventListener('pointermove', (e) => { if (paint === null) return; const at = cellAt(e); if (at) setCell(at[0], at[1], paint); });
  c.addEventListener('pointerup', () => { paint = null; });
  const bar = document.createElement('div'); bar.className = 'gbar'; const mb = document.createElement('button'); mb.type = 'button'; mb.className = 'btn sm ghost'; mb.textContent = '✕ ' + ctx.str('mark'); mb.setAttribute('aria-pressed', 'false');
  let markMode = false; mb.addEventListener('click', () => { markMode = !markMode; mb.setAttribute('aria-pressed', markMode ? 'true' : 'false'); }); bar.append(mb); ctx.stage.append(bar);
  ctx.onKey((e) => {
    const d = ctx.DIR[e.key];
    if (d && e.key.length > 1) { kbd = true; cur[0] = Math.max(0, Math.min(n - 1, cur[0] + (d === 'R') - (d === 'L'))); cur[1] = Math.max(0, Math.min(n - 1, cur[1] + (d === 'D') - (d === 'U'))); if (held !== null) setCell(cur[0], cur[1], held); return; }
    if (e.key === ' ' || e.key === 'Enter') { kbd = true; const v = cells[cur[1]][cur[0]]; held = v === 1 ? 0 : 1; setCell(cur[0], cur[1], held); }
    else if (e.key === 'x' || e.key === 'X') { kbd = true; const v = cells[cur[1]][cur[0]]; held = v === 2 ? 0 : 2; setCell(cur[0], cur[1], held); }
  });
  let held = null; ctx.onKeyUp((e) => { if ([' ', 'Enter', 'x', 'X'].includes(e.key)) held = null; });
  ctx.test = { win: () => { cells = sol.map((r) => r.map((v) => (v ? 1 : 0))); checkWin(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(() => {}, draw);
}
