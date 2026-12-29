// Air drawing: paint in the air with one finger, all fingers, a fist or the whole hand (two hands at once). Pinch to lift the brush.
// Mouse and touch (several fingers) draw too.
//  1. Tracking: every new camera picture goes to MediaPipe Hands in a worker; if it is still busy, only the newest one waits.
//  2. Hands: each hand keeps its own memory (which fingers are up, last place), so a short loss doesn't break the line.
//  3. Ink: points are steadied with a One Euro filter (calm when slow, no lag when fast) and joined with curves.
// Strokes are stored in units of 1/1000 of the picture width, so they stay sharp at any size.
const TIPS = [4, 8, 12, 16, 20], U = 1000, COAST = 420;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

class Euro { // One Euro filter for a point: https://gery.casiez.net/1euro/
  constructor(min = 2.4, beta = .02) { this.min = min; this.beta = beta; this.p = null; }
  static k(fc, dt) { const r = 2 * Math.PI * fc * dt; return r / (r + 1); }
  next(q, t) {
    if (!this.p) { this.p = { x: q.x, y: q.y }; this.v = { x: 0, y: 0 }; this.t = t; return this.p; }
    const dt = Math.max(.004, (t - this.t) / 1000), p = this.p, v = this.v, kd = Euro.k(4, dt); this.t = t;
    v.x += ((q.x - p.x) / dt - v.x) * kd; v.y += ((q.y - p.y) / dt - v.y) * kd;
    const k = Euro.k(this.min + this.beta * Math.hypot(v.x, v.y), dt);
    return (this.p = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
  }
}

/* ---------- which fingers are up, and is it a fist, a flat hand or a pinch ---------- */
function readHand(lm, w3, h, wasOn) {
  const P = lm.map((p) => ({ x: p.x * U, y: p.y * U * h })), W = w3 && w3.length ? w3 : lm;
  const palm3 = Math.max(d3(W[0], W[9]), .001), size = Math.max(dist(P[0], P[9]), dist(P[5], P[17]) * 1.35, 1);
  // How straight a finger is: 1 = straight, about .4 = folded. In 3D, so it also works when the finger points at the camera.
  const up = [1, 2, 3, 4].map((f) => {
    const a = f * 4 + 1, len = d3(W[a], W[a + 1]) + d3(W[a + 1], W[a + 2]) + d3(W[a + 2], W[a + 3]), s = d3(W[a], W[a + 3]) / (len || 1);
    return s > (wasOn[f] ? .74 : .84);
  });
  const thumb = d3(W[4], W[5]) / palm3 > (wasOn[0] ? .42 : .55), n = up.filter(Boolean).length;
  const gap = (d3(W[8], W[12]) + d3(W[12], W[16]) + d3(W[16], W[20])) / 3 / palm3;
  const c = [0, 5, 9, 13, 17].reduce((s, i) => ({ x: s.x + P[i].x / 5, y: s.y + P[i].y / 5 }), { x: 0, y: 0 });
  const kn = [5, 9, 13, 17, 6, 10, 14, 18].reduce((s, i) => ({ x: s.x + P[i].x / 8, y: s.y + P[i].y / 8 }), { x: 0, y: 0 });
  return { P, size, c, kn, up: [thumb, ...up], n, gap, touch: d3(W[4], W[8]) / palm3, reach: d3(W[8], W[5]) / palm3 };
}

export default function airDraw(lab) {
  const cam = lab.camera({ width: 1280, height: 720, frameRate: 60 });
  const { c, g } = lab.canvas(1280, 720, { label: lab.str('brush') });
  const layer = () => { const k = document.createElement('canvas'); return [k, k.getContext('2d')]; };
  const [paint, pg] = layer(), [glowC, gg] = layer(), [b1, g1] = layer(), [b2, g2] = layer();
  let W = 0, H = 0, ar = 720 / 1280, strokes = [], live = new Set(), batch = 0, color = '#ff5b2e', brush = 'glow', size = 10, hue = 0, mode = 'auto', showCam = true, glowDirty = false, seenT = 0, hinted = false;
  const COLORS = [['#ff5b2e', 'Orange'], ['#ffc83d', 'Yellow'], ['#2bd38a', 'Green'], ['#3d8bff', 'Blue'], ['#a259ff', 'Purple'], ['#ff6fb5', 'Pink'], ['#ffffff', 'White'], ['#16151d', 'Black']];

  /* ---------- canvas size: as sharp as the screen, up to 1920 ---------- */
  function fit() {
    const v = cam.video, a = v.videoWidth ? v.videoHeight / v.videoWidth : ar;
    const want = c.clientWidth * Math.min(devicePixelRatio || 1, 2), top = matchMedia('(pointer: coarse)').matches ? 1440 : 1920;
    const w = Math.round(Math.min(top, Math.max(960, want)) / 160) * 160, h = Math.round(w * a);
    if (w === W && h === H) return;
    W = w; H = h; ar = a; c.width = w; c.height = h; c.style.aspectRatio = w + ' / ' + h; lab.stage.style.setProperty('--ar', w / h);
    paint.width = w; paint.height = h; [[glowC, 4], [b1, 8], [b2, 20]].forEach(([k, d]) => { k.width = Math.ceil(w / d); k.height = Math.ceil(h / d); });
    redraw();
  }

  /* ---------- ink ---------- */
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: (a.w + b.w) / 2 });
  const tint = (s, i) => (s.brush === 'rainbow' ? `hsl(${(s.hue + i * 3) % 360},92%,60%)` : s.color);
  // Piece i of a stroke: a curve between the middles of its points, so fast strokes stay round.
  function trace(x, s, i, k) {
    const p = s.pts, b = p[i]; if (i === 0) { x.moveTo(b.x * k, b.y * k); x.lineTo(b.x * k + .01, b.y * k); return; }
    const m0 = i === 1 ? p[0] : mid(p[i - 1], p[i - 2]), a = p[i - 1], m1 = mid(a, b);
    x.moveTo(m0.x * k, m0.y * k); x.quadraticCurveTo(a.x * k, a.y * k, m1.x * k, m1.y * k);
  }
  const core = (w) => Math.min(w * .34, 5 + w * .07), halo = (w) => Math.min(w * 1.9, w + 26); // wide brushes keep a slim light and a slim glow
  function light(x, s, i, k, to) {
    // The bright middle: redraw it a little way back, because the coloured cap just covered the end of the previous one.
    let j = i, back = 0; while (j > 0 && back < s.pts[i].w) { back += dist(s.pts[j], s.pts[j - 1]); j--; }
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = 'rgb(255,250,244)'; x.lineWidth = core(s.pts[i].w) * k; x.beginPath(); for (; j <= i; j++) trace(x, s, j, k); if (to) x.lineTo(to.x * k, to.y * k); x.stroke();
  }
  function piece(x, s, i, k) {
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = tint(s, i); x.lineWidth = s.pts[i].w * k; x.beginPath(); trace(x, s, i, k); x.stroke();
    if (s.brush === 'glow') light(x, s, i, k);
  }
  function commit(s, i) {
    piece(pg, s, i, W / U);
    if (s.brush === 'glow') { const k = glowC.width / U; gg.lineCap = 'round'; gg.strokeStyle = s.color; gg.lineWidth = halo(s.pts[i].w) * k; gg.beginPath(); trace(gg, s, i, k); gg.stroke(); glowDirty = true; }
  }
  function tail(x, s, ahead) { // from the last middle point to the fingertip itself (a touch ahead of it when tracking is slow)
    const p = s.pts, n = p.length, k = W / U, b = p[n - 1], a = n > 1 ? mid(b, p[n - 2]) : b, to = ahead ? { x: b.x + ahead.x, y: b.y + ahead.y } : b; if (n < 2 && !ahead) return;
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = tint(s, n - 1); x.lineWidth = b.w * k; x.beginPath(); x.moveTo(a.x * k, a.y * k);
    if (ahead) x.quadraticCurveTo(b.x * k, b.y * k, to.x * k, to.y * k); else x.lineTo(b.x * k, b.y * k); x.stroke();
    if (s.brush === 'glow') light(x, s, n - 1, k, to);
  }
  function redraw() {
    pg.clearRect(0, 0, W, H); gg.clearRect(0, 0, glowC.width, glowC.height); glowDirty = true;
    for (const s of strokes) { for (let i = 0; i < s.pts.length; i++) commit(s, i); if (!live.has(s)) tail(pg, s); }
  }
  function begin(p, w, shift = 0) {
    if (!live.size) batch++;
    const s = { pts: [{ x: p.x, y: p.y, w }], color, brush, hue: (hue + shift) % 360, id: batch }; strokes.push(s); live.add(s); commit(s, 0); return s;
  }
  function add(s, p, w) {
    const q = s.pts[s.pts.length - 1]; if (dist(p, q) < 1.2) return;
    s.pts.push({ x: p.x, y: p.y, w: q.w + (w - q.w) * .25 }); commit(s, s.pts.length - 1); if (s.brush === 'rainbow') hue = (hue + 1) % 360;
  }
  function end(s) { if (!s || !live.delete(s)) return; tail(pg, s); }
  function undo() { if (!strokes.length) return; const id = strokes[strokes.length - 1].id; strokes = strokes.filter((s) => s.id !== id); stopAll(); redraw(); }
  function clear() { strokes = []; stopAll(); redraw(); }
  function stopAll() { live.clear(); tracks.forEach((t) => { t.ink = {}; }); mice.clear(); }

  /* ---------- hands ---------- */
  let tracks = [];
  const mice = new Map(), penW = () => size * 1.56;
  // What this hand paints with now: {key: [point, width, hue shift]}
  function brushes(t, h) {
    const out = {}, tip = (f) => { out['f' + f] = [h.P[TIPS[f]], penW() * (f === 0 ? 1.15 : 1), f * 50]; }, k = .5 + size / 20;
    const fist = () => { out.fist = [h.kn, h.size * .62 * k, 0]; }, palm = () => { out.hand = [h.c, h.size * 1.15 * k, 0]; };
    if (mode === 'finger') { if (h.up[1] || h.reach > .62) tip(1); return out; }
    if (mode === 'fist') { fist(); return out; }
    if (mode === 'hand') { palm(); return out; }
    if (mode === 'fingers') { for (let f = 0; f < 5; f++) if (t.on[f]) tip(f); return out; }
    if (t.shape === 'fist') fist(); else if (t.shape === 'hand') palm(); else for (let f = 1; f < 5; f++) if (t.on[f]) tip(f);
    if (t.shape === 'fingers' && t.on[0] && (t.nOn >= 3 || !t.nOn)) tip(0); // a loose thumb next to one pointing finger doesn't draw
    return out;
  }
  // A change must last a moment before it counts, so one bad picture can't break a line.
  function settle(t, key, val, now, hold) {
    const w = t.wait; if (t[key] === val) { delete w[key]; return; }
    if (!w[key] || w[key].v !== val) w[key] = { v: val, at: now }; if (now - w[key].at >= hold) { t[key] = val; delete w[key]; }
  }
  function follow(t, h, now) {
    const gapT = now - t.seen; t.seen = now; t.h = h;
    const v = { x: (h.c.x - t.c.x) / Math.max(gapT, 8), y: (h.c.y - t.c.y) / Math.max(gapT, 8) }; t.v = { x: (t.v.x + v.x) / 2, y: (t.v.y + v.y) / 2 }; t.c = h.c;
    // Pinch: thumb and index tips together while the index finger is not folded (in a fist it is).
    const pin = h.touch < (t.pinch ? .36 : .24) && h.reach > .5 && mode !== 'fist' && mode !== 'hand'; settle(t, 'pinch', pin, now, 45);
    h.up.forEach((u, f) => { const o = { on: t.on[f], wait: t.w2[f] }; settle(o, 'on', u, now, u ? 45 : 110); t.on[f] = o.on; });
    t.nOn = t.on.slice(1).filter(Boolean).length;
    const flat = h.n === 4 && h.gap < (t.shape === 'hand' ? .34 : .27);
    settle(t, 'shape', flat ? 'hand' : h.n === 0 && !h.up[0] ? 'fist' : 'fingers', now, 110);
    // A new hand must be seen twice before it draws, so a face or a lamp taken for a hand leaves no mark.
    const now2 = t.pinch || !t.sure ? {} : brushes(t, h); t.sure = true;
    for (const k in t.ink) if (!now2[k]) { end(t.ink[k]); delete t.ink[k]; delete t.fil[k]; }
    t.tips = [];
    for (const k in now2) {
      const [raw, w, shift] = now2[k]; let f = t.fil[k]; if (!f) f = t.fil[k] = new Euro(k[0] === 'f' && k !== 'fist' ? 2.4 : 1.8); const p = f.next(raw, now);
      if (t.ink[k]) add(t.ink[k], p, w); else t.ink[k] = begin(p, w, shift); t.tips.push([p, w]);
    }
  }
  function drop(t) { for (const k in t.ink) end(t.ink[k]); }
  // Match the hands in this picture to the ones we know by place (left/right labels can swap).
  function onHands(list, world, now) {
    let found = list.map((lm, i) => ({ lm, w: world && world[i] })).map((o) => ({ ...o, c: [0, 5, 9, 13, 17].reduce((s, i) => ({ x: s.x + o.lm[i].x * U / 5, y: s.y + o.lm[i].y * U * ar / 5 }), { x: 0, y: 0 }) }));
    // A fast hand is sometimes reported twice, slightly apart. Two real hands are never this close.
    const big = (o) => Math.hypot((o.lm[0].x - o.lm[9].x) * U, (o.lm[0].y - o.lm[9].y) * U * ar), near0 = (o) => Math.min(...tracks.map((t) => dist(o.c, { x: t.c.x + t.v.x * (now - t.seen), y: t.c.y + t.v.y * (now - t.seen) })), 1e6);
    found = found.filter((o) => big(o) > 22).sort((a, b) => near0(a) - near0(b)); found = found.filter((a, i) => !found.slice(0, i).some((b) => dist(a.c, b.c) < Math.max(25, big(a) * .75, big(b) * .75)));
    // How differently the fingers are laid out around the palm, in hand sizes. Keeps two crossing hands apart, and
    // shows up impossible readings: a hand can't turn over, shrink or grow from one picture to the next.
    const turn = (h, t) => Math.max(...TIPS.map((i) => Math.hypot(h.P[i].x - h.c.x - t.P[i].x + t.c.x, h.P[i].y - h.c.y - t.P[i].y + t.c.y))) / t.size;
    const pairs = [];
    tracks.forEach((t) => found.forEach((o) => {
      const gap = now - t.seen, dt = Math.min(gap, 200), near = Math.min(dist(o.c, { x: t.c.x + t.v.x * dt, y: t.c.y + t.v.y * dt }), dist(o.c, t.c)); if (near > t.h.size * (1.4 + dt / 33 * 1.9)) return;
      const h = readHand(o.lm, o.w, ar, t.on), m = turn(h, t.h), q = h.size / t.h.size;
      pairs.push([near + m * t.h.size, t, o, h, gap < 260 && (q < .62 || q > 1.6 || m > 1.6)]);
    }));
    pairs.sort((a, b) => a[0] - b[0]); const usedT = new Set(), usedO = new Set();
    for (const [, t, o, h, odd] of pairs) { if (usedT.has(t) || usedO.has(o)) continue; usedO.add(o); if (odd) continue; usedT.add(t); follow(t, h, now); }
    for (const o of found) if (!usedO.has(o)) {
      const h = readHand(o.lm, o.w, ar, [0, 0, 0, 0, 0]);
      const t = { on: h.up.slice(), w2: [{}, {}, {}, {}, {}], wait: {}, shape: h.n === 0 && !h.up[0] ? 'fist' : h.n === 4 && h.gap < .27 ? 'hand' : 'fingers', pinch: h.touch < .24 && h.reach > .5, ink: {}, fil: {}, tips: [], c: h.c, v: { x: 0, y: 0 }, seen: now, h };
      tracks.push(t); follow(t, h, now);
    }
    tracks = tracks.filter((t) => { if (now - t.seen <= COAST) return true; drop(t); return false; });
    if (found.length) { seenT = now; if (hinted) { hinted = false; lab.msg(''); } }
  }

  /* ---------- tracking: newest camera picture first ---------- */
  const OPTS = { numHands: 2, minHandDetectionConfidence: .45, minHandPresenceConfidence: .35, minTrackingConfidence: .35 };
  let worker = null, direct = null, ready = false, busy = false, waiting = false, shown = null, slow = 0, loading = false, lastV = -1, gotCam = 0;
  const stats = { n: 0, ms: 0 }; c.airStats = stats;
  async function load() {
    seenT = performance.now(); if (!gotCam++) watch(); if (ready || loading) return; loading = true; lab.msg(lab.str('loadingModel'));
    let ok = false;
    if (window.Worker && window.OffscreenCanvas && window.createImageBitmap) ok = await new Promise((res) => {
      try { worker = new Worker('/assets/js/lab/hand-worker.js' + lab.v); } catch (e) { return res(false); }
      const stop = setTimeout(() => res(false), 45000);
      worker.onerror = () => { clearTimeout(stop); res(false); };
      worker.onmessage = (e) => { const d = e.data; if (d.t === 'ready') { clearTimeout(stop); res(true); } else if (d.t === 'fail') { clearTimeout(stop); res(false); } else result(d); };
      worker.postMessage({ t: 'init', opts: OPTS });
    });
    if (!ok) { if (worker) { worker.terminate(); worker = null; } direct = await lab.model('HandLandmarker', { file: 'hand_landmarker.task', extra: OPTS }); ok = !!direct; }
    loading = false; ready = ok; if (ok) { lab.msg(lab.str('showHand')); hinted = true; seenT = performance.now(); }
  }
  function result(d) {
    busy = false; stats.n++; stats.ms = d.ms; slow += ((performance.now() - d.ts) - slow) * .1;
    if (shown) shown.close(); shown = d.bmp; if (cam.ready) onHands(d.hands, d.world, d.ts); if (waiting) { waiting = false; grab(); }
  }
  async function grab() {
    if (!ready || !cam.ready || cam.video.readyState < 2) return; if (busy) { waiting = true; return; }
    const ts = performance.now();
    if (worker) { busy = true; try { const bmp = await createImageBitmap(cam.video); worker.postMessage({ t: 'f', bmp, ts }, [bmp]); } catch (e) { busy = false; } }
    else { let r = null; try { r = direct.detectForVideo(cam.video, ts); } catch (e) { return; } stats.n++; stats.ms = performance.now() - ts; onHands(r.landmarks || [], r.worldLandmarks, ts); }
  }
  // Runs once for each new camera picture (not once per screen refresh, which would repeat work).
  function watch() { const v = cam.video; if (v.requestVideoFrameCallback) { const f = () => { v.requestVideoFrameCallback(f); grab(); }; v.requestVideoFrameCallback(f); } }
  lab.later(() => { if (worker) worker.terminate(); });

  /* ---------- draw the screen ---------- */
  function frame(now) {
    fit(); g.globalAlpha = 1; g.fillStyle = lab.isDark() ? '#16151d' : '#fffdf9'; g.fillRect(0, 0, W, H);
    if (!cam.ready && tracks.length) { tracks.forEach(drop); tracks = []; }
    if (cam.ready && !cam.video.requestVideoFrameCallback && cam.video.currentTime !== lastV) { lastV = cam.video.currentTime; grab(); }
    // Show the picture that was just measured, so the ink sits exactly on the fingertip. On slow devices show the live camera instead.
    if (cam.ready && showCam) { g.globalAlpha = lab.isDark() ? .55 : .7; g.drawImage(worker && shown && slow < 90 && now - seenT < 1500 ? shown : cam.video, 0, 0, W, H); g.globalAlpha = 1; }
    if (glowDirty) { glowDirty = false; [[g1, b1, glowC], [g2, b2, b1]].forEach(([x, k, from]) => { x.clearRect(0, 0, k.width, k.height); x.imageSmoothingQuality = 'high'; x.drawImage(from, 0, 0, k.width, k.height); }); }
    g.imageSmoothingEnabled = true; g.globalAlpha = .55; g.drawImage(b2, 0, 0, W, H); g.globalAlpha = .5; g.drawImage(b1, 0, 0, W, H); g.globalAlpha = 1;
    g.drawImage(paint, 0, 0); mice.forEach((s) => s && tail(g, s));
    const k = W / U, inStep = worker && shown && slow < 90;
    for (const t of tracks) { const age = Math.min(now - t.seen, 90) * .75; t.lead = inStep || now - t.seen > 160 || Math.hypot(t.v.x, t.v.y) < .05 ? null : { x: t.v.x * age, y: t.v.y * age }; for (const q in t.ink) tail(g, t.ink[q], t.lead); }
    g.lineWidth = 2.5;
    for (const t of tracks) {
      if (now - t.seen > 160) continue;
      if (t.pinch) { const p = mid(t.h.P[4], t.h.P[8]); g.strokeStyle = '#fff'; g.beginPath(); g.arc(p.x * k, p.y * k, 14 * k, 0, 7); g.stroke(); continue; }
      const o = t.lead || { x: 0, y: 0 }; for (const [p, w] of t.tips) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc((p.x + o.x) * k, (p.y + o.y) * k, Math.max(7, w * .5 + 3) * k, 0, 7); g.stroke(); }
    }
    if (ready && cam.ready && !hinted && now - seenT > 2500) { hinted = true; lab.msg(lab.str('showHand')); }
  }

  /* ---------- mouse, pen and touch: every finger draws ---------- */
  const at = (e) => { const r = c.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H), w = W * s, h = H * s; let x = (e.clientX - r.left - (r.width - w) / 2) / w; if (lab.stage.classList.contains('mirror')) x = 1 - x; return { x: x * U, y: (e.clientY - r.top - (r.height - h) / 2) / h * U * ar }; };
  c.addEventListener('pointerdown', (e) => { if (e.button) return; c.setPointerCapture(e.pointerId); mice.set(e.pointerId, begin(at(e), penW(), mice.size * 50)); });
  c.addEventListener('pointermove', (e) => { const s = mice.get(e.pointerId); if (!s) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach((q) => add(s, at(q), penW())); });
  ['pointerup', 'pointercancel'].forEach((n) => c.addEventListener(n, (e) => { end(mice.get(e.pointerId)); mice.delete(e.pointerId); }));
  c.style.touchAction = 'none';

  lab.group(lab.str('drawWith'), [['auto', lab.str('dAuto')], ['finger', '☝️ ' + lab.str('dFinger')], ['fingers', '🖐️ ' + lab.str('dFingers')], ['fist', '✊ ' + lab.str('dFist')], ['hand', '✋ ' + lab.str('dHand')]], mode, (k) => { mode = k; tracks.forEach((t) => { drop(t); t.ink = {}; t.fil = {}; t.pinch = false; }); });
  lab.swatches(lab.str('colour'), COLORS, color, (k) => { color = k; });
  lab.group(lab.str('brush'), [['glow', lab.str('glow')], ['solid', lab.str('solid')], ['rainbow', lab.str('rainbow')]], brush, (k) => { brush = k; });
  lab.slider(lab.str('size'), 3, 40, 1, size, (v) => { size = v; });
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'air-drawing', cam.facing === 'user'), { primary: true, icon: '📸' });
  lab.button(lab.str('undo'), undo, { icon: '↶' });
  lab.button(lab.str('clear'), clear, { icon: '🧹' });
  lab.button(lab.str('flip'), () => { tracks.forEach(drop); tracks = []; cam.flip(); }, { icon: '🔄' });
  const camBtn = lab.button('📷 ✓', () => { showCam = !showCam; camBtn.textContent = '📷 ' + (showCam ? '✓' : '✕'); });
  lab.onKey((e) => { if (e.key === 'z' || e.key === 'Z') undo(); else if (e.key === 'Delete') clear(); });
  cam.onStart = load;
  lab.loop((dt, now) => frame(now));
}
