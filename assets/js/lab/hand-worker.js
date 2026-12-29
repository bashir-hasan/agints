// Hand tracking in the background (MediaPipe Hands), so drawing on the page never waits for it.
// In: {t:'init', opts} then {t:'f', bmp, ts}. Out: {t:'ready'}, {t:'r', bmp, ts, ms, hands, world} or {t:'fail'}. The picture goes back to the page, nothing is kept.
const MP = '/assets/vendor/mediapipe/';
let hands = null, last = 0;
async function init(opts) {
  const m = await import(MP + 'vision_bundle.mjs'), files = await m.FilesetResolver.forVisionTasks(MP + 'wasm');
  const make = (delegate) => m.HandLandmarker.createFromOptions(files, Object.assign({ baseOptions: { modelAssetPath: MP + 'hand_landmarker.task', delegate }, runningMode: 'VIDEO' }, opts));
  // The graphics chip is usually fastest, but not on every device. If it is slow, time the processor too and keep the quicker one.
  let gpu = null, ms = Infinity;
  try { hands = gpu = await make('GPU'); ms = warm(); } catch (e) { gpu = null; ms = Infinity; }
  if (ms > 28) {
    try { hands = await make('CPU'); const cpu = warm(); if (gpu && ms <= cpu) { hands.close(); hands = gpu; } else if (gpu) gpu.close(); } catch (e) { if (!gpu) throw e; hands = gpu; }
  }
}
// The first run is slow (it prepares the graphics card), so do it before the first real picture. Returns the time of a normal run.
function warm() {
  const c = new OffscreenCanvas(640, 360); c.getContext('2d').fillRect(0, 0, 640, 360); let best = Infinity;
  for (let i = 0; i < 4; i++) { const t = performance.now(); hands.detectForVideo(c, ++last); if (i) best = Math.min(best, performance.now() - t); }
  return best;
}
onmessage = async (e) => {
  const d = e.data;
  if (d.t === 'init') { try { await init(d.opts); postMessage({ t: 'ready' }); } catch (err) { postMessage({ t: 'fail', e: String(err) }); } return; }
  const t0 = performance.now(); let r = null;
  try { last = Math.max(last + 1, Math.round(d.ts)); r = hands.detectForVideo(d.bmp, last); } catch (err) { /* skip this picture */ }
  postMessage({ t: 'r', bmp: d.bmp, ts: d.ts, ms: performance.now() - t0, hands: r ? r.landmarks : [], world: r ? r.worldLandmarks : [] }, [d.bmp]);
};
