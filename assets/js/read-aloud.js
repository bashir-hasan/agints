// Read aloud: pdf.js pulls the text out of a PDF on this device; the browser's own speech engine reads it.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';

const $ = (s, el = document) => el.querySelector(s);
const synth = window.speechSynthesis;
const pick = $('[data-pick]'), input = $('input', pick), ta = $('[data-text]'), msg = $('[data-msg]');
const vsel = $('[data-voice]'), rate = $('[data-rate]'), reader = $('[data-reader]'), sentsEl = $('[data-sents]');
const bPlay = $('[data-play]'), bPause = $('[data-pause]'), bStop = $('[data-stop]'), vnote = $('[data-vnote]');
let sents = [], at = 0, playing = false, voices = [];
const note = (t) => { msg.innerHTML = ''; if (t) { const p = document.createElement('p'); p.className = 'flash'; p.textContent = t; msg.append(p); } };

/* ---------- Voices ---------- */
function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices().slice().sort((a, b) => (b.localService - a.localService) || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
  const keep = vsel.value; vsel.innerHTML = '';
  const lang = (navigator.language || 'en').slice(0, 2);
  voices.forEach((v, i) => { const o = document.createElement('option'); o.value = i; o.textContent = v.name + ' (' + v.lang + ')' + (v.localService ? '' : ' · online'); vsel.append(o); });
  const saved = localStorage.getItem('agints.voice');
  const best = voices.findIndex(v => v.name === saved);
  vsel.value = keep || (best >= 0 ? best : Math.max(0, voices.findIndex(v => v.localService && v.lang.startsWith(lang))));
  voiceNote();
}
function voiceNote() {
  const v = voices[vsel.value];
  vnote.textContent = !synth ? 'This browser cannot read aloud. Try Chrome, Edge, Safari or Firefox.'
    : !voices.length ? 'No voices found yet. On some phones, voices appear after you tap Read aloud once.'
    : v && !v.localService ? 'This is an online voice: the browser sends the text to the voice provider to speak it. Pick a voice without "online" to keep everything on your device.'
    : 'This voice runs on your device. Nothing is sent anywhere.';
}
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
vsel.addEventListener('change', () => { try { localStorage.setItem('agints.voice', voices[vsel.value]?.name || ''); } catch (e) {} voiceNote(); if (playing) restart(); });
rate.addEventListener('input', () => { $('[data-ratev]').textContent = (+rate.value).toFixed(1) + '×'; });
rate.addEventListener('change', () => { if (playing) restart(); });
$('[data-size]').addEventListener('change', (e) => reader.style.fontSize = e.target.value + 'em');

/* ---------- Text into sentences ---------- */
function split(text) {
  // Short lines without end punctuation are headings or list items: give them their own pause.
  const clean = text.replace(/\r/g, '').replace(/-\n(?=[a-z])/g, '').replace(/[ \t]+/g, ' ')
    .split('\n').map(l => l.trim()).filter(Boolean).map(l => l.length < 60 && !/[.!?:;,]$/.test(l) ? l + '.' : l).join('\n')
    .replace(/\n/g, ' ');
  let parts;
  try { parts = [...new Intl.Segmenter(undefined, { granularity: 'sentence' }).segment(clean)].map(s => s.segment); }
  catch (e) { parts = clean.match(/[^.!?\n]+[.!?]*\s*|\n+/g) || [clean]; }
  // Keep chunks short enough for every speech engine (some stop after ~200 characters)
  const out = [];
  parts.map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean).forEach(s => {
    while (s.length > 220) { let k = s.lastIndexOf(', ', 220); if (k < 80) k = s.lastIndexOf(' ', 220); if (k < 40) k = 220; out.push(s.slice(0, k + 1).trim()); s = s.slice(k + 1).trim(); }
    if (s) out.push(s);
  });
  return out;
}
function show(text) {
  sents = split(text); at = 0; sentsEl.innerHTML = '';
  sents.forEach((s, i) => { const sp = document.createElement('span'); sp.className = 'sent'; sp.textContent = s + ' '; sp.dataset.i = i; sentsEl.append(sp); });
  reader.classList.toggle('hidden', !sents.length);
}
sentsEl.addEventListener('click', (e) => { const s = e.target.closest('.sent'); if (!s) return; at = +s.dataset.i; play(); });

/* ---------- Reading ---------- */
function mark() { sentsEl.querySelectorAll('.on').forEach(x => x.classList.remove('on')); const s = sentsEl.children[at]; if (s) { s.classList.add('on'); s.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
function speakNext() {
  if (!playing) return;
  if (at >= sents.length) { stop(); at = 0; return; }
  mark();
  const u = new SpeechSynthesisUtterance(sents[at]), v = voices[vsel.value];
  if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = +rate.value;
  u.onend = () => { if (!playing) return; at++; speakNext(); };
  u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') return; playing = false; ui(); note('The speech engine stopped: ' + e.error + '.'); };
  synth.speak(u);
}
function play() {
  if (!synth) { voiceNote(); return; }
  if (window.agintsAllow && !window.agintsAllow()) return;
  if (!sents.length || ta.dataset.dirty) { const t = ta.value.trim(); if (!t) { note('Choose a file or paste some text first.'); return; } show(t); delete ta.dataset.dirty; }
  note(''); synth.cancel(); playing = true; ui(); speakNext(); window.agintsUsed && window.agintsUsed();
}
function restart() { synth.cancel(); setTimeout(speakNext, 50); }
function stop() { playing = false; synth && synth.cancel(); ui(); sentsEl.querySelectorAll('.on').forEach(x => x.classList.remove('on')); }
function ui() { bPause.disabled = bStop.disabled = !playing; bPause.textContent = synth && synth.paused ? '▶ Resume' : '❚❚ Pause'; bPlay.textContent = playing ? '↺ Restart' : '▶ Read aloud'; }
bPlay.addEventListener('click', () => { if (playing) at = 0; play(); });
bPause.addEventListener('click', () => { if (synth.paused) synth.resume(); else synth.pause(); setTimeout(ui, 50); });
bStop.addEventListener('click', stop);
ta.addEventListener('input', () => { ta.dataset.dirty = '1'; });
window.addEventListener('pagehide', () => synth && synth.cancel());

/* ---------- Files ---------- */
async function take(f) {
  if (!f) return; note(''); stop();
  if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
    note('Reading the PDF…');
    try {
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true,
        standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false }).promise;
      let text = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const c = await (await pdf.getPage(i)).getTextContent();
        text += c.items.map(it => it.str + (it.hasEOL ? '\n' : '')).join('') + '\n\n';
      }
      if (!text.trim()) { note('This PDF has no text layer (it is probably a scan). Use the Image to text tool first, then paste the result here.'); return; }
      ta.value = text.trim(); note('');
    } catch (e) { note(e && e.name === 'PasswordException' ? 'This PDF is protected by a password.' : 'That PDF could not be read.'); return; }
  } else ta.value = (await f.text()).trim();
  show(ta.value); delete ta.dataset.dirty;
}
pick.addEventListener('click', (e) => { if (!e.target.closest('a')) input.click(); });
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { take(input.files[0]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
voiceNote();
