// Pipe flow: turn pipes so water from the tap reaches every pipe. 50 levels from 4×4 to 10×10.
export default function pipes(ctx) {
  const TOTAL = 50, S = 600;
  const { g, c, pos } = ctx.canvas(S, S);
  const BIT = [1, 2, 4, 8], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  let solT, n, level, t, src, moves, minMoves, cur = [0, 0], won, full = new Set(), anim = 0;
  const rot = (m, k = 1) => { for (let i = 0; i < k; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };

  function make(lv) {
    const r = ctx.rng('pipe' + lv); n = Math.min(10, 4 + Math.floor((lv - 1) / 6));
    const sol = new Array(n * n).fill(0), seen = new Array(n * n).fill(false);
    src = Math.floor(n / 2) * n + Math.floor(n / 2); const stack = [src]; seen[src] = true;
    while (stack.length) {
      const i = stack[stack.length - 1], x = i % n, y = Math.floor(i / n);
      const opts = [0, 1, 2, 3].filter((d) => { const nx = x + DX[d], ny = y + DY[d]; return nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx]; });
      if (!opts.length || (r() < .25 && stack.length > 2)) { stack.splice(stack.length - 1 - Math.floor(r() * Math.min(3, stack.length - 1)), 1); if (!opts.length) continue; }
      if (!opts.length) continue;
      const d = opts[Math.floor(r() * opts.length)], j = (y + DY[d]) * n + x + DX[d];
      sol[i] |= BIT[d]; sol[j] |= BIT[(d + 2) % 4]; seen[j] = true; stack.push(j);
    }
    for (let i = 0; i < n * n; i++) if (!seen[i]) { // safety: attach any missed square
      const x = i % n, y = Math.floor(i / n); for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d]; if (nx >= 0 && ny >= 0 && nx < n && ny < n && seen[ny * n + nx]) { sol[i] |= BIT[d]; sol[ny * n + nx] |= BIT[(d + 2) % 4]; seen[i] = true; break; } }
    }
    solT = sol.slice(); t = sol.map((m) => rot(m, Math.floor(r() * 4)));
    minMoves = t.reduce((s, m, i) => { for (let k = 0; k < 4; k++) if (rot(m, k) === sol[i]) return s + k; return s; }, 0);
  }
  function flow() {
    full = new Set([src]); const q = [src];
    while (q.length) { const i = q.shift(), x = i % n, y = Math.floor(i / n); for (let d = 0; d < 4; d++) { if (!(t[i] & BIT[d])) continue; const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue; const j = ny * n + nx; if (!full.has(j) && (t[j] & BIT[(d + 2) % 4])) { full.add(j); q.push(j); } } }
    if (full.size === n * n && !won) {
      won = true; const stars = moves <= minMoves + 2 ? 3 : moves <= minMoves * 1.5 + 4 ? 2 : 1; ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
      setTimeout(() => ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🚰', title: ctx.str('cleared'), text: ctx.str('water'), stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] }), 600);
    }
  }
  function start(lv) { level = lv; make(lv); moves = 0; won = false; anim = 0; cur = [Math.floor(n / 2), Math.floor(n / 2)]; ctx.hud({ level: lv, score: 0, scoreLabel: ctx.str('moves') }); flow(); }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  function turn(i, dir = 1) { if (won) return; t[i] = rot(t[i], dir > 0 ? 1 : 3); moves++; ctx.hud({ score: moves }); ctx.sound.play('move', 1 + (i % 5) * .05); flow(); }

  function draw() {
    anim += .016;
    g.fillStyle = '#1b2433'; g.fillRect(0, 0, S, S);
    const cs = S / n, pw = cs * .26;
    for (let i = 0; i < n * n; i++) {
      const x = (i % n) * cs, y = Math.floor(i / n) * cs, on = full.has(i);
      g.fillStyle = (Math.floor(i / n) + i % n) % 2 ? '#222d40' : '#1f293b'; g.fillRect(x, y, cs, cs);
      const cx = x + cs / 2, cy = y + cs / 2;
      g.lineCap = 'round';
      for (const [col, wdt] of [[on ? '#0b5d8f' : '#3c4658', pw + 6], [on ? '#3fb8ff' : '#7a8597', pw]]) {
        g.strokeStyle = col; g.lineWidth = wdt;
        for (let d = 0; d < 4; d++) if (t[i] & BIT[d]) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + DX[d] * cs / 2, cy + DY[d] * cs / 2); g.stroke(); }
        g.beginPath(); g.arc(cx, cy, wdt / 2, 0, 7); g.fillStyle = col; g.fill();
      }
      if (on) { g.fillStyle = 'rgba(255,255,255,.5)'; const ph = (anim * 2 + i * .1) % 1; for (let d = 0; d < 4; d++) if (t[i] & BIT[d]) { g.beginPath(); g.arc(cx + DX[d] * cs / 2 * ph, cy + DY[d] * cs / 2 * ph, pw * .18, 0, 7); g.fill(); } }
      const deg = [1, 2, 4, 8].filter((b) => t[i] & b).length;
      if (deg === 1 && i !== src) { g.fillStyle = on ? '#ffc83d' : '#5b6578'; g.beginPath(); g.arc(cx, cy, cs * .2, 0, 7); g.fill(); g.fillStyle = on ? '#16151d' : '#2a3242'; g.beginPath(); g.arc(cx, cy, cs * .08, 0, 7); g.fill(); }
      if (i === src) { g.fillStyle = '#ff5b2e'; g.beginPath(); g.roundRect(cx - cs * .24, cy - cs * .24, cs * .48, cs * .48, cs * .12); g.fill(); g.fillStyle = '#fff'; g.font = `800 ${cs * .28}px Inter,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💧', cx, cy + 1); }
    }
    if (kbd) { g.strokeStyle = '#ffc83d'; g.lineWidth = 4; g.strokeRect(cur[0] * cs + 3, cur[1] * cs + 3, cs - 6, cs - 6); }
  }
  let kbd = false;
  const cellAt = (e) => { const p = pos(e), cs = S / n; const x = Math.floor(p.x / cs), y = Math.floor(p.y / cs); return x >= 0 && y >= 0 && x < n && y < n ? y * n + x : -1; };
  c.addEventListener('pointerdown', (e) => { if (e.button === 2) return; kbd = false; const i = cellAt(e); if (i >= 0) turn(i, 1); });
  c.addEventListener('contextmenu', (e) => { e.preventDefault(); kbd = false; const i = cellAt(e); if (i >= 0) turn(i, -1); });
  ctx.onKey((e) => {
    const d = ctx.DIR[e.key];
    if (d) { kbd = true; cur[0] = Math.max(0, Math.min(n - 1, cur[0] + (d === 'R') - (d === 'L'))); cur[1] = Math.max(0, Math.min(n - 1, cur[1] + (d === 'D') - (d === 'U'))); ctx.sound.play('click'); return; }
    if (e.key === ' ' || e.key === 'Enter') { kbd = true; turn(cur[1] * n + cur[0], e.shiftKey ? -1 : 1); }
  });
  ctx.test = { win: () => { t = solT.slice(); flow(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(() => {}, draw);
}
