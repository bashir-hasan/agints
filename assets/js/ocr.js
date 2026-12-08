// Image to text: Tesseract (WebAssembly) reads the image on this device. Scanned PDFs are drawn page by page with pdf.js first.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';

const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), lang = $('[data-lang]'), msg = $('[data-msg]');
const prog = $('[data-prog]'), bar = $('[data-bar]'), ptext = $('[data-ptext]'), result = $('[data-result]'), ta = $('[data-text]');
const V = '/assets/vendor/tesseract/';
let worker = null, workerLang = null, busy = false, stage = '';
try { const l = localStorage.getItem('agints.ocrlang'); if (l && [...lang.options].some(o => o.value === l)) lang.value = l; } catch (e) {}
lang.addEventListener('change', () => { try { localStorage.setItem('agints.ocrlang', lang.value); } catch (e) {} });
const say = (t) => { msg.innerHTML = ''; if (t) { const p = document.createElement('p'); p.className = 'flash'; p.textContent = t; msg.append(p); } };
const progress = (p, t) => { prog.classList.remove('hidden'); bar.style.width = Math.round(p * 100) + '%'; ptext.textContent = t; };

async function getWorker() {
  if (worker && workerLang === lang.value) return worker;
  if (worker) { await worker.terminate(); worker = null; }
  progress(0, 'Getting the reader ready…');
  worker = await Tesseract.createWorker(lang.value.split('+'), 1, {
    workerPath: V + 'worker.min.js', corePath: V + 'core/', langPath: V + 'lang', workerBlobURL: false, gzip: true,
    logger: (m) => { if (m.status === 'recognizing text') progress(m.progress, stage + Math.round(m.progress * 100) + '%'); else if (m.status && m.status.includes('load')) progress(m.progress || 0, 'Loading ' + (m.status.includes('language') ? 'language data' : 'reader') + '…'); },
  });
  workerLang = lang.value; return worker;
}

async function pdfPages(f) {
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true,
    standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false }).promise;
  const out = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) {
    const page = await pdf.getPage(i), vp = page.getViewport({ scale: 2.2 }), cv = document.createElement('canvas');
    cv.width = vp.width; cv.height = vp.height;
    await page.render({ canvasContext: cv.getContext('2d'), canvas: cv, viewport: vp }).promise;
    out.push({ src: cv, label: f.name + ', page ' + i });
  }
  return out;
}

async function run(files) {
  if (busy || !files.length) return;
  if (window.agintsAllow && !window.agintsAllow()) return;
  busy = true; say('');
  try {
    const jobs = [];
    for (const f of files) {
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) jobs.push(...await pdfPages(f));
      else if (/^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name)) jobs.push({ src: f, label: f.name });
    }
    if (!jobs.length) throw new Error('Please choose images or a PDF.');
    const w = await getWorker(), parts = []; let conf = 0;
    for (let i = 0; i < jobs.length; i++) {
      stage = jobs.length > 1 ? `Reading ${i + 1} of ${jobs.length}: ` : 'Reading: ';
      const { data } = await w.recognize(jobs[i].src);
      parts.push((jobs.length > 1 ? '--- ' + jobs[i].label + ' ---\n' : '') + data.text.trim()); conf += data.confidence;
    }
    ta.value = parts.join('\n\n'); result.classList.remove('hidden');
    const c = Math.round(conf / jobs.length);
    $('[data-conf]').textContent = !ta.value.trim() ? 'No text was found. Try a sharper, straighter photo with good light, or check the language.'
      : c < 60 ? `Low confidence (${c}%). Check the text carefully; a sharper photo or the right language helps.` : `Confidence ${c}%. Always check names and numbers.`;
    progress(1, 'Done.'); window.agintsUsed && window.agintsUsed(); result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) { say(e.message && !/^\d/.test(e.message) ? e.message : 'Something went wrong reading that file.'); prog.classList.add('hidden'); }
  busy = false;
}

$('[data-copy-el-ta]').addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(ta.value); } catch (x) { ta.select(); document.execCommand('copy'); } const o = b.textContent; b.textContent = 'Copied'; setTimeout(() => b.textContent = o, 1400); });
$('[data-txt]').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ta.value], { type: 'text/plain;charset=utf-8' })); a.download = 'text.txt'; a.click(); });
pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { run([...input.files]); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => run([...e.dataTransfer.files]));
document.addEventListener('paste', (e) => { const fs = [...(e.clipboardData?.files || [])]; if (fs.length) run(fs); });
