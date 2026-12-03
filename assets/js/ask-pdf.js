// Ask your PDF: finds the passages that match your question and pulls the answer out of them, on your device.
// It quotes the document (it does not invent answers) and shows the page it came from.
import * as pdfjs from '/assets/vendor/pdfjs/pdf.min.mjs';
import { ai, installed, loadMeter } from '/assets/js/ai.js';
import { dropzone, kb } from '/assets/js/zip.js';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
const OPTS = { cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', wasmUrl: '/assets/vendor/pdfjs/wasm/', isEvalSupported: false };
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), form = $('[data-ask]'), answers = $('[data-answers]');
let chunks = [], vecs = [], name = '';

Promise.all([installed('Xenova/all-MiniLM-L6-v2'), installed('Xenova/distilbert-base-cased-distilled-squad')]).then(([a, b]) => { if (!a || !b) { $('[data-missing]').hidden = false; $('[data-pick]').setAttribute('aria-disabled', 'true'); } });

dropzone($('[data-pick]'), async ([f]) => {
  if (!f || !window.agintsAllow()) return;
  form.hidden = true; answers.replaceChildren(); chunks = []; vecs = [];
  try {
    msg.textContent = 'Reading the PDF…';
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), ...OPTS }).promise; name = f.name;
    for (let n = 1; n <= doc.numPages; n++) {
      const tc = await (await doc.getPage(n)).getTextContent(), words = tc.items.map(i => i.str + (i.hasEOL ? ' ' : '')).join('').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
      for (let i = 0; i < words.length; i += 90) chunks.push({ page: n, text: words.slice(Math.max(0, i - 20), i + 110).join(' ') });
      if (n % 5 === 0) msg.textContent = `Reading page ${n} of ${doc.numPages}…`;
    }
    if (!chunks.length) { msg.textContent = 'This PDF has no text inside (it may be a scan). Use Image to text (OCR) first, then try again.'; return; }
    if (chunks.length > 4000) { msg.textContent = 'This PDF is very long. Only the first 4,000 passages are searched.'; chunks = chunks.slice(0, 4000); }
    const meter = loadMeter(msg);
    vecs = await ai({ kind: 'embed', texts: chunks.map(c => c.text) }, (d) => { if (d.type === 'load') meter(d); if (d.type === 'step') msg.textContent = `Getting the document ready to search: ${Math.round(d.done / d.total * 100)}%`; });
    msg.textContent = `${f.name} · ${kb(f.size)} · ${doc.numPages} page${doc.numPages > 1 ? 's' : ''}. Ask a question.`;
    form.hidden = false; $('[data-q]').focus(); window.agintsUsed && window.agintsUsed();
  } catch (e) { msg.textContent = e && e.name === 'PasswordException' ? 'This PDF is password-protected. Unlock it first.' : 'Something went wrong: ' + (e.message || e); }
});

function mark(text, ans) {
  const p = document.createElement('p'); p.className = 'small'; p.style.margin = '6px 0 0';
  const i = ans ? text.indexOf(ans) : -1;
  if (i < 0) { p.textContent = '…' + text + '…'; return p; }
  const m = document.createElement('mark'); m.textContent = ans;
  p.append('…' + text.slice(0, i), m, text.slice(i + ans.length) + '…'); return p;
}
form.addEventListener('submit', async (e) => {
  e.preventDefault(); const q = $('[data-q]').value.trim(); if (!q || !vecs.length) return;
  const btn = form.querySelector('button'); btn.disabled = true; msg.textContent = 'Looking…';
  try {
    const [qv] = await ai({ kind: 'embed', texts: [q] });
    const top = vecs.map((v, i) => ({ i, s: v.reduce((a, x, k) => a + x * qv[k], 0) })).sort((a, b) => b.s - a.s).slice(0, 5);
    const meter = loadMeter(msg);
    const res = await ai({ kind: 'qa', question: q, contexts: top.map(t => chunks[t.i].text) }, (d) => { if (d.type === 'load') meter(d); });
    // Rank by answer confidence x how well the passage matches the question; ignore weakly matching passages.
    const exact = (ctx, ans) => { const re = new RegExp(ans.replace(/\s+/g, '').split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*')); const m = ctx.match(re); return m ? m[0] : ans; };
    const scored = top.map((t, k) => { const ctx = chunks[t.i].text, raw = res[k]?.answer?.trim() || ''; const ans = raw ? exact(ctx, raw) : ''; return { ...t, ans, qs: res[k]?.score || 0, c: (res[k]?.score || 0) * t.s }; })
      .filter(x => x.s >= 0.25 && x.ans && x.ans.split(/\s+/).length <= 30).sort((a, b) => b.c - a.c);
    const best = scored[0], card = document.createElement('div'); card.className = 'panel stack'; card.style.padding = '18px';
    const h = document.createElement('p'); h.style.margin = '0'; const qq = document.createElement('strong'); qq.textContent = q; h.append(qq);
    card.append(h);
    if (best && best.c >= 0.03) {
      const a = document.createElement('p'); a.style.cssText = 'margin:0;font:700 1.3rem Bricolage,sans-serif'; a.textContent = best.ans;
      const where = document.createElement('p'); where.className = 'small muted'; where.style.margin = '0'; where.textContent = `From page ${chunks[best.i].page} of ${name}${best.c < 0.1 ? ' · not certain, check the passage' : ''}`;
      card.append(a, where, mark(chunks[best.i].text, best.ans));
    } else { const a = document.createElement('p'); a.style.margin = '0'; a.textContent = 'No clear answer in the document. These passages are the closest:'; card.append(a); }
    const more = document.createElement('details'), sm = document.createElement('summary'); sm.textContent = 'Other related passages'; sm.style.cssText = 'cursor:pointer;font-weight:600';
    more.append(sm); for (const t of top.filter(t => !(best && best.c >= 0.03 && t.i === best.i)).slice(0, 3)) { const p = mark(chunks[t.i].text, ''); p.prepend(Object.assign(document.createElement('strong'), { textContent: 'Page ' + chunks[t.i].page + ': ' })); more.append(p); }
    card.append(more); answers.prepend(card); msg.textContent = ''; $('[data-q]').value = '';
  } catch (e) { msg.textContent = 'Something went wrong: ' + e.message; }
  btn.disabled = false;
});
