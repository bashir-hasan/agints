// Agints tool kit engine: builds the interface for a small tool from its description
// and runs it with the functions in kinds/<kind>.js. Nothing leaves the browser.
const box = document.querySelector('[data-kit]');
const slug = box.dataset.slug, kind = box.dataset.kind;
const cfg = JSON.parse(box.dataset.cfg || '{}');
const ui = JSON.parse(box.dataset.ui || '{}');
const T = (s) => ui[s] || (window.agintsT ? window.agintsT(s) : s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null) n.append(c);
  return n;
};
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

// Recents and favourites (this browser only)
const recent = store.get('agints.recent', []).filter(s => s !== slug); recent.unshift(slug); store.set('agints.recent', recent.slice(0, 12));
const favBtn = document.querySelector('[data-fav]');
if (favBtn) {
  const paint = () => { const on = store.get('agints.fav', []).includes(slug); favBtn.textContent = on ? '★' : '☆'; favBtn.setAttribute('aria-pressed', on); };
  favBtn.addEventListener('click', () => { let f = store.get('agints.fav', []); f = f.includes(slug) ? f.filter(s => s !== slug) : [slug, ...f]; store.set('agints.fav', f.slice(0, 40)); paint(); });
  paint();
}

// Count one use per visit, when the result is copied or saved. Only the tool name is sent.
let counted = false;
const used = () => { if (counted) return; counted = true; try { navigator.sendBeacon('/api/used', new Blob([JSON.stringify({ t: slug })], { type: 'application/json' })); } catch (e) {} };

// Options
const opts = cfg.opts || [];
const values = Object.assign({}, cfg.fixed || {});
const saved = store.get('agints.kit.' + slug, {});
const optBox = el('div', { class: 'kit-opts' });
opts.forEach((o, i) => {
  const id = 'ko-' + o.k, label = (cfg.labels || [])[i] || o.label;
  let def = saved[o.k] !== undefined && !['password', 'file'].includes(o.type) && !o.nosave ? saved[o.k] : o.def;
  values[o.k] = def;
  let input;
  if (o.type === 'check') {
    input = el('input', { type: 'checkbox', id }); input.checked = !!def;
    optBox.append(el('label', { class: 'kit-check', for: id }, input, ' ' + label));
  } else {
    if (o.type === 'select') {
      input = el('select', { id });
      const names = (cfg.optlabels || [])[i] || o.opts;
      for (const [v, n] of Object.entries(o.opts)) { const op = el('option', { value: v, text: names[v] || n }); if (String(v) === String(def)) op.selected = true; input.append(op); }
    } else if (o.type === 'area') {
      input = el('textarea', { id, class: 'kit-ta sm', spellcheck: 'false', placeholder: o.opts && o.opts.ph || '' }); input.value = def;
    } else if (o.type === 'tz') {
      input = el('select', { id });
      const here = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      if (def === 'here' || !def) def = here;
      let zones = []; try { zones = Intl.supportedValuesOf('timeZone'); } catch (e) { zones = ['UTC', here]; }
      if (!zones.includes('UTC')) zones.unshift('UTC');
      zones.forEach(z => { const op = el('option', { value: z, text: z.replace(/_/g, ' ') }); if (z === def) op.selected = true; input.append(op); });
    } else if (o.type === 'file') {
      input = el('input', { id, type: 'file', accept: o.opts && o.opts.accept || '', multiple: !!(o.opts && o.opts.multiple) }); def = null;
    } else {
      const ty = { number: 'number', password: 'password', date: 'date', time: 'time', datetime: 'datetime-local', color: 'color' }[o.type] || 'text';
      if (o.type === 'date' && (def === 'today' || !def)) def = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      if (o.type === 'datetime' && (def === 'now' || !def)) def = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      input = el('input', { id, type: ty, autocomplete: 'off', step: ty === 'number' ? 'any' : false, inputmode: ty === 'number' ? 'decimal' : false, placeholder: o.opts && o.opts.ph || false }); input.value = def;
    }
    values[o.k] = def;
    optBox.append(el('div', { class: 'field' + (o.type === 'area' ? ' wide' : '') }, el('label', { for: id, text: label }), input));
  }
  input.addEventListener(['check', 'select', 'tz', 'file', 'date', 'color'].includes(o.type) ? 'change' : 'input', () => {
    values[o.k] = o.type === 'check' ? input.checked : o.type === 'number' ? Number(input.value) : o.type === 'file' ? (o.opts && o.opts.multiple ? [...input.files] : input.files[0] || null) : input.value;
    if (!['password', 'file'].includes(o.type) && !o.nosave) { saved[o.k] = values[o.k]; store.set('agints.kit.' + slug, saved); }
    if (cfg.live !== false) run();
  });
  if (o.type === 'number') values[o.k] = Number(def);
});

