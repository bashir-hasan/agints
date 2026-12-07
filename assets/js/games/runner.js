// Dash runner: 20 levels, jump / double jump / slide, coins for stars.
export default function runner(ctx) {
  const W = 640, H = 360, GY = 300, TOTAL = 20;
  const { g, c } = ctx.canvas(W, H);
  let level, obs, coins, got, totalCoins, x, len, speed, p, state, parts, flash;
  const THEMES = [['#7ec8ff', '#d7efff', '#4caf50', '#2e7d32'], ['#ffb38a', '#ffe2c9', '#c28e4a', '#8d6431'], ['#1c1838', '#3b2f6b', '#5b4b9a', '#2c2257'], ['#9be7d8', '#e6fff9', '#3fa58a', '#21705c']];

  function build(n) {
    const r = ctx.rng('run' + n); obs = []; coins = [];
    len = 2200 + n * 260; speed = 250 + n * 11;
    let at = 700;
    const kinds = ['spike', 'block'].concat(n >= 3 ? ['gap'] : [], n >= 5 ? ['bird'] : [], n >= 8 ? ['tall'] : [], n >= 11 ? ['double'] : []);
    while (at < len - 300) {
      const k = kinds[Math.floor(r() * kinds.length)];
      if (k === 'spike') obs.push({ k, x: at, w: 34 + Math.floor(r() * 2) * 26, h: 22 });
      else if (k === 'block') obs.push({ k, x: at, w: 40, h: 40 });
      else if (k === 'tall') obs.push({ k, x: at, w: 34, h: 74 });
      else if (k === 'gap') obs.push({ k, x: at, w: 80 + Math.floor(r() * 3) * 20, h: 0 });
      else if (k === 'bird') obs.push({ k, x: at, w: 38, h: 22, y: GY - 58 });
      else if (k === 'double') { obs.push({ k: 'spike', x: at, w: 34, h: 22 }); obs.push({ k: 'block', x: at + 150, w: 40, h: 40 }); at += 150; }
      const ch = r(); if (ch < .55) { const cy = k === 'bird' ? GY - 20 : GY - 70 - (k === 'tall' ? 50 : 0); for (let i = 0; i < 3; i++) coins.push({ x: at - 10 + i * 26, y: cy - Math.sin(i / 2 * Math.PI) * 14 }); }
      at += Math.max(260, 520 - n * 10) + r() * 240;
    }
    totalCoins = coins.length;
  }
  function start(n) {
    level = n; build(n); x = 0; got = 0; parts = []; flash = 0;
    p = { y: GY, vy: 0, jumps: 0, slide: 0, run: 0 }; state = 'ready';
    ctx.hud({ level: n, score: 0, scoreLabel: '🪙', extra: '0%', extraLabel: ctx.str('finish') });
  }
  function menu() { const d = ctx.save(); ctx.levelPicker(TOTAL, d.unlocked || 1, d.stars, start); }
  ctx.menu = menu;
  function jump() {
    if (state === 'ready') { state = 'play'; }
    if (state !== 'play') return;
    if (p.jumps < 2) { p.vy = p.jumps ? -560 : -640; p.jumps++; p.slide = 0; ctx.sound.play('jump', p.jumps === 2 ? 1.3 : 1); }
  }
  function slide() { if (state === 'ready') state = 'play'; if (state === 'play') { p.slide = .65; if (p.y < GY) p.vy = Math.max(p.vy, 600); } }
  function crash() {
    state = 'dead'; flash = .4; ctx.sound.play('bad'); for (let i = 0; i < 20; i++) parts.push({ x: 120, y: p.y - 20, vx: (Math.random() - .5) * 300, vy: -Math.random() * 300, t: .7 });
    setTimeout(() => { if (state === 'dead') ctx.overlay({ icon: '🤕', title: ctx.str('crashed'), text: Math.round(x / len * 100) + '%', buttons: [{ label: ctx.str('retry'), fn: () => start(level) }, { label: ctx.str('levels'), fn: menu }] }); }, 650);
  }
  function update(dt) {
    for (const q of [...parts]) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 800 * dt; q.t -= dt; if (q.t <= 0) parts.splice(parts.indexOf(q), 1); }
    flash = Math.max(0, flash - dt);
    if (state !== 'play') return;
    x += speed * dt; p.run += dt;
    p.vy += 1900 * dt; p.y += p.vy * dt; p.slide = Math.max(0, p.slide - dt);
    const px = x + 120, ph = p.slide > 0 ? 26 : 46;
    const overGap = obs.some((o) => o.k === 'gap' && px - 8 > o.x && px + 8 < o.x + o.w);
    if (p.y >= GY && !overGap) { p.y = GY; p.vy = 0; p.jumps = 0; }
    if (p.y > H + 60) return crash();
    for (const o of obs) {
      if (o.k === 'gap') continue;
      const oy = o.y != null ? o.y : GY - o.h, top = p.y - ph;
      if (px + 12 > o.x + 4 && px - 12 < o.x + o.w - 4 && p.y > oy + 4 && top < oy + o.h - 2) return crash();
    }
    for (const k of [...coins]) if (Math.abs(k.x - px) < 22 && Math.abs(k.y - (p.y - ph / 2)) < 30) { coins.splice(coins.indexOf(k), 1); got++; ctx.sound.play('coin'); ctx.hud({ score: got }); }
    ctx.hud({ extra: Math.min(100, Math.round(x / len * 100)) + '%' });
    if (x >= len) {
      state = 'won'; const f = totalCoins ? got / totalCoins : 1, stars = f >= .8 ? 3 : f >= .5 ? 2 : 1;
      ctx.finishLevel(level, stars, TOTAL); ctx.sound.play('win');
      ctx.overlay(level >= TOTAL ? { icon: '🏆', title: ctx.str('allDone'), stars, buttons: [{ label: ctx.str('levels'), fn: menu }] } : { icon: '🏁', title: ctx.str('cleared'), text: '🪙 ' + got + ' / ' + totalCoins, stars, buttons: [{ label: ctx.str('next'), fn: () => start(level + 1) }, { label: ctx.str('retry'), fn: () => start(level) }] });
    }
  }
  function draw() {
    const [sky, sky2, gr, gr2] = THEMES[(level - 1) % 4];
    const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, sky); sg.addColorStop(1, sky2); g.fillStyle = sg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { const cx = ((i * 230 - x * .2) % (W + 200) + W + 200) % (W + 200) - 100; g.beginPath(); g.ellipse(cx, 60 + (i % 3) * 30, 50, 16, 0, 0, 7); g.fill(); }
    g.fillStyle = gr2; g.globalAlpha = .35; for (let i = 0; i < 8; i++) { const hx = ((i * 160 - x * .45) % (W + 160) + W + 160) % (W + 160) - 80; g.beginPath(); g.moveTo(hx - 120, GY); g.lineTo(hx, GY - 90 - (i % 3) * 30); g.lineTo(hx + 120, GY); g.fill(); } g.globalAlpha = 1;
    const ox = x;
    g.fillStyle = gr; g.fillRect(0, GY, W, H - GY); g.fillStyle = gr2; g.fillRect(0, GY, W, 6);
    for (const o of obs) {
      const sx = o.x - ox; if (sx < -200 || sx > W + 50) continue;
      if (o.k === 'gap') { g.fillStyle = sky2; g.fillRect(sx, GY, o.w, H - GY); g.fillStyle = '#00000022'; g.fillRect(sx, GY, 4, H - GY); continue; }
      if (o.k === 'spike') { g.fillStyle = '#5b5f6b'; const n = Math.round(o.w / 17); for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(sx + i * 17, GY); g.lineTo(sx + i * 17 + 8.5, GY - o.h); g.lineTo(sx + i * 17 + 17, GY); g.fill(); } continue; }
      if (o.k === 'bird') { const fl = Math.sin(performance.now() / 90) * 6; g.fillStyle = '#3a3550'; g.beginPath(); g.ellipse(sx + 19, o.y + 11, 16, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(sx + 12, o.y + 8); g.lineTo(sx + 22, o.y - 6 + fl); g.lineTo(sx + 28, o.y + 8); g.fill(); g.fillStyle = '#ffc83d'; g.fillRect(sx + 2, o.y + 9, 6, 4); continue; }
      g.fillStyle = '#b5651d'; g.fillRect(sx, GY - o.h, o.w, o.h); g.strokeStyle = '#7a4212'; g.lineWidth = 3; g.strokeRect(sx + 1.5, GY - o.h + 1.5, o.w - 3, o.h - 3); g.beginPath(); g.moveTo(sx, GY - o.h); g.lineTo(sx + o.w, GY); g.stroke();
    }
    for (const k of coins) { const sx = k.x - ox; if (sx < -20 || sx > W + 20) continue; const sq = Math.abs(Math.sin(performance.now() / 250 + k.x)); g.fillStyle = '#ffc83d'; g.beginPath(); g.ellipse(sx, k.y, 9 * sq + 2, 9, 0, 0, 7); g.fill(); g.fillStyle = '#fff3b0'; g.fillRect(sx - 1, k.y - 5, 2, 10); }
    const fx = len + 120 - ox; if (fx < W + 40) { g.fillStyle = '#444'; g.fillRect(fx, GY - 110, 5, 110); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#16151d'; g.fillRect(fx + 5 + i * 12, GY - 110 + j * 12, 12, 12); } }
    if (state !== 'dead') {
      const ph = p.slide > 0 ? 26 : 46, px = 120, py = p.y; g.save(); g.translate(px, py);
      g.fillStyle = '#ff5b2e'; g.beginPath(); g.roundRect(-13, -ph, 26, ph - 10, 9); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(5, -ph + 12, 5, 0, 7); g.fill(); g.fillStyle = '#16151d'; g.beginPath(); g.arc(7, -ph + 12, 2.4, 0, 7); g.fill();
      if (p.slide <= 0) { const a = p.y < GY ? .6 : Math.sin(p.run * 18) * .8; g.strokeStyle = '#16151d'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, -10); g.lineTo(-5 + Math.sin(a) * 9, 0); g.moveTo(5, -10); g.lineTo(5 - Math.sin(a) * 9, 0); g.stroke(); }
      g.restore();
    }
    g.fillStyle = '#ff5b2e'; for (const q of parts) { g.globalAlpha = Math.max(0, q.t); g.fillRect(q.x, q.y, 5, 5); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(20, 16, W - 40, 6); g.fillStyle = '#fff'; g.fillRect(20, 16, (W - 40) * Math.min(1, x / len), 6);
    if (state === 'ready') { g.fillStyle = 'rgba(22,21,29,.7)'; g.fillRect(W / 2 - 190, H / 2 - 30, 380, 44); g.fillStyle = '#fff'; g.font = '600 15px Inter,sans-serif'; g.textAlign = 'center'; g.fillText(ctx.str('tapStart'), W / 2, H / 2 - 3); }
    if (flash > 0) { g.fillStyle = 'rgba(255,60,60,' + flash + ')'; g.fillRect(0, 0, W, H); }
  }
  ctx.onKey((e) => { if (e.repeat) return; if ([' ', 'ArrowUp', 'w', 'W', 'Enter'].includes(e.key)) jump(); else if (['ArrowDown', 's', 'S'].includes(e.key)) slide(); });
  let sy = 0; c.addEventListener('pointerdown', (e) => { sy = e.clientY; });
  c.addEventListener('pointerup', (e) => { if (e.clientY - sy > 30) slide(); else jump(); });
  ctx.test = { win: () => { state = 'play'; x = len; obs = []; }, lose: () => { state = 'play'; crash(); } };
  start(Math.min(ctx.save().unlocked || 1, TOTAL));
  ctx.loop(update, draw);
}
