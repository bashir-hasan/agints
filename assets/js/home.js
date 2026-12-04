// Home page: your starred tools, recently used tools and the "Drop anything" box.
// Lists come from this browser's storage; a dropped file is never uploaded.
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const tr = (s) => (window.agintsT && window.agintsT(s)) || s;
const LANG = document.documentElement.lang || 'en';
const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const ready = () => new Promise(ok => { const t = () => window.agintsIndex ? ok() : setTimeout(t, 30); t(); });

async function index() { await ready(); const all = await window.agintsIndex(); const by = {}; all.forEach(t => { by[t[0]] = t; }); return by; }

/* ---------- Your tools ---------- */
const favBox = document.querySelector('[data-favs]'), favNote = document.querySelector('[data-favs-note]'), editBtn = document.querySelector('[data-fav-edit]');
let editing = false;
async function drawFavs() {
  const favs = get('agints.fav', []); if (!favs.length) { editBtn.hidden = true; return; }
  const by = await index(), list = favs.filter(s => by[s]).slice(0, 8);
  if (!list.length) return;
  favNote.hidden = true; editBtn.hidden = false;
  favBox.replaceChildren(...list.map(s => {
    const t = by[s], a = mk('a', 'ah-fav'); a.href = window.agintsHref(s);
    a.append(window.agintsIcon(t), mk('span', '', t[1]));
    if (editing) {
      const x = mk('button', 'ah-x', '×'); x.type = 'button'; x.setAttribute('aria-label', tr('Remove') + ': ' + t[1]);
      x.addEventListener('click', (e) => { e.preventDefault(); set('agints.fav', get('agints.fav', []).filter(v => v !== s)); drawFavs(); });
      a.append(x);
    }
    return a;
  }));
  favBox.classList.toggle('editing', editing);
}
editBtn.addEventListener('click', () => { editing = !editing; editBtn.textContent = tr(editing ? 'Done' : 'Edit'); drawFavs(); });

/* ---------- Recent ---------- */
const recBox = document.querySelector('[data-recent]'), recWrap = document.querySelector('[data-recent-box]');
const ago = (t) => {
  const s = (Date.now() - t) / 1000, rt = new Intl.RelativeTimeFormat(LANG, { numeric: 'auto' });
  if (s < 60) return rt.format(0, 'second'); if (s < 3600) return rt.format(-Math.round(s / 60), 'minute');
  if (s < 86400) return rt.format(-Math.round(s / 3600), 'hour'); return rt.format(-Math.round(s / 86400), 'day');
};
async function drawRecent() {
  const h = get('agints.hist', []); if (!h.length) { recWrap.hidden = true; return; }
  const by = await index(), list = h.filter(x => by[x.s]).slice(0, 4); if (!list.length) return;
  recBox.replaceChildren(...list.map(x => {
    const t = by[x.s], a = mk('a', 'ah-rec'); a.href = window.agintsHref(x.s);
    const txt = mk('span', 'ah-rec-t'); txt.append(mk('b', '', t[1]), mk('span', '', ago(x.t)));
    a.append(window.agintsIcon(t, true), txt, mk('span', 'go', '›'));
    a.lastChild.setAttribute('aria-hidden', 'true');
    return a;
  }));
  recWrap.hidden = false;
}
document.querySelector('[data-recent-clear]').addEventListener('click', () => { set('agints.hist', []); recWrap.hidden = true; });

/* ---------- Drop anything ---------- */
const drop = document.querySelector('[data-drop]'), pick = document.querySelector('[data-drop-input]'), out = document.querySelector('[data-drop-out]');
const IMG = ['/remove-background', '/passport-photo', '/compress-image', '/resize-image', '/image-converter', 'crop-image', 'watermark-image', '/photo-privacy', '/ocr', '/jpg-to-pdf'];
function suggest(f) {
  const n = (f.name || '').toLowerCase(), ty = f.type || '';
  if (ty === 'application/pdf' || n.endsWith('.pdf')) return ['/compress-pdf', '/sign-pdf', '/pdf-to-word', '/organize-pdf', '/protect-pdf', '/pdf-to-jpg', '/redact-pdf', '/page-numbers', '/fill-pdf-form', '/unlock-pdf'];
  if (/\.(heic|heif)$/.test(n) || /heic|heif/.test(ty)) return ['/heic-to-jpg', ...IMG];
  if (/svg/.test(ty) || n.endsWith('.svg')) return ['svg-to-png', 'favicon-generator', '/image-converter'];
  if (ty.startsWith('image/')) return IMG.concat(['favicon-generator', 'image-info', 'change-image-dpi']);
  if (n.endsWith('.agints')) return ['decrypt-file'];
  if (/\.csv$|\.tsv$/.test(n) || /csv/.test(ty)) return ['csv-viewer', 'csv-to-json', 'csv-summary', 'csv-to-sql', 'csv-remove-duplicates'];
  if (n.endsWith('.json') || /json/.test(ty)) return ['json-formatter', 'json-validator', 'json-to-csv', 'json-to-yaml'];
  if (/\.(md|markdown)$/.test(n)) return ['markdown-preview', 'markdown-to-html', 'word-counter'];
  if (ty.startsWith('text/') || /\.(txt|log|xml|html?)$/.test(n)) return ['word-counter', 'text-cleaner', 'find-replace', 'remove-duplicate-lines'];
  return ['/beam', 'file-checksum', 'encrypt-file', '/files'];
}
const size = (b) => b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
async function take(f) {
  if (!f) return;
  const by = await index(), list = suggest(f).filter(s => by[s]);
  const head = mk('div', 'ah-sg-h'); head.append(mk('b', '', f.name || tr('Pasted picture')), mk('span', '', size(f.size)));
  const grid = mk('div', 'ah-sg');
  list.forEach((s, i) => {
    const t = by[s], b = mk('button', 'ah-sg-b' + (i === 0 ? ' first' : '')); b.type = 'button';
    const txt = mk('span', 'ah-rec-t'); txt.append(mk('b', '', t[1]), mk('span', '', t[2]));
    b.append(window.agintsIcon(t, true), txt);
    b.addEventListener('click', () => window.agintsHandoff(f, window.agintsHref(s)));
    grid.append(b);
  });
  const p = mk('p', 'ah-note', tr('Pick a tool. The file opens in it straight away and stays on this device.'));
  out.replaceChildren(head, grid, p); out.hidden = false;
  out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  const first = grid.querySelector('button'); if (first) first.focus({ preventScroll: true });
}
drop.addEventListener('click', () => pick.click());
drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick.click(); } });
pick.addEventListener('change', () => take(pick.files[0]));
let depth = 0;
document.addEventListener('dragenter', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { depth++; drop.classList.add('over'); } });
document.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; drop.classList.remove('over'); } });
document.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
document.addEventListener('drop', (e) => { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); depth = 0; drop.classList.remove('over'); take(e.dataTransfer.files[0]); });
document.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])][0]; if (f && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) take(f); });

drawFavs(); drawRecent();
