// Audio and video tools. Decoding, editing and recording all happen in the browser.
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 0) => (!isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const size = (n) => n < 1048576 ? fmt(n / 1024, 1) + ' KB' : fmt(n / 1048576, 2) + ' MB';
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const clock = (t) => { t = Math.max(0, t); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + s.toFixed(1).padStart(4, '0'); };
const secs = (s) => { s = String(s ?? '').trim(); if (!s) return NaN; const p = s.split(':').map(Number); return p.some(isNaN) ? NaN : p.reduce((a, b) => a * 60 + b, 0); };
const stem = (f) => (f && f.name ? f.name.replace(/\.[^.]+$/, '') : 'audio');
let urls = [];
const url = (b) => { const u = URL.createObjectURL(b); urls.push(u); return u; };
const reset = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
const need = (f, T, m) => f ? null : { html: mk('p', 'muted', T(m || 'Choose a file, or drop it here.')), text: '' };
let AC = null; const ctx = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
const cache = new WeakMap();
async function decode(file, T) {
  if (cache.has(file)) return cache.get(file);
  let buf; try { buf = await ctx().decodeAudioData(await file.arrayBuffer()); } catch (e) { throw new Error(T('Your browser cannot read the sound in this file. Try MP3, M4A, WAV, OGG or MP4.')); }
  cache.set(file, buf); return buf;
}
const newBuf = (ch, len, rate) => new AudioBuffer({ numberOfChannels: ch, length: Math.max(1, Math.round(len)), sampleRate: rate });
// 16-bit PCM WAV
function wav(b) {
  const ch = b.numberOfChannels, n = b.length, data = new DataView(new ArrayBuffer(44 + n * ch * 2)), w = (o, s) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true); data.setUint32(24, b.sampleRate, true); data.setUint32(28, b.sampleRate * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true); w(36, 'data'); data.setUint32(40, n * ch * 2, true);
  const cs = [...Array(ch)].map((_, i) => b.getChannelData(i)); let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, cs[c][i])); data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7FFF, true); o += 2; }
  return new Blob([data], { type: 'audio/wav' });
}
function out(b, name, T, extra) {
  reset(); const blob = wav(b), box = mk('div', 'kit-media'), au = mk('audio'); au.controls = true; au.src = url(blob); au.preload = 'metadata';
  box.append(au, mk('p', 'small muted', clock(b.duration) + ' · ' + fmt(b.sampleRate) + ' Hz · ' + (b.numberOfChannels > 1 ? T('stereo') : T('mono')) + ' · WAV · ' + size(blob.size)));
  return { html: box, text: '', blob, name: name + '.wav', note: (extra ? extra + ' ' : '') + T('Press Download to save it.') };
}
const peakOf = (b) => { let p = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > p) p = v; } } return p; };
const dB = (v) => v > 0 ? 20 * Math.log10(v) : -Infinity;
const map = (b, fn) => { const o = newBuf(b.numberOfChannels, b.length, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), d = o.getChannelData(c); for (let i = 0; i < s.length; i++) d[i] = fn(s[i], i, c); } return o; };
const slice = (b, a, z) => { const o = newBuf(b.numberOfChannels, z - a, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) o.getChannelData(c).set(b.getChannelData(c).subarray(a, z)); return o; };
async function resample(b, rate, ch) {
  const len = Math.ceil(b.duration * rate), oc = new OfflineAudioContext(ch || b.numberOfChannels, len, rate), src = oc.createBufferSource(); src.buffer = b; src.connect(oc.destination); src.start(); return oc.startRendering();
}
// Video helpers
async function openVideo(file, T) {
  const v = mk('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url(file);
  await new Promise((ok, no) => { v.onloadedmetadata = ok; v.onerror = () => no(new Error(T('Your browser cannot play this video. Try MP4 or WebM.'))); });
  if (!isFinite(v.duration)) { v.currentTime = 1e9; await new Promise(r => v.ontimeupdate = r); v.ontimeupdate = null; }
  return v;
}
const seek = (v, t) => new Promise(r => { const done = () => { v.removeEventListener('seeked', done); requestAnimationFrame(() => r()); }; v.addEventListener('seeked', done); v.currentTime = Math.min(Math.max(0, t), Math.max(0, v.duration - 0.05)); });
const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
const pickMime = (list) => list.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
// Live voice meter: rainbow frequency bars, a white wave line and a red recording dot with the time.
function meter(an, since) {
  const wrap = mk('div', 'kit-meter'), c = mk('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Live sound level'); wrap.append(c);
  const g = c.getContext('2d'), freq = new Uint8Array(an.frequencyBinCount), wave = new Uint8Array(an.fftSize);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = () => {
    if (!c.isConnected) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(200, c.clientWidth), H = Math.max(120, c.clientHeight);
    if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#121119'; g.fillRect(0, 0, W, H);
    an.getByteFrequencyData(freq); an.getByteTimeDomainData(wave);
    const N = W < 500 ? 32 : 64, gap = W < 500 ? 3 : 4, bw = (W - 16 - gap * (N - 1)) / N, base = H - 10, top = 40;
    // bars: log-spaced bands from about 60 Hz up to about 12 kHz
    const nyq = an.context.sampleRate / 2, bin = (hz) => Math.min(freq.length - 1, Math.round(hz / nyq * freq.length));
    for (let i = 0; i < N; i++) {
      const a = bin(60 * Math.pow(200, i / N)), b = Math.max(a + 1, bin(60 * Math.pow(200, (i + 1) / N)));
      let v = 0; for (let k = a; k < b; k++) v = Math.max(v, freq[k]);
      const h = Math.max(4, (v / 255) * (base - top)), x = 8 + i * (bw + gap);
      g.fillStyle = `hsl(${Math.round(15 + (i / N) * 250)},90%,58%)`;
      g.beginPath(); g.roundRect ? g.roundRect(x, base - h, bw, h, Math.min(4, bw / 2)) : g.rect(x, base - h, bw, h); g.fill();
    }
    // wave line
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath();
    const mid = (top + base) / 2, amp = (base - top) / 2 * .95, step = Math.max(1, Math.floor(wave.length / W));
    for (let x = 0, k = 0; x <= W; x++, k += step) { const v = (wave[Math.min(k, wave.length - 1)] - 128) / 128, y = mid - Math.max(-1, Math.min(1, v)) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    // red dot and time
    const t = (Date.now() - since()) / 1000, on = reduce || Math.floor(t * 2) % 2 === 0;
    g.fillStyle = on ? '#ff3b30' : 'rgba(255,59,48,.35)'; g.beginPath(); g.arc(22, 22, 8, 0, 7); g.fill();
    g.fillStyle = '#ff5a4f'; g.font = '700 15px Inter, system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText(t.toFixed(1) + 's', 38, 23);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return wrap;
}
// One recorder at a time; the screen is rebuilt from this state.
const rec = { stream: null, mr: null, chunks: [], start: 0, blob: null, kind: '', timer: 0, err: '' };
function stopAll() { if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); if (rec.stream) rec.stream.getTracks().forEach(t => t.stop()); rec.stream = null; clearInterval(rec.timer); }
function recorderUI(kind, T, getStream, ext) {
  if (rec.kind !== kind) { stopAll(); rec.blob = null; rec.err = ''; rec.kind = kind; }
  const box = mk('div', 'kit-media kit-rec'), live = rec.mr && rec.mr.state === 'recording', btn = mk('button', 'btn coral', live ? '■ ' + T('Stop') : '● ' + T('Start recording')), time = mk('span', 'kit-rec-time', live ? clock((Date.now() - rec.start) / 1000) : '');
  btn.type = 'button';
  const row = mk('div', 'kit-bar'); row.append(btn, time); box.append(row);
  if (kind === 'voice' && live && rec.an) box.append(meter(rec.an, () => rec.start));
  if (kind !== 'voice' && live && rec.stream) { const pv = mk('video'); pv.muted = true; pv.autoplay = true; pv.playsInline = true; pv.srcObject = rec.stream; box.append(pv); }
  if (rec.err) box.append(mk('p', 'kit-err', rec.err));
  if (rec.blob && !live) {
    const u = url(rec.blob), m = mk(kind === 'voice' ? 'audio' : 'video'); m.controls = true; m.src = u;
    const a = mk('a', 'btn', T('Download')); a.href = u; a.download = kind + '-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.' + ext(rec.blob.type); a.dataset.counted = '1';
    box.append(m, mk('p', 'small muted', size(rec.blob.size)), a);
  }
  btn.onclick = async () => {
    if (rec.mr && rec.mr.state === 'recording') { rec.mr.stop(); return; }
    rec.err = ''; rec.blob = null;
    try { rec.stream = await getStream(); } catch (e) { rec.err = e && e.name === 'NotAllowedError' ? T('Permission was not given. Allow access in your browser and try again.') : T('Could not start recording on this device.'); box.replaceWith(recorderUI(kind, T, getStream, ext)); return; }
    const mime = kind === 'voice' ? pickMime(['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']) : pickMime(['video/mp4;codecs=avc1,mp4a', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']);
    rec.chunks = []; rec.mr = new MediaRecorder(rec.stream, mime ? { mimeType: mime } : undefined);
    rec.mr.ondataavailable = (e) => { if (e.data.size) rec.chunks.push(e.data); };
    rec.mr.onstop = () => { try { rec.src && rec.src.disconnect(); } catch (e) {} rec.src = rec.an = null; rec.blob = new Blob(rec.chunks, { type: rec.mr.mimeType || mime || 'video/webm' }); if (rec.stream) rec.stream.getTracks().forEach(t => t.stop()); rec.stream = null; clearInterval(rec.timer); const cur = document.querySelector('.kit-rec'); if (cur) cur.replaceWith(recorderUI(kind, T, getStream, ext)); };
    rec.stream.getTracks().forEach(t => t.addEventListener('ended', () => { if (rec.mr && rec.mr.state === 'recording') rec.mr.stop(); }));
    if (kind === 'voice') { try { const ac = ctx(); if (ac.state === 'suspended') await ac.resume(); rec.src = ac.createMediaStreamSource(rec.stream); rec.an = ac.createAnalyser(); rec.an.fftSize = 2048; rec.an.smoothingTimeConstant = .75; rec.src.connect(rec.an); } catch (e) { rec.an = null; } }
    rec.mr.start(1000); rec.start = Date.now();
    rec.timer = setInterval(() => { const t = document.querySelector('.kit-rec-time'); if (t) t.textContent = clock((Date.now() - rec.start) / 1000); }, 250);
    box.replaceWith(recorderUI(kind, T, getStream, ext));
  };
  return box;
}
const extFor = (t) => /mp4/.test(t) ? (/audio/.test(t) ? 'm4a' : 'mp4') : /ogg/.test(t) ? 'ogg' : 'webm';

export default {
  async trim(_, o, T) {
    const n = need(o.file, T); if (n) return n; const b = await decode(o.file, T);
    const a = Math.max(0, secs(o.from) || 0), z = Math.min(b.duration, isNaN(secs(o.to)) ? b.duration : secs(o.to)); if (!(z > a)) return { error: T('The end must be after the start.') };
    const r = slice(b, Math.floor(a * b.sampleRate), Math.floor(z * b.sampleRate)), fi = Math.max(0, Number(o.fin) || 0) * r.sampleRate, fo = Math.max(0, Number(o.fout) || 0) * r.sampleRate, L = r.length;
    if (fi || fo) for (let c = 0; c < r.numberOfChannels; c++) { const d = r.getChannelData(c); for (let i = 0; i < L; i++) { let g = 1; if (fi && i < fi) g = i / fi; if (fo && i > L - fo) g = Math.min(g, (L - i) / fo); d[i] *= g; } }
    return out(r, stem(o.file) + '-trimmed', T, clock(a) + ' → ' + clock(z) + '.');
  },
  async convert(_, o, T) {
    const n = need(o.file, T); if (n) return n; let b = await decode(o.file, T);
    const rate = o.rate === 'keep' ? b.sampleRate : Number(o.rate), ch = o.mono ? 1 : b.numberOfChannels;
    if (rate !== b.sampleRate || ch !== b.numberOfChannels) b = await resample(b, rate, ch);
    return out(b, stem(o.file), T);
  },
  async volume(_, o, T) {
    const n = need(o.file, T); if (n) return n; const b = await decode(o.file, T), p = peakOf(b), d = Number(o.db) || 0;
    if (!p) return { error: T('This file is completely silent.') };
    const g = o.mode === 'norm' ? Math.pow(10, Math.min(0, d) / 20) / p : Math.pow(10, d / 20);
    const r = map(b, (v) => v * g), np = p * g;
    return out(r, stem(o.file) + '-volume', T, T('Peak') + ': ' + fmt(dB(p), 1) + ' dB → ' + fmt(dB(np), 1) + ' dB.' + (np > 1 ? ' ' + T('Some peaks are now cut off (clipped). Try a smaller change.') : ''));
  },
  async speed(_, o, T) {
    const n = need(o.file, T); if (n) return n; const b = await decode(o.file, T), rate = Number(o.rate) || 1;
    const oc = new OfflineAudioContext(b.numberOfChannels, Math.ceil(b.length / rate), b.sampleRate), s = oc.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(oc.destination); s.start();
    return out(await oc.startRendering(), stem(o.file) + '-' + rate + 'x', T);
  },
  async reverse(_, o, T) {
    const n = need(o.file, T); if (n) return n; const b = await decode(o.file, T), L = b.length;
    return out(map(b, (v, i, c) => b.getChannelData(c)[L - 1 - i]), stem(o.file) + '-reversed', T);
  },
  async merge(_, o, T) {
    const fs = o.files; if (!fs || !fs.length) return need(null, T, 'Choose files, or drop them here.');
    const bs = []; for (const f of fs) bs.push(await decode(f, T));
    const rate = bs[0].sampleRate, ch = Math.max(...bs.map(b => b.numberOfChannels)), list = [];
    for (const b of bs) list.push(b.sampleRate === rate && b.numberOfChannels === ch ? b : await resample(b, rate, ch));
    const gap = Math.max(0, Number(o.gap) || 0) * rate, total = list.reduce((a, b) => a + b.length, 0) + gap * (list.length - 1), r = newBuf(ch, total, rate);
    let pos = 0; list.forEach(b => { for (let c = 0; c < ch; c++) r.getChannelData(c).set(b.getChannelData(Math.min(c, b.numberOfChannels - 1)), pos); pos += b.length + gap; });
    return out(r, 'merged', T, fmt(fs.length) + ' ' + T('clips joined.'));
  },
  async silence(_, o, T) {
    const n = need(o.file, T); if (n) return n; const b = await decode(o.file, T), th = Math.pow(10, (Number(o.th) || -45) / 20), keep = Math.max(0, Number(o.keep) || 0) * b.sampleRate;
    const loud = (i) => { for (let c = 0; c < b.numberOfChannels; c++) if (Math.abs(b.getChannelData(c)[i]) > th) return true; return false; };
    let a = 0; while (a < b.length && !loud(a)) a++; let z = b.length - 1; while (z > a && !loud(z)) z--;
    if (a >= b.length) return { error: T('The whole file is below the silence level.') };
    a = Math.max(0, a - keep); z = Math.min(b.length, z + 1 + keep);
    return out(slice(b, a, z), stem(o.file) + '-trimmed', T, T('Removed') + ' ' + fmt(a / b.sampleRate, 2) + ' s + ' + fmt((b.length - z) / b.sampleRate, 2) + ' s.');
  },
  async mono(_, o, T) {
    const n = need(o.file, T); if (n) return n; const b = await decode(o.file, T);
    if (b.numberOfChannels < 2) return { error: T('This file is already mono.') };
    const L = b.getChannelData(0), R = b.getChannelData(1);
    if (o.how === 'swap') { const r = newBuf(2, b.length, b.sampleRate); r.getChannelData(0).set(R); r.getChannelData(1).set(L); return out(r, stem(o.file) + '-swapped', T); }
    const r = newBuf(1, b.length, b.sampleRate), d = r.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = o.how === 'l' ? L[i] : o.how === 'r' ? R[i] : (L[i] + R[i]) / 2;
    return out(r, stem(o.file) + '-mono', T);
  },
  async info(_, o, T) {
    if (!o.file) return { stats: [], note: T('Choose a file, or drop it here.') };
    const b = await decode(o.file, T); let sum = 0, cnt = 0; const p = peakOf(b);
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i += 4) { sum += d[i] * d[i]; cnt++; } }
    const rms = Math.sqrt(sum / Math.max(1, cnt));
    return { stats: [[T('Length'), clock(b.duration)], [T('Sample rate'), fmt(b.sampleRate) + ' Hz'], [T('Channels'), b.numberOfChannels > 1 ? T('stereo') + ' (' + b.numberOfChannels + ')' : T('mono')], [T('Peak'), fmt(dB(p), 1) + ' dBFS'], [T('Average loudness (RMS)'), fmt(dB(rms), 1) + ' dBFS'], [T('File size'), size(o.file.size)], [T('Average bitrate'), fmt(o.file.size * 8 / b.duration / 1000) + ' kbps']], note: T('The sample rate shown is what your browser decoded, which can differ from the file.') };
  },
  async wave(_, o, T) {
    const n = need(o.file, T); if (n) return n; const b = await decode(o.file, T);
    const W = Math.max(100, Math.min(6000, Number(o.w) || 1600)), H = Math.max(40, Math.min(3000, Number(o.h) || 400)), c = mk('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    if (!o.clear) { x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, W, H); }
    x.fillStyle = x.strokeStyle = o.color || '#ff5a36';
    const step = o.style === 'bars' ? 6 : 1, cols = Math.floor(W / step), per = b.length / cols, chs = [...Array(b.numberOfChannels)].map((_, i) => b.getChannelData(i)), mid = H / 2, peaks = [];
    for (let i = 0; i < cols; i++) { let m = 0; const s = Math.floor(i * per), e = Math.floor((i + 1) * per); for (let j = s; j < e; j += Math.max(1, Math.floor((e - s) / 200))) for (const d of chs) { const v = Math.abs(d[j]); if (v > m) m = v; } peaks.push(m); }
    const top = Math.max(...peaks) || 1;
    if (o.style === 'bars') peaks.forEach((p, i) => { const h = Math.max(2, p / top * (H - 4)); x.beginPath(); x.roundRect ? x.roundRect(i * step, mid - h / 2, step - 2, h, 2) : x.rect(i * step, mid - h / 2, step - 2, h); x.fill(); });
    else if (o.style === 'line') { x.beginPath(); x.moveTo(0, mid); peaks.forEach((p, i) => x.lineTo(i, mid - p / top * (mid - 2))); for (let i = peaks.length - 1; i >= 0; i--) x.lineTo(i, mid + peaks[i] / top * (mid - 2)); x.closePath(); x.fill(); }
    else { x.lineWidth = 1; peaks.forEach((p, i) => { x.beginPath(); x.moveTo(i + .5, mid - p / top * (mid - 2)); x.lineTo(i + .5, mid + p / top * (mid - 2)); x.stroke(); }); }
    reset(); const blob = await toBlob(c, 'image/png'), fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); im.alt = ''; fig.append(im);
    return { html: fig, text: '', blob, name: stem(o.file) + '-waveform.png', note: W + ' × ' + H + ' px · ' + T('Press Download to save it.') };
  },
  async tone(_, o, T) {
    const hz = Math.max(1, Math.min(22000, Number(o.hz) || 440)), len = Math.max(0.1, Math.min(600, Number(o.secs) || 3)), vol = Math.max(0, Math.min(100, Number(o.vol) || 50)) / 100, rate = 44100;
    const oc = new OfflineAudioContext(1, Math.round(len * rate), rate), os = oc.createOscillator(), g = oc.createGain();
    os.type = o.wave; os.frequency.value = hz; g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(vol, 0.01); g.gain.setValueAtTime(vol, Math.max(0.01, len - 0.01)); g.gain.linearRampToValueAtTime(0, len);
    os.connect(g).connect(oc.destination); os.start(); return out(await oc.startRendering(), 'tone-' + hz + 'hz', T, T('Start with your volume low.'));
  },
  async noise(_, o, T) {
    const len = Math.max(1, Math.min(600, Number(o.secs) || 30)), vol = Math.max(0, Math.min(100, Number(o.vol) || 40)) / 100, rate = 44100, b = newBuf(2, len * rate, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        if (o.kind === 'white') d[i] = w * 0.5;
        else if (o.kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
        else { b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926; }
        d[i] *= vol; const f = Math.min(1, i / (rate * 0.5), (d.length - i) / (rate * 0.5)); d[i] *= f;
      }
    }
    return out(b, o.kind + '-noise', T, T('Start with your volume low.'));
  },
  voice(_, o, T) {
    if (!navigator.mediaDevices || !window.MediaRecorder) return { error: T('Your browser cannot record here. Try a recent Chrome, Edge, Firefox or Safari.') };
    return { html: recorderUI('voice', T, () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !!o.echo, noiseSuppression: !!o.echo, autoGainControl: !!o.echo } }), extFor), text: '' };
  },
  screen(_, o, T) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || !window.MediaRecorder) return { error: T('Screen recording needs a computer browser such as Chrome, Edge, Firefox or Safari. Most phones do not allow it.') };
    return { html: recorderUI('screen', T, async () => {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
      if (!o.mic) return s;
      const m = await navigator.mediaDevices.getUserMedia({ audio: true }), ac = ctx(), dest = ac.createMediaStreamDestination();
      if (s.getAudioTracks().length) ac.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(dest);
      ac.createMediaStreamSource(m).connect(dest);
      const all = new MediaStream([...s.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      s.getVideoTracks()[0].addEventListener('ended', () => { m.getTracks().forEach(t => t.stop()); s.getTracks().forEach(t => t.stop()); all.getTracks().forEach(t => t.stop()); if (rec.mr && rec.mr.state === 'recording') rec.mr.stop(); });
      return all;
    }, extFor), text: '', note: T('Your browser asks what to share. Press Stop, or stop sharing, to finish.') };
  },
  cam(_, o, T) {
    if (!navigator.mediaDevices || !window.MediaRecorder) return { error: T('Your browser cannot record here. Try a recent Chrome, Edge, Firefox or Safari.') };
    const h = Number(o.res) || 720;
    return { html: recorderUI('cam', T, () => navigator.mediaDevices.getUserMedia({ video: { height: { ideal: h }, width: { ideal: Math.round(h * 16 / 9) } }, audio: true }), extFor), text: '' };
  },
  async frame(_, o, T) {
    const n = need(o.file, T); if (n) return n; reset(); const v = await openVideo(o.file, T), t = isNaN(secs(o.at)) ? 0 : secs(o.at);
    await seek(v, t); const c = mk('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
    if (!c.width) return { error: T('This file has no picture.') };
    const jpg = o.fmt === 'jpg', blob = await toBlob(c, jpg ? 'image/jpeg' : 'image/png', 0.92), fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); im.alt = ''; fig.append(im, mk('figcaption', '', clock(v.currentTime) + ' / ' + clock(v.duration) + ' · ' + c.width + ' × ' + c.height + ' px'));
    return { html: fig, text: '', blob, name: stem(o.file) + '-' + clock(v.currentTime).replace(/[:.]/g, '-') + (jpg ? '.jpg' : '.png'), note: T('Press Download to save it.') };
  },
  async sheet(_, o, T) {
    const n = need(o.file, T); if (n) return n; reset(); const v = await openVideo(o.file, T);
    const cols = Math.max(1, Math.min(10, Number(o.cols) || 4)), rows = Math.max(1, Math.min(20, Number(o.rows) || 4)), fw = Math.max(80, Math.min(1280, Number(o.w) || 320)), fh = Math.round(fw * (v.videoHeight / v.videoWidth || 9 / 16)), gap = 6;
    const c = mk('canvas'); c.width = cols * fw + (cols + 1) * gap; c.height = rows * fh + (rows + 1) * gap; const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
    const total = cols * rows;
    for (let i = 0; i < total; i++) {
      const t = v.duration * (i + 0.5) / total; await seek(v, t); const px = gap + (i % cols) * (fw + gap), py = gap + Math.floor(i / cols) * (fh + gap); x.drawImage(v, px, py, fw, fh);
      if (o.stamp) { const s = clock(t).replace(/\.\d$/, ''); x.font = '600 ' + Math.max(11, Math.round(fw / 18)) + 'px system-ui,sans-serif'; const tw = x.measureText(s).width + 10; x.fillStyle = 'rgba(0,0,0,.65)'; x.fillRect(px + fw - tw - 4, py + fh - 22, tw, 18); x.fillStyle = '#fff'; x.fillText(s, px + fw - tw + 1, py + fh - 8); }
    }
    const blob = await toBlob(c, 'image/jpeg', 0.9), fig = mk('figure', 'kit-img'), im = mk('img'); im.src = url(blob); im.alt = ''; fig.append(im);
    return { html: fig, text: '', blob, name: stem(o.file) + '-sheet.jpg', note: c.width + ' × ' + c.height + ' px · ' + T('Press Download to save it.') };
  },
  async extract(_, o, T) {
    const n = need(o.file, T); if (n) return n; let b;
    try { b = await decode(o.file, T); } catch (e) { return { error: T('No sound could be read from this video. It may have no audio track, or your browser cannot decode it.') }; }
    return out(b, stem(o.file) + '-audio', T);
  },
  async vinfo(_, o, T) {
    if (!o.file) return { stats: [], note: T('Choose a file, or drop it here.') };
    reset(); const v = await openVideo(o.file, T), w = v.videoWidth, h = v.videoHeight, g = (a, b) => b ? g(b, a % b) : a, d = g(w, h) || 1;
    return { stats: [[T('Length'), clock(v.duration)], [T('Resolution'), w + ' × ' + h + ' px'], [T('Frame shape'), w && h ? (w / d) + ':' + (h / d) + (h > w ? ' · ' + T('vertical') : '') : '—'], [T('File size'), size(o.file.size)], [T('Average bitrate'), fmt(o.file.size * 8 / v.duration / 1000) + ' kbps'], [T('Type'), o.file.type || '—']] };
  },
};
