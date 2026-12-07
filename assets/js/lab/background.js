// Background swap: separate you from the background (MediaPipe selfie segmentation) and blur or replace it.
export default function background(lab) {
  const cam = lab.camera();
  const { c, g } = lab.canvas(640, 480, { label: lab.str('blur') });
  const mask = document.createElement('canvas'), mg = mask.getContext('2d');
  const person = document.createElement('canvas'), ppg = person.getContext('2d');
  const tiny = document.createElement('canvas'), tg = tiny.getContext('2d');
  let W = 640, H = 480, seg = null, loading = false, mode = 'blur', color = '#3d8bff', grad = 0, photo = null, last = 0, mImg = null;
  const GRADS = [['#ff5b2e', '#ffc83d'], ['#3d8bff', '#a259ff'], ['#1f9d6a', '#9bd34f'], ['#16151d', '#3b2f6b'], ['#ff6fb5', '#18c1c9']];
  function fit() {
    const vw = cam.video.videoWidth || 640, vh = cam.video.videoHeight || 480, s = Math.min(1, 960 / Math.max(vw, vh)), w = Math.round(vw * s), h = Math.round(vh * s);
    if (w !== W || h !== H) { W = w; H = h; c.width = W; c.height = H; c.style.aspectRatio = W + ' / ' + H; person.width = W; person.height = H; }
  }
  async function load() { if (seg || loading) return; loading = true; seg = await lab.model('ImageSegmenter', { file: 'selfie_segmenter.tflite', extra: { outputConfidenceMasks: true, outputCategoryMask: false } }); }
  function updateMask(now) {
    if (!seg || now - last < 40 || !cam.video.videoWidth || cam.video.readyState < 2) return; last = now;
    try { seg.segmentForVideo(cam.video, now, (r) => {
      const m = r.confidenceMasks && r.confidenceMasks[0]; if (!m) return;
      const mw = m.width, mh = m.height, a = m.getAsFloat32Array();
      if (mask.width !== mw || mask.height !== mh) { mask.width = mw; mask.height = mh; mImg = mg.createImageData(mw, mh); }
      const d = mImg.data; for (let i = 0; i < a.length; i++) { const v = a[i]; d[i * 4 + 3] = v < .25 ? 0 : v > .75 ? 255 : (v - .25) * 510; }
      mg.putImageData(mImg, 0, 0); r.close && r.close();
    }); } catch (e) { /* frame skipped (for example while switching cameras) */ }
  }
  function drawBg() {
    if (mode === 'blur') { const tw = Math.max(16, Math.round(W / 14)), th = Math.max(12, Math.round(H / 14)); if (tiny.width !== tw) { tiny.width = tw; tiny.height = th; } tg.drawImage(cam.video, 0, 0, tw, th); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(tiny, 0, 0, W, H); }
    else if (mode === 'solid') { g.fillStyle = color; g.fillRect(0, 0, W, H); }
    else if (mode === 'gradient') { const [a, b] = GRADS[grad], gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    else if (mode === 'photo' && photo) { const s = Math.max(W / photo.width, H / photo.height), pw = photo.width * s, ph = photo.height * s; g.save(); if (cam.facing === 'user') { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(photo, (W - pw) / 2, (H - ph) / 2, pw, ph); g.restore(); }
    else g.drawImage(cam.video, 0, 0, W, H);
  }
  function frame(now) {
    if (!cam.ready) return; fit(); updateMask(now);
    if (!seg || !mImg || mode === 'none') { g.drawImage(cam.video, 0, 0, W, H); return; }
    drawBg();
    ppg.globalCompositeOperation = 'copy'; ppg.drawImage(cam.video, 0, 0, W, H);
    ppg.globalCompositeOperation = 'destination-in'; ppg.filter = 'blur(2px)'; ppg.drawImage(mask, 0, 0, W, H); ppg.filter = 'none';
    g.drawImage(person, 0, 0);
  }
  const pick = document.createElement('input'); pick.type = 'file'; pick.accept = 'image/*'; pick.hidden = true; lab.stage.append(pick);
  pick.addEventListener('change', () => { const f = pick.files[0]; if (!f) return; const img = new Image(); img.onload = () => { photo = img; mode = 'photo'; modes.set('photo'); }; img.src = URL.createObjectURL(f); });
  const modes = lab.group('', [['blur', lab.str('blur')], ['solid', lab.str('solid')], ['gradient', lab.str('gradient')], ['photo', lab.str('myPhoto')], ['none', lab.str('none')]], mode, (k) => { mode = k; if (k === 'photo' && !photo) pick.click(); sw.hidden = k !== 'solid'; gr.el.hidden = k !== 'gradient'; });
  const sw = lab.swatches(lab.str('colour'), [['#3d8bff', 'Blue'], ['#2bd38a', 'Green'], ['#ff5b2e', 'Orange'], ['#ffffff', 'White'], ['#16151d', 'Black'], ['#ffc83d', 'Yellow']], color, (k) => { color = k; }); sw.hidden = true;
  const gr = lab.group(lab.str('gradient'), GRADS.map((_, i) => [String(i), ['🔥', '🌌', '🌿', '🌙', '🍬'][i]]), '0', (k) => { grad = +k; }); gr.el.hidden = true;
  lab.button(lab.str('photo'), () => lab.savePNG(c, 'background', cam.facing === 'user'), { primary: true, icon: '📸' });
  lab.button(lab.str('pickPhoto'), () => pick.click(), { icon: '🖼️' });
  lab.button(lab.str('flip'), () => cam.flip(), { icon: '🔄' });
  cam.onStart = load;
  lab.loop((dt, now) => frame(now));
}
