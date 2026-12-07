// Physics sandbox: balls with gravity, bounce and friction; draw ramps; grab and throw; tilt the phone to steer gravity.
export default function physics(lab) {
  const W = 960, H = 600;
  const { c, g, pos } = lab.canvas(W, H, { label: lab.str('physics') });
  c.style.touchAction = 'none';
  const KINDS = { ball: { r: [14, 26], e: .45, m: 1, col: null }, bouncy: { r: [12, 20], e: .92, m: .6, col: '#ff6fb5' }, heavy: { r: [24, 34], e: .15, m: 4, col: '#7a8394' }, emoji: { r: [18, 26], e: .5, m: 1, col: null } };
  const EMO = ['😀', '🍊', '⚽', '🏀', '🍩', '🌍', '🐱', '🍉', '⭐', '💎'];
  let balls = [], walls = [], tool = 'ball', grav = 'down', gx = 0, gy = 1400, drag = null, drawing = null, tilt = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function add(x, y, k = tool, vx = 0, vy = 0) {
    const K = KINDS[k] || KINDS.ball, r = rnd(...K.r);
    balls.push({ x, y, px: x - vx / 60, py: y - vy / 60, r, e: K.e, m: K.m * r * r / 400, k, col: K.col || `hsl(${Math.floor(Math.random() * 360)},80%,60%)`, emo: k === 'emoji' ? EMO[Math.floor(Math.random() * EMO.length)] : null, a: 0 });
    if (balls.length > 220) balls.shift();
  }
  function seed() { walls = [{ x1: 120, y1: 260, x2: 420, y2: 330 }, { x1: 840, y1: 380, x2: 560, y2: 450 }]; for (let i = 0; i < 18; i++) add(rnd(80, W - 80), rnd(40, 200), ['ball', 'bouncy', 'emoji', 'heavy'][i % 4]); }
  function step(dt) {
    const sub = 4, h = dt / sub;
    if (grav === 'down') { gx = 0; gy = 1400; } else if (grav === 'zero') { gx = 0; gy = 0; } else if (grav === 'tilt' && tilt) { gx = tilt.x * 160; gy = tilt.y * 160; }
    for (let s = 0; s < sub; s++) {
      for (const b of balls) {
        if (b === drag?.b) { const tx = drag.x, ty = drag.y; b.px = b.x; b.py = b.y; b.x += (tx - b.x) * .35; b.y += (ty - b.y) * .35; continue; }
        const vx = (b.x - b.px) * .999, vy = (b.y - b.py) * .999; b.px = b.x; b.py = b.y; b.x += vx + gx * h * h; b.y += vy + gy * h * h; b.a += vx / b.r;
      }
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j], dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r; if (Math.abs(dx) > rr || Math.abs(dy) > rr) continue;
          const d = Math.hypot(dx, dy); if (d >= rr || d === 0) continue;
          const o = (rr - d) / d, ta = b.m / (a.m + b.m), tb = a.m / (a.m + b.m);
          a.x -= dx * o * ta; a.y -= dy * o * ta; b.x += dx * o * tb; b.y += dy * o * tb;
        }
        for (const w of walls) {
          const ex = w.x2 - w.x1, ey = w.y2 - w.y1, l2 = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((a.x - w.x1) * ex + (a.y - w.y1) * ey) / l2));
          const cx = w.x1 + ex * t, cy = w.y1 + ey * t, dx = a.x - cx, dy = a.y - cy, d = Math.hypot(dx, dy), lim = a.r + 5;
          if (d < lim && d > 0) { const nx = dx / d, ny = dy / d, vx = a.x - a.px, vy = a.y - a.py, vn = vx * nx + vy * ny; a.x = cx + nx * lim; a.y = cy + ny * lim; if (vn < 0) { a.px = a.x - (vx - (1 + a.e) * vn * nx) * .995; a.py = a.y - (vy - (1 + a.e) * vn * ny) * .995; } }
        }
        const vx = a.x - a.px, vy = a.y - a.py;
        if (a.x < a.r) { a.x = a.r; a.px = a.x + vx * a.e; } if (a.x > W - a.r) { a.x = W - a.r; a.px = a.x + vx * a.e; }
        if (a.y < a.r) { a.y = a.r; a.py = a.y + vy * a.e; } if (a.y > H - a.r) { a.y = H - a.r; a.py = a.y + vy * a.e; a.px = a.x - vx * .985; }
      }
    }
  }
  function draw() {
    const dark = lab.isDark();
    g.fillStyle = dark ? '#14121c' : '#fbf7ef'; g.fillRect(0, 0, W, H);
    g.strokeStyle = dark ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.05)'; g.lineWidth = 1; for (let x = 40; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 40; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = dark ? '#8d89a0' : '#4a4060'; g.lineWidth = 10;
    for (const w of walls) { g.beginPath(); g.moveTo(w.x1, w.y1); g.lineTo(w.x2, w.y2); g.stroke(); }
    if (drawing) { g.globalAlpha = .5; g.beginPath(); g.moveTo(drawing.x1, drawing.y1); g.lineTo(drawing.x2, drawing.y2); g.stroke(); g.globalAlpha = 1; }
    for (const b of balls) {
      g.save(); g.translate(b.x, b.y); g.rotate(b.a);
      if (b.emo) { g.font = `${b.r * 1.9}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.emo, 0, b.r * .08); }
      else { const gr = g.createRadialGradient(-b.r * .35, -b.r * .35, b.r * .1, 0, 0, b.r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, b.col); gr.addColorStop(1, b.k === 'heavy' ? '#3c4250' : b.col); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, b.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-b.r * .6, 0); g.lineTo(b.r * .6, 0); g.stroke(); }
      g.restore();
    }
    if (drag) { g.strokeStyle = '#ff5b2e'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(drag.b.x, drag.b.y); g.lineTo(drag.x, drag.y); g.stroke(); g.setLineDash([]); }
  }
  const hit = (p) => balls.slice().reverse().find((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 6);
  let downAt = null;
  c.addEventListener('pointerdown', (e) => {
    c.setPointerCapture(e.pointerId); const p = pos(e); downAt = p;
    if (tool === 'wall') { drawing = { x1: p.x, y1: p.y, x2: p.x, y2: p.y }; return; }
    if (tool === 'erase') { const b = hit(p); if (b) balls.splice(balls.indexOf(b), 1); else { const w = walls.findIndex((w) => { const ex = w.x2 - w.x1, ey = w.y2 - w.y1, l2 = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((p.x - w.x1) * ex + (p.y - w.y1) * ey) / l2)); return Math.hypot(p.x - w.x1 - ex * t, p.y - w.y1 - ey * t) < 16; }); if (w >= 0) walls.splice(w, 1); } return; }
    const b = hit(p); if (b) drag = { b, x: p.x, y: p.y }; else add(p.x, p.y);
  });
  c.addEventListener('pointermove', (e) => { const p = pos(e); if (drawing) { drawing.x2 = p.x; drawing.y2 = p.y; } if (drag) { drag.x = p.x; drag.y = p.y; } });
  c.addEventListener('pointerup', () => { if (drawing) { if (Math.hypot(drawing.x2 - drawing.x1, drawing.y2 - drawing.y1) > 12) walls.push(drawing); drawing = null; } drag = null; });
  // tilt (phones): iOS asks permission the first time
  function onTilt(e) { if (e.gamma == null) return; const o = (screen.orientation && screen.orientation.angle) || window.orientation || 0; let x = e.gamma, y = e.beta; if (o === 90) { x = e.beta; y = -e.gamma; } else if (o === -90 || o === 270) { x = -e.beta; y = e.gamma; } tilt = { x: Math.max(-45, Math.min(45, x)) / 4.5, y: Math.max(-45, Math.min(45, y)) / 4.5 }; }
  async function wantTilt() { try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return; } window.addEventListener('deviceorientation', onTilt); lab.later(() => window.removeEventListener('deviceorientation', onTilt)); } catch (e) {} }
  lab.group('', [['ball', '⚪ ' + lab.str('ball')], ['bouncy', '🩷 ' + lab.str('bouncy')], ['heavy', '⚫ ' + lab.str('heavy')], ['emoji', '😀 Emoji'], ['wall', '📏 ' + lab.str('wall')], ['erase', '🧽 ' + lab.str('eraser')]], tool, (k) => { tool = k; });
  lab.group(lab.str('gravity'), [['down', '⬇️ ' + lab.str('gravity')], ['zero', '🛰️ ' + lab.str('zeroG')], ['tilt', '📱 ' + lab.str('tilt')]], grav, (k) => { grav = k; if (k === 'tilt') wantTilt(); });
  lab.button(lab.str('shake'), () => { for (const b of balls) { b.px = b.x - rnd(-25, 25); b.py = b.y - rnd(10, 40); } }, { icon: '🫨', primary: true });
  lab.button(lab.str('clear'), () => { balls = []; walls = []; }, { icon: '🧹' });
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'physics'), { icon: '📸' });
  lab.onKey((e) => { if (e.key === ' ') { e.preventDefault(); for (let i = 0; i < 5; i++) add(rnd(60, W - 60), 40); } else if (e.key === 'Delete' || e.key === 'Backspace') { balls = []; } else if (e.key === 'ArrowLeft') { grav = 'custom'; gx = -1400; gy = 0; } else if (e.key === 'ArrowRight') { grav = 'custom'; gx = 1400; gy = 0; } else if (e.key === 'ArrowUp') { grav = 'custom'; gx = 0; gy = -1400; } else if (e.key === 'ArrowDown') { grav = 'custom'; gx = 0; gy = 1400; } });
  seed();
  lab.loop((dt) => { step(dt); draw(); });
}
