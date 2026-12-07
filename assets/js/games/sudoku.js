// Sudoku: four difficulties × 20 puzzles, each with exactly one solution. Notes, hints, undo.
export default function sudoku(ctx) {
  const DIFFS = [['easy', 40], ['medium', 32], ['hard', 27], ['expert', 23]], PER = 20;
  let diff, num, sol, puz, val, notes, given, curI = 40, noteMode = false, hist, mistakes, hints, done, t0, timer;

  function solve(a, rnd, limit = 2) {
    let count = 0; const rows = new Array(9).fill(0), cols = new Array(9).fill(0), box = new Array(9).fill(0);
    for (let i = 0; i < 81; i++) if (a[i]) { const b = 1 << a[i], r = i / 9 | 0, c = i % 9; rows[r] |= b; cols[c] |= b; box[(r / 3 | 0) * 3 + (c / 3 | 0)] |= b; }
    const go = () => {
      let bi = -1, bm = 0, bc = 10;
      for (let i = 0; i < 81; i++) { if (a[i]) continue; const r = i / 9 | 0, c = i % 9, m = ~(rows[r] | cols[c] | box[(r / 3 | 0) * 3 + (c / 3 | 0)]) & 0x3fe; let k = 0; for (let v = m; v; v &= v - 1) k++; if (k < bc) { bc = k; bi = i; bm = m; if (!k) return false; } }
      if (bi < 0) { count++; return count >= limit; }
      const r = bi / 9 | 0, c = bi % 9, bx = (r / 3 | 0) * 3 + (c / 3 | 0); const ds = []; for (let d = 1; d <= 9; d++) if (bm & (1 << d)) ds.push(d);
      if (rnd) ds.sort(() => rnd() - .5);
      for (const d of ds) { const b = 1 << d; a[bi] = d; rows[r] |= b; cols[c] |= b; box[bx] |= b; if (go()) return true; rows[r] &= ~b; cols[c] &= ~b; box[bx] &= ~b; a[bi] = 0; }
      return false;
    };
    go(); return count;
  }
  function make(d, n) {
    const r = ctx.rng('sdk' + d + ':' + n), full = new Array(81).fill(0);
    (function fill() { const a = full; const rnd = r; const rows = new Array(9).fill(0), cols = new Array(9).fill(0), box = new Array(9).fill(0); const go = (i) => { if (i === 81) return true; const rr = i / 9 | 0, c = i % 9, bx = (rr / 3 | 0) * 3 + (c / 3 | 0); const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => rnd() - .5); for (const v of ds) { const b = 1 << v; if ((rows[rr] | cols[c] | box[bx]) & b) continue; a[i] = v; rows[rr] |= b; cols[c] |= b; box[bx] |= b; if (go(i + 1)) return true; rows[rr] &= ~b; cols[c] &= ~b; box[bx] &= ~b; } a[i] = 0; return false; }; go(0); })();
    const p = full.slice(), order = [...Array(81).keys()].sort(() => r() - .5), target = DIFFS[d][1]; let clues = 81;
    for (const i of order) { if (clues <= target) break; const keep = p[i]; p[i] = 0; if (solve(p.slice()) !== 1) p[i] = keep; else clues--; }
    return [p, full];
  }
  const wrap = document.createElement('div'); wrap.className = 'sdk-wrap';
  const board = document.createElement('div'); board.className = 'sdk'; wrap.append(board);
  const pad = document.createElement('div'); pad.className = 'gnum';
  const tools = document.createElement('div'); tools.className = 'gbar';
  ctx.stage.append(wrap, pad, tools);
  const cells = [];
  for (let i = 0; i < 81; i++) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sc'; b.dataset.i = i; b.addEventListener('click', () => { curI = i; paint(); }); board.append(b); cells.push(b); }
  for (let d = 1; d <= 9; d++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = d; b.addEventListener('click', () => input(d)); pad.append(b); }
  const mk = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm ghost'; b.textContent = label; b.addEventListener('click', fn); tools.append(b); return b; };
  const noteBtn = mk('✏️ ' + ctx.str('notes'), () => { noteMode = !noteMode; noteBtn.setAttribute('aria-pressed', noteMode ? 'true' : 'false'); });
  noteBtn.setAttribute('aria-pressed', 'false');
  mk('⌫ ' + ctx.str('erase'), () => input(0)); mk('💡 ' + ctx.str('hint'), hint); mk('↶ ' + ctx.str('undo'), undo);

  function start(d, n) {
    diff = d; num = n; [puz, sol] = make(d, n); val = puz.slice(); given = puz.map(Boolean); notes = Array.from({ length: 81 }, () => new Set()); hist = []; mistakes = 0; hints = 0; done = false; curI = given.indexOf(false);
    clearInterval(timer); t0 = Date.now(); timer = setInterval(() => ctx.hud({ score: fmt((Date.now() - t0) / 1000) }), 1000);
    ctx.hud({ level: ctx.str(DIFFS[d][0]) + ' ' + n, score: '0:00', scoreLabel: ctx.str('time'), extra: 0, extraLabel: ctx.str('mistakes') }); paint();
  }
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function input(d) {
    if (done || given[curI]) return;
    if (noteMode && d) { hist.push([curI, val[curI], new Set(notes[curI])]); notes[curI].has(d) ? notes[curI].delete(d) : notes[curI].add(d); ctx.sound.play('click'); paint(); return; }
    hist.push([curI, val[curI], new Set(notes[curI])]); val[curI] = d; notes[curI].clear();
    if (d && d !== sol[curI]) { mistakes++; ctx.sound.play('bad'); ctx.hud({ extra: mistakes }); }
    else if (d) { ctx.sound.play('move'); const r = curI / 9 | 0, c = curI % 9; for (let k = 0; k < 9; k++) { notes[r * 9 + k].delete(d); notes[k * 9 + c].delete(d); notes[((r / 3 | 0) * 3 + (k / 3 | 0)) * 9 + (c / 3 | 0) * 3 + k % 3].delete(d); } }
    paint(); if (val.every((v, i) => v === sol[i])) win();
  }
  function hint() { if (done) return; let i = val[curI] !== sol[curI] && !given[curI] ? curI : val.findIndex((v, k) => v !== sol[k]); if (i < 0) return; curI = i; hints++; hist.push([i, val[i], new Set(notes[i])]); val[i] = sol[i]; notes[i].clear(); ctx.sound.play('coin'); paint(); if (val.every((v, k) => v === sol[k])) win(); }
  function undo() { const h = hist.pop(); if (!h || done) return; [curI] = h; val[h[0]] = h[1]; notes[h[0]] = h[2]; paint(); }
  function win() {
    done = true; clearInterval(timer); const secs = (Date.now() - t0) / 1000, stars = mistakes + hints === 0 ? 3 : mistakes + hints <= 3 ? 2 : 1; ctx.sound.play('win');
    const s = ctx.save(); s.u = s.u || {}; s.s = s.s || {}; s.u[diff] = Math.max(s.u[diff] || 1, Math.min(PER, num + 1)); s.s[diff] = s.s[diff] || {}; s.s[diff][num] = Math.max(s.s[diff][num] || 0, stars); s.unlocked = Math.max(...Object.values(s.u)); ctx.store(s);
    ctx.overlay({ icon: '🔢', title: ctx.str('solved'), text: fmt(secs), stars, buttons: num < PER ? [{ label: ctx.str('next'), fn: () => start(diff, num + 1) }, { label: ctx.str('levels'), fn: menu }] : [{ label: ctx.str('levels'), fn: menu }] });
  }
  function paint() {
    const cv = val[curI];
    cells.forEach((b, i) => {
      const r = i / 9 | 0, c = i % 9, cr = curI / 9 | 0, cc = curI % 9, same = (r === cr || c === cc || ((r / 3 | 0) === (cr / 3 | 0) && (c / 3 | 0) === (cc / 3 | 0)));
      b.className = 'sc' + (given[i] ? ' gv' : '') + (i === curI ? ' cur' : same ? ' rel' : '') + (val[i] && cv && val[i] === cv && i !== curI ? ' same' : '') + (val[i] && val[i] !== sol[i] ? ' bad' : '') + (c % 3 === 2 && c < 8 ? ' br' : '') + (r % 3 === 2 && r < 8 ? ' bb' : '');
      if (val[i]) { b.textContent = val[i]; } else if (notes[i].size) { b.replaceChildren(); const n = document.createElement('span'); n.className = 'sn'; for (let d = 1; d <= 9; d++) { const s = document.createElement('i'); s.textContent = notes[i].has(d) ? d : ''; n.append(s); } b.append(n); } else b.textContent = '';
      b.setAttribute('aria-label', 'Row ' + (r + 1) + ' column ' + (c + 1) + (val[i] ? ', ' + val[i] : ', empty'));
    });
    const counts = new Array(10).fill(0); val.forEach((v, i) => { if (v && v === sol[i]) counts[v]++; });
    [...pad.children].forEach((b, k) => { b.disabled = counts[k + 1] >= 9; });
  }
  function menu() {
    const s = ctx.save(), box = document.createElement('div'); box.className = 'gov-opts';
    DIFFS.forEach(([k], d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm' + (d === diff ? '' : ' ghost'); b.textContent = ctx.str(k); b.addEventListener('click', () => pick(d)); box.append(b); });
    const pick = (d) => ctx.levelPicker(PER, (s.u && s.u[d]) || 1, s.s && s.s[d], (n) => start(d, n), { title: ctx.str(DIFFS[d][0]), buttons: [{ label: ctx.str('back'), fn: menu }] });
    ctx.overlay({ icon: '🔢', title: ctx.str('difficulty'), node: box, buttons: [{ label: ctx.str('back'), fn: () => {} }], esc: true });
  }
  ctx.menu = menu;
  ctx.onKey((e) => {
    if (done) return; const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key];
    if (d) { const r = curI / 9 | 0, c = curI % 9; if (d === -1 && c > 0) curI--; else if (d === 1 && c < 8) curI++; else if (d === -9 && r > 0) curI -= 9; else if (d === 9 && r < 8) curI += 9; paint(); return; }
    if (/^[1-9]$/.test(e.key)) input(+e.key);
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') input(0);
    else if (e.key === 'n' || e.key === 'N') noteBtn.click();
    else if (e.key === 'h' || e.key === 'H') hint();
    else if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey || true)) undo();
  });
  ctx.test = { win: () => { val = sol.slice(); win(); } };
  ctx.later(() => clearInterval(timer));
  start(0, Math.min(((ctx.save().u || {})[0]) || 1, PER));
}