// Input and output
const live = cfg.live !== false;
const out = cfg.out || 'text';
const ta = (ph, ro) => el('textarea', { class: 'kit-ta', placeholder: ph || '', spellcheck: 'false', readonly: ro || false, 'aria-label': ro ? T('Result') : T('Your text') });
let inputs = [];
const two = kind === 'diff' || cfg.two;
const io = el('div', { class: 'kit-io' + (two ? ' two' : '') });
if (cfg.noinput) box.classList.add('kit-form');
if (two) {
  const [la, lb] = cfg.two || [T('Original'), T('Changed')];
  inputs = [ta(la), ta(lb)];
  io.append(el('div', {}, el('div', { class: 'kit-lab', text: la }), inputs[0]), el('div', {}, el('div', { class: 'kit-lab', text: lb }), inputs[1]));
} else if (!cfg.noinput) {
  inputs = [ta(T('Type or paste here…'))];
  const draft = cfg.save ? store.get('agints.draft.' + slug, '') : '';
  if (draft) inputs[0].value = draft;
  io.append(el('div', {}, el('div', { class: 'kit-lab', text: T('Your text') }), inputs[0]));
}
const prefill = new URLSearchParams(location.hash.slice(1)).get('agints-text');
if (prefill && inputs[0]) inputs[0].value = prefill;

