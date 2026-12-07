// Echo: repeat a growing pattern of lights and notes. 4-pad mode, plus a 6-pad mode once you reach round 8.
export default function simon(ctx) {
  const PADS = [['#ff5b6e', 329.6], ['#2bb673', 392], ['#3d8bff', 493.9], ['#ffc83d', 587.3], ['#a259ff', 659.3], ['#18c1c9', 784]];
  const KEYS = [['1', 'ArrowUp'], ['2', 'ArrowRight'], ['3', 'ArrowDown'], ['4', 'ArrowLeft'], ['5'], ['6']];
  let count, seq, idx, state, round, tok = 0;
  const box = document.createElement('div'); box.className = 'echo'; const msg = document.createElement('p'); msg.className = 'echo-msg'; ctx.stage.append(msg, box);
  let pads = [];
  function build(k) {
    count = k; box.replaceChildren(); box.dataset.n = k;
    pads = PADS.slice(0, k).map(([col], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'echo-pad'; b.style.setProperty('--c', col); b.setAttribute('aria-label', 'Pad ' + (i + 1)); const s = document.createElement('span'); s.textContent = i + 1; b.append(s); b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(i); }); box.append(b); return b; });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function flash(i, ms) { pads[i].classList.add('on'); ctx.sound.note(PADS[i][1], ms / 1000); await wait(ms); pads[i].classList.remove('on'); }
  async function play() {
    const my = ++tok; state = 'watch'; msg.textContent = ctx.str('watch'); box.classList.add('lock'); await wait(600);
    const sp = Math.max(170, 520 - round * 22);
    for (const i of seq) { if (my !== tok) return; await flash(i, sp); await wait(sp * .35); }
    if (my !== tok) return; state = 'input'; idx = 0; msg.textContent = ctx.str('yourTurn'); box.classList.remove('lock');
  }
  function next() { round = seq.length + 1; seq.push(Math.floor(Math.random() * count)); ctx.hud({ level: round, score: round - 1, scoreLabel: ctx.str('round') }); play(); }
  async function press(i) {
    if (state !== 'input') return; flash(i, 200);
    if (seq[idx] !== i) {
      state = 'over'; ++tok; ctx.sound.play('lose'); pads[seq[idx]].classList.add('want'); const got = seq.length - 1, nb = ctx.best(got);
      const d = ctx.save(); if (got >= 8 && !d.six) { d.six = 1; ctx.store(d); }
      msg.textContent = ctx.str('wrong');
      setTimeout(() => ctx.overlay({ icon: '🎵', title: ctx.str('reached', seq.length), text: nb ? ctx.str('newBest') : '', buttons: [{ label: ctx.str('again'), fn: () => begin(count) }, { label: ctx.str('mode'), fn: menu }] }), 700);
      return;
    }
    idx++;
    if (idx === seq.length) { state = 'wait'; ctx.hud({ score: seq.length }); if (seq.length % 5 === 0) ctx.sound.play('coin'); await wait(500); next(); }
  }
  function begin(k) { ctx.overlay(null); build(k); seq = []; round = 0; next(); }
  function menu() {
    const d = ctx.save(), opts = document.createElement('div'); opts.className = 'gov-opts';
    [[4, true], [6, !!d.six]].forEach(([k, ok]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm' + (k === 4 ? ' coral' : ' ghost'); b.textContent = ctx.str('pads', k) + (ok ? '' : ' 🔒'); b.disabled = !ok; b.addEventListener('click', () => begin(k)); opts.append(b); });
    ctx.overlay({ icon: '🎵', title: ctx.str('mode'), text: d.six ? '' : ctx.str('sixLock'), node: opts, buttons: seq && seq.length && state !== 'over' ? [{ label: ctx.str('back'), fn: () => {} }] : [], esc: true });
  }
  ctx.menu = menu;
  ctx.test = { lose: () => { if (!seq.length) begin(4); state = 'input'; idx = 0; press((seq[0] + 1) % count); } };
  ctx.onKey((e) => { const i = KEYS.findIndex((k) => k.includes(e.key)); if (i >= 0 && i < count && !e.repeat) press(i); });
  ctx.later(() => { ++tok; });
  build(4); seq = []; round = 0; state = 'idle';
  ctx.hud({ level: 1, score: 0, scoreLabel: ctx.str('round') });
  ctx.overlay({ icon: '🎵', title: 'Echo', text: ctx.str('watch') + ' → ' + ctx.str('yourTurn'), buttons: [{ label: ctx.str('play'), fn: () => begin(4) }, { label: ctx.str('mode'), fn: menu }] });
}
