// Agints Lab: camera effects that run on this device. The camera picture is never uploaded or saved
// unless you press Save. The X-ray bones use MediaPipe Pose (Apache-2.0), served from this site.
const $ = (s) => document.querySelector(s);
const video = $('[data-video]'), stage = $('[data-stage]'), ctx = stage.getContext('2d', { willReadFrequently: true });
const msg = $('[data-msg]'), startBtn = $('[data-start]'), flipBtn = $('[data-flip]'), snapBtn = $('[data-snap]'), bonesBtn = $('[data-bones]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MP = '/assets/vendor/mediapipe/';
let stream = null, facing = 'user', effect = 'xray', running = false, raf = 0;
let pose = null, poseState = 'idle', bonesOn = true, bonesAlpha = 0, lastPose = null, lastPoseAt = 0;

/* ---------- camera ---------- */
async function startCamera() {
  stopCamera();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  } catch (e) { msg.textContent = e && e.name === 'NotAllowedError' ? 'Camera access was blocked. Allow the camera in your browser settings, then try again.' : 'No camera was found on this device.'; return; }
  video.srcObject = stream; await video.play().catch(() => {});
  running = true; startBtn.hidden = true; flipBtn.hidden = false; snapBtn.hidden = false;
  stage.classList.toggle('mirror', facing === 'user'); msg.textContent = '';
  if (poseState === 'idle') maybeLoadBones();
  loop();
}
function stopCamera() { running = false; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; }
startBtn.addEventListener('click', startCamera);
flipBtn.addEventListener('click', () => { facing = facing === 'user' ? 'environment' : 'user'; startCamera(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && running) { stopCamera(); startBtn.hidden = false; startBtn.textContent = 'Resume camera'; } });
document.querySelectorAll('[data-effect]').forEach(b => b.addEventListener('click', () => {
  effect = b.dataset.effect; document.querySelectorAll('[data-effect]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  bonesBtn.hidden = effect !== 'xray' || poseState !== 'ready' && poseState !== 'manual';
}));

/* ---------- X-ray bones: loaded quietly in the background ---------- */
function maybeLoadBones() {
  const c = navigator.connection || {};
  if (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')) { poseState = 'manual'; bonesBtn.hidden = effect !== 'xray'; bonesBtn.textContent = 'Show bones (about 9 MB)'; return; }
  loadBones();
}
async function loadBones() {
  poseState = 'loading';
  try {
    const { FilesetResolver, PoseLandmarker } = await import(MP + 'vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(MP + 'wasm');
    const opts = (delegate) => ({ baseOptions: { modelAssetPath: MP + 'pose_landmarker_lite.task', delegate }, runningMode: 'VIDEO', numPoses: 2, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    try { pose = await PoseLandmarker.createFromOptions(files, opts('GPU')); } catch (e) { pose = await PoseLandmarker.createFromOptions(files, opts('CPU')); }
    poseState = 'ready'; bonesOn = true; bonesBtn.hidden = effect !== 'xray'; bonesBtn.textContent = 'Bones: on'; bonesBtn.setAttribute('aria-pressed', 'true');
  } catch (e) { poseState = 'failed'; }
}
bonesBtn.addEventListener('click', () => {
  if (poseState === 'manual') { bonesBtn.textContent = 'Loading bones…'; bonesBtn.disabled = true; loadBones().then(() => { bonesBtn.disabled = false; }); return; }
  bonesOn = !bonesOn; bonesBtn.textContent = bonesOn ? 'Bones: on' : 'Bones: off'; bonesBtn.setAttribute('aria-pressed', bonesOn ? 'true' : 'false');
});

/* ---------- effects ---------- */
let W = 0, H = 0, vignette = null, heatLut = null, src = null;
function size() {
  const vw = video.videoWidth || 640, vh = video.videoHeight || 480, s = Math.min(1, 720 / Math.max(vw, vh));
  const w = Math.round(vw * s), h = Math.round(vh * s);
  if (w === W && h === H) return; W = w; H = h; stage.width = W; stage.height = H;
  vignette = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x / W - 0.5) * 1.6, dy = (y / H - 0.5) * 1.6; vignette[y * W + x] = Math.max(0, 1 - (dx * dx + dy * dy) * 0.55); }
}
function lut(stops) { // [position 0..255, r, g, b] -> 256-entry colour table
  const t = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) { let k = 0; while (k < stops.length - 2 && i > stops[k + 1][0]) k++; const [p0, r0, g0, b0] = stops[k], [p1, r1, g1, b1] = stops[k + 1], f = Math.min(1, Math.max(0, (i - p0) / (p1 - p0 || 1))); t[i * 3] = r0 + (r1 - r0) * f; t[i * 3 + 1] = g0 + (g1 - g0) * f; t[i * 3 + 2] = b0 + (b1 - b0) * f; }
  return t;
}
heatLut = lut([[0, 2, 0, 20], [55, 40, 8, 110], [105, 150, 20, 125], [155, 232, 70, 42], [200, 251, 170, 40], [235, 255, 240, 190], [255, 255, 255, 255]]);

function frame() {
  size();
  ctx.drawImage(video, 0, 0, W, H);
  if (effect === 'normal') return;
  if (effect === 'ascii') return ascii();
  const img = ctx.getImageData(0, 0, W, H), d = img.data, n = W * H, L = src && src.length === n ? src : (src = new Float32Array(n));
  for (let i = 0, j = 0; i < n; i++, j += 4) L[i] = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
  if (effect === 'xray') {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; let g = 0;
      if (x > 0 && y > 0 && x < W - 1 && y < H - 1) { // edge strength (Sobel): outlines glow like bone
        const gx = -L[i - W - 1] - 2 * L[i - 1] - L[i + W - 1] + L[i - W + 1] + 2 * L[i + 1] + L[i + W + 1];
        const gy = -L[i - W - 1] - 2 * L[i - W] - L[i - W + 1] + L[i + W - 1] + 2 * L[i + W] + L[i + W + 1];
        g = Math.sqrt(gx * gx + gy * gy);
      }
      let v = (255 - L[i]) * 0.42 + g * 0.9 - 38; v = v < 0 ? 0 : v > 255 ? 255 : v; v = 255 * Math.pow(v / 255, 1.15) * vignette[i] * (y % 3 === 0 ? 0.84 : 1);
      const j = i * 4; d[j] = v * 0.72; d[j + 1] = v * 0.9; d[j + 2] = Math.min(255, v * 1.05 + 14 * vignette[i]);
    }
  } else if (effect === 'heat') {
    for (let i = 0, j = 0; i < n; i++, j += 4) { const v = Math.min(255, Math.max(0, (L[i] - 20) * 1.2)) | 0; d[j] = heatLut[v * 3]; d[j + 1] = heatLut[v * 3 + 1]; d[j + 2] = heatLut[v * 3 + 2]; }
  } else if (effect === 'night') {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, j = i * 4; let v = 255 * Math.pow(L[i] / 255, 0.55) * 1.15 + (Math.random() - 0.5) * 46; v = v * vignette[i] * vignette[i] * (y % 2 ? 0.9 : 1); v = v < 0 ? 0 : v > 255 ? 255 : v;
      d[j] = v * 0.22; d[j + 1] = v; d[j + 2] = v * 0.32;
    }
  }
  ctx.putImageData(img, 0, 0);
  if (effect === 'xray') { scanner(); bones(); }
  if (effect === 'night') { ctx.fillStyle = 'rgba(120,255,140,.85)'; ctx.font = `600 ${Math.round(H / 26)}px ui-monospace,monospace`; label('REC ● NV-' + new Date().toLocaleTimeString(), W * 0.04, H * 0.08); }
}
// Text on the picture: the front camera is shown mirrored like a selfie, so write the text mirrored to read normally.
function label(text, x, y) { ctx.save(); if (facing === 'user') { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.fillText(text, x, y); ctx.restore(); }
function scanner() {
  const y = reduce ? H * 0.5 : (performance.now() / 18) % (H + 120) - 60, g = ctx.createLinearGradient(0, y - 50, 0, y + 50);
  g.addColorStop(0, 'rgba(120,200,255,0)'); g.addColorStop(0.5, 'rgba(160,220,255,.22)'); g.addColorStop(1, 'rgba(120,200,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, y - 50, W, 100);
  ctx.fillStyle = 'rgba(190,230,255,.8)'; ctx.font = `600 ${Math.round(H / 30)}px ui-monospace,monospace`;
  label('AGINTS X-RAY · FOR FUN · NOT A MEDICAL IMAGE', W * 0.03, H * 0.95);
}
const CH = ' .,:;-=+*#%@';
function ascii() {
  const cell = Math.max(6, Math.round(W / 110)), cols = Math.floor(W / cell), rows = Math.floor(H / (cell * 1.6));
  const small = ctx.getImageData(0, 0, W, H).data;
  ctx.fillStyle = '#050805'; ctx.fillRect(0, 0, W, H);
  ctx.font = `700 ${Math.round(cell * 1.55)}px ui-monospace,monospace`; ctx.textBaseline = 'top'; ctx.fillStyle = '#5dff9b';
  const mir = facing === 'user'; ctx.save(); if (mir) { ctx.translate(W, 0); ctx.scale(-1, 1); } // readable letters, selfie-style picture
  for (let r = 0; r < rows; r++) { let line = ''; for (let c = 0; c < cols; c++) { const cc = mir ? cols - 1 - c : c, x = Math.floor((cc + 0.5) * W / cols), y = Math.floor((r + 0.5) * H / rows), j = (y * W + x) * 4; const v = (0.299 * small[j] + 0.587 * small[j + 1] + 0.114 * small[j + 2]) / 256; line += CH[Math.floor(v * CH.length)]; } ctx.fillText(line, 0, r * H / rows); }
  ctx.restore();
}

/* ---------- bones ---------- */
const ok = (p) => p && (p.visibility ?? 1) > 0.5;
function bones() {
  if (poseState !== 'ready' || !bonesOn) { bonesAlpha = 0; return; }
  const now = performance.now();
  if (now - lastPoseAt > 33) { try { const r = pose.detectForVideo(video, now); lastPose = r.landmarks || []; lastPoseAt = now; } catch (e) { lastPose = []; } }
  if (!lastPose || !lastPose.length) { bonesAlpha = Math.max(0, bonesAlpha - 0.05); return; }
  bonesAlpha = Math.min(1, bonesAlpha + 0.04); // fade in the first time
  for (const lm of lastPose) drawSkeleton(lm.map(p => ({ x: p.x * W, y: p.y * H, visibility: p.visibility })));
}
function drawSkeleton(P) {
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, visibility: Math.min(a.visibility ?? 1, b.visibility ?? 1) });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const ls = P[11], rs = P[12], lh = P[23], rh = P[24];
  const sh = ok(ls) && ok(rs) ? mid(ls, rs) : null, hip = ok(lh) && ok(rh) ? mid(lh, rh) : null;
  const scale = sh && hip ? dist(sh, hip) : ok(ls) && ok(rs) ? dist(ls, rs) * 1.4 : W * 0.25, w = Math.max(3, scale * 0.055);
  ctx.save(); ctx.globalAlpha = bonesAlpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(150,215,255,.9)'; ctx.shadowBlur = w * 2.2; ctx.strokeStyle = 'rgba(236,246,255,.95)'; ctx.fillStyle = 'rgba(236,246,255,.95)';
  const bone = (a, b, k = 1) => { if (!ok(a) || !ok(b)) return; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); knob(a, w * k * 0.75); knob(b, w * k * 0.75); };
  const knob = (p, r) => { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill(); };
  const pair = (a, b, k = 0.55) => { // two thin bones side by side (forearm, shin)
    if (!ok(a) || !ok(b)) return; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ox = -dy / l * w * 0.55, oy = dx / l * w * 0.55;
    ctx.lineWidth = w * k; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(a.x + ox * s, a.y + oy * s); ctx.lineTo(b.x + ox * s * 0.7, b.y + oy * s * 0.7); ctx.stroke(); }
    knob(a, w * 0.7); knob(b, w * 0.6);
  };
  // skull
  const head = ok(P[7]) && ok(P[8]) ? mid(P[7], P[8]) : ok(P[0]) ? P[0] : null;
  if (head) {
    const hw = ok(P[7]) && ok(P[8]) ? dist(P[7], P[8]) * 0.62 : scale * 0.22;
    ctx.lineWidth = w * 0.7; ctx.beginPath(); ctx.ellipse(head.x, head.y - hw * 0.25, hw, hw * 1.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(5,15,35,.85)';
    for (const e of [P[2], P[5]]) if (ok(e)) { ctx.beginPath(); ctx.ellipse(e.x, e.y, hw * 0.24, hw * 0.2, 0, 0, Math.PI * 2); ctx.fill(); }
    if (ok(P[0])) { ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y - hw * 0.05); ctx.lineTo(P[0].x - hw * 0.1, P[0].y + hw * 0.2); ctx.lineTo(P[0].x + hw * 0.1, P[0].y + hw * 0.2); ctx.fill(); }
    ctx.restore();
    ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.ellipse(head.x, head.y + hw * 0.55, hw * 0.62, hw * 0.45, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); // jaw
    for (let t = -3; t <= 3; t++) { ctx.beginPath(); ctx.moveTo(head.x + t * hw * 0.13, head.y + hw * 0.62); ctx.lineTo(head.x + t * hw * 0.13, head.y + hw * 0.78); ctx.lineWidth = w * 0.25; ctx.stroke(); } // teeth
    if (sh) { ctx.lineWidth = w * 0.6; for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4, y = head.y + hw * 0.95 + (sh.y - head.y - hw * 0.95) * t, x = head.x + (sh.x - head.x) * t; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w * 0.7, y - w * 0.3, w * 1.4, w * 0.6, w * 0.3) : ctx.rect(x - w * 0.7, y - w * 0.3, w * 1.4, w * 0.6); ctx.fill(); } }
  }
  // collarbones, spine, ribs, pelvis
  if (sh) { bone(ls, sh, 0.8); bone(rs, sh, 0.8); }
  if (sh && hip) {
    const N = 14; for (let k = 0; k <= N; k++) { const t = k / N, x = sh.x + (hip.x - sh.x) * t, y = sh.y + (hip.y - sh.y) * t; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w * 0.55, y - w * 0.28, w * 1.1, w * 0.56, w * 0.25) : ctx.rect(x - w * 0.55, y - w * 0.28, w * 1.1, w * 0.56); ctx.fill(); }
    const half = dist(ls, rs) / 2, ux = (hip.x - sh.x) / scale, uy = (hip.y - sh.y) / scale, px = -uy, py = ux;
    ctx.lineWidth = w * 0.45;
    for (let k = 0; k < 7; k++) {
      const t = 0.1 + k * 0.075, sx = sh.x + ux * scale * t, sy = sh.y + uy * scale * t, span = half * (0.95 - k * 0.04);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + px * span * s * 1.05 + ux * scale * 0.02, sy + py * span * s * 1.05 + uy * scale * 0.02, sx + px * span * s * 0.8 + ux * scale * 0.09, sy + py * span * s * 0.8 + uy * scale * 0.09); ctx.stroke(); }
    }
    ctx.lineWidth = w * 0.7; const hw2 = dist(lh, rh) / 2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hip.x, hip.y + uy * w); ctx.quadraticCurveTo(hip.x + px * hw2 * s * 1.5 - ux * scale * 0.12, hip.y + py * hw2 * s * 1.5 - uy * scale * 0.12, (s < 0 ? rh : lh).x, (s < 0 ? rh : lh).y); ctx.stroke(); }
  }
  // arms and legs
  bone(ls, P[13]); bone(rs, P[14]); pair(P[13], P[15]); pair(P[14], P[16]);
  for (const [wr, a, b, c] of [[15, 17, 19, 21], [16, 18, 20, 22]]) for (const f of [a, b, c]) bone(P[wr], P[f], 0.3);
  bone(lh, P[25], 1.15); bone(rh, P[26], 1.15); pair(P[25], P[27], 0.7); pair(P[26], P[28], 0.7);
  for (const [an, he, to] of [[27, 29, 31], [28, 30, 32]]) { bone(P[an], P[he], 0.45); bone(P[an], P[to], 0.45); bone(P[he], P[to], 0.35); }
  ctx.restore();
}

