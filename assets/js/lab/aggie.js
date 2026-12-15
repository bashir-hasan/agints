// Talk to Aggie: a pet you can talk to. You speak, Aggie says it back in the voice you pick.
// Poke, tap, drag and tickle it; leave it alone and it falls asleep. Every sound is made here in the browser,
// and your voice is only held in memory long enough to play it back. Nothing is uploaded or saved.
export default function aggie(lab) {
  // body-local units match the 250px Aggie drawing; on narrow screens the stage is taller so Aggie stays big.
  const narrow = () => matchMedia('(max-width: 620px)').matches;
  let W = narrow() ? 600 : 960, CX = W / 2;
  const H = 720, S = 1.25, FOOT = 585;
  const cv = lab.canvas(W, H, { label: lab.str('aggieLabel') }), { c, g } = cv;
  const fit = () => { const w = narrow() ? 600 : 960; if (w !== W) { W = w; CX = W / 2; cv.resize(W, H); } };
  addEventListener('resize', fit, { passive: true }); lab.later(() => removeEventListener('resize', fit));
  c.style.cursor = 'grab'; c.style.touchAction = 'none';
  const still = lab.reduce;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);

  /* ================= sound ================= */
  let A = null, master = null, muted = false, noiseBuf = null;
  function audio() {
    if (!A) {
      A = new (window.AudioContext || window.webkitAudioContext)();
      master = A.createGain(); master.gain.value = muted ? 0 : .9;
      const comp = A.createDynamicsCompressor(); master.connect(comp); comp.connect(A.destination);
      lab.later(() => A.close().catch(() => {}));
    }
    if (A.state === 'suspended') A.resume();
    return A;
  }
  function noise() {
    if (!noiseBuf) { const n = A.sampleRate; noiseBuf = A.createBuffer(1, n, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    return noiseBuf;
  }
  function env(gn, t0, a, hold, rel, peak) {
    gn.gain.setValueAtTime(0.0001, t0); gn.gain.linearRampToValueAtTime(peak, t0 + a);
    gn.gain.setValueAtTime(peak, t0 + a + hold); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + a + hold + rel);
  }
  // A small synthetic "voice": a buzzy tone shaped by two vowel filters.
  function vox(p0, p1, dur, o = {}) {
    const a = audio(), t0 = (o.t0 || a.currentTime) + (o.at || 0), f = o.f || [[700, 5], [1200, 6]];
    const os = a.createOscillator(); os.type = 'sawtooth';
    os.frequency.setValueAtTime(p0, t0); os.frequency.exponentialRampToValueAtTime(p1, t0 + dur);
    if (o.vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.vibF || 6; lg.gain.value = o.vib; l.connect(lg); lg.connect(os.frequency); l.start(t0); l.stop(t0 + dur + .1); }
    const sum = a.createGain(); sum.gain.value = 3;
    f.forEach(([fr, q]) => { const b = a.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; os.connect(b); b.connect(sum); });
    const gn = a.createGain(); env(gn, t0, .02, dur * .55, dur * .45, o.vol || .2); sum.connect(gn); gn.connect(master);
    os.start(t0); os.stop(t0 + dur + .1);
    if (o.breath) hiss(.07, { t0, vol: o.breath, f: 2400 });
  }
  function hiss(dur, o = {}) {
    const a = audio(), t0 = (o.t0 || a.currentTime) + (o.at || 0), s = a.createBufferSource(); s.buffer = noise();
    const b = a.createBiquadFilter(); b.type = o.type || 'bandpass'; b.frequency.value = o.f || 3000; b.Q.value = o.q || .8;
    const gn = a.createGain(); env(gn, t0, o.att || .005, dur * .3, dur * .7, o.vol || .2);
    s.connect(b); b.connect(gn); gn.connect(master); s.start(t0, Math.random() * .4); s.stop(t0 + dur + .1);
  }
  function blip(f0, f1, dur, o = {}) {
    const a = audio(), t0 = (o.t0 || a.currentTime) + (o.at || 0), os = a.createOscillator(); os.type = o.type || 'sine';
    os.frequency.setValueAtTime(f0, t0); os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    const gn = a.createGain(); env(gn, t0, .004, dur * .2, dur * .8, o.vol || .25); os.connect(gn); gn.connect(o.dest || master); os.start(t0); os.stop(t0 + dur + .05);
  }
  const SND = {
    giggle(n = 5, hi = 1) { for (let i = 0; i < n; i++) vox((470 + rnd(0, 60)) * hi, 380 * hi, .09, { f: [[620, 5], [1900, 7]], vol: .2, at: i * .115, breath: .06 }); },
    pop() { blip(720, 180, .1, { vol: .3 }); },
    hm() { vox(400, 480, .14, { f: [[400, 5], [1000, 6]], vol: .16, at: .06 }); },
    boing() { blip(150, 520, .26, { type: 'triangle', vol: .26 }); blip(520, 300, .22, { type: 'triangle', vol: .18, at: .26 }); },
    whoa() { vox(560, 230, .9, { f: [[450, 5], [900, 6]], vib: 30, vol: .2 }); blip(1500, 380, .75, { vol: .06 }); },
    hi() { vox(430, 560, .16, { f: [[800, 5], [1300, 6]], vol: .2 }); vox(560, 520, .24, { at: .17, f: [[320, 5], [2300, 7]], vol: .2 }); },
    yawn() { vox(390, 180, 1.5, { f: [[760, 4], [1150, 5]], vib: 9, vol: .2 }); },
    sneeze() {
      vox(330, 420, .34, { f: [[760, 5], [1200, 6]], vol: .17 }); vox(380, 500, .42, { at: .55, f: [[760, 5], [1200, 6]], vol: .2 });
      hiss(.28, { at: 1.3, vol: .55, f: 3600, q: .6 }); vox(540, 250, .26, { at: 1.33, f: [[360, 5], [820, 6]], vol: .22 });
      hiss(.18, { at: 1.95, vol: .12, f: 5000, q: .5 });
    },
    huh() { vox(300, 470, .26, { f: [[600, 5], [1400, 6]], vol: .2 }); },
    snore() { hiss(1.2, { vol: .05, f: 260, q: 1.4, type: 'lowpass', att: .45 }); },
    jump() { blip(220, 680, .22, { type: 'triangle', vol: .22 }); },
    land() { blip(130, 55, .12, { vol: .35 }); },
    wee() { vox(420, 820, .5, { f: [[300, 5], [2300, 7]], vol: .18 }); },
  };

  /* ================= voices ================= */
  const VOICES = {
    people: [['male', '👨'], ['female', '👩'], ['baby', '👶']],
    funny: [['chipmunk', '🐿️'], ['monster', '👹'], ['robot', '🤖'], ['helium', '🎈']],
    animals: [['cat', '🐱'], ['puppy', '🐶'], ['bird', '🐦'], ['bear', '🐻']],
    space: [['alien', '👽'], ['martian', '🛸'], ['astronaut', '🧑‍🚀']],
  };
  // pitch: changes the note without changing speed; rate: speeds up or slows down (and changes the note).
  const FX = {
    male: { pitch: .76, low: 5 }, female: { pitch: 1.33, high: 3 }, baby: { pitch: 1.75, rate: 1.08, hp: 260 },
    chipmunk: { rate: 1.8 }, monster: { pitch: .55, rate: .92, dist: 4, echo: [.09, .3] }, robot: { ring: [55, 1], echo: [.012, .45] }, helium: { pitch: 1.95 },
    cat: { pitch: 1.55, vib: [6, .06], hp: 320, band: [1150, 1.2] }, puppy: { pitch: 1.25, rate: 1.12, dist: 2, trem: [14, .35] },
    bird: { pitch: 2.3, rate: 1.1, trem: [18, .5], hp: 650 }, bear: { pitch: .6, dist: 6, low: 6 },
    alien: { pitch: 1.35, ring: [30, .5], echo: [.09, .35] }, martian: { pitch: .7, vib: [4, .12], echo: [.15, .4] }, astronaut: { radio: true, beep: true },
  };
  let voice = 'chipmunk';
  try { const v = localStorage.getItem('agints.aggieVoice'); if (v && FX[v]) voice = v; } catch (e) {}

  // Granular pitch shift of a whole recording (two overlapping read heads), so the speed stays natural.
  function shift(x, sr, base, vib) {
    if (base === 1 && !vib) return x;
    const G = Math.round(sr * .045), out = new Float32Array(x.length); let ph = 0;
    for (let i = 0; i < x.length; i++) {
      const r = vib ? base * (1 + vib[1] * Math.sin(2 * Math.PI * vib[0] * i / sr)) : base;
      ph = (ph + (1 - r) + G) % G;
      const d1 = ph, d2 = (ph + G / 2) % G;
      const rd = (d) => { const p = i - d, i0 = Math.floor(p); if (i0 < 0) return 0; const f = p - i0; return x[i0] * (1 - f) + (x[i0 + 1] || 0) * f; };
      out[i] = rd(d1) * Math.sin(Math.PI * d1 / G) + rd(d2) * Math.sin(Math.PI * d2 / G);
    }
    return out;
  }
  function curve(k) { const n = 2048, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; cv[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return cv; }

  let talking = false, talkAn = null, talkData = null, coolUntil = 0;
  function sayBack(samples, sr) {
    const a = audio(), fx = FX[voice];
    let x = shift(samples, sr, fx.pitch || 1, fx.vib);
    let pk = 0; for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
    const gain = Math.min(6, .85 / Math.max(.02, pk));
    const buf = a.createBuffer(1, x.length, sr); const d = buf.getChannelData(0); for (let i = 0; i < x.length; i++) d[i] = x[i] * gain;
    const src = a.createBufferSource(); src.buffer = buf; src.playbackRate.value = fx.rate || 1;
    const t0 = a.currentTime + .05, nodes = [];
    let node = src; const add = (n) => { node.connect(n); nodes.push(n); node = n; return n; };
    if (fx.hp) { const b = a.createBiquadFilter(); b.type = 'highpass'; b.frequency.value = fx.hp; add(b); }
    if (fx.low) { const b = a.createBiquadFilter(); b.type = 'lowshelf'; b.frequency.value = 220; b.gain.value = fx.low; add(b); }
    if (fx.high) { const b = a.createBiquadFilter(); b.type = 'highshelf'; b.frequency.value = 3000; b.gain.value = fx.high; add(b); }
    if (fx.band) { const dry = a.createGain(), b = a.createBiquadFilter(), mix = a.createGain(); b.type = 'bandpass'; b.frequency.value = fx.band[0]; b.Q.value = fx.band[1]; dry.gain.value = .7; node.connect(dry); node.connect(b); dry.connect(mix); b.connect(mix); node = mix; }
    if (fx.radio) { const h = a.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 500; add(h); const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 2800; add(l); const s = a.createWaveShaper(); s.curve = curve(10); add(s); const gq = a.createGain(); gq.gain.value = .55; add(gq); }
    if (fx.dist) { const s = a.createWaveShaper(); s.curve = curve(fx.dist); add(s); const gq = a.createGain(); gq.gain.value = .7; add(gq); }
    if (fx.ring) {
      const dry = a.createGain(), ring = a.createGain(), mix = a.createGain(), os = a.createOscillator();
      dry.gain.value = 1 - fx.ring[1]; ring.gain.value = 0; os.frequency.value = fx.ring[0]; os.connect(ring.gain); os.start(t0); os.stop(t0 + buf.duration / (fx.rate || 1) + 1);
      node.connect(dry); node.connect(ring); dry.connect(mix); ring.connect(mix); node = mix;
    }
    if (fx.trem) {
      const tg = a.createGain(), os = a.createOscillator(), og = a.createGain(); tg.gain.value = 1 - fx.trem[1] / 2; og.gain.value = fx.trem[1] / 2; os.frequency.value = fx.trem[0];
      os.connect(og); og.connect(tg.gain); os.start(t0); os.stop(t0 + buf.duration / (fx.rate || 1) + 1); add(tg);
    }
    if (fx.echo) { const dl = a.createDelay(1), fb = a.createGain(), mix = a.createGain(); dl.delayTime.value = fx.echo[0]; fb.gain.value = fx.echo[1]; node.connect(mix); node.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(mix); node = mix; }
    talkAn = a.createAnalyser(); talkAn.fftSize = 512; talkData = new Float32Array(talkAn.fftSize);
    node.connect(talkAn); talkAn.connect(master);
    const len = buf.duration / (fx.rate || 1);
    if (fx.beep) { blip(2525, 2525, .2, { t0: t0 - .02, vol: .08, type: 'sine' }); blip(2475, 2475, .2, { t0: t0 + len + .05, vol: .08 }); }
    talking = true; poke(); src.start(t0);
    src.onended = () => { setTimeout(() => { talking = false; coolUntil = performance.now() + 450; }, fx.echo ? 350 : 60); };
  }

  /* ================= microphone: listen, and catch each thing you say ================= */
  let mic = null, listening = false, level = 0, heard = false;
  async function micOn() {
    const a = audio(); lab.msg('');
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }); }
    catch (e) { lab.msg(lab.str(navigator.mediaDevices ? 'micBlocked' : 'noMedia')); return false; }
    const src = a.createMediaStreamSource(stream), sink = a.createGain(); sink.gain.value = 0; sink.connect(a.destination);
    let node;
    try { await a.audioWorklet.addModule('/assets/js/lab/talk-worklet.js' + lab.v); node = new AudioWorkletNode(a, 'agints-tap'); node.port.onmessage = (e) => chunk(e.data); }
    catch (e) { node = a.createScriptProcessor(2048, 1, 1); node.onaudioprocess = (e) => chunk(new Float32Array(e.inputBuffer.getChannelData(0))); }
    src.connect(node); node.connect(sink);
    mic = { stream, src, node, sink, sr: a.sampleRate };
    listening = true; lab.msg(lab.str('sayHi')); setTimeout(() => { if (listening) lab.msg(''); }, 3500);
    return true;
  }
  function micOff() {
    listening = false; rec = null; heard = false;
    if (mic) { mic.stream.getTracks().forEach((t) => t.stop()); try { mic.src.disconnect(); mic.node.disconnect(); } catch (e) {} mic = null; }
  }
  lab.later(micOff);
  let floor = .01, hot = 0, rec = null, pre = [], silent = 0;
  function chunk(f) {
    if (!mic) return;
    let s = 0; for (let i = 0; i < f.length; i++) s += f[i] * f[i];
    const rms = Math.sqrt(s / f.length), sec = f.length / mic.sr;
    level = Math.max(level * .6, Math.min(1, rms * 8));
    if (talking || performance.now() < coolUntil) { rec = null; hot = 0; pre = []; heard = false; return; }
    const th = Math.max(.014, floor * 3.2);
    if (!rec) {
      floor = rms < floor ? floor * .9 + rms * .1 : floor * .998 + rms * .002;
      pre.push(f); if (pre.length * sec > .35) pre.shift();
      if (rms > th) { if (++hot >= 2) { rec = { parts: pre.slice(), len: 0 }; rec.len = rec.parts.reduce((n, p) => n + p.length, 0); silent = 0; heard = true; poke(); if (asleep) wake(); } }
      else hot = 0;
      return;
    }
    rec.parts.push(f); rec.len += f.length;
    silent = rms < th * .7 ? silent + sec : 0;
    if (silent > .8 || rec.len / mic.sr > 8) {
      const keepN = rec.len - Math.round(Math.max(0, silent - .15) * mic.sr), out = new Float32Array(keepN); let o = 0;
      for (const p of rec.parts) { const n = Math.min(p.length, keepN - o); if (n <= 0) break; out.set(p.subarray(0, n), o); o += n; }
      const spoken = rec.len / mic.sr - silent; rec = null; hot = 0; pre = []; heard = false;
      if (spoken > .3) sayBack(out, mic.sr);
    }
  }

  /* ================= state ================= */
  let time = 0, lastAct = 0, asleep = false, act = null, dancing = false, danceT0 = 0, sched = 0, step = 0;
  const off = { x: 0, y: 0, vx: 0, vy: 0 }, ptr = { x: W / 2, y: 300, t: -9 }, wander = { x: W / 2, y: 300, t: 0 };
  let drag = null, flips = [], lastDX = 0, moveAcc = 0, nextBlink = 2, blinkT = -1, nextZ = 0, nextSnore = 0;
  const parts = [];
  const cur = { y: 0, rot: 0, sx: 1, sy: 1, armL: .35, armR: .35, mouth: 0, eye: 1, brow: 0, blush: 0, lean: 0, lx: 0, ly: 0 };
  function poke() { lastAct = time; }
  function start(name, dur) { act = { name, t: 0, dur, fired: {} }; poke(); if (asleep && name !== 'wake') wake(true); }
  function wake(quiet) { asleep = false; if (!quiet) { act = { name: 'wake', t: 0, dur: .8, fired: {} }; SND.huh(); } }
  const ACTS = {
    giggle() { start('giggle', 1.4); SND.giggle(); },
    boop() { start('boop', .6); SND.pop(); SND.hm(); },
    dizzy() { start('dizzy', 2.8); SND.whoa(); },
    tickle() { start('tickle', 2.2); SND.giggle(9, 1.15); for (let i = 0; i < 6; i++) parts.push({ k: 'heart', x: CX + rnd(-120, 120), y: 330 + rnd(-40, 60), vx: rnd(-30, 30), vy: rnd(-90, -50), life: 0, max: rnd(1.2, 1.8) }); },
    wave() { start('wave', 2.2); SND.hi(); },
    sneeze() { start('sneeze', 2.5); SND.sneeze(); },
    jump() { start('jump', 1.05); SND.jump(); },
    yawn() { start('yawn', 2.1); SND.yawn(); },
  };

  /* ================= dance beat ================= */
  const BPM = 112, SPB = 60 / BPM, ST = SPB / 4;
  const BASS = [55, 55, 73.4, 65.4], MEL = [440, 523.3, 587.3, 659.3, 784];
  function kick(t) { blip(150, 45, .14, { t0: t, vol: .7 }); }
  function hat(t, v = .1) { hiss(.04, { t0: t, vol: v, f: 7500, type: 'highpass', q: .5 }); }
  function clap(t) { hiss(.13, { t0: t, vol: .32, f: 1500, q: .7 }); }
  function bass(t, f) { const a = audio(), os = a.createOscillator(), lp = a.createBiquadFilter(), gn = a.createGain(); os.type = 'sawtooth'; os.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 380; env(gn, t, .01, ST * 1.2, ST * .8, .22); os.connect(lp); lp.connect(gn); gn.connect(master); os.start(t); os.stop(t + ST * 2.2); }
  function pluck(t, f) { blip(f, f * .995, .14, { t0: t, type: 'triangle', vol: .07 }); }
  function schedule() {
    if (!dancing) return;
    while (danceT0 + step * ST < A.currentTime + .15) {
      const t = danceT0 + step * ST, s = step % 16, bar = Math.floor(step / 16) % 4;
      if (s === 0 || s === 8 || (s === 10 && bar % 2)) kick(t);
      if (s === 4 || s === 12) clap(t);
      if (s % 2 === 0) hat(t, s % 4 === 2 ? .12 : .06);
      if ([0, 3, 6, 8, 11, 14].includes(s)) bass(t, BASS[bar] * (s === 6 || s === 14 ? 2 : 1));
      if ([2, 6, 10, 13].includes(s)) pluck(t, MEL[(s + bar * 3) % MEL.length]);
      step++;
    }
  }
  function setDance(on) {
    dancing = on; poke(); if (asleep) wake(true);
    if (on) { audio(); danceT0 = A.currentTime + .08; step = 0; clearInterval(sched); sched = setInterval(schedule, 40); schedule(); }
    else clearInterval(sched);
    danceBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); danceBtn.lastChild.textContent = lab.str(on ? 'stopDance' : 'dance');
  }
  lab.later(() => clearInterval(sched));

  /* ================= pointer: eyes, poke, drag, tickle ================= */
  const toCanvas = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  const centerY = () => FOOT + cur.y - 145 * S;
  const local = (p) => ({ x: (p.x - CX - off.x * .25) / S, y: (p.y - centerY()) / S });
  const onBody = (p) => { const l = local(p); return Math.hypot(l.x, l.y) < 145; };
  const winMove = (e) => { const p = toCanvas(e); ptr.x = p.x; ptr.y = p.y; ptr.t = time; };
  window.addEventListener('pointermove', winMove, { passive: true }); lab.later(() => window.removeEventListener('pointermove', winMove));
  c.addEventListener('pointerdown', (e) => {
    audio(); const p = toCanvas(e); poke();
    if (asleep) { wake(); return; }
    if (!onBody(p)) return;
    drag = { x0: p.x, y0: p.y, t0: time, moved: false, id: e.pointerId };
    try { c.setPointerCapture(e.pointerId); } catch (er) {}
    c.style.cursor = 'grabbing';
  });
  c.addEventListener('pointermove', (e) => {
    const p = toCanvas(e);
    if (onBody(p) || drag) {
      // tickle: quick back-and-forth rubbing over Aggie
      const dx = e.movementX || 0; moveAcc += Math.abs(dx);
      if (dx && Math.sign(dx) !== Math.sign(lastDX) && moveAcc > 10) { flips.push(time); moveAcc = 0; lastDX = dx; }
      else if (dx) lastDX = dx;
      flips = flips.filter((t) => time - t < 1.1);
      if (flips.length >= 6 && (!act || act.name !== 'tickle')) { flips = []; ACTS.tickle(); }
      poke();
    }
    if (drag) {
      const dx = p.x - drag.x0, dy = p.y - drag.y0;
      if (Math.hypot(dx, dy) > 12) drag.moved = true;
      drag.dx = clamp(dx, -170, 170); drag.dy = clamp(dy, -110, 110);
    }
    c.style.cursor = drag ? 'grabbing' : onBody(p) ? 'grab' : 'default';
  });
  const up = (e) => {
    if (!drag) return;
    const p = toCanvas(e), d = drag; drag = null; c.style.cursor = 'grab';
    if (d.moved) { SND.boing(); return; }
    if (time - d.t0 > .5) return;
    const l = local(p);
    if (l.y < -60) ACTS.dizzy(); else if (l.y > 40) ACTS.giggle(); else ACTS.boop();
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { drag = null; });

  /* ================= controls ================= */
  const talkRow = lab.row();
  const talkBtn = lab.button(lab.str('talk'), async () => {
    if (listening) { micOff(); talkBtn.lastChild.textContent = lab.str('talk'); talkBtn.setAttribute('aria-pressed', 'false'); return; }
    talkBtn.disabled = true; const ok = await micOn(); talkBtn.disabled = false;
    if (ok) { talkBtn.lastChild.textContent = lab.str('stopTalk'); talkBtn.setAttribute('aria-pressed', 'true'); }
  }, { primary: true, icon: '🎙️', row: talkRow });
  talkBtn.setAttribute('aria-pressed', 'false');
  const muteBtn = lab.button(lab.str('soundOn'), () => {
    muted = !muted; if (master) master.gain.value = muted ? 0 : .9;
    muteBtn.lastChild.textContent = lab.str(muted ? 'soundOff' : 'soundOn'); muteBtn.firstChild.textContent = muted ? '🔇' : '🔊';
  }, { icon: '🔊', row: talkRow });

  const groups = [];
  const pickVoice = (k) => {
    voice = k; groups.forEach((gr) => gr.set(k)); try { localStorage.setItem('agints.aggieVoice', k); } catch (e) {}
    audio(); poke(); if (asleep) wake(true);
    start('costume', .7); SND.wee();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; parts.push({ k: 'spark', x: CX + Math.cos(a) * 60, y: centerY() + Math.sin(a) * 60, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, life: 0, max: .6 }); }
  };
  for (const [grp, items] of Object.entries(VOICES)) groups.push(lab.group(lab.str('v_' + grp), items.map(([k, ic]) => [k, ic + ' ' + lab.str('v_' + k)]), voice, pickVoice));

  const trickRow = lab.row(lab.str('tricks'));
  lab.button(lab.str('wave'), () => ACTS.wave(), { icon: '👋', row: trickRow });
  const danceBtn = lab.button(lab.str('dance'), () => setDance(!dancing), { icon: '🎵', row: trickRow }); danceBtn.setAttribute('aria-pressed', 'false');
  lab.button(lab.str('sneeze'), () => ACTS.sneeze(), { icon: '🤧', row: trickRow });
  lab.button(lab.str('jump'), () => ACTS.jump(), { icon: '⤴️', row: trickRow });
  lab.button(lab.str('giggle'), () => ACTS.tickle(), { icon: '🤭', row: trickRow });
  lab.button(lab.str('dizzy'), () => ACTS.dizzy(), { icon: '💫', row: trickRow });
  lab.button(lab.str('sleep'), () => { if (!asleep) { setDance(false); ACTS.yawn(); act.thenSleep = true; } }, { icon: '😴', row: trickRow });

  // On a phone held upright the player fills the screen: the first tap on Aggie or an option lines it up under the header.
  const player = c.closest('[data-lxplayer]');
  const fitPlayer = () => {
    if (!player || !matchMedia('(max-width: 900px) and (orientation: portrait)').matches) return;
    const r = player.getBoundingClientRect(); if (Math.abs(r.top - 72) > 24) player.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  };
  player && player.addEventListener('pointerdown', fitPlayer, { passive: true });

  /* ================= animation ================= */
  lab.loop((dt) => {
    time += dt;
    if (dancing && A) schedule();
    // fall asleep when left alone
    if (!asleep && !act && !dancing && !talking && !heard && !drag && time - lastAct > 28) { ACTS.yawn(); act.thenSleep = true; }

    const P = { y: 0, rot: 0, sx: 1, sy: 1, armL: .35, armR: .35, mouth: 0, shape: 'smile', eye: 1, eyeMode: 'normal', brow: 0, blush: 0, lean: 0, look: true };
    let spin = 0, stars = false;
    const br = Math.sin(time * (asleep ? 1.3 : 2.2));
    P.sy += br * (asleep ? .025 : .014); P.sx -= br * (asleep ? .015 : .009);

    if (asleep) {
      P.eyeMode = 'closed'; P.shape = 'o'; P.mouth = .15 + br * .05; P.look = false; P.rot = -.06; P.armL = .2; P.armR = .2; P.blush = .25;
      if (time > nextZ) { nextZ = time + 1.4; parts.push({ k: 'z', x: CX + 110, y: centerY() - 120, vx: rnd(20, 40), vy: -45, life: 0, max: 2.6, s: rnd(.8, 1.2) }); }
      if (time > nextSnore) { nextSnore = time + 3.4; if (A) SND.snore(); }
    }
    if (listening && !asleep && !talking) {
      if (heard) { P.brow = .7; P.rot = .06; P.armR = 2.55; P.lean = 1; P.eye = 1.08; P.shape = 'o'; P.mouth = .15; }
      else { P.brow = .2; }
    }
    if (dancing && A) {
      const b = (A.currentTime - danceT0) / SPB, bi = Math.floor(b), ph = b - bi, side = bi % 2 ? 1 : -1, amp = still ? .35 : 1;
      P.y = -Math.abs(Math.sin(Math.PI * ph)) * 28 * amp; P.rot = side * .09 * Math.sin(Math.PI * ph) * amp;
      if (ph < .12) { P.sy = .93; P.sx = 1.05; }
      P.armL = side > 0 ? 2.6 : .9; P.armR = side > 0 ? .9 : 2.6; P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .35; P.blush = .3;
      if (Math.random() < dt * 2.2) parts.push({ k: 'note', x: CX + rnd(-W * .23, W * .23), y: centerY() + rnd(-60, 40), vx: rnd(-20, 20), vy: rnd(-70, -40), life: 0, max: 2, s: rnd(.8, 1.3), c: ['#ff5b2e', '#ffc83d', '#7ee2a8', '#8fb8ff', '#c9a7ff'][Math.floor(rnd(0, 5))] });
    }
    if (act) {
      act.t += dt; const k = act.t / act.dur, t = act.t, fire = (n, at, f) => { if (t >= at && !act.fired[n]) { act.fired[n] = 1; f(); } };
      switch (act.name) {
        case 'giggle':
          P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .55; P.y = -Math.abs(Math.sin(t * 24)) * 7; P.rot = Math.sin(t * 30) * .05; P.armL = -.35; P.armR = -.35; P.blush = .45; P.sy *= 1 + Math.sin(t * 24) * .03; break;
        case 'boop':
          P.eyeMode = t < .25 ? 'squint' : 'normal'; P.sy *= t < .12 ? .9 : 1; P.sx *= t < .12 ? 1.06 : 1; P.shape = 'o'; P.mouth = .2; P.brow = .4; break;
        case 'tickle':
          P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .5 + Math.sin(t * 18) * .15; P.blush = 1; P.rot = Math.sin(t * 22) * .07; P.y = -Math.abs(Math.sin(t * 16)) * 6; P.armL = -.3 + Math.sin(t * 20) * .2; P.armR = -.3 - Math.sin(t * 20) * .2; break;
        case 'dizzy':
          if (t < .75) { spin = still ? Math.sin(t * 40) * .1 : ease(t / .75) * Math.PI * 2; P.armL = 1.6; P.armR = 1.6; P.eyeMode = 'squint'; }
          else { P.eyeMode = 'spiral'; P.rot = Math.sin(t * 5) * .13; P.shape = 'wavy'; P.mouth = .3; stars = true; P.armL = .7 + Math.sin(t * 5) * .3; P.armR = .7 - Math.sin(t * 5) * .3; }
          break;
        case 'wave':
          P.armR = 2.45 + Math.sin(t * 13) * .38; P.shape = 'open'; P.mouth = t < .5 ? .45 : .2; P.eyeMode = t < .6 ? 'happy' : 'normal'; P.rot = -.05; P.brow = .3; break;
        case 'sneeze':
          if (t < 1.3) { const b = ease(t / 1.3); P.rot = -.14 * b; P.y = -8 * b; P.brow = .8 * b; P.shape = 'o'; P.mouth = .1 + .55 * b; P.eyeMode = t > .9 ? 'squint' : 'normal'; P.eye = 1 - b * .3; P.armL = .35 + b * .6; P.armR = .35 + b * .6; P.look = false; }
          else if (t < 1.55) { P.rot = .2; P.sx = 1.1; P.sy = .88; P.eyeMode = 'closed'; P.shape = 'open'; P.mouth = .8; P.armL = 1.2; P.armR = 1.2; }
          else { P.eyeMode = 'normal'; P.blush = .35; P.shape = 'smile'; P.rot = .02; }
          fire('puff', 1.32, () => { for (let i = 0; i < 18; i++) parts.push({ k: 'drop', x: CX + 30, y: centerY() + 50, vx: rnd(120, 420) * (Math.random() < .5 ? 1 : -1) * .6 + 60, vy: rnd(-160, 60), life: 0, max: rnd(.5, .9), s: rnd(5, 11) }); });
          break;
        case 'jump':
          if (t < .2) { P.sy = 1 - .18 * ease(t / .2); P.sx = 1 + .1 * ease(t / .2); P.armL = .1; P.armR = .1; }
          else if (t < .82) { const q = (t - .2) / .62; P.y = -Math.sin(Math.PI * q) * (still ? 50 : 135); P.sy = 1.08; P.sx = .95; P.armL = 2.4; P.armR = 2.4; P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .5; }
          else { const q = (t - .82) / .23; P.sy = 1 - .14 * Math.sin(Math.PI * q); P.sx = 1 + .08 * Math.sin(Math.PI * q); }
          fire('land', .82, () => SND.land());
          break;
        case 'yawn': {
          const b = Math.sin(Math.PI * clamp(t / 1.7, 0, 1));
          P.shape = 'o'; P.mouth = .2 + b * .85; P.eyeMode = b > .3 ? 'closed' : 'normal'; P.armL = .35 + b * 2.2; P.armR = .35 + b * 2.2; P.sy = 1 + b * .07; P.sx = 1 - b * .04; P.brow = -.2; P.look = false; break;
        }
        case 'wake':
          P.y = -Math.sin(Math.PI * k) * 40; P.eye = 1.2; P.brow = 1; P.shape = 'o'; P.mouth = .35; P.armL = 1.7; P.armR = 1.7; break;
        case 'costume':
          P.y = -Math.sin(Math.PI * k) * 30; P.rot = Math.sin(k * Math.PI * 2) * .06; P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .4; P.armL = 2.3; P.armR = 2.3; break;
      }
      if (act.t >= act.dur) { const sl = act.thenSleep; act = null; if (sl) { asleep = true; nextZ = time + .3; nextSnore = time + 2.5; } }
    }
    if (talking && talkAn) {
      talkAn.getFloatTimeDomainData(talkData); let s = 0; for (let i = 0; i < talkData.length; i++) s += talkData[i] * talkData[i];
      const v = Math.min(1, Math.sqrt(s / talkData.length) * 7);
      P.shape = 'open'; P.mouth = v; P.y += -v * 9; P.brow = Math.max(P.brow, v * .6); P.eyeMode = P.eyeMode === 'closed' ? 'normal' : P.eyeMode; P.sy *= 1 + v * .05; P.armR = Math.max(P.armR, .35 + v * 1.4);
      poke();
    }
    // blink
    if (time > nextBlink && P.eyeMode === 'normal') { blinkT = time; nextBlink = time + rnd(2, 5.5); }
    if (time - blinkT < .16) P.eye *= Math.abs(Math.cos((time - blinkT) / .16 * Math.PI));
    // where to look
    let tx = ptr.x, ty = ptr.y;
    if (time - ptr.t > 3.5) { if (time > wander.t) { wander.x = rnd(120, W - 120); wander.y = rnd(150, 560); wander.t = time + rnd(1.5, 3.2); } tx = wander.x; ty = wander.y; }
    if (P.look) { const lx = (tx - CX) / S, ly = (ty - centerY()) / S + 28, L = Math.hypot(lx, ly) || 1, m = Math.min(1, L / 160); P.lx = lx / L * m * 11; P.ly = ly / L * m * 9; }
    else { P.lx = 0; P.ly = 0; }
    // drag wobble (a damped spring)
    const gx = drag && drag.moved ? drag.dx : 0, gy = drag && drag.moved ? drag.dy : 0;
    off.vx += ((gx - off.x) * 170 - off.vx * 9) * dt; off.vy += ((gy - off.y) * 170 - off.vy * 9) * dt;
    off.x += off.vx * dt; off.y += off.vy * dt;
    // ease every pose value toward its target
    const sm = Math.min(1, dt * 16);
    for (const key of ['y', 'rot', 'sx', 'sy', 'armL', 'armR', 'mouth', 'eye', 'brow', 'blush', 'lean']) cur[key] += (P[key] - cur[key]) * (key === 'y' ? Math.min(1, dt * 22) : sm);
    cur.lx += ((P.lx || 0) - cur.lx) * Math.min(1, dt * 10); cur.ly += ((P.ly || 0) - cur.ly) * Math.min(1, dt * 10);
    draw(P, spin, stars, dt);
  });

  /* ================= drawing ================= */
  const COL = { body: '#FF6A3D', rim: '#FFF3EC', limb: '#E0451D', hand: '#FFD3C2', ink: '#16151d', mouth: '#5A0D14', tongue: '#FF8F9E', cheek: '#FFB3BE', sun: '#FFC83D' };
  function ell(x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }
  function heart(x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-14, -4, -8, -16, 0, -8); g.bezierCurveTo(8, -16, 14, -4, 0, 6); g.fillStyle = col; g.fill(); g.restore(); }
  function star(x, y, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = col; g.fill(); }

  function background() {
    const dark = lab.isDark(), bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, dark ? '#1d1828' : '#fff6ef'); bg.addColorStop(1, dark ? '#0f0d16' : '#ffe2d2');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const sp = g.createRadialGradient(CX, 330, 20, CX, 330, Math.max(W, H) * .45); sp.addColorStop(0, dark ? 'rgba(255,106,61,.22)' : 'rgba(255,255,255,.9)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sp; g.fillRect(0, 0, W, H);
    ell(CX, FOOT + 22, Math.min(380, W * .45), 70, dark ? 'rgba(255,255,255,.05)' : 'rgba(255,140,100,.16)');
    if (dancing) { // a soft disco glow on the floor
      for (let i = 0; i < 5; i++) { const a = time * 1.4 + i * 1.26; ell(CX + Math.cos(a) * W * .27, FOOT + 22 + Math.sin(a) * 40, 60, 16, ['rgba(255,91,46,.25)', 'rgba(255,200,61,.25)', 'rgba(126,226,168,.25)', 'rgba(143,184,255,.25)', 'rgba(201,167,255,.25)'][i]); }
    }
  }
  function arm(side, ang) {
    const ax = side * 116, ay = 34, L = 66, hx = ax + side * Math.sin(ang) * L, hy = ay + Math.cos(ang) * L;
    g.strokeStyle = COL.limb; g.lineWidth = 20; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax + side * Math.sin(ang) * L * .55 + side * 6, ay + Math.cos(ang) * L * .5, hx, hy); g.stroke();
    ell(hx, hy, 17, 17, COL.hand);
    return { x: hx, y: hy };
  }
  function eyes(P) {
    const mode = P.eyeMode, open = clamp(cur.eye, .05, 1.25);
    for (const sx of [-1, 1]) {
      const ex = sx * 46, ey = -28 - cur.brow * 3;
      g.lineCap = 'round'; g.strokeStyle = COL.ink; g.lineWidth = 9;
      if (mode === 'happy') { g.beginPath(); g.arc(ex, ey + 12, 24, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); continue; }
      if (mode === 'closed') { g.beginPath(); g.arc(ex, ey - 6, 24, Math.PI * .15, Math.PI * .85); g.stroke(); continue; }
      if (mode === 'squint') { g.beginPath(); g.moveTo(ex - 20 * sx, ey - 14); g.lineTo(ex + 12 * sx, ey); g.lineTo(ex - 20 * sx, ey + 14); g.stroke(); continue; }
      ell(ex, ey, 30, 35 * open, '#fff');
      if (mode === 'spiral') {
        g.lineWidth = 4.5; g.beginPath();
        for (let a = 0; a < Math.PI * 5; a += .2) { const r = 2 + a * 1.6, aa = a + time * 9 * sx; g.lineTo(ex + Math.cos(aa) * r, ey + Math.sin(aa) * r * open); }
        g.stroke(); continue;
      }
      if (open > .25) {
        g.save(); g.beginPath(); g.ellipse(ex, ey, 30, 35 * open, 0, 0, Math.PI * 2); g.clip();
        ell(ex + 6 * sx * .3 + cur.lx, ey + 6 + cur.ly, 15, 15, COL.ink); ell(ex + cur.lx - 5, ey + cur.ly, 5, 5, '#fff');
        g.restore();
      }
      if (voice === 'female' && open > .3) { g.lineWidth = 4; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + sx * (.5 + i * .35); g.beginPath(); g.moveTo(ex + Math.cos(a) * 28, ey + Math.sin(a) * 33 * open); g.lineTo(ex + Math.cos(a) * 40, ey + Math.sin(a) * 44 * open); g.stroke(); } }
    }
    // brows
    g.strokeStyle = COL.limb; g.lineWidth = 7; g.lineCap = 'round';
    for (const sx of [-1, 1]) { const by = -78 - cur.brow * 12; g.beginPath(); g.moveTo(sx * 28, by + cur.brow * 2); g.quadraticCurveTo(sx * 46, by - 8, sx * 66, by + 4 - cur.brow * 4); g.stroke(); }
  }
  function mouth(P) {
    const m = clamp(cur.mouth, 0, 1.1), shape = P.shape;
    if (shape === 'smile' && m < .2) { g.beginPath(); g.moveTo(-34, 18); g.quadraticCurveTo(0, 66, 34, 18); g.closePath(); g.fillStyle = COL.mouth; g.fill(); g.save(); g.clip(); ell(0, 44, 18, 9, COL.tongue); g.restore(); }
    else if (shape === 'o') { ell(0, 32, 9 + m * 16, 9 + m * 24, COL.mouth); ell(0, 32 + (9 + m * 24) * .55, (9 + m * 16) * .6, (9 + m * 24) * .3, COL.tongue); }
    else if (shape === 'wavy') { g.strokeStyle = COL.mouth; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let x = -28; x <= 28; x += 4) g.lineTo(x, 30 + Math.sin(x / 6 + time * 10) * 5); g.stroke(); }
    else {
      const w = 28 + m * 8, h = 8 + m * 30; g.beginPath(); g.moveTo(-w, 22); g.quadraticCurveTo(0, 22 + h * 2.1, w, 22); g.quadraticCurveTo(0, 22 + h * .25, -w, 22); g.fillStyle = COL.mouth; g.fill();
      g.save(); g.clip(); ell(0, 22 + h * 1.25, w * .55, h * .5, COL.tongue); g.restore();
      if (voice === 'chipmunk') { g.fillStyle = '#fff'; g.fillRect(-12, 22, 11, 14); g.fillRect(1, 22, 11, 14); }
    }
    if (shape === 'smile' && m < .2 && voice === 'chipmunk') { g.fillStyle = '#fff'; g.fillRect(-12, 22, 11, 13); g.fillRect(1, 22, 11, 13); }
  }
  // Each voice gives Aggie a small costume (all our own simple shapes).
  function costumeBack() {
    if (voice === 'cat') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 40, -112); g.lineTo(s * 92, -168); g.lineTo(s * 104, -78); g.closePath(); g.fillStyle = COL.body; g.fill(); g.beginPath(); g.moveTo(s * 58, -108); g.lineTo(s * 90, -146); g.lineTo(s * 96, -94); g.closePath(); g.fillStyle = COL.cheek; g.fill(); } }
    if (voice === 'bear') { for (const s of [-1, 1]) { ell(s * 92, -100, 36, 36, '#8a5a3c'); ell(s * 92, -100, 20, 20, '#c99572'); } }
    if (voice === 'monster') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 50, -108); g.quadraticCurveTo(s * 80, -150, s * 70, -190); g.quadraticCurveTo(s * 100, -150, s * 88, -92); g.closePath(); g.fillStyle = '#7c5cff'; g.fill(); } }
    if (voice === 'alien' || voice === 'robot' || voice === 'astronaut') {
      const list = voice === 'alien' ? [-1, 1] : [0];
      for (const s of list) {
        const bx = s * 40, tx = s * 70 + Math.sin(time * 3 + s) * 8, ty = -200;
        g.strokeStyle = voice === 'alien' ? '#5bd17a' : '#9aa3b5'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, -120); g.quadraticCurveTo(bx + s * 10, -170, tx, ty); g.stroke();
        const on = voice !== 'robot' || Math.sin(time * 6) > 0;
        ell(tx, ty, 13, 13, voice === 'alien' ? '#7ee2a8' : on ? '#ff5b2e' : '#7a2d1c');
      }
    }
  }
  function costumeFront() {
    if (voice === 'male') { g.fillStyle = '#5a3420'; g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-18, 0, -44, 4, -52, 20); g.bezierCurveTo(-36, 14, -18, 20, 0, 18); g.bezierCurveTo(18, 20, 36, 14, 52, 20); g.bezierCurveTo(44, 4, 18, 0, 0, 12); g.fill(); }
    if (voice === 'female') { g.save(); g.translate(70, -112); g.rotate(.35); g.fillStyle = '#ff7eb6'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, -18); g.lineTo(-30, 18); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(30, -18); g.lineTo(30, 18); g.closePath(); g.fill(); ell(0, 0, 9, 9, '#ff4f9a'); g.restore(); }
    if (voice === 'baby') { g.strokeStyle = COL.limb; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -122); g.bezierCurveTo(-4, -150, 26, -158, 26, -138); g.bezierCurveTo(26, -126, 10, -126, 12, -138); g.stroke(); }
    if (voice === 'puppy') { for (const s of [-1, 1]) { g.save(); g.translate(s * 108, -70); g.rotate(s * (.25 + Math.sin(time * 4) * .08)); ell(0, 30, 26, 52, '#8a5a3c'); g.restore(); } ell(0, 8, 13, 9, COL.ink); }
    if (voice === 'bird') { for (let i = -1; i <= 1; i++) { g.save(); g.translate(i * 16, -122); g.rotate(i * .4 + Math.sin(time * 5 + i) * .1); ell(0, -24, 9, 26, i ? '#ffc83d' : '#ff9d2e'); g.restore(); } }
    if (voice === 'cat') { g.strokeStyle = COL.ink; g.lineWidth = 3; for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(s * 70, 12 + i * 8); g.lineTo(s * 128, 4 + i * 16); g.stroke(); } ell(0, 8, 9, 6, COL.ink); }
    if (voice === 'robot') { for (const s of [-1, 1]) { ell(s * 124, -10, 10, 10, '#9aa3b5'); ell(s * 124, -10, 4, 4, '#5c6476'); } }
    if (voice === 'martian') { const bl = time % 3.7 < .15 ? .1 : 1; ell(0, -92, 20, 22 * bl, '#fff'); if (bl > .5) ell(cur.lx * .6, -90 + cur.ly * .5, 9, 9, COL.ink); }
    if (voice === 'helium') { const hx = narrow() ? 150 : 200, hy = -230 + Math.sin(time * 1.6) * 10; g.strokeStyle = 'rgba(80,80,90,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hands.r.x, hands.r.y); g.quadraticCurveTo(hx - 20, hy + 120, hx, hy + 50); g.stroke(); ell(hx, hy, 42, 50, '#ff5b8a'); ell(hx - 13, hy - 18, 9, 14, 'rgba(255,255,255,.55)', -.4); }
  }
  function helmet() {
    if (voice !== 'astronaut') return;
    g.beginPath(); g.arc(0, 0, 168, 0, Math.PI * 2); g.fillStyle = 'rgba(160,210,255,.14)'; g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke();
    g.beginPath(); g.arc(0, 0, 150, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.5)'; g.stroke();
  }
  let hands = { l: { x: 0, y: 0 }, r: { x: 0, y: 0 } };
  function draw(P, spin, stars, dt) {
    background();
    const cy = centerY(), cx = CX + off.x * .25;
    // shadow
    const air = clamp(-cur.y / 140, 0, 1); ell(cx, FOOT + 6, 120 * (1 - air * .45) * cur.sx, 18 * (1 - air * .4), lab.isDark() ? 'rgba(0,0,0,.45)' : 'rgba(120,50,20,.18)');
    // sun dot that circles Aggie (part of the Agints mark)
    const sa = -.85 + time * (dancing ? 1.6 : .3);
    if (!stars) ell(cx + Math.cos(sa) * 210, cy + Math.sin(sa) * 190 * .7 - 20, 24, 24, COL.sun);

    g.save();
    g.translate(cx, FOOT + cur.y);
    g.transform(1, 0, -off.x / 260, 1, 0, 0);
    g.scale(S * cur.sx * (1 + off.y / 900), S * cur.sy * (1 - off.y / 520));
    g.translate(0, -145);
    g.rotate(cur.rot + spin);
    // feet
    const fy = 128 + Math.min(0, cur.y) * -.06;
    ell(-52, fy, 32, 17, COL.limb); ell(52, fy, 32, 17, COL.limb);
    costumeBack();
    // body
    ell(0, 0, 135, 135, COL.rim); ell(0, 0, 125, 125, COL.body);
    ell(-48, -62, 46, 26, 'rgba(255,255,255,.18)', -.5);
    // cheeks
    const bl = clamp(cur.blush, 0, 1);
    ell(-86, 22, 20 + bl * 8, 12 + bl * 5, `rgba(255,179,190,${.55 + bl * .45})`); ell(86, 22, 20 + bl * 8, 12 + bl * 5, `rgba(255,179,190,${.55 + bl * .45})`);
    if (voice === 'chipmunk') { ell(-96, 30, 30, 26, 'rgba(255,140,100,.5)'); ell(96, 30, 30, 26, 'rgba(255,140,100,.5)'); }
    eyes(P); mouth(P);
    hands = { l: arm(-1, cur.armL), r: arm(1, cur.armR) };
    costumeFront();
    helmet();
    // listening: little sound rings next to Aggie's raised hand
    if (listening && !talking && !asleep) {
      const lv = heard ? clamp(level * 1.4, .25, 1) : .2;
      g.strokeStyle = `rgba(255,255,255,${.35 + lv * .5})`; g.lineWidth = 5; g.lineCap = 'round';
      for (let i = 1; i <= 3; i++) { if (lv * 3 < i - .6) break; g.beginPath(); g.arc(150, -40, 14 + i * 16, -.7, .7); g.stroke(); }
    }
    g.restore();

    // dizzy stars
    if (stars) for (let i = 0; i < 3; i++) { const a = time * 3 + i * 2.09; star(cx + Math.cos(a) * 120, cy - 165 * S / 1.25 + Math.sin(a) * 26, 18, COL.sun); }
    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.life / p.max; g.globalAlpha = clamp(a * 1.4, 0, 1);
      if (p.k === 'z') { g.fillStyle = lab.isDark() ? '#c9c3d6' : '#6b6478'; g.font = `800 ${Math.round(34 * p.s * (1 + p.life * .25))}px Bricolage, Inter, sans-serif`; g.fillText('z', p.x + Math.sin(p.life * 3) * 10, p.y); }
      else if (p.k === 'heart') heart(p.x, p.y, 1.6, '#ff5b8a');
      else if (p.k === 'note') { g.fillStyle = p.c; g.font = `700 ${Math.round(36 * p.s)}px Inter, sans-serif`; g.fillText('♪', p.x + Math.sin(p.life * 4) * 12, p.y); }
      else if (p.k === 'drop') { p.vy += 500 * dt; ell(p.x, p.y, p.s, p.s, 'rgba(170,215,255,.9)'); }
      else if (p.k === 'spark') { p.vx *= .9; p.vy *= .9; star(p.x, p.y, 9, ['#ffc83d', '#ff5b2e', '#fff'][i % 3]); }
      g.globalAlpha = 1;
    }
    if (parts.length > 160) parts.splice(0, parts.length - 160);
  }
}
