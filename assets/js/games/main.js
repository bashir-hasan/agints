// Agints games: picker, shared engine (keyboard, mouse and touch input, sound, levels, saves, overlays).
// Each game lives in ./<id>.js and exports default function (ctx) returning a cleanup function.
const V = new URL(import.meta.url).search;
const $ = (s, r = document) => r.querySelector(s);
const page = $('[data-games]'); if (!page) throw new Error('no games page');
const player = $('[data-gplayer]'), stage = $('[data-gstage]'), ov = $('[data-gover]');
const hudLevel = $('[data-hlevel]'), hudScore = $('[data-hscore]'), hudBest = $('[data-hbest]'), hudExtra = $('[data-hextra]');
const titleEl = $('[data-gptitle]'), helpEl = $('[data-gphelp]');
const S = {}; document.querySelectorAll('[data-s]').forEach((e) => { S[e.dataset.s] = e.textContent; });
const str = (k, ...a) => { let s = S[k] || k; a.forEach((v, i) => { s = s.replace('{' + i + '}', v); }); return s; };

/* ---------- saves ---------- */
const save = {
  get(id) { try { return JSON.parse(localStorage.getItem('agints.g.' + id)) || {}; } catch (e) { return {}; } },
  set(id, d) { try { localStorage.setItem('agints.g.' + id, JSON.stringify(d)); } catch (e) {} },
};

/* ---------- sound (tiny synth, no files) ---------- */
let actx = null, muted = (() => { try { return localStorage.getItem('agints.g.mute') === '1'; } catch (e) { return false; } })();
const SOUNDS = {
  click: [[660, .05, 'square', .05]], move: [[420, .04, 'triangle', .06]], hit: [[520, .06, 'square', .06]],
  pop: [[880, .07, 'triangle', .08], [1320, .06, 'triangle', .05, .05]], coin: [[988, .06, 'square', .05], [1319, .12, 'square', .05, .06]],
  bad: [[180, .2, 'sawtooth', .06]], lose: [[392, .15, 'triangle', .08], [330, .15, 'triangle', .08, .15], [262, .35, 'triangle', .08, .3]],
  win: [[523, .1, 'triangle', .08], [659, .1, 'triangle', .08, .1], [784, .1, 'triangle', .08, .2], [1047, .3, 'triangle', .08, .3]],
  shoot: [[900, .05, 'square', .03]], boom: [[90, .25, 'sawtooth', .08]], jump: [[300, .1, 'sine', .08], [600, .08, 'sine', .05, .05]],
};
function tone(f, d, type, vol, at = 0) {
  const t = actx.currentTime + at, o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d + .02);
}
const sound = {
  play(name, pitch = 1) {
    if (muted) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); (SOUNDS[name] || []).forEach(([f, d, ty, v, at]) => tone(f * pitch, d, ty, v, at || 0)); } catch (e) {}
  },
  note(f, d = .3) { if (muted) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); tone(f, d, 'triangle', .12); } catch (e) {} },
};
const muteBtn = $('[data-gmute]');
function paintMute() { muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false'); muteBtn.title = muted ? str('soundOff') : str('soundOn'); muteBtn.querySelector('[data-on]').hidden = muted; muteBtn.querySelector('[data-off]').hidden = !muted; }
muteBtn.addEventListener('click', () => { muted = !muted; try { localStorage.setItem('agints.g.mute', muted ? '1' : ''); } catch (e) {} paintMute(); });
paintMute();

/* ---------- overlay ---------- */
function overlay(o) {
  ov.replaceChildren(); if (!o) { ov.hidden = true; return; }
  const box = document.createElement('div'); box.className = 'gov-box';
  if (o.icon) { const i = document.createElement('div'); i.className = 'gov-ic'; i.textContent = o.icon; box.append(i); }
  if (o.title) { const h = document.createElement('h3'); h.textContent = o.title; box.append(h); }
  if (o.text) { const p = document.createElement('p'); p.textContent = o.text; box.append(p); }
  if (o.stars != null) { const p = document.createElement('div'); p.className = 'gov-stars'; p.setAttribute('aria-label', o.stars + ' / 3'); p.textContent = '★'.repeat(o.stars) + '☆'.repeat(3 - o.stars); box.append(p); }
  if (o.node) box.append(o.node);
  const row = document.createElement('div'); row.className = 'gov-btns';
  (o.buttons || []).forEach((b, i) => {
    const x = document.createElement('button'); x.type = 'button'; x.className = 'btn sm' + (i === 0 ? ' coral' : ' ghost'); x.textContent = b.label;
    x.addEventListener('click', () => { sound.play('click'); overlay(null); b.fn(); }); row.append(x);
  });
  box.append(row); ov.append(box); ov.hidden = false; ov.dataset.esc = o.esc ? '1' : '';
  const f = box.querySelector('.gov-btns .btn, button'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
}

/* Level picker: n levels, `unlocked` = highest playable, stars = {level: 0..3}. */
function levelPicker(n, unlocked, stars, onPick, opts = {}) {
  const grid = document.createElement('div'); grid.className = 'gov-levels';
  for (let i = 1; i <= n; i++) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'glv';
    const locked = i > unlocked; b.disabled = locked;
    b.innerHTML = '<b></b><small></small>'; b.querySelector('b').textContent = locked ? '🔒' : (opts.label ? opts.label(i) : i);
    b.querySelector('small').textContent = locked ? '' : (stars && stars[i] ? '★'.repeat(stars[i]) : '');
    b.setAttribute('aria-label', str('level') + ' ' + i + (locked ? ' (' + str('locked') + ')' : ''));
    if (!locked) b.addEventListener('click', () => { sound.play('click'); overlay(null); onPick(i); });
    grid.append(b);
  }
  overlay({ title: opts.title || str('chooseLevel'), node: grid, buttons: opts.buttons || [{ label: str('back'), fn: () => {} }], esc: true });
  const cur = grid.children[Math.min(unlocked, n) - 1]; if (cur) setTimeout(() => cur.focus({ preventScroll: true }), 40);
  // arrow keys move between level buttons
  grid.addEventListener('keydown', (e) => {
    const bs = [...grid.querySelectorAll('button:not(:disabled)')], i = bs.indexOf(document.activeElement); if (i < 0) return;
    const cols = Math.max(1, Math.round(grid.clientWidth / (bs[0].offsetWidth + 8)));
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]; if (!d) return;
    e.preventDefault(); e.stopPropagation(); const j = Math.max(0, Math.min(bs.length - 1, i + d)); bs[j].focus();
  });
}