/* ---------- loop and snapshot ---------- */
function loop() { if (!running) return; if (video.readyState >= 2) frame(); raf = requestAnimationFrame(loop); }
snapBtn.addEventListener('click', () => {
  const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
  if (facing === 'user') { o.translate(W, 0); o.scale(-1, 1); } o.drawImage(stage, 0, 0);
  out.toBlob((b) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `agints-${effect}-${Date.now()}.png`; a.className = 'btn sm'; a.textContent = 'Save photo';
    const img = new Image(); img.src = a.href; img.alt = 'Snapshot'; img.className = 'hthumb';
    const li = document.createElement('li'); li.append(img, a); $('[data-shots]').prepend(li); a.click();
    if (!reduce) { stage.animate([{ filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], { duration: 260 }); }
  }, 'image/png');
});
/* ---------- tabs: Camera effects / Games ---------- */
const V = document.querySelector('script[src*="app.js"]')?.src.split('v=')[1] || '1';
function tab(name) {
  document.querySelectorAll('[data-tab]').forEach(t => { const on = t.dataset.tab === name; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; document.getElementById('pane-' + t.dataset.tab).hidden = !on; });
  if (name === 'games') { if (running) { stopCamera(); startBtn.hidden = false; startBtn.textContent = 'Resume camera'; } import('/assets/js/games.js?v=' + V).then(m => m.showGames()); }
  history.replaceState(null, '', name === 'games' ? '#games' : location.pathname);
}
document.querySelectorAll('[data-tab]').forEach(t => {
  t.addEventListener('click', () => tab(t.dataset.tab));
  t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const o = t.dataset.tab === 'cam' ? 'games' : 'cam'; tab(o); document.getElementById('tab-' + o).focus(); } });
});
if (location.hash === '#games') tab('games');
if (!navigator.mediaDevices?.getUserMedia) { startBtn.disabled = true; msg.textContent = 'This browser cannot use the camera. Try Chrome, Edge, Safari or Firefox.'; }
