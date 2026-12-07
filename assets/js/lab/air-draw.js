// Air drawing: draw in the air with your index finger (MediaPipe Hands). Pinch to lift the brush. Mouse and touch also draw.
export default function airDraw(lab) {
  const cam = lab.camera();
  const { c, g, pos } = lab.canvas(640, 480, { label: lab.str('brush') });
  const paint = document.createElement('canvas'), pg = paint.getContext('2d');
  let W = 640, H = 480, hands = null, loading = false, strokes = [], cur = null, color = '#ff5b2e', brush = 'glow', size = 10, hue = 0, last = 0, tip = null, pinch = false, smooth = null, showCam = true, lostT = 0;
  const COLORS = [['#ff5b2e', 'Orange'], ['#ffc83d', 'Yellow'], ['#2bd38a', 'Green'], ['#3d8bff', 'Blue'], ['#a259ff', 'Purple'], ['#ff6fb5', 'Pink'], ['#ffffff', 'White'], ['#16151d', 'Black']];

  function fit() {
    const vw = cam.video.videoWidth || 640, vh = cam.video.videoHeight || 480, s = Math.min(1, 960 / Math.max(vw, vh)), w = Math.round(vw * s), h = Math.round(vh * s);
    if (w !== W || h !== H) { W = w; H = h; c.width = W; c.height = H; c.style.aspectRatio = W + ' / ' + H; paint.width = W; paint.height = H; redraw(); }
  }
  function styleFor(s, i) { return s.brush === 'rainbow' ? `hsl(${(s.hue + i * 4) % 360},90%,60%)` : s.color; }
  function drawSeg(ctx2, s, a, b, i) {
    ctx2.lineCap = 'round'; ctx2.lineJoin = 'round'; ctx2.strokeStyle = styleFor(s, i); ctx2.lineWidth = s.size;
    if (s.brush === 'glow') { ctx2.shadowColor = s.color; ctx2.shadowBlur = s.size * 1.6; } else ctx2.shadowBlur = 0;
    ctx2.beginPath(); ctx2.moveTo(a.x, a.y); ctx2.lineTo(b.x, b.y); ctx2.stroke();
    if (s.brush === 'glow') { ctx2.shadowBlur = 0; ctx2.strokeStyle = 'rgba(255,255,255,.85)'; ctx2.lineWidth = s.size * .35; ctx2.beginPath(); ctx2.moveTo(a.x, a.y); ctx2.lineTo(b.x, b.y); ctx2.stroke(); }
  }
  function redraw() { pg.clearRect(0, 0, W, H); for (const s of strokes) for (let i = 1; i < s.pts.length; i++) drawSeg(pg, s, s.pts[i - 1], s.pts[i], i); }
  function begin(p) { cur = { pts: [p], color, brush, size: size * W / 640, hue: hue }; strokes.push(cur); }
  function add(p) { if (!cur) return begin(p); const q = cur.pts[cur.pts.length - 1]; if (Math.hypot(p.x - q.x, p.y - q.y) < 1.5) return; cur.pts.push(p); drawSeg(pg, cur, q, p, cur.pts.length); hue = (hue + 3) % 360; }
  function end() { cur = null; }

  async function load() { if (hands || loading) return; loading = true; hands = await lab.model('HandLandmarker', { file: 'hand_landmarker.task', extra: { numHands: 1, minHandDetectionConfidence: .6, minTrackingConfidence: .5 } }); if (hands) lab.msg(lab.str('showHand')); }
  function track(now) {
    if (!hands || now - last < 30) return; last = now;
    let r; try { r = hands.detectForVideo(cam.video, now); } catch (e) { return; }
    const lm = r.landmarks && r.landmarks[0];
    if (!lm) { tip = null; lostT += 1; if (lostT > 6) end(); return; }
    lostT = 0; lab.msg('');
    const P = (i) => ({ x: lm[i].x * W, y: lm[i].y * H }), handSize = Math.hypot(P(0).x - P(9).x, P(0).y - P(9).y) || 1;
    const t = P(8), th = P(4); pinch = Math.hypot(t.x - th.x, t.y - th.y) / handSize < .35;
    const indexUp = Math.hypot(t.x - P(0).x, t.y - P(0).y) > Math.hypot(P(6).x - P(0).x, P(6).y - P(0).y) * 1.05;
    smooth = smooth ? { x: smooth.x + (t.x - smooth.x) * .55, y: smooth.y + (t.y - smooth.y) * .55 } : t; tip = smooth;
    if (!pinch && indexUp) add({ x: tip.x, y: tip.y }); else end();
  }
  function frame(now) {
    fit(); g.clearRect(0, 0, W, H);
    if (cam.ready && showCam) { g.globalAlpha = lab.isDark() ? .55 : .7; g.drawImage(cam.video, 0, 0, W, H); g.globalAlpha = 1; }
    else { g.fillStyle = lab.isDark() ? '#16151d' : '#fffdf9'; g.fillRect(0, 0, W, H); }
    if (cam.ready) track(now);
    g.drawImage(paint, 0, 0);
    if (tip) { g.beginPath(); g.arc(tip.x, tip.y, Math.max(6, size * W / 640 * .6), 0, 7); g.lineWidth = 3; g.strokeStyle = pinch ? 'rgba(255,255,255,.6)' : color; g.stroke(); if (!pinch) { g.fillStyle = color; g.globalAlpha = .5; g.fill(); g.globalAlpha = 1; } }
  }
  // mouse / touch drawing as well
  let mouse = false;
  c.addEventListener('pointerdown', (e) => { mouse = true; c.setPointerCapture(e.pointerId); begin(pos(e)); });
  c.addEventListener('pointermove', (e) => { if (mouse) add(pos(e)); });
  c.addEventListener('pointerup', () => { mouse = false; end(); });
  c.style.touchAction = 'none';

  lab.swatches(lab.str('colour'), COLORS, color, (k) => { color = k; });
  lab.group(lab.str('brush'), [['glow', lab.str('glow')], ['solid', lab.str('solid')], ['rainbow', lab.str('rainbow')]], brush, (k) => { brush = k; });
  lab.slider(lab.str('size'), 3, 40, 1, size, (v) => { size = v; });
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'air-drawing', cam.facing === 'user'), { primary: true, icon: '📸' });
  lab.button(lab.str('undo'), () => { strokes.pop(); redraw(); }, { icon: '↶' });
  lab.button(lab.str('clear'), () => { strokes = []; redraw(); }, { icon: '🧹' });
  lab.button(lab.str('flip'), () => cam.flip(), { icon: '🔄' });
  const camBtn = lab.button('📷 ✓', () => { showCam = !showCam; camBtn.textContent = '📷 ' + (showCam ? '✓' : '✕'); });
  lab.onKey((e) => { if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey || true)) { strokes.pop(); redraw(); } else if (e.key === 'Delete') { strokes = []; redraw(); } });
  cam.onStart = load;
  lab.loop((dt, now) => frame(now));
}
