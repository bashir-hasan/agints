// Word search: 12 themes × 3 levels; bigger grids and more directions as you go.
export default function wordsearch(ctx) {
  const THEMES = [
    ['Animals', 'LION TIGER ZEBRA HORSE RABBIT MONKEY TURTLE EAGLE SHARK WHALE PANDA KOALA CAMEL GIRAFFE DOLPHIN'],
    ['Fruits', 'APPLE MANGO GRAPE LEMON PEACH CHERRY BANANA ORANGE GUAVA MELON PAPAYA KIWI LYCHEE PEAR PLUM'],
    ['Countries', 'INDIA JAPAN CHINA SPAIN FRANCE BRAZIL CANADA EGYPT KENYA NEPAL PERU CHILE ITALY GERMANY MEXICO'],
    ['Space', 'PLANET COMET ORBIT GALAXY ROCKET MOON STAR SATURN MARS VENUS NEBULA METEOR ASTEROID JUPITER COSMOS'],
    ['Sports', 'SOCCER TENNIS CRICKET HOCKEY RUGBY BOXING GOLF CYCLING ROWING SKIING SURFING KARATE JUDO CHESS DIVING'],
    ['Ocean', 'CORAL WAVE TIDE REEF OCTOPUS SQUID CRAB SEAL KELP SHELL PEARL ANCHOR ISLAND HARBOR LOBSTER'],
    ['Colours', 'RED BLUE GREEN YELLOW PURPLE ORANGE PINK BROWN BLACK WHITE GREY CYAN MAROON VIOLET INDIGO'],
    ['Music', 'GUITAR PIANO DRUMS FLUTE VIOLIN RHYTHM MELODY CHORD TEMPO HARP TRUMPET BASS SONG CHOIR OPERA'],
    ['Food', 'BREAD RICE PASTA SALAD SOUP CHEESE BUTTER HONEY PIZZA BURGER NOODLE CURRY TOAST WAFFLE SUSHI'],
    ['Weather', 'RAIN SNOW STORM CLOUD SUNNY WINDY THUNDER FOG HAIL FROST BREEZE RAINBOW MONSOON CYCLONE DRIZZLE'],
    ['Jobs', 'DOCTOR NURSE PILOT CHEF FARMER TEACHER LAWYER BAKER PAINTER DRIVER TAILOR WRITER DENTIST SINGER ACTOR'],
    ['Computers', 'MOUSE SCREEN LAPTOP KEYBOARD CODE PIXEL BROWSER SERVER CLOUD EMAIL FOLDER BYTE CURSOR APP LINK'],
  ];
  const TOTAL = THEMES.length * 3, S = 600;
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
  let level, n, grid, words, found, sel, cur = [0, 0], anchor = null, kbd = false, t0, done, hues;
  const { g, c, pos } = ctx.canvas(S, S);
  const list = document.createElement('div'); list.className = 'gwords'; ctx.stage.append(list);

  function make(lv) {
    const ti = Math.floor((lv - 1) / 3), tier = (lv - 1) % 3, r = ctx.rng('ws' + lv);
    n = [8, 10, 12][tier]; const want = [6, 9, 12][tier], dirs = DIRS.slice(0, [2, 4, 8][tier]);
    for (let attempt = 0; attempt < 50; attempt++) {
      grid = Array.from({ length: n }, () => new Array(n).fill('')); words = [];
      const pool = THEMES[ti][1].split(' ').filter((w) => w.length <= n).sort(() => r() - .5);
      for (const w of pool) {
        if (words.length >= want) break;
        let placed = false;
        for (let k = 0; k < 200 && !placed; k++) {
          const [dx, dy] = dirs[Math.floor(r() * dirs.length)], x = Math.floor(r() * n), y = Math.floor(r() * n), ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1);
          if (ex < 0 || ey < 0 || ex >= n || ey >= n) continue;
          let ok = true; for (let i = 0; i < w.length; i++) { const ch = grid[y + dy * i][x + dx * i]; if (ch && ch !== w[i]) { ok = false; break; } }
          if (!ok) continue; for (let i = 0; i < w.length; i++) grid[y + dy * i][x + dx * i] = w[i];
          words.push({ w, x, y, dx, dy }); placed = true;
        }
      }
      if (words.length >= Math.min(want, pool.length)) break;
    }
    const AB = 'ABCDEFGHIJKLMNOPRSTUVWY'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!grid[y][x]) grid[y][x] = AB[Math.floor(r() * AB.length)];
    return THEMES[ti][0];
  }
  function start(lv) {
    level = lv; const theme = make(lv); found = []; sel = null; anchor = null; done = false; t0 = Date.now(); hues = words.map((_, i) => (i * 47) % 360);
    list.replaceChildren(...words.map((w) => { const s = document.createElement('span'); s.textContent = w.w; return s; }));
    ctx.hud({ level: lv, score: '0/' + words.length, scoreLabel: ctx.str('found'), extra: theme, extraLabel: ctx.str('theme') });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  const cs = () => S / n;
  function line(a, b) { const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), lx = Math.abs(b[0] - a[0]), ly = Math.abs(b[1] - a[1]); if (lx && ly && lx !== ly) return null; const len = Math.max(lx, ly); return { x: a[0], y: a[1], dx, dy, len: len + 1 }; }
  function check(s) {
    if (!s) return; const str = Array.from({ length: s.len }, (_, i) => grid[s.y + s.dy * i][s.x + s.dx * i]).join('');
    const hit = words.findIndex((w, i) => !found.includes(i) && ((w.w === str && w.x === s.x && w.y === s.y) || (w.w === [...str].reverse().join('') && w.x === s.x + s.dx * (s.len - 1) && w.y === s.y + s.dy * (s.len - 1))) || (!found.includes(i) && w.w === str));
    if (hit < 0) { if (s.len > 1) ctx.sound.play('bad'); return; }
    found.push(hit); words[hit].hit = s; list.children[hit].classList.add('done'); ctx.sound.play('coin', 1 + found.length * .04);
    ctx.hud({ score: found.length + '/' + words.length });
    if (found.length === words.length) {
      done = true; const secs = (Date.now() - t0) / 1000, par = words.length * 12, stars = secs <= par ? 3 : secs <= par * 2 ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
      setTimeout(() => ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🔎', title: ctx.str('cleared'), text: Math.round(secs) + 's', stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('levels'), fn: menu }] }), 400);
    }
  }
  function pill(s, col) { const k = cs(); g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = k * .78; g.beginPath(); g.moveTo((s.x + .5) * k, (s.y + .5) * k); g.lineTo((s.x + s.dx * (s.len - 1) + .5) * k, (s.y + s.dy * (s.len - 1) + .5) * k); g.stroke(); }
  function draw() {
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, S, S); if (!grid) return; const k = cs();
    found.forEach((i) => pill(words[i].hit, `hsla(${hues[i]},85%,62%,.45)`));
    if (sel) pill(sel, 'rgba(255,91,46,.35)');
    if (kbd) { g.strokeStyle = '#ff5b2e'; g.lineWidth = 3; g.strokeRect(cur[0] * k + 3, cur[1] * k + 3, k - 6, k - 6); }
    g.fillStyle = '#16151d'; g.font = `700 ${k * .5}px Inter,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) g.fillText(grid[y][x], (x + .5) * k, (y + .54) * k);
  }
  const cellAt = (e) => { const p = pos(e), k = cs(); return [Math.max(0, Math.min(n - 1, Math.floor(p.x / k))), Math.max(0, Math.min(n - 1, Math.floor(p.y / k)))]; };
  let dragA = null;
  c.addEventListener('pointerdown', (e) => { if (done) return; kbd = false; c.setPointerCapture(e.pointerId); dragA = cellAt(e); sel = line(dragA, dragA); });
  c.addEventListener('pointermove', (e) => { if (!dragA) return; const b = cellAt(e); const l = line(dragA, b); if (l) sel = l; else { const dx = b[0] - dragA[0], dy = b[1] - dragA[1], m = Math.max(Math.abs(dx), Math.abs(dy)); const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4; sel = line(dragA, [dragA[0] + Math.round(Math.cos(ang) * m), dragA[1] + Math.round(Math.sin(ang) * m)].map((v) => Math.max(0, Math.min(n - 1, v)))) || sel; } });
  c.addEventListener('pointerup', () => { if (!dragA) return; dragA = null; check(sel); sel = null; });
  ctx.onKey((e) => {
    if (done) return; const d = ctx.DIR[e.key];
    if (d && !(e.key.length === 1 && anchor === null && false)) { kbd = true; cur[0] = Math.max(0, Math.min(n - 1, cur[0] + (d === 'R') - (d === 'L'))); cur[1] = Math.max(0, Math.min(n - 1, cur[1] + (d === 'D') - (d === 'U'))); if (anchor) sel = line(anchor, cur) || sel; return; }
    if (e.key === ' ' || e.key === 'Enter') { kbd = true; if (!anchor) { anchor = cur.slice(); sel = line(anchor, anchor); ctx.sound.play('click'); } else { check(line(anchor, cur)); anchor = null; sel = null; } }
    if (e.key === 'Escape') { anchor = null; sel = null; }
  });
  ctx.test = { win: () => { words.forEach((w) => { if (!done) check({ x: w.x, y: w.y, dx: w.dx, dy: w.dy, len: w.w.length }); }); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(() => {}, draw);
}