/* ---------- canvas helper: fixed logical size, scaled to fit, crisp on hi-DPI ---------- */
function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.className = 'gcanvas'; c.width = w; c.height = h;
  c.style.aspectRatio = w + ' / ' + h; stage.append(c);
  const g = c.getContext('2d');
  const fit = () => { const r = window.devicePixelRatio || 1, cw = c.clientWidth || w; const k = Math.min(3, Math.max(1, (cw / w) * r)); if (Math.abs(c.width - w * k) > 1) { c.width = Math.round(w * k); c.height = Math.round(h * k); } g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(c);
  // pointer position in logical units
  const pos = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * w, y: (e.clientY - r.top) / r.height * h }; };
  return { c, g, w, h, pos, fit, done: () => ro.disconnect() };
}

/* ---------- game loop with pause ---------- */
let paused = false, overlayPause = () => !ov.hidden;
function loop(update, draw) {
  let last = performance.now(), id = 0, alive = true;
  const step = (t) => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (!paused && !overlayPause() && !document.hidden) update(dt); draw(); id = requestAnimationFrame(step); };
  id = requestAnimationFrame(step);
  return () => { alive = false; cancelAnimationFrame(id); };
}
const pauseBtn = $('[data-gpause]'), lowBtn = $('[data-glow]');
function paintLow() { let v = false; try { v = localStorage.getItem('agints.lowgfx') === '1'; } catch (e) {} lowBtn.setAttribute('aria-pressed', v ? 'true' : 'false'); lowBtn.title = v ? str('gfxSimple') : str('gfxFull'); }
lowBtn.addEventListener('click', () => { let v = false; try { v = localStorage.getItem('agints.lowgfx') === '1'; localStorage.setItem('agints.lowgfx', v ? '0' : '1'); } catch (e) {} paintLow(); toast(v ? str('gfxFull') : str('gfxSimple')); if (cur) open(cur.id, false); });
function toast(t) { const d = document.createElement('div'); d.className = 'gtoast'; d.textContent = t; d.setAttribute('role', 'status'); stage.parentNode.append(d); setTimeout(() => d.remove(), 2600); }
paintLow();
function setPause(p) {
  if (!cur || !cur.realtime) return; paused = p; pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
  if (p) overlay({ icon: '⏸', title: str('paused'), buttons: [{ label: str('resume'), fn: () => setPause(false) }, { label: str('levels'), fn: () => { paused = false; cur.ctx.menu(); } }] });
  else if (!ov.querySelector('.gov-levels')) overlay(null);
}
pauseBtn.addEventListener('click', () => setPause(!paused));
window.addEventListener('blur', () => { if (cur && cur.realtime && ov.hidden) setPause(true); });

