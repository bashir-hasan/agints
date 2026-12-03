// Camera magnifier and large print. The camera stream is shown on screen only; OCR (Tesseract) and speech run on the device.
(() => {
  const $ = (s) => document.querySelector(s);
  const view = $('[data-view]'), video = $('[data-video]'), frozen = $('[data-frozen]'), startbox = $('[data-startbox]');
  const zoom = $('[data-zoom]'), bFreeze = $('[data-freeze]'), bRead = $('[data-read]'), bTorch = $('[data-torch]'), bFilter = $('[data-filter]');
  const lp = $('[data-lp]'), lpt = $('[data-lptext]'), prog = $('[data-prog]'), bar = $('[data-bar]'), ptext = $('[data-ptext]');
  const V = '/assets/vendor/tesseract/';
  let stream = null, track = null, isFrozen = false, worker = null, size = 1.6, torchOn = false;
  const FILTERS = [['Normal', ''], ['High', 'grayscale(1) contrast(2.2)'], ['Inverted', 'grayscale(1) invert(1) contrast(1.8)']];
  let fi = 0;

  const media = () => isFrozen ? frozen : video;
  function applyZoom() {
    const z = +zoom.value; $('[data-zv]').textContent = z + '×';
    const caps = track && track.getCapabilities ? track.getCapabilities() : {};
    let css = z;
    if (!isFrozen && caps.zoom) { const hw = Math.min(z, caps.zoom.max); track.applyConstraints({ advanced: [{ zoom: hw }] }).catch(() => {}); css = z / hw; }
    [video, frozen].forEach(m => m.style.width = (css * 100) + '%');
    requestAnimationFrame(() => { view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2; view.scrollTop = (view.scrollHeight - view.clientHeight) / 2; });
  }
  zoom.addEventListener('input', applyZoom);
  bFilter.addEventListener('click', () => { fi = (fi + 1) % FILTERS.length; [video, frozen].forEach(m => m.style.filter = FILTERS[fi][1]); bFilter.textContent = '◐ Contrast: ' + FILTERS[fi][0]; bFilter.setAttribute('aria-pressed', String(fi > 0)); });

  async function start() {
    const note = $('[data-camnote]');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { note.textContent = 'This browser cannot use the camera here. Use a photo instead.'; return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      track = stream.getVideoTracks()[0]; video.srcObject = stream; await video.play();
      startbox.classList.add('hidden'); bFreeze.disabled = bRead.disabled = false; view.classList.add('on');
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      try { if (caps.focusMode && caps.focusMode.includes('continuous')) await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) {}
      bTorch.classList.toggle('hidden', !caps.torch);
      applyZoom();
    } catch (e) {
      note.textContent = e.name === 'NotAllowedError' ? 'Camera permission was refused. Allow the camera for this site in your browser settings, or use a photo.' : 'No camera could be started. Use a photo instead.';
    }
  }
  function stop() { if (stream) stream.getTracks().forEach(t => t.stop()); stream = track = null; }
  $('[data-start]').addEventListener('click', start);
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden && stream && !isFrozen) { stop(); startbox.classList.remove('hidden'); view.classList.remove('on'); } });

  function freezeFrom(src, w, h) {
    frozen.width = w; frozen.height = h; frozen.getContext('2d').drawImage(src, 0, 0, w, h);
    isFrozen = true; frozen.hidden = false; video.hidden = true; bFreeze.textContent = '▶ Live'; applyZoom();
  }
  bFreeze.addEventListener('click', () => {
    if (isFrozen) { if (!stream) { start(); } isFrozen = false; frozen.hidden = true; video.hidden = false; bFreeze.textContent = '⏸ Freeze'; applyZoom(); return; }
    freezeFrom(video, video.videoWidth, video.videoHeight);
  });
  bTorch.addEventListener('click', async () => { torchOn = !torchOn; try { await track.applyConstraints({ advanced: [{ torch: torchOn }] }); bTorch.setAttribute('aria-pressed', String(torchOn)); } catch (e) { torchOn = false; } });

  const pb = $('[data-photo]'), pi = pb.querySelector('input');
  pb.addEventListener('click', (e) => { if (e.target !== pi) pi.click(); });
  pi.addEventListener('change', async () => {
    const f = pi.files[0]; pi.value = ''; if (!f) return;
    try { const bmp = await createImageBitmap(f); startbox.classList.add('hidden'); view.classList.add('on'); freezeFrom(bmp, bmp.width, bmp.height); bRead.disabled = false; bFreeze.disabled = true; }
    catch (e) { $('[data-camnote]').textContent = 'That photo could not be opened.'; }
  });

  /* ---------- Large print ---------- */
  bRead.addEventListener('click', async () => {
    if (window.agintsAllow && !window.agintsAllow()) return;
    if (!isFrozen) freezeFrom(video, video.videoWidth, video.videoHeight);
    bRead.disabled = true; prog.classList.remove('hidden'); bar.style.width = '0%'; ptext.textContent = 'Getting the reader ready…';
    try {
      if (!worker) worker = await Tesseract.createWorker(['eng'], 1, { workerPath: V + 'worker.min.js', corePath: V + 'core/', langPath: V + 'lang', workerBlobURL: false,
        logger: (m) => { if (m.status === 'recognizing text') { bar.style.width = Math.round(m.progress * 100) + '%'; ptext.textContent = 'Reading the words… ' + Math.round(m.progress * 100) + '%'; } } });
      const { data } = await worker.recognize(frozen);
      const text = data.text.replace(/[ \t]+\n/g, '\n').trim();
      lpt.textContent = text || 'No words were found. Hold the phone steady, use the light, and try again closer.';
      $('[data-lpnote]').textContent = text && data.confidence < 60 ? 'Some words may be wrong. Check important numbers, like doses, against the label.' : '';
      lp.classList.remove('hidden'); lpt.style.fontSize = size + 'em'; lp.scrollIntoView({ behavior: 'smooth' }); lpt.focus({ preventScroll: true });
      ptext.textContent = 'Done.'; window.agintsUsed && window.agintsUsed();
    } catch (e) { ptext.textContent = 'Could not read the text. Try again.'; }
    bRead.disabled = false;
  });
  $('[data-bigger]').addEventListener('click', () => { size = Math.min(4, size + 0.3); lpt.style.fontSize = size + 'em'; });
  $('[data-smaller]').addEventListener('click', () => { size = Math.max(1, size - 0.3); lpt.style.fontSize = size + 'em'; });
  $('[data-scheme]').addEventListener('click', (e) => { const on = lp.classList.toggle('yb'); e.currentTarget.textContent = on ? 'Black on white' : 'Yellow on black'; });
  $('[data-speak]').addEventListener('click', () => {
    const s = window.speechSynthesis; if (!s) return;
    if (s.speaking) { s.cancel(); return; }
    const u = new SpeechSynthesisUtterance(lpt.textContent); u.rate = 0.9;
    const v = s.getVoices().find(x => x.localService && x.lang.startsWith('en')); if (v) u.voice = v;
    s.speak(u);
  });
})();
