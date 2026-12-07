// Sand and water: a falling-sand world. Sand piles, water and oil flow, fire burns wood and oil, water puts fire out as steam.
export default function sand(lab) {
  const GW = 240, GH = 160, E = 0, SAND = 1, WATER = 2, STONE = 3, WOOD = 4, FIRE = 5, STEAM = 6, OIL = 7, ICE = 8;
  const { c, g, pos } = lab.canvas(GW * 4, GH * 4, { label: lab.str('sandM') });
  c.style.touchAction = 'none';
  const small = document.createElement('canvas'); small.width = GW; small.height = GH; const sg = small.getContext('2d'), img = sg.createImageData(GW, GH), px = new Uint32Array(img.data.buffer);
  let grid = new Uint8Array(GW * GH), life = new Uint8Array(GW * GH), shade = new Uint8Array(GW * GH), moved = new Uint8Array(GW * GH), mat = SAND, brush = 4, down = null, frameN = 0;
  for (let i = 0; i < shade.length; i++) shade[i] = Math.random() * 40;
  const COL = { [SAND]: [230, 190, 110], [WATER]: [60, 140, 240], [STONE]: [120, 118, 130], [WOOD]: [140, 90, 50], [FIRE]: [255, 120, 30], [STEAM]: [210, 220, 235], [OIL]: [70, 50, 40], [ICE]: [180, 230, 255] };
  const at = (x, y) => (x < 0 || y < 0 || x >= GW || y >= GH) ? STONE : grid[y * GW + x];
  const swap = (i, j) => { const t = grid[i]; grid[i] = grid[j]; grid[j] = t; const l = life[i]; life[i] = life[j]; life[j] = l; moved[j] = 1; };
  const dense = { [E]: 0, [STEAM]: 0, [FIRE]: 0, [OIL]: 1, [WATER]: 2, [SAND]: 3 };
  function sinks(a, b) { return b === E || b === STEAM || (dense[b] !== undefined && dense[a] > dense[b] && b !== FIRE); }
  function step() {
    moved.fill(0); frameN++;
    const lr = frameN & 1;
    for (let y = GH - 1; y >= 0; y--) for (let k = 0; k < GW; k++) {
      const x = lr ? k : GW - 1 - k, i = y * GW + x, m = grid[i]; if (m === E || m === STONE || m === WOOD || moved[i]) continue;
      const dirs = Math.random() < .5 ? [-1, 1] : [1, -1];
      if (m === SAND) { if (y < GH - 1 && sinks(SAND, at(x, y + 1))) swap(i, i + GW); else for (const d of dirs) if (y < GH - 1 && sinks(SAND, at(x + d, y + 1))) { swap(i, i + GW + d); break; } }
      else if (m === WATER || m === OIL) {
        if (y < GH - 1 && sinks(m, at(x, y + 1))) { swap(i, i + GW); continue; }
        let done = false; for (const d of dirs) if (y < GH - 1 && sinks(m, at(x + d, y + 1))) { swap(i, i + GW + d); done = true; break; }
        if (!done) for (const d of dirs) { let s = 0; for (let r = 1; r <= 3; r++) { if (at(x + d * r, y) === E) s = r; else break; } if (s) { swap(i, i + d * s); break; } }
        if (m === WATER) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const n = at(x + dx, y + dy); if (n === FIRE) { grid[(y + dy) * GW + x + dx] = STEAM; life[(y + dy) * GW + x + dx] = 120; if (Math.random() < .3) { grid[i] = STEAM; life[i] = 120; } } if (n === ICE && Math.random() < .002) grid[i] = ICE; }
      } else if (m === ICE) { for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const n = at(x + dx, y + dy); if (n === FIRE) { grid[i] = WATER; break; } if (n === WATER && Math.random() < .01) grid[(y + dy) * GW + x + dx] = ICE; } }
      else if (m === FIRE) {
        if (!life[i]) life[i] = 30 + Math.random() * 40;
        if (--life[i] <= 0) { grid[i] = Math.random() < .1 ? STEAM : E; life[i] = 40; continue; }
        for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1]]) { const n = at(x + dx, y + dy), j = (y + dy) * GW + x + dx; if ((n === WOOD && Math.random() < .03) || (n === OIL && Math.random() < .25)) { grid[j] = FIRE; life[j] = n === WOOD ? 90 : 45; } }
        const d = dirs[0]; if (y > 0 && at(x + (Math.random() < .5 ? 0 : d), y - 1) === E && Math.random() < .6) swap(i, i - GW + (Math.random() < .5 ? 0 : d));
      } else if (m === STEAM) {
        if (!life[i]) life[i] = 160; if (--life[i] <= 0) { grid[i] = Math.random() < .25 ? WATER : E; continue; }
        const d = dirs[0]; if (y > 0 && (at(x, y - 1) === E)) swap(i, i - GW); else if (at(x + d, y) === E) swap(i, i + d);
      }
    }
  }
  function paint(p, m) {
    const gx = Math.floor(p.x / 4), gy = Math.floor(p.y / 4);
    for (let dy = -brush; dy <= brush; dy++) for (let dx = -brush; dx <= brush; dx++) {
      if (dx * dx + dy * dy > brush * brush) continue; const x = gx + dx, y = gy + dy; if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
      const i = y * GW + x; if (m === E) { grid[i] = E; continue; }
      if ((m === SAND || m === WATER || m === OIL || m === FIRE) && Math.random() < .55) continue;
      if (grid[i] === E || m === STONE || m === WOOD || m === ICE) { grid[i] = m; life[i] = m === FIRE ? 60 : 0; }
    }
  }
  function draw() {
    const dark = lab.isDark(), bg = dark ? [20, 18, 28] : [251, 247, 239];
    for (let i = 0; i < grid.length; i++) {
      const m = grid[i]; let r, gg, b;
      if (m === E) [r, gg, b] = bg;
      else { [r, gg, b] = COL[m]; const s = shade[i] - 20; r += s; gg += s; b += s; if (m === FIRE) { const f = Math.random() * 80; r = 255; gg = 90 + f; b = 20; } if (m === WATER) { b += Math.sin((i + frameN) * .05) * 8; } if (m === STEAM) { const a = life[i] / 160; r = bg[0] + (r - bg[0]) * a; gg = bg[1] + (gg - bg[1]) * a; b = bg[2] + (b - bg[2]) * a; } }
      px[i] = 0xff000000 | (Math.max(0, Math.min(255, b)) << 16) | (Math.max(0, Math.min(255, gg)) << 8) | Math.max(0, Math.min(255, r));
    }
    sg.putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, c.width, c.height);
  }
  function seed() { for (let x = 0; x < GW; x++) for (let y = GH - 6; y < GH; y++) grid[y * GW + x] = STONE; for (let x = 60; x < 110; x++) grid[(GH - 40) * GW + x] = WOOD; for (let y = GH - 40; y < GH - 6; y++) { grid[y * GW + 60] = WOOD; grid[y * GW + 109] = WOOD; } }
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); down = pos(e); paint(down, e.button === 2 ? E : mat); });
  c.addEventListener('pointermove', (e) => { if (!down) return; const p = pos(e), steps = Math.ceil(Math.hypot(p.x - down.x, p.y - down.y) / 6); for (let s = 1; s <= steps; s++) paint({ x: down.x + (p.x - down.x) * s / steps, y: down.y + (p.y - down.y) * s / steps }, e.buttons === 2 ? E : mat); down = p; });
  c.addEventListener('pointerup', () => { down = null; }); c.addEventListener('contextmenu', (e) => e.preventDefault());
  let hold = null; c.addEventListener('pointerdown', () => { clearInterval(hold); hold = setInterval(() => { if (down) paint(down, mat); }, 40); }); window.addEventListener('pointerup', () => clearInterval(hold));
  const M = [[SAND, '🟨 ' + lab.str('sandM')], [WATER, '💧 ' + lab.str('water')], [OIL, '🛢️ ' + lab.str('oil')], [FIRE, '🔥 ' + lab.str('fire')], [WOOD, '🪵 ' + lab.str('wood')], [STONE, '🪨 ' + lab.str('stone')], [ICE, '🧊 ' + lab.str('ice')], [E, '🧽 ' + lab.str('eraser')]];
  const mg = lab.group('', M.map(([k, t]) => [String(k), t]), String(SAND), (k) => { mat = +k; });
  lab.slider(lab.str('size'), 1, 12, 1, brush, (v) => { brush = v; });
  lab.button(lab.str('clear'), () => { grid.fill(0); seed(); }, { icon: '🧹' });
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'sand'), { icon: '📸' });
  lab.onKey((e) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= M.length) { mat = M[n - 1][0]; mg.set(String(mat)); } });
  seed();
  lab.loop(() => { step(); if (!lab.reduce || frameN % 2) draw(); });
}