/* ---------- keyboard: active while the player is open; arrows/space never scroll the page ---------- */
let keyHandlers = [], keyUpHandlers = [];
const held = new Set();
window.addEventListener('keydown', (e) => {
  if (!cur || player.hidden) return;
  const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (e.key === 'Escape' && !ov.hidden && ov.dataset.esc === '1') { e.preventDefault(); const bs = ov.querySelectorAll('.gov-btns .btn'); if (bs.length) bs[bs.length - 1].click(); else overlay(null); return; }
  if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && cur.realtime) { e.preventDefault(); setPause(!paused); return; }
  if (!ov.hidden) return; // overlay buttons get normal keyboard use
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('.gp-bar, .gpad, .gnum, .gbar')) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  held.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  keyHandlers.forEach((f) => f(e));
});
window.addEventListener('keyup', (e) => { held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); keyUpHandlers.forEach((f) => f(e)); });

/* Direction from keys */
const DIR = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D', A: 'L', D: 'R', W: 'U', S: 'D' };

/* Swipe on an element → direction */
function onSwipe(elm, fn, min = 22) {
  let sx = 0, sy = 0, on = false;
  const d = (e) => { on = true; sx = e.clientX; sy = e.clientY; }, u = (e) => { if (!on) return; on = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return; fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); };
  elm.addEventListener('pointerdown', d); window.addEventListener('pointerup', u);
  return () => { elm.removeEventListener('pointerdown', d); window.removeEventListener('pointerup', u); };
}

