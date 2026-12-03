// Transcribe: Whisper speech recognition running on your device. Audio and video never leave it.
import { ai, installed, loadMeter } from '/assets/js/ai.js';
import { dropzone, saveLink, kb } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), out = $('[data-result]'), run = $('[data-run]'), rec = $('[data-rec]');
const REPO = 'onnx-community/whisper-base';
let file = null, recorder = null, chunks = [], result = null;

installed(REPO).then(ok => { if (!ok) { $('[data-missing]').hidden = false; run.disabled = true; rec.disabled = true; } });
dropzone($('[data-pick]'), ([f]) => { if (!f) return; file = f; run.disabled = false; msg.textContent = `${f.name} · ${kb(f.size)}`; });

rec.addEventListener('click', async () => {
  if (recorder) { recorder.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); chunks = [];
    recorder = new MediaRecorder(stream); recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => { stream.getTracks().forEach(t => t.stop()); file = new File(chunks, 'recording.webm', { type: recorder.mimeType }); recorder = null; rec.textContent = 'Record from microphone'; rec.classList.remove('coral'); run.disabled = false; msg.textContent = 'Recording ready (' + kb(file.size) + '). Press Transcribe.'; };
    recorder.start(); rec.textContent = 'Stop recording'; rec.classList.add('coral'); msg.textContent = 'Recording… speak now.';
  } catch (e) { msg.textContent = 'The microphone is not available. Allow microphone access, or choose a file.'; }
});

async function decode(f) { // any audio or video the browser can play, as 16 kHz mono
  const buf = await f.arrayBuffer(), ctx = new AudioContext(), audio = await ctx.decodeAudioData(buf); ctx.close();
  const off = new OfflineAudioContext(1, Math.ceil(audio.duration * 16000), 16000), src = off.createBufferSource(); src.buffer = audio; src.connect(off.destination); src.start();
  return { data: (await off.startRendering()).getChannelData(0), seconds: audio.duration };
}
const ts = (s, sep) => { s = Math.max(0, s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = Math.floor(s % 60), ms = Math.round((s % 1) * 1000); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}${sep}${String(ms).padStart(3, '0')}`; };
const short = (s) => { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };

run.addEventListener('click', async () => {
  if (!file || !window.agintsAllow()) return;
  run.disabled = true; out.hidden = true; let t0 = Date.now(), timer = null;
  try {
    msg.textContent = 'Reading the audio…';
    const { data, seconds } = await decode(file);
    if (seconds > 3 * 3600) throw new Error('long');
    const meter = loadMeter(msg);
    result = await ai({ kind: 'asr', audio: data, language: $('[data-lang]').value || null }, (d) => {
      if (d.type === 'load') meter(d);
      if (d.type === 'ready') { t0 = Date.now(); timer = setInterval(() => { msg.textContent = `Transcribing ${short(seconds)} of audio on this device… ${Math.round((Date.now() - t0) / 1000)} s`; }, 500); }
    });
    clearInterval(timer);
    const list = $('[data-chunks]'); list.replaceChildren();
    for (const c of result.chunks || []) { const li = document.createElement('li'), t = document.createElement('span'), p = document.createElement('span'); t.className = 'small muted'; t.textContent = short(c.timestamp[0]); t.style.minWidth = '3.2em'; p.textContent = c.text.trim(); p.style.flex = '1'; li.append(t, p); list.append(li); }
    $('[data-text]').value = (result.text || '').trim();
    out.hidden = false; msg.textContent = `Done in ${Math.round((Date.now() - t0) / 1000)} s. Check names and numbers: automatic transcripts can make mistakes.`;
    window.agintsUsed && window.agintsUsed();
  } catch (e) { clearInterval(timer); msg.textContent = e.message === 'long' ? 'That recording is longer than 3 hours. Split it first.' : /decode|EncodingError|Unable/i.test(String(e)) ? 'This file could not be played as audio. Try MP3, WAV, M4A, OGG, WebM or MP4.' : 'Something went wrong: ' + e.message; }
  run.disabled = false;
});
const base = () => (file?.name || 'transcript').replace(/\.[^.]+$/, '');
$('[data-txt]').addEventListener('click', () => { const a = saveLink(new Blob([$('[data-text]').value], { type: 'text/plain' }), base() + '.txt'); document.body.append(a); a.click(); a.remove(); });
function subs(kind) {
  const cs = (result?.chunks || []).filter(c => c.text.trim()); const sep = kind === 'srt' ? ',' : '.';
  const body = cs.map((c, i) => (kind === 'srt' ? (i + 1) + '\n' : '') + ts(c.timestamp[0], sep) + ' --> ' + ts(c.timestamp[1] ?? c.timestamp[0] + 3, sep) + '\n' + c.text.trim()).join('\n\n');
  const a = saveLink(new Blob([(kind === 'vtt' ? 'WEBVTT\n\n' : '') + body + '\n'], { type: 'text/plain' }), base() + '.' + kind); document.body.append(a); a.click(); a.remove();
}
$('[data-srt]').addEventListener('click', () => subs('srt')); $('[data-vtt]').addEventListener('click', () => subs('vtt'));
$('[data-copy]').addEventListener('click', () => navigator.clipboard?.writeText($('[data-text]').value).then(() => { $('[data-copy]').textContent = 'Copied'; }));
