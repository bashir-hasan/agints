// Video compressor: Mediabunny reads the file and re-encodes it with the browser's WebCodecs (the device's own video
// hardware). Nothing is uploaded.
import { Input, Output, Conversion, BlobSource, BufferTarget, Mp4OutputFormat, ALL_FORMATS, getFirstEncodableVideoCodec, getFirstEncodableAudioCodec } from '/assets/vendor/mediabunny/mediabunny.min.mjs';

const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), info = $('[data-info]'), run = $('[data-run]'), cancel = $('[data-cancel]');
const out = $('[data-out]'), prog = $('[data-prog]'), bar = $('[data-bar]'), ptext = $('[data-ptext]');
let file = null, meta = null, conv = null;
const mb = (n) => (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
const tm = (s) => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const say = (t, cls = 'flash') => { out.innerHTML = ''; if (t) { const p = document.createElement('p'); p.className = cls; p.textContent = t; out.append(p); } };

if (!('VideoEncoder' in window)) { say('This browser cannot compress video on the device. Please use a recent Chrome, Edge or Safari (version 16.4 or newer).'); pick.classList.add('off'); }

async function take(f) {
  if (!f) return; say(''); file = null; run.disabled = true; info.classList.add('hidden');
  try {
    const inp = new Input({ source: new BlobSource(f), formats: ALL_FORMATS });
    const v = await inp.getPrimaryVideoTrack(); if (!v) throw new Error('novideo');
    const a = await inp.getPrimaryAudioTrack();
    meta = { dur: await inp.computeDuration(), w: v.displayWidth, h: v.displayHeight, audio: !!a, acodec: a ? a.codec : null, codec: await v.getCodecParameterString().catch(() => '') };
    file = f;
    info.textContent = `${f.name} · ${mb(f.size)} · ${meta.w}×${meta.h} · ${tm(meta.dur)}${meta.audio ? '' : ' · no sound'}`;
    info.classList.remove('hidden'); run.disabled = false;
  } catch (e) { say(e.message === 'novideo' ? 'No video track was found in that file.' : 'That file could not be read as a video.'); }
}

run.addEventListener('click', async () => {
  if (!file) return;
  if (window.agintsAllow && !window.agintsAllow()) return;
  say(''); run.disabled = true; cancel.classList.remove('hidden'); prog.classList.remove('hidden'); bar.style.width = '0%'; ptext.textContent = 'Starting…';
  const started = performance.now();
  try {
    const res = +$('[data-res]').value, target = $('[data-target]').value, mute = $('[data-mute]').checked || !meta.audio;
    // Fit within the chosen height (or width for portrait), keep even numbers for encoders
    const long = Math.max(meta.w, meta.h), short = Math.min(meta.w, meta.h), scale = res && short > res ? res / short : 1;
    const W = Math.round(meta.w * scale / 2) * 2, H = Math.round(meta.h * scale / 2) * 2;
    const vcodec = await getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1'], { width: W, height: H });
    if (!vcodec) throw new Error('This device cannot encode video in the browser.');
    // AAC sound is copied as it is (best compatibility); other sound is re-encoded.
    const copyAudio = !mute && meta.acodec === 'aac';
    const acodec = mute || copyAudio ? null : await getFirstEncodableAudioCodec(['aac', 'opus']);
    const audioBps = copyAudio ? 160000 : acodec ? 96000 : 0;
    let vbitrate;
    if (target === 'q') vbitrate = Math.round(W * H * 30 * 0.06); // roughly "clear" for phone footage
    else {
      const budget = +target * 1048576 * 8 * 0.94 / Math.max(1, meta.dur); // keep 6% for the container
      vbitrate = Math.floor(budget - audioBps);
      if (vbitrate < 150000) throw new Error(`This video is too long to fit in ${target} MB and still be watchable. Choose a bigger size or a shorter clip.`);
      vbitrate = Math.min(vbitrate, W * H * 30 * 0.15);
    }
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
    conv = await Conversion.init({
      input: new Input({ source: new BlobSource(file), formats: ALL_FORMATS }), output, showWarnings: false,
      video: { width: W, height: H, fit: 'contain', codec: vcodec, bitrate: Math.round(vbitrate), forceTranscode: true },
      audio: copyAudio ? {} : acodec ? { codec: acodec, bitrate: audioBps } : { discard: true },
    });
    if (!conv.isValid) throw new Error('This video uses a format the browser cannot decode here. Try Chrome or Edge.');
    conv.onProgress = (p) => { bar.style.width = (p * 100).toFixed(1) + '%'; const el = (performance.now() - started) / 1000; ptext.textContent = `${Math.round(p * 100)}%` + (p > 0.03 ? ` · about ${tm(el / p - el)} left` : ''); };
    await conv.execute();
    const blob = new Blob([output.target.buffer], { type: 'video/mp4' }), name = file.name.replace(/\.[^.]+$/, '') + '-small.mp4';
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.className = 'btn sm'; a.textContent = `Download ${name} (${mb(blob.size)})`;
    const p = document.createElement('p'); p.className = 'small okt';
    p.textContent = `${mb(file.size)} → ${mb(blob.size)} (${Math.max(0, Math.round(100 - blob.size / file.size * 100))}% smaller) in ${tm((performance.now() - started) / 1000)}.` + (blob.size >= file.size ? ' The original was already small; keep the original.' : '');
    const vid = document.createElement('video'); vid.controls = true; vid.src = a.href; vid.className = 'vprev'; vid.playsInline = true;
    out.innerHTML = ''; out.append(p, a, vid); a.click();
    ptext.textContent = 'Done.';
  } catch (e) {
    if (e && /cancel/i.test(e.name + e.message)) say('Stopped.', 'small muted');
    else say(e.message || 'Something went wrong while compressing.');
    prog.classList.add('hidden');
  }
  conv = null; run.disabled = false; cancel.classList.add('hidden');
});
cancel.addEventListener('click', () => conv && conv.cancel());

pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { take(input.files[0]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
