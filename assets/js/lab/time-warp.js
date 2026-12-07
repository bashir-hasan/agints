// Time warp: a line sweeps over the picture and freezes it row by row (slit scan). Move while it passes to bend yourself.
export default function timeWarp(lab) {
  const cam = lab.camera();
  const { c, g } = lab.canvas(640, 480, { label: lab.str('start') });
  const frozen = document.createElement('canvas'), fg = frozen.getContext('2d');
  let W = 640, H = 480, dir = 'down', speed = 1, at = -1, running = false, done = false;
  function fit() {
    const vw = cam.video.videoWidth || 640, vh = cam.video.videoHeight || 480, s = Math.min(1, 900 / Math.max(vw, vh)), w = Math.round(vw * s), h = Math.round(vh * s);
    if (w !== W || h !== H) { W = w; H = h; c.width = W; c.height = H; c.style.aspectRatio = W + ' / ' + H; frozen.width = W; frozen.height = H; }
  }
  function go() { at = 0; running = true; done = false; fg.clearRect(0, 0, W, H); goBtn.textContent = lab.str('again'); }
  function frame(dt) {
    if (!cam.ready) return; fit();
    const total = dir === 'down' ? H : W, px = Math.max(1, (total / 9) * speed * dt); // full sweep in about 9 s at normal speed
    if (running) {
      const a = Math.floor(at), b = Math.min(total, Math.ceil(at + px));
      if (dir === 'down') fg.drawImage(cam.video, 0, a / H * cam.video.videoHeight, cam.video.videoWidth, (b - a) / H * cam.video.videoHeight, 0, a, W, b - a);
      else fg.drawImage(cam.video, a / W * cam.video.videoWidth, 0, (b - a) / W * cam.video.videoWidth, cam.video.videoHeight, a, 0, b - a, H);
      at += px; if (at >= total) { running = false; done = true; }
    }
    g.drawImage(cam.video, 0, 0, W, H);
    if (at > 0) {
      if (dir === 'down') g.drawImage(frozen, 0, 0, W, Math.min(H, at), 0, 0, W, Math.min(H, at)); else g.drawImage(frozen, 0, 0, Math.min(W, at), H, 0, 0, Math.min(W, at), H);
    }
    if (running) {
      g.fillStyle = '#2bd38a'; g.shadowColor = '#2bd38a'; g.shadowBlur = 12;
      if (dir === 'down') g.fillRect(0, at - 2, W, 4); else g.fillRect(at - 2, 0, 4, H); g.shadowBlur = 0;
    }
  }
  const goBtn = lab.button(lab.str('start'), go, { primary: true, icon: '▶' });
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'time-warp', cam.facing === 'user'), { icon: '📸' });
  lab.button(lab.str('flip'), () => cam.flip(), { icon: '🔄' });
  lab.group('', [['down', '↓ ' + lab.str('down')], ['across', '→ ' + lab.str('across')]], dir, (k) => { dir = k; at = -1; running = false; });
  lab.slider(lab.str('speed'), .4, 3, .1, speed, (v) => { speed = v; });
  lab.onKey((e) => { if (e.key === ' ' || e.key === 'Enter') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); if (cam.ready) go(); } });
  lab.loop((dt) => frame(dt));
}
