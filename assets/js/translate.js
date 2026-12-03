// Translate on your device: Chrome's built-in on-device translator when the browser has it,
// otherwise translation models from this site running in your browser. The text is never sent to a server.
import { ai, installed, loadMeter } from '/assets/js/ai.js';
import { saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), src = $('[data-src]'), tgt = $('[data-tgt]'), input = $('[data-in]'), output = $('[data-out]'), run = $('[data-run]');
const OWN = ['en-es', 'es-en', 'en-fr', 'fr-en', 'en-de', 'de-en', 'en-hi', 'hi-en', 'en-ar', 'ar-en', 'en-zh', 'zh-en'];
const ownOk = {};
const hasChrome = 'Translator' in self;
Promise.all(OWN.map(async p => { ownOk[p] = await installed('Xenova/opus-mt-' + p); })).then(updateRoute);
[src, tgt].forEach(el => el.addEventListener('change', updateRoute));
$('[data-swap]').addEventListener('click', () => { if (src.value === 'auto') return; [src.value, tgt.value] = [tgt.value, src.value]; [input.value, output.value] = [output.value || input.value, '']; updateRoute(); });
$('[data-file]').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) input.value = (await f.text()).slice(0, 200000); e.target.value = ''; });

function ownRoute(a, b) {
  if (ownOk[a + '-' + b]) return [a + '-' + b];
  if (a !== 'en' && b !== 'en' && ownOk[a + '-en'] && ownOk['en-' + b]) return [a + '-en', 'en-' + b];
  return null;
}
async function chromeState(a, b) { try { return await Translator.availability({ sourceLanguage: a, targetLanguage: b }); } catch (e) { return 'unavailable'; } }
async function updateRoute() {
  const a = src.value, b = tgt.value, note = $('[data-route]');
  if (a === b) { note.textContent = 'Choose two different languages.'; return; }
  const r = a === 'auto' ? null : ownRoute(a, b);
  if ((await engine(a, b)) === 'chrome') { note.textContent = 'Using your browser\'s built-in translator. It runs on this device.'; return; }
  note.textContent = r ? (r.length > 1 ? 'Using this site\'s on-device models, through English.' : 'Using this site\'s on-device model (about 115 MB the first time).') : hasChrome ? 'Choose the "from" language to translate.' : 'This language pair is not available in this browser yet. Recent Chrome on a computer supports many more pairs.';
}
// Which engine: Chrome's pack if it is already on this device, then this site's model, then Chrome's downloadable pack.
async function engine(a, b) {
  if (a === 'auto') return hasChrome ? 'chrome' : null;
  const st = hasChrome ? await chromeState(a, b) : 'unavailable';
  if (st === 'available') return 'chrome';
  if (ownRoute(a, b)) return 'own';
  return st !== 'unavailable' ? 'chrome' : null;
}
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('stall')), ms))]);
async function detect(text) {
  if (!('LanguageDetector' in self)) return null;
  try { const d = await LanguageDetector.create(); const r = await d.detect(text.slice(0, 2000)); return r[0] && r[0].confidence > 0.5 ? r[0].detectedLanguage : null; } catch (e) { return null; }
}
function pieces(text) { // paragraphs, then sentences, kept under ~400 characters
  return text.split(/\n/).map(p => { if (!p.trim()) return []; const s = p.match(/[^.!?。！？]+[.!?。！？]*\s*/g) || [p]; const out = []; let cur = '';
    for (const x of s) { if ((cur + x).length > 400 && cur) { out.push(cur); cur = ''; } cur += x; } if (cur) out.push(cur); return out; });
}
run.addEventListener('click', async () => {
  const text = input.value.trim(); if (!text || !window.agintsAllow()) return;
  let a = src.value; const b = tgt.value; run.disabled = true; output.value = '';
  try {
    if (a === 'auto') { a = await detect(text); if (!a) throw new Error('detect'); src.value = a; await updateRoute(); }
    if (a === b) throw new Error('same');
    const paras = pieces(text), flat = paras.flat(); let done = [];
    if ((await engine(a, b)) === 'chrome') {
      msg.textContent = 'Getting the translator ready…';
      const t = await within(Translator.create({ sourceLanguage: a, targetLanguage: b, monitor(m) { m.addEventListener('downloadprogress', (e) => { msg.textContent = `Downloading the ${a}→${b} language pack to your browser: ${Math.round(e.loaded * 100)}%`; }); } }), 180000);
      for (let i = 0; i < flat.length; i++) { done.push(await t.translate(flat[i])); msg.textContent = `Translating… ${i + 1} of ${flat.length}`; }
    } else {
      const route = ownRoute(a, b); if (!route) throw new Error('pair');
      const meter = loadMeter(msg); done = flat;
      for (const pair of route) done = await ai({ kind: 'translate', model: 'Xenova/opus-mt-' + pair, texts: done }, (d) => { if (d.type === 'load') meter(d); if (d.type === 'step') msg.textContent = `Translating… ${d.done} of ${d.total}`; });
    }
    let k = 0; output.value = paras.map(p => p.map(() => done[k++]).join(' ')).join('\n');
    msg.textContent = 'Done. Machine translation can get things wrong: check anything important.'; window.agintsUsed && window.agintsUsed();
  } catch (e) { msg.textContent = e.message === 'detect' ? 'Could not tell which language this is. Choose the "from" language.' : e.message === 'same' ? 'The text is already in that language.' : e.message === 'pair' ? 'This language pair is not available here yet.' : e.message === 'stall' ? 'Your browser could not get its translator ready. Check your connection and try again.' : 'Something went wrong: ' + e.message; }
  run.disabled = false;
});
$('[data-copy]').addEventListener('click', () => navigator.clipboard?.writeText(output.value).then(() => { $('[data-copy]').textContent = 'Copied'; }));
$('[data-save]').addEventListener('click', () => { if (!output.value) return; const a = saveLink(new Blob([output.value], { type: 'text/plain' }), 'translation-' + tgt.value + '.txt'); document.body.append(a); a.click(); a.remove(); });
