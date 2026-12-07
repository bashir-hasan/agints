// Star defender: 30 waves, a boss every fifth wave, power-ups. Auto-fire; move with keys, mouse or finger.
export default function shooter(ctx) {
  const W = 480, H = 640, TOTAL = 30;
  const { g, c, pos } = ctx.canvas(W, H);
  const stars = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, s: 20 + (i % 3) * 40 }));
  let wave, ship, shots, foes, bombs, drops, parts, lives, score, fireT, state, banner, inv, power, powerT, target, shield;
  const ENEMY = [['#ff6fb5', '#ffd1e8'], ['#3d8bff', '#bcd7ff'], ['#2bb673', '#c4f0d8'], ['#ffc83d', '#fff0c2']];

  function startWave(n) {
    wave = n; foes = []; bombs = []; banner = 1.8;
    if (n % 5 === 0) {
      foes.push({ boss: true, x: W / 2, y: -80, ty: 120, hp: 60 + n * 12, max: 60 + n * 12, w: 120, h: 60, t: 0, fire: 0 });
      banner = 2.2; ctx.sound.play('boom');
    } else {
      const rows = Math.min(5, 2 + Math.floor(n / 4)), cols = Math.min(8, 5 + Math.floor(n / 6));
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        const hp = 1 + (r === 0 && n > 6 ? 1 : 0) + (n > 15 && r < 2 ? 1 : 0);
        foes.push({ hx: 60 + k * ((W - 120) / Math.max(1, cols - 1)), hy: 80 + r * 46, x: W / 2, y: -40 - r * 40, hp, kind: r % 4, dive: null, t: Math.random() * 6 });
      }
    }
    const d = ctx.save(); if ((d.unlocked || 1) < n) { d.unlocked = Math.min(TOTAL, n); ctx.store(d); }
    ctx.hud({ level: n });
  }
  function start(n) {
    ship = { x: W / 2, y: H - 70 }; shots = []; drops = []; parts = []; lives = 3; score = 0; fireT = 0; state = 'play'; inv = 2; power = 1; powerT = 0; target = null; shield = 0;
    ctx.hud({ score: 0, extra: '❤'.repeat(lives), extraLabel: ctx.str('lives'), scoreLabel: ctx.str('score') });
    startWave(n);
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, null, start, { title: ctx.str('wave') }); }
  ctx.menu = menu;
  const boom = (x, y, col, n = 14) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 300, vy: (Math.random() - .5) * 300, t: .6, col }); };

  function hurt() {
    if (inv > 0) return; if (shield > 0) { shield = 0; inv = 1; ctx.sound.play('hit', .5); return; }
    lives--; inv = 2; boom(ship.x, ship.y, '#ffd27a', 26); ctx.sound.play('boom'); ctx.hud({ extra: '❤'.repeat(Math.max(0, lives)) }); power = 1;
    if (lives <= 0) {
      state = 'over'; ctx.sound.play('lose'); const nb = ctx.best(score);
      ctx.overlay({ icon: '💥', title: ctx.str('gameOver'), text: ctx.str('shots', wave) + ' · ' + ctx.str('score') + ' ' + score + (nb ? ' · ' + ctx.str('newBest') : ''), buttons: [{ label: ctx.str('retry'), fn: () => start(wave) }, { label: ctx.str('levels'), fn: menu }] });
    }
  }
  function update(dt) {
    if (state !== 'play') return;
    for (const s of stars) { s.y += s.s * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } }
    banner -= dt; inv -= dt; powerT -= dt; if (powerT <= 0) power = 1;
    let mx = (ctx.held.has('ArrowRight') || ctx.held.has('d') ? 1 : 0) - (ctx.held.has('ArrowLeft') || ctx.held.has('a') ? 1 : 0);
    let my = (ctx.held.has('ArrowDown') || ctx.held.has('s') ? 1 : 0) - (ctx.held.has('ArrowUp') || ctx.held.has('w') ? 1 : 0);
    if (mx || my) { target = null; ship.x += mx * 330 * dt; ship.y += my * 330 * dt; }
    else if (target) { const dx = target.x - ship.x, dy = target.y - ship.y, d = Math.hypot(dx, dy), st = Math.min(d, 520 * dt); if (d > 1) { ship.x += dx / d * st; ship.y += dy / d * st; } }
    ship.x = Math.max(20, Math.min(W - 20, ship.x)); ship.y = Math.max(H * .45, Math.min(H - 30, ship.y));
    fireT -= dt;
    if (fireT <= 0) { fireT = .2; ctx.sound.play('shoot'); const xs = power >= 3 ? [-14, 0, 14] : power === 2 ? [-8, 8] : [0]; xs.forEach((o, i) => shots.push({ x: ship.x + o, y: ship.y - 20, vx: power >= 3 ? (i - 1) * 60 : 0 })); }
    for (const s of [...shots]) { s.y -= 620 * dt; s.x += s.vx * dt; if (s.y < -10) shots.splice(shots.indexOf(s), 1); }
    const t = performance.now() / 1000, lvl = Math.min(1, wave / 25);
    for (const f of [...foes]) {
      if (f.boss) {
        f.t += dt; f.y += (f.ty - f.y) * Math.min(1, dt * 2); f.x = W / 2 + Math.sin(f.t * .9) * 150; f.fire -= dt;
        if (f.fire <= 0) { f.fire = Math.max(.35, 1.1 - wave / 40); const n = 5 + Math.floor(wave / 10) * 2; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i - (n - 1) / 2) * .22 + Math.sin(f.t) * .3; bombs.push({ x: f.x, y: f.y + 30, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170 }); } }
      } else if (f.dive) {
        f.dive.t += dt; f.x += f.dive.vx * dt; f.y += (220 + 120 * lvl) * dt; f.x += Math.sin(f.dive.t * 4) * 120 * dt;
        if (f.y > H + 30) { f.y = -30; f.dive = null; }
      } else {
        const sway = Math.sin(t * .8) * 40; f.x += (f.hx + sway - f.x) * Math.min(1, dt * 3); f.y += (f.hy + Math.sin(t * 2 + f.hx) * 4 - f.y) * Math.min(1, dt * 3);
        if (Math.random() < dt * (.04 + lvl * .12)) f.dive = { t: 0, vx: (ship.x - f.x) * .4 };
        if (Math.random() < dt * (.08 + lvl * .25)) bombs.push({ x: f.x, y: f.y + 10, vx: 0, vy: 200 + lvl * 120 });
      }
      for (const s of shots) {
        const hw = f.boss ? f.w / 2 : 18, hh = f.boss ? f.h / 2 : 14;
        if (Math.abs(s.x - f.x) < hw && Math.abs(s.y - f.y) < hh) {
          shots.splice(shots.indexOf(s), 1); f.hp--; score += f.boss ? 5 : 10;
          if (f.hp <= 0) {
            foes.splice(foes.indexOf(f), 1); boom(f.x, f.y, f.boss ? '#ffc83d' : ENEMY[f.kind][0], f.boss ? 60 : 14); ctx.sound.play(f.boss ? 'win' : 'pop'); score += f.boss ? 500 : 20;
            if (Math.random() < (f.boss ? 1 : .07)) drops.push({ x: f.x, y: f.y, k: f.boss ? 'P' : 'PSL'[Math.floor(Math.random() * 3)] });
          } else ctx.sound.play('hit', 1.5);
          ctx.hud({ score }); break;
        }
      }
      if (foes.includes(f) && !f.boss && Math.abs(f.x - ship.x) < 26 && Math.abs(f.y - ship.y) < 24) { foes.splice(foes.indexOf(f), 1); boom(f.x, f.y, '#fff'); hurt(); }
    }
    for (const b of [...bombs]) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > H + 10 || b.x < -10 || b.x > W + 10) bombs.splice(bombs.indexOf(b), 1); else if (Math.abs(b.x - ship.x) < 12 && Math.abs(b.y - ship.y) < 16) { bombs.splice(bombs.indexOf(b), 1); hurt(); } }
    for (const d of [...drops]) { d.y += 120 * dt; if (Math.abs(d.x - ship.x) < 24 && Math.abs(d.y - ship.y) < 24) { drops.splice(drops.indexOf(d), 1); ctx.sound.play('coin'); if (d.k === 'P') { power = Math.min(3, power + 1); powerT = 15; } else if (d.k === 'S') shield = 1; else { lives = Math.min(5, lives + 1); ctx.hud({ extra: '❤'.repeat(lives) }); } } else if (d.y > H) drops.splice(drops.indexOf(d), 1); }
    for (const p of [...parts]) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; if (p.t <= 0) parts.splice(parts.indexOf(p), 1); }
    if (state === 'play' && !foes.length) {
      if (wave >= TOTAL) { state = 'won'; ctx.best(score); ctx.sound.play('win'); ctx.overlay({ icon: '🏆', title: ctx.str('allDone'), text: ctx.str('score') + ' ' + score, buttons: [{ label: ctx.str('again'), fn: () => start(1) }] }); }
      else { score += 100; ctx.hud({ score }); startWave(wave + 1); }
    }
  }
  function drawShip(x, y) {
    g.save(); g.translate(x, y);
    g.fillStyle = '#ff9a3d'; g.beginPath(); g.moveTo(-6, 16); g.lineTo(0, 26 + Math.random() * 8); g.lineTo(6, 16); g.fill();
    g.fillStyle = '#e8ecf5'; g.beginPath(); g.moveTo(0, -20); g.lineTo(16, 14); g.lineTo(0, 8); g.lineTo(-16, 14); g.closePath(); g.fill();
    g.fillStyle = '#3d8bff'; g.beginPath(); g.ellipse(0, -2, 4, 8, 0, 0, 7); g.fill(); g.restore();
  }
  function draw() {
    g.fillStyle = '#07060d'; g.fillRect(0, 0, W, H);
    for (const s of stars) { g.fillStyle = s.s > 60 ? '#fff' : '#6d6a88'; g.fillRect(s.x, s.y, s.s > 60 ? 2 : 1, s.s > 60 ? 2 : 1); }
    for (const f of foes) {
      if (f.boss) {
        g.save(); g.translate(f.x, f.y); g.fillStyle = '#a259ff'; g.beginPath(); g.ellipse(0, 0, 60, 26, 0, 0, 7); g.fill(); g.fillStyle = '#ffc83d'; g.beginPath(); g.ellipse(0, -8, 26, 18, 0, 0, 7); g.fill();
        g.fillStyle = '#16151d'; [-30, 0, 30].forEach((o) => g.fillRect(o - 4, 14, 8, 14)); g.restore();
        g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(60, 46, W - 120, 8); g.fillStyle = '#ff5b2e'; g.fillRect(60, 46, (W - 120) * f.hp / f.max, 8);
        continue;
      }
      const [a, b] = ENEMY[f.kind]; g.save(); g.translate(f.x, f.y); const wob = Math.sin(performance.now() / 200 + f.hx) * 3;
      g.fillStyle = a; g.beginPath(); g.ellipse(0, 0, 16, 11, 0, 0, 7); g.fill(); g.fillRect(-18, -2 + wob, 6, 10); g.fillRect(12, -2 - wob, 6, 10);
      g.fillStyle = b; g.beginPath(); g.arc(-6, -2, 3, 0, 7); g.arc(6, -2, 3, 0, 7); g.fill(); if (f.hp > 1) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } g.restore();
    }
    g.fillStyle = '#ffd27a'; for (const s of shots) g.fillRect(s.x - 2, s.y - 8, 4, 14);
    g.fillStyle = '#ff5b6e'; for (const b of bombs) { g.beginPath(); g.arc(b.x, b.y, 5, 0, 7); g.fill(); }
    for (const d of drops) { g.fillStyle = { P: '#ffc83d', S: '#18c1c9', L: '#ff6fb5' }[d.k]; g.beginPath(); g.arc(d.x, d.y, 12, 0, 7); g.fill(); g.fillStyle = '#16151d'; g.font = '800 12px Inter,sans-serif'; g.textAlign = 'center'; g.fillText(d.k === 'L' ? '♥' : d.k, d.x, d.y + 4); }
    for (const p of parts) { g.globalAlpha = Math.max(0, p.t * 1.6); g.fillStyle = p.col; g.fillRect(p.x, p.y, 3, 3); } g.globalAlpha = 1;
    if (state === 'play' && (inv <= 0 || Math.floor(inv * 10) % 2 === 0)) { drawShip(ship.x, ship.y); if (shield > 0) { g.strokeStyle = '#18c1c9'; g.lineWidth = 2; g.beginPath(); g.arc(ship.x, ship.y, 28, 0, 7); g.stroke(); } }
    if (banner > 0) { g.globalAlpha = Math.min(1, banner); g.fillStyle = '#fff'; g.font = '800 34px Bricolage,Inter,sans-serif'; g.textAlign = 'center'; g.fillText(wave % 5 === 0 ? ctx.str('boss') : ctx.str('shots', wave), W / 2, H / 2); g.globalAlpha = 1; }
  }
  const tgt = (e) => { const p = pos(e); target = { x: p.x, y: p.y - (e.pointerType === 'touch' ? 60 : 0) }; };
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); tgt(e); });
  c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) tgt(e); });
  ctx.test = { win: () => { foes = []; }, lose: () => { lives = 1; inv = 0; shield = 0; hurt(); } };
  start(1);
  ctx.loop(update, draw);
}
