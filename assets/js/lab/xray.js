// X-ray camera: film-negative look with anatomical bones that follow your body (MediaPipe Pose), plus heat and night vision.
export default function xray(lab) {
  const cam = lab.camera();
  const { c, g } = lab.canvas(640, 480, { read: true, label: lab.str('xray') });
  const bone = document.createElement('canvas'), bg = bone.getContext('2d');
  let W = 0, H = 0, mode = 'xray', palette = 'blue', bonesOn = true, pose = null, poseLoading = false, lastPose = [], lastAt = 0, alpha = 0, L = null, vig = null, grain = null, gi = 0;

  function size() {
    const vw = cam.video.videoWidth || 640, vh = cam.video.videoHeight || 480, s = Math.min(1, 640 / Math.max(vw, vh)), w = Math.round(vw * s), h = Math.round(vh * s);
    if (w === W && h === H) return; W = w; H = h; c.width = W; c.height = H; c.style.aspectRatio = W + ' / ' + H; bone.width = W; bone.height = H;
    L = new Float32Array(W * H); vig = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x / W - .5) * 1.5, dy = (y / H - .5) * 1.5; vig[y * W + x] = Math.max(0, 1 - (dx * dx + dy * dy) * .6); }
    grain = new Float32Array(W * H * 2); for (let i = 0; i < grain.length; i++) grain[i] = (Math.random() - .5);
  }
  const lut = (stops) => { const t = new Uint8ClampedArray(768); for (let i = 0; i < 256; i++) { let k = 0; while (k < stops.length - 2 && i > stops[k + 1][0]) k++; const [p0, r0, g0, b0] = stops[k], [p1, r1, g1, b1] = stops[k + 1], f = Math.min(1, Math.max(0, (i - p0) / (p1 - p0 || 1))); t[i * 3] = r0 + (r1 - r0) * f; t[i * 3 + 1] = g0 + (g1 - g0) * f; t[i * 3 + 2] = b0 + (b1 - b0) * f; } return t; };
  const HEAT = lut([[0, 2, 0, 20], [55, 40, 8, 110], [105, 150, 20, 125], [155, 232, 70, 42], [200, 251, 170, 40], [235, 255, 240, 190], [255, 255, 255, 255]]);
  const TINT = { blue: [.82, .93, 1.08, 6], grey: [.96, .97, 1.0, 2], green: [.78, 1.02, .9, 3] };

  function frame() {
    size(); g.drawImage(cam.video, 0, 0, W, H);
    const img = g.getImageData(0, 0, W, H), d = img.data, n = W * H;
    for (let i = 0, j = 0; i < n; i++, j += 4) L[i] = .299 * d[j] + .587 * d[j + 1] + .114 * d[j + 2];
    if (mode === 'xray') {
      const [tr, tg, tb, add] = TINT[palette], off = (gi = (gi + 7919) % n);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        const gx = -L[i - W - 1] - 2 * L[i - 1] - L[i + W - 1] + L[i - W + 1] + 2 * L[i + 1] + L[i + W + 1];
        const gy = -L[i - W - 1] - 2 * L[i - W] - L[i - W + 1] + L[i + W - 1] + 2 * L[i + W] + L[i + W + 1];
        const edge = Math.min(255, Math.sqrt(gx * gx + gy * gy));
        // soft tissue: inverted, low contrast, translucent; outlines glow faintly like skin edges on film
        let v = 18 + (255 - L[i]) * .26 + edge * .42;
        v = 255 * Math.pow(Math.min(1, v / 255), 1.25) * (.35 + .65 * vig[i]) + grain[i + off] * 14;
        v = v < 0 ? 0 : v > 255 ? 255 : v; const j = i * 4;
        d[j] = v * tr + add * .3; d[j + 1] = v * tg + add * .6; d[j + 2] = Math.min(255, v * tb + add);
      }
    } else if (mode === 'heat') {
      for (let i = 0, j = 0; i < n; i++, j += 4) { const v = Math.min(255, Math.max(0, (L[i] - 20) * 1.2)) | 0; d[j] = HEAT[v * 3]; d[j + 1] = HEAT[v * 3 + 1]; d[j + 2] = HEAT[v * 3 + 2]; }
    } else if (mode === 'night') {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, j = i * 4; let v = 255 * Math.pow(L[i] / 255, .55) * 1.15 + (Math.random() - .5) * 46; v = v * vig[i] * vig[i] * (y % 2 ? .9 : 1); v = v < 0 ? 0 : v > 255 ? 255 : v; d[j] = v * .22; d[j + 1] = v; d[j + 2] = v * .32; }
    }
    g.putImageData(img, 0, 0);
    if (mode === 'xray') { bones(); film(); }
    if (mode === 'night') { g.fillStyle = 'rgba(120,255,140,.85)'; g.font = `600 ${Math.round(H / 26)}px ui-monospace,monospace`; label('REC ● NV-' + new Date().toLocaleTimeString(), W * .04, H * .08); }
  }
  function label(t, x, y, align = 'left') { g.save(); g.textAlign = align; if (cam.facing === 'user') { g.translate(W, 0); g.scale(-1, 1); } g.fillText(t, x, y); g.restore(); }
  function film() {
    const [tr, tg, tb] = TINT[palette], col = (a) => `rgba(${235 * tr | 0},${245 * tg | 0},${Math.min(255, 255 * tb) | 0},${a})`;
    if (!lab.reduce) { const y = (performance.now() / 22) % (H + 160) - 80, sg = g.createLinearGradient(0, y - 60, 0, y + 60); sg.addColorStop(0, col(0)); sg.addColorStop(.5, col(.1)); sg.addColorStop(1, col(0)); g.fillStyle = sg; g.fillRect(0, y - 60, W, 120); }
    const fs = Math.max(10, Math.round(H / 34)); g.font = `600 ${fs}px ui-monospace,monospace`; g.fillStyle = col(.75);
    label('AGINTS · ' + new Date().toISOString().slice(0, 10), W * .035, H * .07);
    label(lab.str('notMedical').toUpperCase(), W * .035, H * .955);
    // side marker, like the lead "R" letter on real films
    const bx = cam.facing === 'user' ? W * .035 : W * .965 - fs * 1.6;
    g.strokeStyle = col(.8); g.lineWidth = 2; g.strokeRect(bx, H * .085, fs * 1.6, fs * 1.6); g.font = `800 ${fs * 1.2}px Inter,sans-serif`; label('R', cam.facing === 'user' ? W - bx - fs * .8 : bx + fs * .8, H * .085 + fs * 1.25, 'center');
  }

  /* ---------- anatomical bones ---------- */
  const ok = (p) => p && (p.visibility ?? 1) > .5;
  async function loadPose() {
    if (pose || poseLoading) return; poseLoading = true;
    pose = await lab.model('PoseLandmarker', { file: 'pose_landmarker_lite.task', extra: { numPoses: 2, minPoseDetectionConfidence: .5, minTrackingConfidence: .5 } });
  }
  function bones() {
    if (!bonesOn || !pose) { alpha = 0; return; }
    const now = performance.now();
    if (now - lastAt > 33) { try { lastPose = pose.detectForVideo(cam.video, now).landmarks || []; } catch (e) { lastPose = []; } lastAt = now; }
    if (!lastPose.length) { alpha = Math.max(0, alpha - .05); if (!alpha) return; } else alpha = Math.min(1, alpha + .05);
    bg.clearRect(0, 0, W, H);
    for (const lm of lastPose) skeleton(lm.map((p) => ({ x: p.x * W, y: p.y * H, visibility: p.visibility })));
    g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = 'screen';
    g.filter = 'blur(' + Math.max(2, W / 160) + 'px)'; g.drawImage(bone, 0, 0); g.filter = 'none'; g.drawImage(bone, 0, 0);
    g.restore();
  }
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, visibility: Math.min(a.visibility ?? 1, b.visibility ?? 1) });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  // bone material: bright cortical edges, slightly darker marrow in the middle
  function boneFill(x0, y0, x1, y1) { const gr = bg.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.22, 'rgba(232,240,250,.8)'); gr.addColorStop(.5, 'rgba(190,205,222,.62)'); gr.addColorStop(.78, 'rgba(232,240,250,.8)'); gr.addColorStop(1, 'rgba(255,255,255,.95)'); return gr; }
  function longBone(a, b, w, heads = 1) {
    if (!ok(a) || !ok(b)) return;
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, px = -uy, py = ux;
    const pt = (t, s) => ({ x: a.x + dx * t + px * s, y: a.y + dy * t + py * s });
    const prof = [[0, 1.25], [.06, 1.35], [.14, .82], [.3, .55], [.5, .5], [.7, .55], [.86, .82], [.94, 1.3], [1, 1.2]];
    bg.beginPath();
    prof.forEach(([t, k], i) => { const p = pt(t, w * k * .5); i ? bg.lineTo(p.x, p.y) : bg.moveTo(p.x, p.y); });
    const e1 = pt(1, 0); bg.quadraticCurveTo(e1.x + ux * w * .5, e1.y + uy * w * .5, pt(1, -w * .6).x, pt(1, -w * .6).y);
    [...prof].reverse().forEach(([t, k]) => { const p = pt(t, -w * k * .5); bg.lineTo(p.x, p.y); });
    const e0 = pt(0, 0); bg.quadraticCurveTo(e0.x - ux * w * .5, e0.y - uy * w * .5, pt(0, w * .62).x, pt(0, w * .62).y);
    bg.closePath(); const m0 = pt(.5, w * .5), m1 = pt(.5, -w * .5); bg.fillStyle = boneFill(m0.x, m0.y, m1.x, m1.y); bg.fill();
    if (heads) { bg.fillStyle = 'rgba(245,250,255,.85)'; for (const [t, s] of [[0, .3], [0, -.3], [1, .32], [1, -.32]]) { const p = pt(t, w * s); bg.beginPath(); bg.arc(p.x, p.y, w * .42, 0, 7); bg.fill(); } }
  }
  function twin(a, b, w) { // forearm / lower leg: two bones side by side
    if (!ok(a) || !ok(b)) return; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l, o = w * .38;
    longBone({ x: a.x + px * o, y: a.y + py * o, visibility: 1 }, { x: b.x + px * o * .8, y: b.y + py * o * .8, visibility: 1 }, w * .5, 0);
    longBone({ x: a.x - px * o, y: a.y - py * o, visibility: 1 }, { x: b.x - px * o * .6, y: b.y - py * o * .6, visibility: 1 }, w * .42, 0);
  }
  function joint(p, r) { if (!ok(p)) return; const gr = bg.createRadialGradient(p.x, p.y, r * .2, p.x, p.y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(210,225,240,.55)'); bg.fillStyle = gr; bg.beginPath(); bg.arc(p.x, p.y, r, 0, 7); bg.fill(); }
  function hand(wr, idx, pky, th, w, mirrored) {
    if (!ok(wr) || !ok(idx) || !ok(pky)) return;
    const knuck = [lerp(idx, pky, 0), lerp(idx, pky, .33), lerp(idx, pky, .66), lerp(idx, pky, 1)];
    const dirx = ((idx.x + pky.x) / 2 - wr.x), diry = ((idx.y + pky.y) / 2 - wr.y), len = Math.hypot(dirx, diry) || 1, ux = dirx / len, uy = diry / len;
    bg.lineCap = 'round';
    knuck.forEach((k, i) => {
      const base = lerp(wr, k, .12), fl = len * [.95, 1.05, 1, .8][i];
      bg.strokeStyle = 'rgba(235,243,252,.85)'; bg.lineWidth = w * .28; bg.beginPath(); bg.moveTo(base.x, base.y); bg.lineTo(k.x, k.y); bg.stroke();
      let p = k; [.45, .3, .22].forEach((f, s) => { const q = { x: p.x + ux * fl * f, y: p.y + uy * fl * f }; bg.lineWidth = w * (.24 - s * .04); bg.beginPath(); bg.moveTo(p.x, p.y); bg.lineTo(q.x, q.y); bg.stroke(); bg.fillStyle = 'rgba(250,252,255,.9)'; bg.beginPath(); bg.arc(q.x, q.y, w * (.14 - s * .02), 0, 7); bg.fill(); p = q; });
    });
    if (ok(th)) { const b = lerp(wr, th, .25); bg.lineWidth = w * .26; bg.beginPath(); bg.moveTo(b.x, b.y); bg.lineTo(th.x, th.y); const tx = th.x + (th.x - b.x) * .5, ty = th.y + (th.y - b.y) * .5; bg.lineTo(tx, ty); bg.stroke(); }
    bg.fillStyle = 'rgba(225,235,248,.7)'; for (let i = 0; i < 6; i++) { const p = lerp(wr, lerp(idx, pky, i / 5), .14); bg.beginPath(); bg.arc(p.x, p.y, w * .17, 0, 7); bg.fill(); }
  }
  function skeleton(P) {
    const ls = P[11], rs = P[12], lh = P[23], rh = P[24];
    const sh = ok(ls) && ok(rs) ? mid(ls, rs) : null, hip = ok(lh) && ok(rh) ? mid(lh, rh) : null;
    const scale = sh && hip ? dist(sh, hip) : ok(ls) && ok(rs) ? dist(ls, rs) * 1.4 : W * .25, w = Math.max(4, scale * .085);
    // skull
    const ear = ok(P[7]) && ok(P[8]), head = ear ? mid(P[7], P[8]) : ok(P[0]) ? P[0] : null;
    if (head) {
      const hw = ear ? dist(P[7], P[8]) * .6 : scale * .2, cy = head.y - hw * .3;
      const gr = bg.createRadialGradient(head.x, cy, hw * .55, head.x, cy, hw * 1.25); gr.addColorStop(0, 'rgba(150,170,195,.35)'); gr.addColorStop(.82, 'rgba(236,244,252,.85)'); gr.addColorStop(1, 'rgba(255,255,255,.95)');
      bg.fillStyle = gr; bg.beginPath(); bg.ellipse(head.x, cy, hw * 1.02, hw * 1.22, 0, 0, 7); bg.fill();
      bg.save(); bg.globalCompositeOperation = 'destination-out';
      for (const e of [P[2], P[5]]) if (ok(e)) { bg.fillStyle = 'rgba(0,0,0,.85)'; bg.beginPath(); bg.ellipse(e.x, e.y + hw * .02, hw * .25, hw * .21, 0, 0, 7); bg.fill(); }
      if (ok(P[0])) { bg.fillStyle = 'rgba(0,0,0,.8)'; bg.beginPath(); bg.moveTo(P[0].x, P[0].y - hw * .12); bg.lineTo(P[0].x - hw * .12, P[0].y + hw * .18); bg.lineTo(P[0].x + hw * .12, P[0].y + hw * .18); bg.closePath(); bg.fill(); }
      bg.restore();
      bg.strokeStyle = 'rgba(240,247,255,.9)'; bg.lineWidth = w * .38; bg.beginPath(); bg.ellipse(head.x, head.y + hw * .5, hw * .7, hw * .55, 0, .12 * Math.PI, .88 * Math.PI); bg.stroke(); // jaw
      bg.fillStyle = 'rgba(250,252,255,.95)'; for (let t = -4; t <= 4; t++) { bg.beginPath(); bg.roundRect(head.x + t * hw * .1 - hw * .04, head.y + hw * .42, hw * .08, hw * .16, hw * .03); bg.fill(); }
      if (sh) for (let k = 0; k < 6; k++) { const t = (k + .5) / 6, p = lerp({ x: head.x, y: head.y + hw * .9 }, sh, t); bg.fillStyle = 'rgba(232,240,250,.85)'; bg.beginPath(); bg.roundRect(p.x - w * .42, p.y - w * .16, w * .84, w * .32, w * .12); bg.fill(); }
    }
    if (sh) {
      for (const s of [ls, rs]) { if (!ok(s)) continue; const m = lerp(sh, s, .5); bg.strokeStyle = 'rgba(240,247,255,.9)'; bg.lineWidth = w * .3; bg.beginPath(); bg.moveTo(sh.x, sh.y + w * .2); bg.quadraticCurveTo(m.x, m.y - w * .5, s.x, s.y); bg.stroke(); joint(s, w * .55); }
    }
    if (sh && hip) {
      const ux = (hip.x - sh.x) / scale, uy = (hip.y - sh.y) / scale, px = -uy, py = ux, half = dist(ls, rs) / 2;
      // spine with discs
      for (let k = 0; k <= 17; k++) { const t = k / 17, p = lerp(sh, hip, t), ww = w * (.38 + t * .18); bg.fillStyle = 'rgba(235,243,252,.88)'; bg.beginPath(); bg.roundRect(p.x - ww / 2, p.y - w * .17, ww, w * .3, w * .1); bg.fill(); }
      // sternum and ribs
      const st0 = lerp(sh, hip, .04), st1 = lerp(sh, hip, .36); bg.strokeStyle = 'rgba(230,240,250,.7)'; bg.lineWidth = w * .3; bg.beginPath(); bg.moveTo(st0.x, st0.y); bg.lineTo(st1.x, st1.y); bg.stroke();
      for (let k = 0; k < 10; k++) {
        const t = .06 + k * .048, s0 = lerp(sh, hip, t), span = half * (1.02 - Math.abs(k - 3.5) * .035), drop = scale * (.08 + k * .006);
        bg.lineWidth = w * (.2 - k * .006); bg.strokeStyle = `rgba(236,244,252,${.82 - k * .025})`;
        for (const s of [-1, 1]) { bg.beginPath(); bg.moveTo(s0.x + px * w * .25 * s, s0.y + py * w * .25 * s); bg.bezierCurveTo(s0.x + px * span * s * 1.1, s0.y + py * span * s * 1.1 - uy * scale * .02, s0.x + px * span * s * 1.08 + ux * drop, s0.y + py * span * s * 1.08 + uy * drop, s0.x + px * span * s * .45 + ux * drop * 1.6, s0.y + py * span * s * .45 + uy * drop * 1.6); bg.stroke(); }
      }
      // pelvis: two wings with holes
      const hw2 = dist(lh, rh) / 2;
      for (const [s, hp] of [[-1, rh], [1, lh]]) {
        const top = { x: hip.x + px * hw2 * s * 1.25 - ux * scale * .2, y: hip.y + py * hw2 * s * 1.25 - uy * scale * .2 };
        bg.fillStyle = boneFill(hip.x, hip.y, top.x, top.y); bg.beginPath(); bg.moveTo(hip.x + px * w * .3 * s, hip.y - uy * scale * .12); bg.quadraticCurveTo(top.x, top.y - uy * w, top.x + px * w * s * .3, top.y + uy * w); bg.quadraticCurveTo(hp.x + px * w * s * .6, hp.y, hp.x, hp.y + uy * w * .5); bg.quadraticCurveTo(hip.x + px * hw2 * .3 * s, hip.y + uy * scale * .18, hip.x, hip.y + uy * scale * .14); bg.closePath(); bg.fill();
        bg.save(); bg.globalCompositeOperation = 'destination-out'; bg.fillStyle = 'rgba(0,0,0,.7)'; const o = lerp(hip, hp, .55); bg.beginPath(); bg.ellipse(o.x, o.y + uy * scale * .1, w * .45, w * .6, 0, 0, 7); bg.fill(); bg.restore();
      }
      joint(lh, w * .62); joint(rh, w * .62);
    }
    // arms
    longBone(ls, P[13], w * .78); longBone(rs, P[14], w * .78); joint(P[13], w * .45); joint(P[14], w * .45);
    twin(P[13], P[15], w * .72); twin(P[14], P[16], w * .72);
    hand(P[15], P[19], P[17], P[21], w, false); hand(P[16], P[20], P[18], P[22], w, false);
    // legs
    longBone(lh, P[25], w * 1.05); longBone(rh, P[26], w * 1.05); joint(P[25], w * .55); joint(P[26], w * .55);
    for (const k of [25, 26]) if (ok(P[k])) { bg.fillStyle = 'rgba(245,250,255,.8)'; bg.beginPath(); bg.ellipse(P[k].x, P[k].y - w * .35, w * .32, w * .26, 0, 0, 7); bg.fill(); } // kneecaps
    twin(P[25], P[27], w * .85); twin(P[26], P[28], w * .85);
    for (const [an, he, to] of [[27, 29, 31], [28, 30, 32]]) { if (!ok(P[an]) || !ok(P[to])) continue; bg.strokeStyle = 'rgba(235,243,252,.85)'; bg.lineCap = 'round'; bg.lineWidth = w * .3; bg.beginPath(); if (ok(P[he])) { bg.moveTo(P[he].x, P[he].y); bg.lineTo(P[an].x, P[an].y); } bg.moveTo(P[an].x, P[an].y); bg.lineTo(P[to].x, P[to].y); bg.stroke(); }
  }

  /* ---------- controls ---------- */
  lab.group('', [['xray', lab.str('xray')], ['heat', lab.str('heat')], ['night', lab.str('night')]], mode, (k) => { mode = k; palRow.el.hidden = k !== 'xray'; bonesBtn.hidden = k !== 'xray'; });
  const palRow = lab.group(lab.str('film'), [['blue', '🔵'], ['grey', '⚪'], ['green', '🟢']], palette, (k) => { palette = k; });
  lab.button(lab.str('photo'), () => lab.savePNG(c, mode, cam.facing === 'user'), { primary: true, icon: '📸' });
  lab.button(lab.str('flip'), () => cam.flip(), { icon: '🔄' });
  const bonesBtn = lab.button(lab.str('bones') + ': ✓', () => { bonesOn = !bonesOn; bonesBtn.textContent = lab.str('bones') + ': ' + (bonesOn ? '✓' : '✕'); bonesBtn.setAttribute('aria-pressed', bonesOn ? 'true' : 'false'); }, { icon: '' });
  bonesBtn.setAttribute('aria-pressed', 'true');
  lab.onKey((e) => { if (e.key === ' ' && cam.ready) { e.preventDefault(); lab.savePNG(c, mode, cam.facing === 'user'); } });
  cam.onStart = () => { loadPose(); };
  lab.loop(() => { if (cam.ready && cam.video.readyState >= 2) frame(); });
}
