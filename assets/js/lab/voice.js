// Voice changer: live voice effects with Web Audio, a live picture of your voice, and recording to a clip you can save.
export default function voice(lab) {
  const mic = lab.microphone();
  const { c, g } = lab.canvas(960, 400, { label: lab.str('record') });
  let A, src, pitchNode, inGain, outGain, analyser, monitorGain, recDest, chain = [], effect = 'robot', listening = false, rec = null, chunks = [], recT = 0;
  const VOICES = [['normal', '🙂'], ['robot', '🤖'], ['chipmunk', '🐿️'], ['giant', '🧌'], ['cave', '🕳️'], ['alien', '👽'], ['radio', '📻']];

  function impulse(sec, decay) { const n = A.sampleRate * sec, b = A.createBuffer(2, n, A.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; }
  function curve(k) { const n = 2048, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; cv[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return cv; }
  function build() {
    chain.forEach((n) => { try { n.disconnect(); } catch (e) {} }); chain = [];
    try { inGain.disconnect(); } catch (e) {} try { pitchNode && pitchNode.disconnect(); } catch (e) {}
    let node = inGain; const add = (n) => { node.connect(n); chain.push(n); node = n; return n; };
    const pitch = { chipmunk: 1.7, giant: .62, alien: 1.35 }[effect];
    if (pitch && pitchNode) { pitchNode.parameters.get('pitch').setValueAtTime(pitch, A.currentTime); node.connect(pitchNode); node = pitchNode; }
    if (effect === 'robot') {
      const ring = A.createGain(); ring.gain.value = 0; const osc = A.createOscillator(); osc.frequency.value = 55; osc.connect(ring.gain); osc.start(); chain.push(osc);
      add(ring); const sh = A.createWaveShaper(); sh.curve = curve(6); add(sh); const d = A.createDelay(); d.delayTime.value = .012; const fb = A.createGain(); fb.gain.value = .45; add(d); d.connect(fb); fb.connect(d); chain.push(fb);
    } else if (effect === 'cave') {
      const cv = A.createConvolver(); cv.buffer = impulse(3.2, 2.2); const dry = A.createGain(); dry.gain.value = .6; const wet = A.createGain(); wet.gain.value = .9; const mix = A.createGain();
      node.connect(dry); node.connect(cv); cv.connect(wet); dry.connect(mix); wet.connect(mix); chain.push(cv, dry, wet, mix); node = mix;
    } else if (effect === 'alien') {
      const ring = A.createGain(); ring.gain.value = .5; const osc = A.createOscillator(); osc.frequency.value = 8; const og = A.createGain(); og.gain.value = .5; osc.connect(og); og.connect(ring.gain); osc.start(); chain.push(osc, og); add(ring);
      const d = A.createDelay(); d.delayTime.value = .09; const fb = A.createGain(); fb.gain.value = .35; add(d); d.connect(fb); fb.connect(d); chain.push(fb);
    } else if (effect === 'radio') {
      const hp = A.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 600; add(hp); const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3000; add(lp);
      const sh = A.createWaveShaper(); sh.curve = curve(14); add(sh); const gn = A.createGain(); gn.gain.value = .6; add(gn);
    } else if (effect === 'giant') { const lp = A.createBiquadFilter(); lp.type = 'lowshelf'; lp.frequency.value = 220; lp.gain.value = 6; add(lp); }
    node.connect(outGain);
  }
  async function start() {
    A = mic.ctx; src = mic.source; inGain = A.createGain(); outGain = A.createGain(); analyser = A.createAnalyser(); analyser.fftSize = 2048; monitorGain = A.createGain(); monitorGain.gain.value = 0;
    try { await A.audioWorklet.addModule('/assets/js/lab/voice-worklet.js' + new URL(import.meta.url).search); pitchNode = new AudioWorkletNode(A, 'agints-pitch'); } catch (e) { pitchNode = null; }
    recDest = A.createMediaStreamDestination();
    src.connect(inGain); outGain.connect(analyser); outGain.connect(monitorGain); monitorGain.connect(A.destination); outGain.connect(recDest);
    build(); lab.msg(lab.str('headphones'));
  }
  function record() {
    if (!recDest) return;
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    if (!window.MediaRecorder) { lab.msg(lab.str('noMedia')); return; }
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    rec = new MediaRecorder(recDest.stream, type ? { mimeType: type } : undefined); chunks = []; recT = performance.now();
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => { const b = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); const ext = /mp4/.test(b.type) ? 'm4a' : /ogg/.test(b.type) ? 'ogg' : 'webm'; lab.keep(b, 'agints-voice-' + effect + '-' + Date.now() + '.' + ext, 'audio'); recBtn.textContent = '⏺ ' + lab.str('record'); recBtn.classList.remove('coral'); };
    rec.start(); recBtn.textContent = '⏹ ' + lab.str('recording'); recBtn.classList.add('coral');
  }
  const data = new Uint8Array(1024), freq = new Uint8Array(512);
  function draw() {
    const dark = lab.isDark(), W = c.width, H = c.height;
    g.fillStyle = dark ? '#121019' : '#fffaf0'; g.fillRect(0, 0, W, H);
    if (!analyser) { g.fillStyle = dark ? '#5a576a' : '#b9b2a3'; g.font = '600 26px Inter,sans-serif'; g.textAlign = 'center'; g.fillText('🎙️', W / 2, H / 2); return; }
    analyser.getByteFrequencyData(freq); analyser.getByteTimeDomainData(data);
    const bars = 64, bw = W / bars;
    for (let i = 0; i < bars; i++) { const v = freq[Math.floor(Math.pow(i / bars, 1.8) * 400)] / 255, h = v * H * .8; g.fillStyle = `hsl(${12 + i * 4},90%,${dark ? 60 : 52}%)`; g.beginPath(); g.roundRect(i * bw + 2, H - h - 6, bw - 4, h, 4); g.fill(); }
    g.strokeStyle = dark ? '#f2eee7' : '#16151d'; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i < data.length; i++) { const x = i / data.length * W, y = H / 2 + (data[i] - 128) / 128 * H * .4; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    if (rec && rec.state === 'recording') { g.fillStyle = '#e5372b'; g.beginPath(); g.arc(28, 28, 10, 0, 7); g.fill(); g.font = '700 18px Inter,sans-serif'; g.textAlign = 'left'; g.fillText(((performance.now() - recT) / 1000).toFixed(1) + 's', 46, 34); }
  }
  lab.group('', VOICES.map(([k, e]) => [k, e + ' ' + lab.str(k)]), effect, (k) => { effect = k; if (A) build(); });
  const recBtn = lab.button('⏺ ' + lab.str('record'), record, { primary: false });
  const lisBtn = lab.button('🎧 ✕', () => { listening = !listening; if (monitorGain) monitorGain.gain.setTargetAtTime(listening ? 1 : 0, A.currentTime, .05); lisBtn.textContent = '🎧 ' + (listening ? '✓' : '✕'); lisBtn.setAttribute('aria-pressed', listening ? 'true' : 'false'); });
  lisBtn.setAttribute('aria-pressed', 'false');
  lab.onKey((e) => { if ((e.key === 'r' || e.key === 'R') && A) record(); });
  mic.onStart = start;
  lab.loop(draw);
}
