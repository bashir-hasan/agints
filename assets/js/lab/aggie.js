// Talk to Aggie: a pet you can talk to. You speak, Aggie says it back in the voice you pick.
// Aggie has a body with simple physics: grab any part and throw it, tap, tickle, dress it for the season; leave it alone and it sits, then naps. Every sound is made here in the browser,
// and your voice is only held in memory long enough to play it back. Nothing is uploaded or saved.
export default function aggie(lab) {
  // body-local units match the 250px Aggie drawing; on narrow screens the stage is taller so Aggie stays big.
  const narrow = () => matchMedia('(max-width: 620px)').matches;
  let W = narrow() ? 600 : 960, CX = W / 2;
  const H = 720, FOOT = 585;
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

  /* ================= world, body and outfits ================= */
  // The body lives in "world" units; one world unit is Z canvas pixels. Aggie's head keeps the exact face of the first Aggie.
  const Z = 1.45, R = 64, WW = () => W / Z, HH = H / Z, FL = FOOT / Z, STAND_Y = FL - 116;
  const OUT = {
    hoodie: { top: '#2D2A3E', topHi: '#3D3954', kind: 'hood', sleeve: 'long', bottom: '#56698F', legs: 'long', shoes: 'sneaker' },
    summer: { top: '#FFC83D', topHi: '#FFD866', kind: 'tee', sleeve: 'short', bottom: '#2F8C84', legs: 'shorts', shoes: 'sandal', hat: 'cap', hatCol: '#2F8C84', wx: 'sun' },
    rainy: { top: '#FFD23F', topHi: '#FFE07A', kind: 'rain', sleeve: 'long', bottom: '#33415C', legs: 'long', shoes: 'boot', bootCol: '#2F8C84', hat: 'rainhood', wx: 'rain', umbrella: true },
    autumn: { top: '#B5562B', topHi: '#C9683A', kind: 'cardigan', sleeve: 'long', bottom: '#3B3550', legs: 'long', shoes: 'sneaker', scarf: '#FFC83D', wx: 'leaves' },
    winter: { top: '#3C6FB8', topHi: '#5486CF', kind: 'puffer', sleeve: 'long', bottom: '#2B2F45', legs: 'long', shoes: 'boot', bootCol: '#7A4B2A', hat: 'beanie', hatCol: '#F1EDF9', scarf: '#E0451D', mitts: '#E0451D', wx: 'snow' },
    suit: { top: '#1F2740', topHi: '#2C3656', kind: 'suit', sleeve: 'long', bottom: '#1F2740', legs: 'long', shoes: 'formal', tie: '#FF6A3D' },
    eid: { top: '#F3EBDD', topHi: '#FFF7EA', kind: 'panjabi', sleeve: 'long', bottom: '#FFFFFF', legs: 'long', shoes: 'sandal', hat: 'tupi', hatCol: '#FFFFFF', wx: 'moon' },
  };
  let outfit = 'hoodie';
  try { const o = localStorage.getItem('agints.aggieOutfit'); if (o && OUT[o]) outfit = o; } catch (e) {}

  const NAMES = ['head', 'neck', 'chest', 'hip', 'shL', 'elL', 'haL', 'shR', 'elR', 'haR', 'hpL', 'knL', 'ftL', 'hpR', 'knR', 'ftR'];
  const B = {}, body = [];
  NAMES.forEach((n) => { const p = { n, x: 0, y: 0, px: 0, py: 0, r: n === 'head' ? R : /^ha/.test(n) ? 14 : /^ft/.test(n) ? 15 : 12, im: n === 'head' ? .5 : 1 }; B[n] = p; body.push(p); });
  const REST = { lean: 0, dy: 0, breathe: 0, tilt: 0, armL: [.2, .08], armR: [.2, .08], legL: [.04, -.02], legR: [.04, -.02] };
  // Joint positions for a pose, relative to the hip. Arm and leg angles are measured from straight down, outwards positive.
  function build(o) {
    const out = {}, cs = Math.cos(o.lean), sn = Math.sin(o.lean), rot = (x, y) => [x * cs - y * sn, x * sn + y * cs], b = o.breathe;
    out.hip = [0, 0]; out.chest = rot(0, -78 - b * .5); out.neck = rot(0, -104 - b);
    out.head = rot(Math.sin(o.tilt) * 60, -104 - b - Math.cos(o.tilt) * 60);
    for (const s of [-1, 1]) {
      const k = s < 0 ? 'L' : 'R', arm = s < 0 ? o.armL : o.armR, leg = s < 0 ? o.legL : o.legR;
      const sh = rot(s * 34, -92 - b), e = [sh[0] + s * Math.sin(arm[0]) * 40, sh[1] + Math.cos(arm[0]) * 40], h = [e[0] + s * Math.sin(arm[1]) * 38, e[1] + Math.cos(arm[1]) * 38];
      out['sh' + k] = sh; out['el' + k] = e; out['ha' + k] = h;
      const hp = [s * 18, 4], kn = [hp[0] + s * Math.sin(leg[0]) * 48, hp[1] + Math.cos(leg[0]) * 48], ft = [kn[0] + s * Math.sin(leg[1]) * 48, kn[1] + Math.cos(leg[1]) * 48];
      out['hp' + k] = hp; out['kn' + k] = kn; out['ft' + k] = ft;
    }
    return out;
  }
  const LINKS = [['head', 'neck'], ['neck', 'chest'], ['chest', 'hip'], ['head', 'chest', .5], ['neck', 'shL'], ['neck', 'shR'], ['shL', 'chest'], ['shR', 'chest'], ['shL', 'shR'], ['shL', 'hip'], ['shR', 'hip'],
    ['shL', 'elL'], ['elL', 'haL'], ['shR', 'elR'], ['elR', 'haR'], ['hip', 'hpL'], ['hip', 'hpR'], ['hpL', 'hpR'], ['hpL', 'chest'], ['hpR', 'chest'], ['hpL', 'knL'], ['knL', 'ftL'], ['hpR', 'knR'], ['knR', 'ftR']];
  let cons = [];
  function place(x, y) {
    const t = build(REST);
    body.forEach((p) => { p.x = p.px = x + t[p.n][0]; p.y = p.py = y + t[p.n][1]; });
    cons = LINKS.map(([a, b, k]) => ({ a: B[a], b: B[b], k: k || 1, L: Math.hypot(B[a].x - B[b].x, B[a].y - B[b].y) }));
  }
  place(WW() / 2, STAND_Y);

  /* ================= state ================= */
  let time = 0, lastAct = 0, asleep = false, sitting = false, act = null, dancing = false, danceT0 = 0, sched = 0, step = 0;
  let st = 'stand', stT = 0, baseX = WW() / 2, held = null, down = null, dizzyT = 0, reaching = false, walkDir = 1, groundedFor = 0, lastHit = 0, acc = 0;
  let ball = null, heldBall = false, nextBlink = 2, blinkT = -1, nextZ = 0, nextSnore = 0, flips = [], lastDX = 0, moveAcc = 0;
  const ptr = { x: -999, y: -999, in: false, t: -9, lx: 0, ly: 0, vx: 0, vy: 0 }, wander = { x: 300, y: 200, t: 0 };
  const parts = [], wx = [];
  for (let i = 0; i < 90; i++) wx.push({ x: rnd(0, 700), y: rnd(0, 520), s: rnd(.5, 1.4), a: rnd(0, 6.3) });
  const balloon = { x: 0, y: 0, vx: 0, vy: 0, set: false };
  const cur = { mouth: 0, eye: 1, brow: 0, blush: 0, lx: 0, ly: 0 };
  function poke() { lastAct = time; }
  function start(name, dur) { act = { name, t: 0, dur, fired: {} }; poke(); if (asleep && name !== 'wake') wake(true); }
  function wake(quiet) { asleep = false; sitting = false; if (!quiet) { act = { name: 'wake', t: 0, dur: .8, fired: {} }; SND.huh(); } }
  function burst(k, x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(60, 200); parts.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0, max: rnd(.6, 1.1) }); } }
  const standing = () => st === 'stand' && !held;
  const ACTS = {
    giggle() { if (!standing()) return; sitting = false; start('giggle', 1.4); SND.giggle(); },
    boop() { if (!standing()) return; start('boop', .6); SND.pop(); SND.hm(); },
    dizzy() { if (!standing()) return; sitting = false; start('dizzy', 2.8); SND.whoa(); },
    tickle() { if (!standing()) return; sitting = false; start('tickle', 2.2); SND.giggle(9, 1.15); for (let i = 0; i < 6; i++) parts.push({ k: 'heart', x: B.chest.x + rnd(-50, 50), y: B.chest.y - rnd(0, 40), vx: rnd(-30, 30), vy: rnd(-90, -50), life: 0, max: 1.4 }); },
    wave() { if (!standing()) return; sitting = false; start('wave', 2.2); SND.hi(); },
    sneeze() { if (!standing()) return; sitting = false; start('sneeze', 2.5); SND.sneeze(); },
    jump() { if (!standing()) return; sitting = false; start('crouch', .2); },
    yawn() { start('yawn', 2.1); SND.yawn(); },
    walk() { if (!standing()) return; sitting = false; walkDir = B.hip.x > WW() - 160 ? -1 : B.hip.x < 160 ? 1 : (Math.random() < .5 ? -1 : 1); start('walk', 4); },
    sit() { if (!standing()) return; if (asleep) { wake(); return; } sitting = !sitting; act = null; poke(); SND.hm(); },
    fall() { if (!standing()) return; audio(); sitting = false; act = null; st = 'air'; stT = 0; groundedFor = 0; const d = Math.random() < .5 ? -1 : 1; B.head.px -= 7 * d; B.neck.px -= 5 * d; SND.whoa(); },
    ball() { audio(); poke(); const left = B.head.x > WW() / 2; ball = { x: left ? 60 : WW() - 60, y: 40, r: 20, spin: 0, hitT: 0 }; ball.px = ball.x - (left ? 6 : -6); ball.py = ball.y; SND.boing(); },
    high(s) { if (!standing()) return; sitting = false; start(s < 0 ? 'fiveL' : 'fiveR', 1.1); SND.pop(); vox(500, 700, .18, { f: [[700, 5], [1500, 6]], vol: .18, at: .08 }); burst('spark', B['ha' + (s < 0 ? 'L' : 'R')].x, B['ha' + (s < 0 ? 'L' : 'R')].y - 20, 8); },
    hop() { if (!standing()) return; sitting = false; act = null; SND.jump(); body.forEach((q) => { q.py += 7; }); st = 'jump'; stT = 0; },
  };
  function setOutfit(k, quiet) {
    if (!OUT[k]) return; outfit = k; try { localStorage.setItem('agints.aggieOutfit', k); } catch (e) {}
    if (quiet) return; audio(); poke(); if (asleep) wake(true); sitting = false;
    if (standing()) start('costume', .8); SND.wee(); burst('spark', B.chest.x, B.chest.y, 12);
  }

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
  /* ================= pointer: grab any part, throw, tap, tickle ================= */
  const toWorld = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W / Z, y: (e.clientY - r.top) / r.height * H / Z }; };
  const nearest = (p) => { let best = null, bd = 1e9; body.forEach((q) => { const d = Math.hypot(p.x - q.x, p.y - q.y) - q.r; if (d < bd) { bd = d; best = q; } }); return [best, bd]; };
  const winMove = (e) => { const p = toWorld(e); ptr.x = p.x; ptr.y = p.y; ptr.t = time; ptr.in = p.x > 0 && p.y > 0 && p.x < WW() && p.y < HH; };
  window.addEventListener('pointermove', winMove, { passive: true }); lab.later(() => window.removeEventListener('pointermove', winMove));
  c.addEventListener('pointerdown', (e) => {
    audio(); const p = toWorld(e); ptr.x = ptr.lx = p.x; ptr.y = ptr.ly = p.y; ptr.vx = ptr.vy = 0; ptr.in = true; poke();
    if (ball && Math.hypot(p.x - ball.x, p.y - ball.y) < ball.r + 14) { heldBall = true; try { c.setPointerCapture(e.pointerId); } catch (er) {} return; }
    const [q, d] = nearest(p);
    if (d > 22) { if (asleep) wake(); return; }
    if (asleep) { wake(); return; }
    down = { x: p.x, y: p.y, t: time, moved: false, part: q };
    try { c.setPointerCapture(e.pointerId); } catch (er) {}
    c.style.cursor = 'grabbing';
  });
  c.addEventListener('pointermove', (e) => {
    const p = toWorld(e);
    if (down && !down.moved && Math.hypot(p.x - down.x, p.y - down.y) > 9) {
      down.moved = true; held = down.part; st = 'held'; stT = 0; act = null; sitting = false; asleep = false;
      if (dancing) setDance(false); SND.wee();
    }
    if (!down && standing()) {
      // tickle: quick back-and-forth rubbing over the belly
      const dx = e.movementX || 0;
      if (dx && Math.hypot(p.x - B.chest.x, p.y - (B.chest.y + B.hip.y) / 2) < 55) {
        moveAcc += Math.abs(dx);
        if (Math.sign(dx) !== Math.sign(lastDX) && moveAcc > 10) { flips.push(time); moveAcc = 0; }
        lastDX = dx; flips = flips.filter((t) => time - t < 1.1);
        if (flips.length >= 6 && (!act || act.name !== 'tickle')) { flips = []; ACTS.tickle(); }
        poke();
      }
    }
    if (!down && !heldBall) { const [, d] = nearest(p); c.style.cursor = d < 22 || (ball && Math.hypot(p.x - ball.x, p.y - ball.y) < ball.r + 14) ? 'grab' : 'default'; }
  });
  const up = () => {
    if (heldBall) { heldBall = false; if (ball) { const m = still ? 0 : 1; ball.px = ball.x - clamp(ptr.vx, -26, 26) * m; ball.py = ball.y - clamp(ptr.vy, -26, 26) * m; } return; }
    if (!down) return;
    const d = down; down = null; c.style.cursor = 'grab';
    if (held) {
      const m = still ? 0 : 1; held.px = held.x - clamp(ptr.vx, -30, 30) * m; held.py = held.y - clamp(ptr.vy, -30, 30) * m;
      held = null; st = 'air'; stT = 0; groundedFor = 0; return;
    }
    if (time - d.t > .45) return;
    const n = d.part.n;
    if (n === 'head') ACTS.boop();
    else if (/chest|hip|neck|^hp/.test(n)) ACTS.giggle();
    else if (/^ha|^el|^sh/.test(n)) ACTS.high(n.slice(-1) === 'L' ? -1 : 1);
    else ACTS.hop();
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);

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
    if (standing()) start('costume', .7); SND.wee();
    burst('spark', B.head.x, B.head.y, 10);
  };
  for (const [grp, items] of Object.entries(VOICES)) groups.push(lab.group(lab.str('v_' + grp), items.map(([k, ic]) => [k, ic + ' ' + lab.str('v_' + k)]), voice, pickVoice));

  const trickRow = lab.row(lab.str('tricks'));
  lab.button(lab.str('wave'), () => ACTS.wave(), { icon: '👋', row: trickRow });
  const danceBtn = lab.button(lab.str('dance'), () => setDance(!dancing), { icon: '🎵', row: trickRow }); danceBtn.setAttribute('aria-pressed', 'false');
  lab.button(lab.str('jump'), () => ACTS.jump(), { icon: '⤴️', row: trickRow });
  lab.button(lab.str('aWalk'), () => ACTS.walk(), { icon: '🚶', row: trickRow });
  lab.button(lab.str('aSit'), () => ACTS.sit(), { icon: '🪑', row: trickRow });
  lab.button(lab.str('aFall'), () => { setDance(false); ACTS.fall(); }, { icon: '🤸', row: trickRow });
  lab.button(lab.str('aBall'), () => ACTS.ball(), { icon: '⚽', row: trickRow });
  lab.button(lab.str('sneeze'), () => ACTS.sneeze(), { icon: '🤧', row: trickRow });
  lab.button(lab.str('giggle'), () => ACTS.tickle(), { icon: '🤭', row: trickRow });
  lab.button(lab.str('dizzy'), () => ACTS.dizzy(), { icon: '💫', row: trickRow });
  lab.button(lab.str('sleep'), () => { if (!asleep && standing()) { setDance(false); ACTS.yawn(); act.thenSleep = true; } }, { icon: '😴', row: trickRow });
  lab.group(lab.str('outfit'), [['hoodie', '🧡'], ['summer', '☀️'], ['rainy', '☔'], ['autumn', '🍂'], ['winter', '❄️'], ['suit', '👔'], ['eid', '🌙']].map(([k, ic]) => [k, ic + ' ' + lab.str('o_' + k)]), outfit, (k) => setOutfit(k));


  // On a phone held upright the player fills the screen: the first tap on Aggie or an option lines it up under the header.
  const player = c.closest('[data-lxplayer]');
  const fitPlayer = () => {
    if (!player || !matchMedia('(max-width: 900px) and (orientation: portrait)').matches) return;
    const r = player.getBoundingClientRect(); if (Math.abs(r.top - 72) > 24) player.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  };
  player && player.addEventListener('pointerdown', fitPlayer, { passive: true });

  /* ================= pose for this moment ================= */
  function pose() {
    const o = { lean: 0, dy: 0, breathe: Math.sin(time * 2.2) * 2, tilt: 0, armL: REST.armL.slice(), armR: REST.armR.slice(), legL: REST.legL.slice(), legR: REST.legR.slice() };
    const O = OUT[outfit];
    if (time - ptr.t < 3 && !asleep) o.tilt = clamp((ptr.x - B.head.x) / 1000, -.12, .12);
    if (sitting || asleep) {
      o.dy = 70; o.legL = [1.3, .3]; o.legR = [1.3, .3]; o.armL = [.35, -.9]; o.armR = [.35, -.9];
      if (asleep) { o.tilt = .32 + Math.sin(time * 1.3) * .03; o.lean = .07; o.breathe = Math.sin(time * 1.3) * 4; }
    }
    if (O.umbrella && !sitting && !asleep) o.armL = [1.15, 2.55];
    if (!act && !dancing && !talking && st === 'stand' && !sitting && !asleep) {
      if (outfit === 'winter' && Math.sin(time * .7) > .93) o.lean = Math.sin(time * 60) * .03;
      if (outfit === 'summer' && Math.sin(time * .5) > .8) o.armR = [2.3, 2.9 + Math.sin(time * 14) * .35];
    }
    if (listening && heard && !talking && !asleep) { o.armR = [2.45, 3.55]; o.tilt = .1; }
    if (talking) { const v = talkLevel; o.dy -= v * 6; o.armR = [.35 + v * 1.3, .3 + v * 1.4]; }
    if (dancing && A) {
      const b = (A.currentTime - danceT0) / SPB, ph = b * Math.PI, sp = Math.sin(ph), amp = still ? .35 : 1;
      o.lean = sp * .13 * amp; o.dy = (12 + Math.sin(ph * 2) * 8) * amp; o.armL = [1.6 + sp, 2.1 + .6 * sp]; o.armR = [1.6 - sp, 2.1 - .6 * sp]; o.legL = [.28, -.28]; o.legR = [.28, -.28];
      if (!O.umbrella) { } else o.armL = [1.15, 2.55];
    }
    const a = act;
    if (a) {
      const k = clamp(a.t / a.dur, 0, 1), t = a.t;
      switch (a.name) {
        case 'wave': o.armR = [2.55, 2.95 + Math.sin(t * 13) * .4]; o.tilt = .08; break;
        case 'fiveL': o.armL = [2.6, 2.9]; break;
        case 'fiveR': o.armR = [2.6, 2.9]; break;
        case 'boop': o.tilt = -.18 * Math.sin(k * Math.PI); o.dy = 6 * Math.sin(k * Math.PI); break;
        case 'giggle': case 'tickle': o.lean = Math.sin(t * 30) * .05; o.armL = [.5, -.7]; o.armR = [.5, -.7]; o.dy = 8; break;
        case 'costume': o.lean = Math.sin(k * Math.PI * 2) * .18; o.armL = [1.4 + Math.sin(k * 6.3) * .3, 1.6]; o.armR = [1.4 - Math.sin(k * 6.3) * .3, 1.6]; break;
        case 'crouch': o.dy = 26; o.legL = [.5, -.5]; o.legR = [.5, -.5]; o.armL = [.8, .5]; o.armR = [.8, .5]; break;
        case 'kick': { const l = Math.sin(clamp(k * 1.4, 0, 1) * Math.PI); if (a.side < 0) o.legL = [.2 + 1.1 * l, .1 + .7 * l]; else o.legR = [.2 + 1.1 * l, .1 + .7 * l]; o.lean = -a.side * .08 * l; break; }
        case 'walk': {
          const ph = t * 9, s1 = Math.max(0, Math.sin(ph)), s2 = Math.max(0, -Math.sin(ph));
          o.legL = [.04 + .6 * s1, -.02 - .6 * s1]; o.legR = [.04 + .6 * s2, -.02 - .6 * s2]; o.dy = -Math.abs(Math.sin(ph)) * 3; o.lean = walkDir * .07;
          if (!O.umbrella) o.armL = [.25 + .2 * s2, .1]; o.armR = [.25 + .2 * s1, .1]; break;
        }
        case 'dizzy':
          if (t < .75) { o.lean = still ? 0 : Math.sin(t * 25) * .16; o.armL = [1.5, 1.5]; o.armR = [1.5, 1.5]; }
          else { o.lean = Math.sin(t * 5) * .12; o.armL = [.7 + Math.sin(t * 5) * .3, .4]; o.armR = [.7 - Math.sin(t * 5) * .3, .4]; o.legL = [.2, -.1]; o.legR = [.2, -.1]; }
          break;
        case 'sneeze':
          if (t < 1.3) { const b = ease(t / 1.3); o.lean = 0; o.tilt = -.16 * b; o.armL = [.35 + b * .6, .5]; o.armR = [.35 + b * .6, .5]; }
          else if (t < 1.55) { o.tilt = .22; o.dy = 10; o.armL = [1.2, .8]; o.armR = [1.2, .8]; }
          break;
        case 'yawn': { const b = Math.sin(Math.PI * clamp(t / 1.7, 0, 1)); o.armL = [.2 + b * 2.4, .08 + b * 2.9]; o.armR = [.2 + b * 2.4, .08 + b * 2.9]; o.breathe = b * 6; break; }
        case 'wake': o.dy = -Math.sin(Math.PI * k) * 10; o.armL = [1.7, 1.9]; o.armR = [1.7, 1.9]; break;
      }
    }
    return o;
  }

  /* ================= physics (fixed 60 steps a second) ================= */
  const GR = .5;
  function physics() {
    const dt = 1 / 60, w = WW();
    stT += dt; dizzyT = Math.max(0, dizzyT - dt);
    ptr.vx = ptr.vx * .5 + (ptr.x - ptr.lx) * .5; ptr.vy = ptr.vy * .5 + (ptr.y - ptr.ly) * .5; ptr.lx = ptr.x; ptr.ly = ptr.y;
    if (act && act.name === 'walk') { baseX += walkDir * 1.5; if (baseX > w - 120 || baseX < 120) walkDir *= -1; }
    let shapeK = .22, anchorK = .2, damp = .86;
    const touching = body.some((p) => p.y >= FL - p.r - 1);
    if (st === 'held') { shapeK = .035; anchorK = 0; damp = .97; }
    if (st === 'air') { shapeK = .012; anchorK = 0; damp = touching ? .93 : .995; }
    if (st === 'jump') { shapeK = .22; anchorK = 0; damp = .995; }
    if (st === 'getup') { const k = clamp(stT / 1.1, 0, 1); shapeK = .02 + .2 * k; anchorK = .2 * k * k; damp = .9; }
    const pre = body.map((p) => p.y - p.py), preX = body.map((p) => p.x - p.px);
    body.forEach((p) => { if (p === held) return; const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + GR; });
    const o = pose(), t = build(o), hip = B.hip;
    if (anchorK) { hip.x += (baseX - hip.x) * anchorK; hip.y += (STAND_Y + o.dy - hip.y) * anchorK; }
    const tgt = {}; body.forEach((p) => { tgt[p.n] = [hip.x + t[p.n][0], hip.y + t[p.n][1]]; });
    // a hand reaches for your pointer when it comes close
    reaching = false;
    if (st === 'stand' && time - ptr.t < 2 && ptr.in && !down && !act && !sitting && !asleep && !dancing && !talking && !(listening && heard)) {
      for (const s of ['L', 'R']) {
        if (s === 'L' && OUT[outfit].umbrella) continue;
        const sh = tgt['sh' + s], d = Math.hypot(ptr.x - sh[0], ptr.y - sh[1]);
        if (d < 150 && (s === 'L' ? ptr.x < hip.x + 20 : ptr.x > hip.x - 20)) {
          const reach = Math.min(d, 74), ux = (ptr.x - sh[0]) / d, uy = (ptr.y - sh[1]) / d, side = s === 'L' ? -1 : 1;
          tgt['ha' + s] = [sh[0] + ux * reach, sh[1] + uy * reach];
          tgt['el' + s] = [sh[0] + ux * reach * .5 + uy * side * 12, sh[1] + uy * reach * .5 - ux * side * 12 + 10];
          reaching = true;
        }
      }
    }
    body.forEach((p) => { if (p === hip || p === held) return; const q = tgt[p.n]; p.x += (q[0] - p.x) * shapeK; p.y += (q[1] - p.y) * shapeK; });
    for (let it = 0; it < 10; it++) {
      for (const cn of cons) {
        const dx = cn.b.x - cn.a.x, dy = cn.b.y - cn.a.y, d = Math.hypot(dx, dy) || .001, df = (d - cn.L) / d * cn.k;
        const ia = cn.a === held ? 0 : cn.a.im, ib = cn.b === held ? 0 : cn.b.im, sum = ia + ib; if (!sum) continue;
        cn.a.x += dx * df * ia / sum; cn.a.y += dy * df * ia / sum; cn.b.x -= dx * df * ib / sum; cn.b.y -= dy * df * ib / sum;
      }
      if (held) { held.x = ptr.x; held.y = ptr.y; }
      body.forEach((p) => { if (p.y > FL - p.r) { p.y = FL - p.r; p.px += (p.x - p.px) * .35; } if (p.x < p.r) p.x = p.r; if (p.x > w - p.r) p.x = w - p.r; if (p.y < -300) p.y = -300; });
    }
    if (st === 'air') {
      body.forEach((p, i) => {
        const hit = pre[i] > 11 && p.y >= FL - p.r - .5, side = Math.abs(preX[i]) > 13 && (p.x <= p.r + .5 || p.x >= w - p.r - .5);
        if ((hit || side) && time - lastHit > .5) { lastHit = time; SND.land(); if (pre[i] > 16 || side) { dizzyT = 2.6; SND.whoa(); for (let j = 0; j < 6; j++) parts.push({ k: 'star', x: p.x, y: p.y - 10, vx: rnd(-140, 140), vy: rnd(-220, -80), life: 0, max: .9 }); } }
      });
      const slow = body.every((p) => Math.hypot(p.x - p.px, p.y - p.py) < 2);
      groundedFor = touching && slow ? groundedFor + 1 : 0;
      if (groundedFor > 12 || (touching && stT > 2.4)) { st = 'getup'; stT = 0; baseX = clamp(hip.x, 110, w - 110); }
    }
    if (st === 'getup' && stT > 1.25) { st = 'stand'; stT = 0; poke(); }
    if (st === 'jump' && stT > .2 && (B.ftL.y >= FL - 16 || B.ftR.y >= FL - 16) && hip.y - hip.py >= 0) { st = 'stand'; stT = 0; baseX = clamp(hip.x, 110, w - 110); SND.land(); }
    if (ball) {
      const b = ball;
      if (heldBall) { b.px = b.x; b.py = b.y; b.x = ptr.x; b.y = ptr.y; }
      else {
        const vx = (b.x - b.px) * .995, vy = (b.y - b.py) * .995; b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + GR * .8;
        if (b.y > FL - b.r) { b.y = FL - b.r; b.py = b.y + vy * .72; b.px = b.x - vx * .96; if (vy > 4) blip(300, 120, .08, { vol: .15 }); }
        if (b.x < b.r) { b.x = b.r; b.px = b.x + vx * .8; } if (b.x > w - b.r) { b.x = w - b.r; b.px = b.x + vx * .8; }
        b.spin += vx / b.r;
        body.forEach((q) => {
          const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy), m = b.r + q.r;
          if (d < m && d > 0) {
            const nx = dx / d, ny = dy / d, ov = m - d; b.x += nx * ov * .9; b.y += ny * ov * .9; if (q !== held) { q.x -= nx * ov * .1; q.y -= ny * ov * .1; }
            let rx = (b.x - b.px) - (q.x - q.px), ry = (b.y - b.py) - (q.y - q.py); const vn = rx * nx + ry * ny;
            if (vn < 0) {
              rx -= 1.8 * vn * nx; ry -= 1.8 * vn * ny; if (q.n === 'head') ry -= 3; b.px = b.x - (q.x - q.px) - rx; b.py = b.y - (q.y - q.py) - ry;
              if (time - b.hitT > .5 && Math.abs(vn) > 3) { b.hitT = time; blip(420, 160, .1, { vol: .22 }); if (q.n === 'head' && standing()) ACTS.boop(); }
            }
          }
        });
        const sp = Math.hypot(b.x - b.px, b.y - b.py);
        if (standing() && !act && !sitting && !asleep && !dancing && b.y > FL - 70 && sp < 7) {
          for (const s of [-1, 1]) { const f = s < 0 ? B.ftL : B.ftR; if (Math.abs(b.x - f.x) < 50 && Math.sign(b.x - hip.x) === s) { start('kick', .5); act.side = s; break; } }
        }
      }
    }
    if (act && act.name === 'kick' && act.t > .16 && !act.fired.k && ball) { act.fired.k = 1; ball.px = ball.x + act.side * 11; ball.py = ball.y + 10; SND.pop(); }
    // weather
    const k = OUT[outfit].wx, sl = still ? .3 : 1;
    wx.forEach((p) => {
      if (k === 'snow') { p.y += p.s * 1.1 * sl; p.x += Math.sin(time + p.a) * .4 * sl; }
      else if (k === 'rain') { p.y += (9 + p.s * 4) * sl; p.x -= 1.5 * sl; }
      else if (k === 'leaves') { p.y += p.s * .9 * sl; p.x += Math.sin(time * 1.3 + p.a) * 1.1 * sl; p.a += .02 * sl; }
      if (p.y > FL) { p.y = -10; p.x = rnd(0, w); } if (p.x < -10) p.x = w + 5; if (p.x > w + 10) p.x = -5;
    });
  }

  /* ================= animation ================= */
  let talkLevel = 0;
  lab.loop((dt) => {
    time += dt;
    if (dancing && A) schedule();
    if (talking && talkAn) { talkAn.getFloatTimeDomainData(talkData); let s = 0; for (let i = 0; i < talkData.length; i++) s += talkData[i] * talkData[i]; talkLevel = Math.min(1, Math.sqrt(s / talkData.length) * 7); poke(); } else talkLevel = 0;
    if (act) {
      act.t += dt;
      if (act.name === 'sneeze' && act.t >= 1.32 && !act.fired.puff) { act.fired.puff = 1; const m = mouthAt(); for (let i = 0; i < 18; i++) parts.push({ k: 'drop', x: m.x, y: m.y, vx: rnd(-200, 200) * .6 + 40, vy: rnd(-160, 40), life: 0, max: rnd(.5, .9), s: rnd(3, 6) }); }
      if (act.t >= act.dur) {
        const n = act.name, sl = act.thenSleep; act = null;
        if (n === 'crouch') { st = 'jump'; stT = 0; SND.jump(); body.forEach((q) => { q.py += still ? 9 : 15; }); }
        if (sl) { asleep = true; sitting = true; nextZ = time + .3; nextSnore = time + 2.5; }
      }
    }
    // left alone: sit down, then yawn and nap
    const quiet = !act && !dancing && !talking && !heard && !down && st === 'stand' && !asleep;
    if (quiet && !sitting && time - lastAct > 14) sitting = true;
    if (quiet && time - lastAct > 28) { ACTS.yawn(); act.thenSleep = true; }
    if (asleep) {
      if (time > nextZ) { nextZ = time + 1.4; parts.push({ k: 'z', x: B.head.x + 50, y: B.head.y - 60, vx: rnd(12, 26), vy: -32, life: 0, max: 2.6, s: rnd(.8, 1.2) }); }
      if (time > nextSnore) { nextSnore = time + 3.4; if (A) SND.snore(); }
    }
    acc += dt; let n = 0; while (acc >= 1 / 60 && n < 4) { physics(); acc -= 1 / 60; n++; } if (n === 4) acc = 0;

    // the face: same expressions as the first Aggie
    const P = { mouth: 0, shape: 'smile', eye: 1, eyeMode: 'normal', brow: 0, blush: 0, look: true };
    if (asleep) { P.eyeMode = 'closed'; P.shape = 'o'; P.mouth = .15 + Math.sin(time * 1.3) * .05; P.look = false; P.blush = .25; }
    else if (dizzyT > 0) { P.eyeMode = 'spiral'; P.shape = 'wavy'; P.mouth = .3; }
    else if (st === 'held' || st === 'air') { P.eye = 1.2; P.brow = .8; P.shape = 'o'; P.mouth = .35; }
    else if (sitting) { P.eye = .75; }
    else if (reaching) { P.eye = 1.1; P.brow = .4; P.shape = 'o'; P.mouth = .12; }
    if (outfit === 'winter') P.blush = Math.max(P.blush, .55);
    if (listening && !asleep && !talking) { if (heard) { P.brow = .7; P.eye = 1.08; P.shape = 'o'; P.mouth = .15; } else P.brow = Math.max(P.brow, .2); }
    if (dancing) { P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .35; P.blush = .3; }
    let stars = dizzyT > 0;
    if (act) {
      const t = act.t;
      switch (act.name) {
        case 'giggle': case 'tickle': P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .5 + Math.sin(t * 18) * .15; P.blush = 1; break;
        case 'boop': P.eyeMode = t < .25 ? 'squint' : 'normal'; P.shape = 'o'; P.mouth = .2; P.brow = .4; break;
        case 'dizzy': if (t < .75) P.eyeMode = 'squint'; else { P.eyeMode = 'spiral'; P.shape = 'wavy'; P.mouth = .3; stars = true; } break;
        case 'wave': P.shape = 'open'; P.mouth = t < .5 ? .45 : .2; P.eyeMode = t < .6 ? 'happy' : 'normal'; P.brow = .3; break;
        case 'fiveL': case 'fiveR': case 'kick': case 'costume': P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .45; break;
        case 'crouch': P.eye = .9; P.brow = .5; break;
        case 'sneeze':
          if (t < 1.3) { const b = ease(t / 1.3); P.brow = .8 * b; P.shape = 'o'; P.mouth = .1 + .55 * b; P.eyeMode = t > .9 ? 'squint' : 'normal'; P.eye = 1 - b * .3; P.look = false; }
          else if (t < 1.55) { P.eyeMode = 'closed'; P.shape = 'open'; P.mouth = .8; }
          else P.blush = .35;
          break;
        case 'yawn': { const b = Math.sin(Math.PI * clamp(t / 1.7, 0, 1)); P.shape = 'o'; P.mouth = .2 + b * .85; P.eyeMode = b > .3 ? 'closed' : 'normal'; P.brow = -.2; P.look = false; break; }
        case 'wake': P.eye = 1.2; P.brow = 1; P.shape = 'o'; P.mouth = .35; break;
      }
    }
    if (st === 'jump' && !act) { P.eyeMode = 'happy'; P.shape = 'open'; P.mouth = .5; }
    if (talking) { P.shape = 'open'; P.mouth = talkLevel; P.brow = Math.max(P.brow, talkLevel * .6); if (P.eyeMode === 'closed') P.eyeMode = 'normal'; }
    if (time > nextBlink && P.eyeMode === 'normal') { blinkT = time; nextBlink = time + rnd(2, 5.5); }
    if (time - blinkT < .16) P.eye *= Math.abs(Math.cos((time - blinkT) / .16 * Math.PI));
    // where to look: your pointer, the ball, or somewhere else when you're away
    let tx = ptr.x, ty = ptr.y;
    if (ball && !heldBall) { tx = ball.x; ty = ball.y; }
    else if (time - ptr.t > 3.5) { if (time > wander.t) { wander.x = rnd(40, WW() - 40); wander.y = rnd(60, FL); wander.t = time + rnd(1.5, 3.2); } tx = wander.x; ty = wander.y; }
    if (P.look) { const lx = tx - B.head.x, ly = ty - B.head.y + 14, Ln = Math.hypot(lx, ly) || 1, m = Math.min(1, Ln / 90); P.lx = lx / Ln * m * 11; P.ly = ly / Ln * m * 9; } else { P.lx = 0; P.ly = 0; }
    const sm = Math.min(1, dt * 16);
    for (const key of ['mouth', 'eye', 'brow', 'blush']) cur[key] += (P[key] - cur[key]) * sm;
    cur.lx += (P.lx - cur.lx) * Math.min(1, dt * 10); cur.ly += (P.ly - cur.ly) * Math.min(1, dt * 10);
    draw(P, stars, dt);
  });


  /* ================= drawing ================= */
  const COL = { body: '#FF6A3D', rim: '#FFF3EC', limb: '#E0451D', hand: '#FFD3C2', ink: '#16151d', mouth: '#5A0D14', tongue: '#FF8F9E', cheek: '#FFB3BE', sun: '#FFC83D' };
  function ell(x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }
  function heart(x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-14, -4, -8, -16, 0, -8); g.bezierCurveTo(8, -16, 14, -4, 0, 6); g.fillStyle = col; g.fill(); g.restore(); }
  function star(x, y, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = col; g.fill(); }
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
  }
  function helmet() {
    if (voice !== 'astronaut') return;
    g.beginPath(); g.arc(0, 0, 168, 0, Math.PI * 2); g.fillStyle = 'rgba(160,210,255,.14)'; g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke();
    g.beginPath(); g.arc(0, 0, 150, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.5)'; g.stroke();
  }
  let hands = { l: { x: 0, y: 0 }, r: { x: 0, y: 0 } };
  function line(pts, w, col) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
  const lerp = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
  const headAng = () => Math.atan2(B.head.x - B.neck.x, -(B.head.y - B.neck.y));
  function mouthAt() { const a = headAng(), s = R / 135; return { x: B.head.x - Math.sin(a) * 34 * s, y: B.head.y + Math.cos(a) * 34 * s }; }

  const SKY = { sun: ['#FFE7B8', '#FFD3A8', '#F7C68C'], rain: ['#C9D3E3', '#A9B6CC', '#8D9AB3'], leaves: ['#FBE3CC', '#F4C9A3', '#E7B48A'], snow: ['#E3ECF7', '#CBD9EC', '#F7FAFF'], moon: ['#2A2648', '#433B6B', '#2D2850'] };
  function background() {
    const k = OUT[outfit].wx, dark = lab.isDark(), w = WW();
    const sky = SKY[k] || (dark ? ['#1d1828', '#0f0d16', '#1a1624'] : ['#fff6ef', '#ffe2d2', '#ffd3c0']);
    const bg = g.createLinearGradient(0, 0, 0, HH); bg.addColorStop(0, sky[0]); bg.addColorStop(1, sky[1]); g.fillStyle = bg; g.fillRect(0, 0, w, HH);
    if (k === 'sun') { g.save(); g.translate(w - 80, 70); g.rotate(time * .2); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = 'rgba(255,200,61,.35)'; g.fillRect(50, -5, 30, 10); } g.restore(); ell(w - 80, 70, 40, 40, '#FFC83D'); }
    if (k === 'moon') { ell(w - 90, 76, 36, 36, '#FFE9A8'); ell(w - 75, 67, 32, 32, sky[0]); for (let i = 0; i < 18; i++) { const p = wx[i]; star(p.x % w, p.y * .55, 2 + (i % 3), `rgba(255,233,168,${.4 + .4 * Math.sin(time * 2 + i)})`); } }
    if (dancing) for (let i = 0; i < 5; i++) { const a = time * 1.4 + i * 1.26; ell(B.hip.x + Math.cos(a) * w * .3, FL + 12 + Math.sin(a) * 20, 44, 11, ['rgba(255,91,46,.25)', 'rgba(255,200,61,.25)', 'rgba(126,226,168,.25)', 'rgba(143,184,255,.25)', 'rgba(201,167,255,.25)'][i]); }
    g.fillStyle = sky[2]; g.fillRect(0, FL, w, HH - FL);
    if (k === 'rain') ell(B.hip.x + 110, FL + 12, 80, 8, 'rgba(255,255,255,.35)');
    if (k === 'leaves') for (let i = 0; i < 24; i++) ell((i * 97) % w, FL + 8 + (i * 13) % 24, 9, 4, i % 2 ? '#C4572A' : '#E39A2E', i);
    if (dark && k && k !== 'moon') { g.fillStyle = 'rgba(15,13,22,.28)'; g.fillRect(0, 0, w, HH); }
  }
  function weather() {
    const k = OUT[outfit].wx;
    if (k === 'snow') wx.forEach((p) => ell(p.x, p.y, 2.4 * p.s, 2.4 * p.s, 'rgba(255,255,255,.9)'));
    if (k === 'rain') { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.beginPath(); wx.forEach((p) => { g.moveTo(p.x, p.y); g.lineTo(p.x - 3, p.y + 14); }); g.stroke(); }
    if (k === 'leaves') wx.slice(0, 26).forEach((p, i) => ell(p.x, p.y, 8, 4, i % 3 ? '#C4572A' : '#E39A2E', p.a * 3));
  }
  // Outfit hats, drawn in head space (135 units = the head's radius).
  function hat(O) {
    if (O.hat === 'beanie') {
      g.beginPath(); g.arc(0, -40, 122, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); g.fillStyle = O.hatCol; g.fill();
      for (let i = -3; i <= 3; i++) line([{ x: i * 24, y: -150 + Math.abs(i) * 6 }, { x: i * 26, y: -86 }], 4, 'rgba(60,70,110,.15)');
      g.beginPath(); g.roundRect(-128, -104, 256, 34, 17); g.fillStyle = '#E0451D'; g.fill(); ell(0, -168, 26, 26, '#E0451D');
    }
    if (O.hat === 'cap') { g.beginPath(); g.arc(0, -58, 112, Math.PI * 1.04, Math.PI * 1.96); g.closePath(); g.fillStyle = O.hatCol; g.fill(); ell(64, -64, 92, 18, '#246F69', -.08); ell(0, -168, 12, 8, '#246F69'); }
    if (O.hat === 'tupi') { g.beginPath(); g.arc(0, -66, 92, Math.PI * 1.12, Math.PI * 1.88); g.closePath(); g.fillStyle = O.hatCol; g.fill(); g.strokeStyle = '#D9B45A'; g.lineWidth = 4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 30, -120, 8, 0, 6.28); g.stroke(); } }
    if (O.hat === 'rainhood') { g.beginPath(); g.arc(0, -6, 152, Math.PI * 1.05, Math.PI * 1.95); g.arc(0, -6, 132, Math.PI * 1.95, Math.PI * 1.05, true); g.closePath(); g.fillStyle = '#FFD23F'; g.fill(); }
  }
  function torso(O) {
    const sl = B.shL, sr = B.shR, hl = B.hpL, hr = B.hpR, ang = Math.atan2(B.neck.x - B.hip.x, -(B.neck.y - B.hip.y));
    const long = O.kind === 'panjabi' || O.kind === 'rain';
    const bl = long ? lerp(hl, B.knL, .75) : hl, br = long ? lerp(hr, B.knR, .75) : hr, dn = long ? 6 : 14, out = O.kind === 'puffer' ? 10 : long ? 12 : 6;
    const pts = [{ x: sl.x - 4, y: sl.y - 2 }, { x: sr.x + 4, y: sr.y - 2 }, { x: br.x + out, y: br.y + dn }, { x: bl.x - out, y: bl.y + dn }];
    if (O.kind === 'hood') { g.save(); g.translate(B.neck.x, B.neck.y); g.rotate(ang); ell(0, 2, 40, 18, O.topHi); g.restore(); }
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath();
    g.fillStyle = O.top; g.fill(); g.lineJoin = 'round'; g.lineWidth = O.kind === 'puffer' ? 34 : 26; g.strokeStyle = O.top; g.stroke();
    g.save(); g.translate(B.hip.x, B.hip.y); g.rotate(ang);
    const top = -100;
    if (O.kind === 'hood') {
      g.beginPath(); g.roundRect(-28, -34, 56, 26, 11); g.fillStyle = O.topHi; g.fill(); ell(18, -66, 8, 8, COL.body); ell(23, -71, 3.4, 3.4, COL.sun);
      line([{ x: -8, y: top + 6 }, { x: -9, y: top + 30 }], 3, '#E9E4F7'); line([{ x: 8, y: top + 6 }, { x: 9, y: top + 30 }], 3, '#E9E4F7');
    }
    if (O.kind === 'tee') { g.save(); g.translate(0, -52); g.rotate(time * .5); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = '#FF8A3D'; g.fillRect(14, -2.5, 8, 5); } g.restore(); ell(0, -52, 11, 11, '#FF8A3D'); line([{ x: -18, y: top + 4 }, { x: 0, y: top + 14 }, { x: 18, y: top + 4 }], 4, '#E8A92A'); }
    if (O.kind === 'puffer') { for (let y = -86; y < 10; y += 22) line([{ x: -44, y }, { x: 44, y }], 3, 'rgba(255,255,255,.22)'); line([{ x: 0, y: top + 4 }, { x: 0, y: 12 }], 3, 'rgba(0,0,0,.25)'); }
    if (O.kind === 'cardigan') { line([{ x: 0, y: top + 8 }, { x: 0, y: 14 }], 4, 'rgba(0,0,0,.2)'); for (let i = 0; i < 4; i++) ell(6, top + 26 + i * 22, 4, 4, '#F3D9B8'); g.beginPath(); g.roundRect(-40, -30, 26, 20, 6); g.roundRect(14, -30, 26, 20, 6); g.fillStyle = O.topHi; g.fill(); }
    if (O.kind === 'suit') {
      g.beginPath(); g.moveTo(-20, top + 2); g.lineTo(0, top + 46); g.lineTo(20, top + 2); g.closePath(); g.fillStyle = '#F7F4EE'; g.fill();
      g.beginPath(); g.moveTo(-4, top + 10); g.lineTo(4, top + 10); g.lineTo(7, top + 40); g.lineTo(0, top + 50); g.lineTo(-7, top + 40); g.closePath(); g.fillStyle = O.tie; g.fill();
      line([{ x: -22, y: top + 2 }, { x: -6, y: top + 50 }], 5, O.topHi); line([{ x: 22, y: top + 2 }, { x: 6, y: top + 50 }], 5, O.topHi);
      ell(0, -36, 3.5, 3.5, '#0E1326'); ell(0, -18, 3.5, 3.5, '#0E1326'); line([{ x: 26, y: -66 }, { x: 40, y: -66 }], 4, '#F7F4EE');
    }
    if (O.kind === 'panjabi') { g.beginPath(); g.roundRect(-6, top + 4, 12, 60, 4); g.fillStyle = '#D9B45A'; g.fill(); for (let i = 0; i < 4; i++) ell(0, top + 14 + i * 13, 2.6, 2.6, '#FFF7EA'); line([{ x: -40, y: 52 }, { x: 40, y: 52 }], 3, '#D9B45A'); }
    if (O.kind === 'rain') { line([{ x: 0, y: top + 6 }, { x: 0, y: 60 }], 3, '#C99A12'); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-7, top + 18 + i * 22, 14, 6, 3); g.fillStyle = '#C99A12'; g.fill(); } }
    g.restore();
  }
  function arms(O) {
    for (const s of ['L', 'R']) {
      const sh = B['sh' + s], el = B['el' + s], ha = B['ha' + s], wrist = lerp(ha, el, .28), w = O.kind === 'puffer' ? 26 : 21;
      if (O.sleeve === 'short') { line([sh, el, wrist], 17, COL.body); line([sh, lerp(sh, el, .75)], w + 2, O.top); }
      else { line([sh, el, wrist], w, O.top); line([lerp(wrist, el, .12), wrist], w + 3, O.topHi); }
    }
  }
  function handsDraw(O) {
    for (const s of ['L', 'R']) {
      const ha = B['ha' + s], el = B['el' + s], a = Math.atan2(ha.y - el.y, ha.x - el.x), side = s === 'L' ? -1 : 1, col = O.mitts || COL.hand;
      const open = act && (act.name === 'five' + s || (act.name === 'wave' && s === 'R')) || (reaching && Math.hypot(ptr.x - ha.x, ptr.y - ha.y) < 40);
      g.save(); g.translate(ha.x, ha.y); g.rotate(a - Math.PI / 2);
      if (open) for (let i = -1.5; i <= 1.5; i++) ell(i * 7, 14, 4.5, 10, col, i * .12);
      ell(0, 4, 14, 13, col); ell(-side * 11, -1, 5.5, 8, col, side * .5);
      if (O.mitts) { g.beginPath(); g.roundRect(-14, -10, 28, 8, 4); g.fillStyle = '#F7F4EE'; g.fill(); }
      g.restore();
    }
    if (O.umbrella) {
      const h = B.haL, tp = { x: h.x - 8, y: h.y - 92 };
      line([h, { x: h.x, y: h.y + 16 }], 4, '#2F3A55'); line([h, tp], 4, '#2F3A55');
      g.save(); g.translate(tp.x, tp.y);
      g.beginPath(); g.arc(0, 0, 92, Math.PI, 0); for (let i = 4; i >= -4; i -= 2) g.quadraticCurveTo(i * 23 + 23, -14, i * 23, 0); g.closePath(); g.fillStyle = '#FF6A3D'; g.fill();
      g.beginPath(); g.arc(0, 0, 92, Math.PI * 1.33, Math.PI * 1.67); g.lineTo(0, 0); g.closePath(); g.fillStyle = '#FFC83D'; g.fill();
      g.restore();
    }
  }
  function legs(O) {
    for (const s of ['L', 'R']) {
      const hp = B['hp' + s], kn = B['kn' + s], ft = B['ft' + s], ank = lerp(ft, kn, .2), side = s === 'L' ? -1 : 1;
      if (O.legs === 'shorts') { line([hp, kn, ank], 17, COL.body); line([hp, lerp(hp, kn, .85)], 30, O.bottom); }
      else line([hp, kn, ank], 25, O.bottom);
      g.save(); g.translate(ft.x + side * 5, ft.y + 2); g.rotate(Math.atan2(ft.y - kn.y, ft.x - kn.x) - Math.PI / 2);
      if (O.shoes === 'sneaker') { ell(side * 3, 0, 24, 13, '#FFF3EC'); g.beginPath(); g.roundRect(-22 + side * 3, 6, 44, 6, 3); g.fillStyle = '#E0451D'; g.fill(); line([{ x: -6 + side * 3, y: -6 }, { x: 8 + side * 3, y: -6 }], 3, COL.body); }
      if (O.shoes === 'boot') { g.beginPath(); g.roundRect(-14, -34, 28, 38, 8); g.fillStyle = O.bootCol; g.fill(); ell(side * 4, 2, 22, 12, O.bootCol); g.beginPath(); g.roundRect(-20 + side * 4, 8, 40, 6, 3); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); if (outfit === 'winter') { g.beginPath(); g.roundRect(-16, -38, 32, 10, 5); g.fillStyle = '#F7F4EE'; g.fill(); } }
      if (O.shoes === 'formal') { ell(side * 4, 2, 21, 10, '#121522'); ell(side * 4 - 6, -1, 6, 2.5, 'rgba(255,255,255,.35)'); }
      if (O.shoes === 'sandal') { ell(side * 3, 2, 20, 10, COL.body); g.beginPath(); g.roundRect(-20 + side * 3, 7, 40, 6, 3); g.fillStyle = '#7A4B2A'; g.fill(); line([{ x: -10 + side * 3, y: -2 }, { x: 12 + side * 3, y: -2 }], 5, '#7A4B2A'); }
      g.restore();
    }
  }
  function scarf(O) {
    if (!O.scarf) return; const n = B.neck, ang = Math.atan2(n.x - B.chest.x, -(n.y - B.chest.y));
    g.save(); g.translate(n.x, n.y); g.rotate(ang);
    g.beginPath(); g.roundRect(-34, -8, 68, 22, 11); g.fillStyle = O.scarf; g.fill();
    const sway = Math.sin(time * 3) * 3 - (B.hip.x - B.hip.px) * 2;
    g.beginPath(); g.moveTo(10, 8); g.lineTo(30, 8); g.lineTo(30 + sway, 62); g.lineTo(12 + sway, 62); g.closePath(); g.fill();
    if (outfit === 'winter') { g.fillStyle = '#FFF3EC'; for (let i = 0; i < 3; i++) g.fillRect(-30 + i * 22, -2, 8, 10); g.fillRect(12 + sway * .6, 30, 18, 6); }
    g.restore();
  }
  function ballDraw() {
    if (!ball) return; const b = ball;
    ell(b.x, FL + 4, b.r * clamp(1 - (FL - b.y) / 500, .3, 1), 5, 'rgba(60,30,20,.18)');
    g.save(); g.translate(b.x, b.y); g.rotate(b.spin); ell(0, 0, b.r, b.r, '#FFC83D');
    g.strokeStyle = '#FF6A3D'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, b.r - 2, -.8, .8); g.stroke(); g.beginPath(); g.arc(0, 0, b.r - 2, Math.PI - .8, Math.PI + .8); g.stroke();
    ell(-6, -7, 6, 4, 'rgba(255,255,255,.6)', -.6); g.restore();
  }

  function draw(P, stars, dt) {
    const O = OUT[outfit], hd = B.head, dark = lab.isDark();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.save(); g.scale(Z, Z);
    background();
    const air = clamp((FL - Math.max(B.ftL.y, B.ftR.y, B.hip.y + 30)) / 200, 0, 1);
    ell(B.hip.x, FL + 6, 90 * (1 - air * .5), 12 * (1 - air * .4), dark ? 'rgba(0,0,0,.45)' : 'rgba(80,40,20,.16)');
    // the sun dot that circles Aggie (part of the Agints mark)
    const sa = time * (dancing ? 1.6 : .6), sx = hd.x + Math.cos(sa) * R * 1.75, sy = hd.y + Math.sin(sa) * R * 1.15 - 10;
    if (Math.sin(sa) < 0 && !stars) ell(sx, sy, 11, 11, COL.sun);
    legs(O);
    const ang = headAng();
    if (O.hat === 'rainhood') { g.save(); g.translate(hd.x, hd.y); g.rotate(ang); g.scale(R / 135, R / 135); ell(0, -6, 160, 158, '#E8B92B'); g.restore(); }
    torso(O); scarf(O); arms(O);
    line([B.neck, lerp(B.neck, hd, .5)], 20, COL.limb);
    // the head: exactly the first Aggie's face, with the voice costumes and outfit hats
    g.save(); g.translate(hd.x, hd.y); g.rotate(ang); g.scale(R / 135, R / 135);
    costumeBack();
    ell(0, 0, 135, 135, COL.rim); ell(0, 0, 125, 125, COL.body); ell(-48, -62, 46, 26, 'rgba(255,255,255,.18)', -.5);
    const bl = clamp(cur.blush, 0, 1);
    ell(-86, 22, 20 + bl * 8, 12 + bl * 5, `rgba(255,179,190,${.55 + bl * .45})`); ell(86, 22, 20 + bl * 8, 12 + bl * 5, `rgba(255,179,190,${.55 + bl * .45})`);
    if (voice === 'chipmunk') { ell(-96, 30, 30, 26, 'rgba(255,140,100,.5)'); ell(96, 30, 30, 26, 'rgba(255,140,100,.5)'); }
    eyes(P); mouth(P); costumeFront(); hat(O); helmet();
    g.restore();
    handsDraw(O);
    // helium voice: a balloon on a string from Aggie's right hand
    if (voice === 'helium') {
      const h = B.haR; if (!balloon.set) { balloon.x = h.x + 40; balloon.y = h.y - 120; balloon.set = true; }
      balloon.vx += ((h.x + 40 - balloon.x) * 6 - balloon.vx * 2.5) * dt; balloon.vy += ((h.y - 125 + Math.sin(time * 1.6) * 6 - balloon.y) * 6 - balloon.vy * 2.5) * dt;
      balloon.x += balloon.vx * dt; balloon.y += balloon.vy * dt;
      g.strokeStyle = 'rgba(80,80,90,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(h.x, h.y); g.quadraticCurveTo(balloon.x - 12, balloon.y + 70, balloon.x, balloon.y + 32); g.stroke();
      ell(balloon.x, balloon.y, 27, 32, '#ff5b8a'); ell(balloon.x - 9, balloon.y - 11, 6, 9, 'rgba(255,255,255,.5)', -.4);
    } else balloon.set = false;
    if (Math.sin(sa) >= 0 && !stars) ell(sx, sy, 11, 11, COL.sun);
    if (stars) for (let i = 0; i < 4; i++) { const t = time * 4 + i * 1.57; star(hd.x + Math.cos(t) * 62, hd.y - R - 4 + Math.sin(t) * 14, 9, COL.sun); }
    // small habits for some outfits
    if (!asleep && !act && st === 'stand') {
      if (outfit === 'summer' && Math.sin(time * 1.1) > .6) ell(hd.x + R * .78, hd.y - R * .3 + (time * 30 % 20), 4, 6, '#8FD3F4');
      if (outfit === 'winter' && Math.sin(time * 1.7) > .5) { const k = (time * 1.7) % 1, m = mouthAt(); ell(m.x + 6 + k * 30, m.y - k * 20, 8 + k * 14, 6 + k * 10, `rgba(255,255,255,${.6 - k * .6})`); }
    }
    // listening: little sound rings beside Aggie's head
    if (listening && !talking && !asleep) {
      const lv = heard ? clamp(level * 1.4, .25, 1) : .2;
      g.strokeStyle = dark ? `rgba(255,255,255,${.35 + lv * .5})` : `rgba(224,69,29,${.3 + lv * .5})`; g.lineWidth = 3.5; g.lineCap = 'round';
      for (let i = 1; i <= 3; i++) { if (lv * 3 < i - .6) break; g.beginPath(); g.arc(hd.x + R + 6, hd.y, 8 + i * 10, -.7, .7); g.stroke(); }
    }
    weather();
    ballDraw();
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.life / p.max; g.globalAlpha = clamp(a * 1.4, 0, 1);
      if (p.k === 'z') { g.fillStyle = dark || OUT[outfit].wx === 'moon' ? '#e4dcf5' : '#6b6478'; g.font = `800 ${Math.round(24 * p.s * (1 + p.life * .25))}px Bricolage, Inter, sans-serif`; g.fillText('z', p.x + Math.sin(p.life * 3) * 8, p.y); }
      else if (p.k === 'heart') heart(p.x, p.y, 1.1, '#ff5b8a');
      else if (p.k === 'note') { g.fillStyle = p.c; g.font = `700 ${Math.round(24 * p.s)}px Inter, sans-serif`; g.fillText('♪', p.x + Math.sin(p.life * 4) * 8, p.y); }
      else if (p.k === 'drop') { p.vy += 500 * dt; ell(p.x, p.y, p.s, p.s, 'rgba(170,215,255,.9)'); }
      else if (p.k === 'spark') { p.vx *= .92; p.vy *= .92; star(p.x, p.y, 7, ['#ffc83d', '#ff5b2e', '#fff'][i % 3]); }
      else if (p.k === 'star') { p.vy += 400 * dt; star(p.x, p.y, 8, COL.sun); }
      g.globalAlpha = 1;
    }
    if (parts.length > 160) parts.splice(0, parts.length - 160);
    if (dancing && Math.random() < dt * 2.2) parts.push({ k: 'note', x: B.hip.x + rnd(-WW() * .3, WW() * .3), y: B.chest.y + rnd(-60, 40), vx: rnd(-14, 14), vy: rnd(-50, -30), life: 0, max: 2, s: rnd(.8, 1.3), c: ['#ff5b2e', '#ffc83d', '#7ee2a8', '#8fb8ff', '#c9a7ff'][Math.floor(rnd(0, 5))] });
    g.restore();
  }
}