/* On-screen d-pad for touch screens (also clickable with a mouse). */
function dpad(fn, extra = []) {
  const p = document.createElement('div'); p.className = 'gpad';
  [['U', '▲'], ['L', '◀'], ['D', '▼'], ['R', '▶']].forEach(([d, t]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gpad-' + d; b.textContent = t; b.setAttribute('aria-label', str('dir' + d));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(d); }); p.append(b);
  });
  extra.forEach(([label, f, aria]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gpad-x'; b.textContent = label; if (aria) b.setAttribute('aria-label', aria); b.addEventListener('pointerdown', (e) => { e.preventDefault(); f(); }); p.append(b); });
  stage.after(p); return p;
}

/* Seeded random */
function rng(seed) { let a = (typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761), 1779033703) : seed * 2654435761) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- running a game ---------- */
let cur = null;
const tiles = [...document.querySelectorAll('[data-gid]')];
function paintProgress() {
  tiles.forEach((t) => { const d = save.get(t.dataset.gid), b = t.querySelector('[data-gprog]'); if (!b) return; const lv = d.unlocked > 1 ? d.unlocked : 0; b.hidden = !lv && !d.best; b.textContent = lv ? str('levelN', lv) : (d.best ? str('bestN', d.best) : ''); });
}
async function open(id, push = true) {
  const t = tiles.find((x) => x.dataset.gid === id); if (!t) return;
  close(false);
  page.classList.add('playing'); document.body.classList.add('gplaying'); player.hidden = false; titleEl.textContent = t.dataset.name; helpEl.textContent = t.dataset.help || '';
  hudLevel.parentNode.hidden = false; hudScore.textContent = '0'; hudLevel.textContent = '1'; hudExtra.textContent = ''; hudExtra.parentNode.hidden = true;
  const data = save.get(id); hudBest.textContent = data.best || 0;
  if (push) history.pushState({ g: id }, '', '#' + id);
  stage.replaceChildren(); stage.className = 'gstage gs-' + id; overlay(null); paused = false; keyHandlers = []; keyUpHandlers = []; held.clear();
  player.querySelectorAll('.gpad').forEach((p) => p.remove());
  pauseBtn.hidden = t.dataset.realtime !== '1'; lowBtn.hidden = t.dataset.d3 !== '1';
  const cleanups = [];
  const ctx = {
    id, stage, str, sound, rng, held, DIR, overlay, levelPicker, onSwipe, makeCanvas,
    save: () => save.get(id), store: (d) => { save.set(id, d); paintProgress(); },
    hud(o) { if ('level' in o) { hudLevel.textContent = o.level; hudLevel.parentNode.hidden = o.level === null; } if ('score' in o) hudScore.textContent = o.score; if ('best' in o) hudBest.textContent = o.best; if ('extra' in o) { hudExtra.textContent = o.extra; hudExtra.parentNode.hidden = !o.extra && o.extra !== 0; } if ('extraLabel' in o) $('[data-hextral]').textContent = o.extraLabel; if ('scoreLabel' in o) $('[data-hscorel]').textContent = o.scoreLabel; },
    best(n, lower = false) { const d = save.get(id); if (!d.best || (lower ? n < d.best : n > d.best)) { d.best = n; save.set(id, d); hudBest.textContent = n; paintProgress(); return true; } return false; },
    finishLevel(level, stars = 3, total = 0) { const d = save.get(id); d.stars = d.stars || {}; d.stars[level] = Math.max(d.stars[level] || 0, stars); d.unlocked = Math.max(d.unlocked || 1, Math.min(total || 999, level + 1)); save.set(id, d); paintProgress(); },
    onKey(f) { keyHandlers.push(f); }, onKeyUp(f) { keyUpHandlers.push(f); },
    loop(u, d) { const s = loop(u, d); cleanups.push(s); return s; },
    canvas(w, h) { const c = makeCanvas(w, h); cleanups.push(c.done); return c; },
    async three(opts = {}) {
      const kit = await import('./three-kit.js' + V);
      const k = await kit.scene3d(stage, Object.assign({ onSlow: () => { kit.setLowGfx(true); paintLow(); toast(str('lowAuto')); } }, opts));
      k.kit = kit; cleanups.push(k.dispose); return k;
    },
    dpad(f, extra) { return dpad(f, extra); },
    later(f) { cleanups.push(f); },
    get paused() { return paused || !ov.hidden; },
    menu: () => {}, test: {},
  };
  window.__agintsGame = ctx;
  $('[data-hscorel]').textContent = str('score'); $('[data-hextral]').textContent = '';
  cur = { id, ctx, realtime: t.dataset.realtime === '1', cleanups };
  try {
    const mod = await import('./' + id + '.js' + V);
    if (!cur || cur.id !== id) return;
    const end = await mod.default(ctx); if (typeof end === 'function') cleanups.push(end);
  } catch (e) { console.error(e); overlay({ icon: '⚠️', title: str('loadFail'), buttons: [{ label: str('back'), fn: () => close() }] }); }
  player.scrollIntoView({ behavior: 'smooth', block: 'start' });
  stage.focus({ preventScroll: true });
}
function close(push = true) {
  if (cur) { cur.cleanups.forEach((f) => { try { f(); } catch (e) {} }); cur = null; }
  keyHandlers = []; keyUpHandlers = []; overlay(null); stage.replaceChildren(); player.querySelectorAll('.gpad').forEach((p) => p.remove());
  player.hidden = true; page.classList.remove('playing'); document.body.classList.remove('gplaying'); paintProgress();
  if (push && location.hash) history.pushState(null, '', location.pathname);
}
tiles.forEach((t) => t.addEventListener('click', () => open(t.dataset.gid)));
$('[data-gback]').addEventListener('click', () => { close(); const t = document.querySelector('.gtiles'); if (t) t.scrollIntoView({ block: 'start' }); });
$('[data-grestart]').addEventListener('click', () => { if (cur) { sound.play('click'); const id = cur.id; open(id, false); } });
$('[data-gmenu]').addEventListener('click', () => { if (cur) { paused = false; cur.ctx.menu(); } });
$('[data-gfull]').addEventListener('click', () => { const f = document.fullscreenElement; if (f) document.exitFullscreen(); else if (player.requestFullscreen) player.requestFullscreen().catch(() => {}); });
window.addEventListener('popstate', () => { const id = location.hash.slice(1); if (id && tiles.some((t) => t.dataset.gid === id)) open(id, false); else close(false); });

/* category filter */
document.querySelectorAll('[data-gcat]').forEach((b) => b.addEventListener('click', () => {
  const c = b.dataset.gcat; document.querySelectorAll('[data-gcat]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  tiles.forEach((t) => { t.hidden = c !== 'all' && t.dataset.cat !== c; });
}));
paintProgress();
const first = location.hash.slice(1); if (first) open(first, false);