const outText = ta('', true);
const outView = el('div', { class: 'kit-view', 'aria-live': 'polite' });
const resultWrap = el('div', { class: 'kit-result' }, el('div', { class: 'kit-lab', text: T('Result') }), outText, outView);
const mode = (isText) => { outText.hidden = !isText; outView.hidden = isText; };
mode(out === 'text');
let lastText = '';
const fileExt = cfg.ext || 'txt';
const copyBtn = el('button', { type: 'button', class: 'btn sm', text: T('Copy'), onclick: async () => {
  try { await navigator.clipboard.writeText(lastText); } catch (e) { outText.select(); document.execCommand('copy'); }
  copyBtn.textContent = T('Copied'); used(); setTimeout(() => copyBtn.textContent = T('Copy'), 1400);
} });
let lastBlob = null, lastName = '';
const dlBtn = el('button', { type: 'button', class: 'btn sm ghost', text: T('Download'), onclick: () => {
  const a = el('a', { href: URL.createObjectURL(lastBlob || new Blob([lastText], { type: 'text/plain;charset=utf-8' })), download: lastName || slug + '.' + fileExt });
  a.dataset.counted = '1'; used(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
} });
const clearBtn = el('button', { type: 'button', class: 'btn sm ghost', text: T('Clear'), onclick: () => { inputs.forEach(i => i.value = ''); run(); inputs[0] && inputs[0].focus(); } });
const runBtn = el('button', { type: 'button', class: 'btn sm coral', text: T(cfg.run || 'Run'), onclick: () => run(true) });
const bar = el('div', { class: 'kit-bar' }, live ? null : runBtn, copyBtn, dlBtn, inputs.length ? clearBtn : null);

if (opts.length) box.append(optBox);
box.append(io, bar, resultWrap);
if (cfg.noinput && !cfg.dl) dlBtn.hidden = true;

// Results come back as one of: string, {stats:[[label,value]]}, {table:{head:[], rows:[]}}, {html, text}, {list:[[label,text]]}
let fns = null;
async function load() { fns = (await import('./kinds/' + (kind === 'diff' ? 'text' : kind) + '.js?v=' + (document.querySelector('script[src*="engine.js"]')?.src.split('v=')[1] || '1'))).default; }
let timer = 0;
// Generators: new values tumble into place like a slot machine (only the look; the real value is already set).
const SCR = /^(password|passphrase|pin|uuid|random-string|random-number|token|api-key)/.test(slug) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
let scrT = 0;
function scrambleEls(spans) {
  if (!SCR || document.documentElement.classList.contains('a11y-still')) return;
  const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*', t0 = performance.now(), fin = spans.map(s => s.textContent);
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 480);
    spans.forEach((s, i) => { const f = fin[i], kk = Math.max(0, Math.min(1, k * 1.3 - i * 0.06)), fx = Math.floor(f.length * kk); s.textContent = kk >= 1 ? f : f.slice(0, fx) + f.slice(fx).replace(/[^\s-]/g, () => pool[(Math.random() * pool.length) | 0]); });
    if (k < 1) requestAnimationFrame(step); else spans.forEach((s, i) => { s.textContent = fin[i]; });
  };
  requestAnimationFrame(step);
}
function scramble(final) {
  if (!SCR || !final || document.documentElement.classList.contains('a11y-still')) return;
  const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*', t0 = performance.now();
  cancelAnimationFrame(scrT); outText.classList.add('scr');
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 420), fixed = Math.floor(final.length * k);
    outText.value = final.slice(0, fixed) + final.slice(fixed).replace(/[^\s\n-]/g, () => pool[(Math.random() * pool.length) | 0]);
    if (k < 1) scrT = requestAnimationFrame(step); else { outText.value = final; outText.classList.remove('scr'); }
  };
  scrT = requestAnimationFrame(step);
}
async function run(now) {
  if (!fns) await load();
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const texts = inputs.map(i => i.value);
    if (cfg.save && inputs[0]) store.set('agints.draft.' + slug, texts[0]);
    let r;
    try { r = await fns[cfg.fn](texts.length > 1 ? texts : (texts[0] ?? ''), values, T); }
    catch (e) { r = { error: e.message || String(e) }; }
    show(r);
  }, now || !live ? 0 : 120);
}
function show(r) {
  outView.replaceChildren(); lastBlob = null; lastName = ''; copyBtn.hidden = false;
  if (r && r.blob) { lastBlob = r.blob; lastName = r.name || ''; dlBtn.hidden = false; }
  else if (cfg.noinput && !cfg.dl) dlBtn.hidden = true;
  mode(typeof r === 'string');
  if (r && r.error) { mode(false); lastText = ''; outView.append(el('p', { class: 'kit-err', text: r.error })); return; }
  if (r && r.error) { lastText = ''; outText.value = r.error; outView.append(el('p', { class: 'kit-err', text: r.error })); return; }
  if (typeof r === 'string') { lastText = r; outText.value = r; scramble(r); if (!r && inputs.some(i => i.value.trim())) { mode(false); outView.append(el('p', { class: 'muted', text: T('Nothing found.') })); } return; }
  if (r.stats) {
    lastText = r.stats.map(([k, v]) => k + ': ' + v).join('\n');
    outView.append(el('div', { class: 'kit-stats' }, r.stats.map(([k, v]) => el('div', {}, el('b', { text: String(v) }), el('span', { text: k })))));
  }
  if (r.table) {
    lastText = [r.table.head, ...r.table.rows].map(x => x.join('\t')).join('\n');
    if (!r.table.rows.length) outView.append(el('p', { class: 'muted', text: T('Nothing found.') }));
    else outView.append(el('div', { class: 'kit-tablewrap' }, el('table', { class: 'kit-table' }, el('thead', {}, el('tr', {}, r.table.head.map(h => el('th', { text: h })))), el('tbody', {}, r.table.rows.slice(0, 2000).map(row => el('tr', {}, row.map(c => el('td', { text: String(c) }))))))));
  }
  if (r.html !== undefined) {
    lastText = r.text ?? '';
    const frame = el('div', { class: 'kit-html' }); frame.append(r.html); outView.append(frame);
  }
  if (r.list) {
    lastText = r.list.map(x => x[1]).join('\n');
    outView.append(el('p', { class: 'small muted', text: T(cfg.tip || 'Tip: click a style to copy it.') }));
    outView.append(el('div', { class: 'kit-list' }, r.list.map(([k, v]) => el('button', { type: 'button', class: 'kit-li', onclick: async (ev) => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(v); } catch (e) {} used(); b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 900); } }, el('small', { text: k }), el('span', { text: v })))));
    scrambleEls([...outView.querySelectorAll('.kit-li span')]);
  }
  if (r.note) outView.append(el('p', { class: 'small muted kit-note', text: r.note }));
  if (r.pre !== undefined) { lastText = r.text ?? r.pre; outView.append(el('pre', { class: 'kit-pre', text: r.pre })); }
  copyBtn.hidden = !lastText && !!(r.blob || r.html);
}
inputs.forEach(i => i.addEventListener('input', () => { if (live) run(); }));
// Files dropped or chosen: text files are read into the box.
if (inputs[0]) {
  const pick = el('input', { type: 'file', accept: '.txt,.md,.csv,.html,.htm,.json,.xml,.log,text/*', hidden: true });
  pick.addEventListener('change', async () => { if (pick.files[0]) { inputs[0].value = await pick.files[0].text(); run(); } });
  bar.append(el('button', { type: 'button', class: 'btn sm ghost', text: T('Upload a file'), onclick: () => pick.click() }), pick);
  inputs.forEach(i => { i.addEventListener('dragover', e => e.preventDefault()); i.addEventListener('drop', async e => { const f = e.dataTransfer.files[0]; if (f) { e.preventDefault(); i.value = await f.text(); run(); } }); });
}
window.addEventListener('agints-file', async (e) => { const f = e.detail && (e.detail.file || e.detail); if (inputs[0] && f instanceof Blob) { e.preventDefault(); inputs[0].value = await f.text(); run(); } });
// Tools that take a file: drop it anywhere on the tool, or paste a copied picture.
const fileInput = box.querySelector('input[type=file]');
if (fileInput && !inputs.length) {
  const give = (f) => { try { const dt = new DataTransfer(); (Array.isArray(f) ? f : [f]).forEach(x => dt.items.add(x)); fileInput.files = dt.files; fileInput.dispatchEvent(new Event('change')); } catch (e) {} };
  box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('drag'); });
  box.addEventListener('dragleave', () => box.classList.remove('drag'));
  box.addEventListener('drop', (e) => { e.preventDefault(); box.classList.remove('drag'); const fs = [...e.dataTransfer.files]; if (fs.length) give(fileInput.multiple ? fs : fs[0]); });
  document.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])][0]; if (f) give(f); });
}
run(true);
window.addEventListener('agints-i18n', () => { if (cfg.live !== false || lastText || outView.childNodes.length) run(true); }, { once: true });
if (cfg.tick) setInterval(() => { if (!document.hidden) run(true); }, cfg.tick);
