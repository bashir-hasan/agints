// Talk to a stranger: start screen, matching, messages (text, emoji, Aggie stickers), typing dots, Next, report, block.
// Messages go only browser to browser (WebRTC); our server just matches people and passes the connection notes. Your browser keeps a random device id and your
// interests on this site only (used for matching, blocks and limits).
(() => {
  const root = document.querySelector('[data-chat]'); if (!root) return;
  const $ = (s) => root.querySelector(s);
  const T = (s) => (window.agintsT ? window.agintsT(s) : s);
  const lang = document.documentElement.lang || 'en';
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
  const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  let did = store.get('agints.chatdid'); if (!did || !/^[A-Za-z0-9_-]{16,32}$/.test(did)) { did = rid(16); store.set('agints.chatdid', did); }

  const startEl = $('[data-start]'), chatEl = $('[data-chatui]'), note = $('[data-note]'), go = $('[data-go]'), adult = $('[data-adult]');
  const log = $('[data-log]'), input = $('[data-input]'), send = $('[data-send]'), statusEl = $('[data-status]'), commonEl = $('[data-common]'), dot = $('[data-dot]');
  const typingEl = $('[data-typing]'), nextBtn = $('[data-next]'), nextLabel = $('[data-nextlabel]');
  let token = '', sid = '', state = 'idle', ICE = [], timer = 0, typingUntil = 0, nextArmed = 0, unread = 0, maskedShown = false, sound = store.get('agints.chatsound') === '1';
  let STICKERS = [], REASONS = {};
  const baseTitle = document.title;

  /* ---------- api ---------- */
  // "N online" on the start screen and in the chat header (live.js also refreshes it every 20 s).
  const showOnline = (n) => { const v = new Intl.NumberFormat(lang).format(Math.max(n || 0, 0)); root.querySelectorAll('[data-chat-online]').forEach((el) => { el.textContent = v; }); };
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
    .then(async (r) => ({ ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) })).catch(() => ({ ok: false, status: 0, j: {} }));
  fetch('/api/chat/hello', { cache: 'no-store' }).then((r) => r.json()).then((j) => {
    token = j.token || ''; STICKERS = j.stickers || []; REASONS = j.reasons || {}; ICE = j.ice || [];
    if (j.cc) { const m = $('[data-mycc]'); m.querySelector('img').src = flagSrc(j.cc); m.querySelector('img').title = countryName(j.cc); m.hidden = false; }
    if (j.human) humanInit(j.human);
    showOnline(j.online);
    buildStickers(); buildReasons(); checkGo();
  }).catch(() => { note.textContent = T('The chat is not available right now. Please try again later.'); });

  /* ---------- country flags and who to meet ---------- */
  // Flags are small local pictures: Chrome on Windows can't show flag emoji. Names come from the browser, in the site's language.
  const flagSrc = (cc) => '/assets/vendor/flags/' + cc.toLowerCase() + '.svg';
  const countryName = (cc) => { try { return new Intl.DisplayNames([lang], { type: 'region' }).of(cc) || cc; } catch (e) { return cc; } };
  const flagEl = $('[data-flag]'); let theirCC = '';
  flagEl.addEventListener('error', () => { flagEl.hidden = true; });
  function showFlag(cc) {
    theirCC = /^[A-Z]{2}$/.test(cc || '') ? cc : ''; flagEl.hidden = !theirCC;
    if (theirCC) { flagEl.src = flagSrc(theirCC); flagEl.alt = flagEl.title = countryName(theirCC); }
  }
  let scope = store.get('agints.chatscope') === 'BD' ? 'BD' : '', scopeTimer = 0;
  const scopeBoxes = root.querySelectorAll('[data-scope]');
  const setScope = (v) => { scope = v; store.set('agints.chatscope', v); scopeBoxes.forEach((r) => { r.checked = r.value === v; }); };
  setScope(scope); scopeBoxes.forEach((r) => r.addEventListener('change', () => { if (r.checked) setScope(r.value); }));

  /* ---------- Cloudflare bot check (only when an admin turned it on) ---------- */
  const humanEl = $('[data-human]'); let humanKey = '', human = '', humanId = null, humanGo = false;
  const HUMAN_WAIT = 'Finish the security check above. The chat starts right after.', HUMAN_FAIL = 'The security check couldn’t load. Turn off your ad blocker for this page or reload it.';
  function humanInit(key) {
    humanKey = key; humanEl.hidden = false;
    const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
    s.onerror = () => { note.textContent = T(HUMAN_FAIL); };
    s.onload = () => {
      humanId = window.turnstile.render(humanEl, { sitekey: key, size: innerWidth < 350 ? 'compact' : 'flexible', language: lang === 'zh' ? 'zh-cn' : lang, theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
        callback: (a) => { human = a; if ([T(HUMAN_WAIT), T(HUMAN_FAIL)].includes(note.textContent)) note.textContent = ''; if (humanGo) { humanGo = false; start(); } },
        'expired-callback': () => { human = ''; }, 'error-callback': () => { human = ''; humanGo = false; note.textContent = T(HUMAN_FAIL); } });
    };
    document.head.append(s);
  }
  // Each answer works once, so get a new one after every try.
  function humanReset() { human = ''; if (humanId != null) try { window.turnstile.reset(humanId); } catch (e) {} }

  /* ---------- interests ---------- */
  const tagsEl = $('[data-tags]'), tagIn = $('[data-taginput]');
  let tags = []; try { tags = JSON.parse(store.get('agints.chattags') || '[]').filter((t) => typeof t === 'string').slice(0, 5); } catch (e) {}
  { const tb = $('[data-tagsbox]'); if (tb && tags.length) tb.open = true; } // saved interests: show them
  function drawTags() {
    tagsEl.textContent = '';
    tags.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chx-tag'; b.textContent = t + ' ✕'; b.setAttribute('aria-label', T('Remove') + ' ' + t); b.addEventListener('click', () => { tags.splice(i, 1); saveTags(); }); tagsEl.append(b); });
    root.querySelectorAll('[data-addtag]').forEach((b) => { b.hidden = tags.includes(b.dataset.addtag); });
    tagIn.disabled = tags.length >= 5;
  }
  function saveTags() { store.set('agints.chattags', JSON.stringify(tags)); drawTags(); }
  function addTag(t) { t = t.trim().toLowerCase().replace(/[^\p{L}\p{N} +#-]/gu, '').slice(0, 24); if (t && !tags.includes(t) && tags.length < 5) { tags.push(t); saveTags(); } }
  tagIn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagIn.value); tagIn.value = ''; } else if (e.key === 'Backspace' && !tagIn.value && tags.length) { tags.pop(); saveTags(); } });
  tagIn.addEventListener('blur', () => { if (tagIn.value.trim()) { addTag(tagIn.value); tagIn.value = ''; } });
  root.querySelectorAll('[data-addtag]').forEach((b) => b.addEventListener('click', () => addTag(b.dataset.addtag)));
  drawTags();

  /* ---------- start ---------- */
  // Voice calls on or off for every chat (saved in this browser), plus a per-stranger call block that keeps the text chat going.
  let callsOn = store.get('agints.calls') !== '0', callBlock = false, theirCalls = true;
  const callsBox = $('[data-callsok]'); callsBox.checked = callsOn; callsBox.addEventListener('change', () => setCalls(callsBox.checked));
  // The button stays pressable; without the 18+ tick it points at the box instead of starting.
  const checkGo = () => { go.disabled = !token; go.classList.toggle('wait18', !adult.checked); };
  adult.checked = store.get('agints.chat18') === '1'; adult.addEventListener('change', () => { store.set('agints.chat18', adult.checked ? '1' : '0'); checkGo(); if (adult.checked && note.textContent === T('Please tick the box to confirm you’re 18 or older.')) note.textContent = ''; });
  go.addEventListener('click', start);
  async function start() {
    if (go.disabled) return;
    if (!adult.checked) { const l = adult.closest('label'); l.classList.remove('nudge'); void l.offsetWidth; l.classList.add('nudge'); note.textContent = T('Please tick the box to confirm you’re 18 or older.'); adult.focus(); l.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (humanKey && !human) { humanGo = humanId != null; note.textContent = T(humanId != null ? HUMAN_WAIT : HUMAN_FAIL); humanEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    go.disabled = true; note.textContent = T('Connecting…');
    loadWords();
    const r = await post('/api/chat/start', { did, adult: adult.checked, interests: tags, scope, human, token, website: $('[data-hp]').value });
    humanReset();
    go.disabled = false; checkGo();
    if (!r.ok) { note.textContent = T(r.j.msg || 'Something went wrong. Please try again.'); return; }
    note.textContent = ''; sid = r.j.sid; startEl.hidden = true; chatEl.hidden = false; root.classList.add('on');
    setState('wait'); poll();
    window.agintsChatFit && window.agintsChatFit.on(chatEl, log);
  }

  /* ---------- states ---------- */
  function setState(s, info = {}) {
    const prev = state; state = s; dot.dataset.s = s; clearTimeout(scopeTimer);
    if (s === 'wait') {
      closeRTC(); tx = []; log.textContent = ''; commonEl.textContent = ''; modeEl.textContent = ''; showFlag('');
      statusEl.textContent = T('Looking for someone…');
      const li = el('li', 'chx-wait'); li.innerHTML = '<span class="chx-radar" aria-hidden="true"><i></i><i></i><i></i><b>🌍</b></span>';
      if (scope === 'BD') { const im = el('img'); im.src = flagSrc('BD'); im.alt = ''; im.width = im.height = 34; li.querySelector('b').replaceChildren(im); }
      li.append(el('p', null, scope === 'BD' ? T('Finding someone in Bangladesh…') : tags.length ? T('Finding someone who likes {x}…').replace('{x}', tags.slice(0, 3).join(', ')) : T('Finding someone to talk to…')));
      log.append(li); input.disabled = true; send.disabled = true; nextLabel.textContent = T('Skip'); typingEl.hidden = true;
      // Nobody in Bangladesh after a while: offer the whole world instead of an endless wait.
      if (scope === 'BD') scopeTimer = setTimeout(() => {
        const b = el('button', 'btn coral sm', '🌍 ' + T('Search worldwide')); b.type = 'button'; b.addEventListener('click', () => { setScope(''); doNext(); });
        li.append(el('p', 'small muted', T('Nobody from Bangladesh is free right now. Keep waiting, or search everywhere.')), b);
      }, 15000);
    } else if (s === 'chat') {
      if (prev !== 'chat') {
        log.textContent = '';
        showFlag(info.cc);
        statusEl.textContent = theirCC ? T('Stranger') + ' · ' + countryName(theirCC) : T('Chatting with a stranger');
        const common = info.common || [];
        commonEl.textContent = common.length ? T('You both like: {x}').replace('{x}', common.join(', ')) : '';
        sys(T('You’re now chatting with a random stranger. Say hi! 👋'));
        sys(T('Stay safe: never share your phone number, address or social media, think twice before sending a photo, and never send money.'), 'tip');
        input.disabled = !direct; nextLabel.textContent = T('Next'); ping();
      }
    } else if (s === 'ended') {
      closeRTC(); modeEl.textContent = '';
      input.disabled = true; send.disabled = true; typingEl.hidden = true; nextLabel.textContent = T('New chat');
      statusEl.textContent = info.endedBy === 'me' ? T('You left the chat') : T('Stranger left the chat');
      const msg = { minor: T('This chat ended because it is for adults only.'), reported: info.endedBy === 'me' ? T('Thanks. You reported this chat and it has ended.') : T('The chat has ended.'), blocked: info.endedBy === 'me' ? T('You blocked this stranger.') : T('The chat has ended.'), lost: T('The stranger lost connection.'), banned: T('The chat has ended.') }[info.why] || (info.endedBy === 'me' ? T('You left the chat.') : T('The stranger left the chat.'));
      if (info.why === 'nodirect') { if (info.endedBy !== 'me') { sys(T('Couldn’t connect directly with this stranger. Finding someone else…'), 'tip'); setTimeout(() => { if (state === 'ended') doNext(); }, 800); } return; }
      sys(msg, 'end');
      const li = el('li', 'chx-again'); const b = el('button', 'btn coral sm', T('Find someone new')); b.type = 'button'; b.addEventListener('click', doNext);
      const rp = el('button', 'btn ghost sm', T('Report')); rp.type = 'button'; rp.addEventListener('click', openReport);
      li.append(b); if (info.why !== 'reported') li.append(rp); log.append(li); scrollDown();
    }
  }

  /* ---------- polling (matching, hand-shake notes, relayed messages) ---------- */
  async function poll() {
    clearTimeout(timer); if (!sid) return;
    const r = await post('/api/chat/poll', { sid, after: 0, typing: !direct && Date.now() < typingUntil });
    if (!sid) return;
    if (r.status === 410 || r.status === 403) { reset(r.j.msg); return; }
    if (r.ok) {
      const j = r.j; if (j.online != null) showOnline(j.online);
      if (j.state === 'chat' && state !== 'chat') { setState('chat', j); connect(j); }
      (j.signals || []).forEach(onSignal);
      (j.msgs || []).forEach((m) => incoming(m.react ? Object.assign({ t: 'react' }, m.react) : m.seen != null ? { t: 'seen', n: m.seen } : m.sticker ? { t: 'stk', n: m.sticker, re: m.re } : m.sys ? { t: 'sys', text: m.text } : { t: 'msg', text: m.text, re: m.re }, true));
      if (j.state === 'chat' && !direct) typingEl.hidden = !j.peerTyping;
      if (j.state === 'ended' && state === 'chat') setState('ended', j);
      if (j.state === 'wait' && state !== 'wait') setState('wait');
    }
    const ms = document.hidden ? 3000 : state === 'chat' ? (direct ? 2500 : 900) : state === 'ended' ? 4000 : 1200;
    timer = setTimeout(poll, ms);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { unread = 0; document.title = baseTitle; if (sid) poll(); } });

  /* ---------- direct browser-to-browser connection (WebRTC) ---------- */
  let pc = null, dc = null, direct = false, side = '', pendingIce = [], connTimer = 0, lastTypingSent = 0, theirTypingTimer = 0;
  const modeEl = $('[data-mode]');
  // Show whether this chat found a direct path or goes through the Cloudflare relay (still end-to-end encrypted).
  async function checkPath() {
    if (!pc || !pc.getStats) return;
    try {
      const st = await pc.getStats(); let pair = null; const cands = {};
      st.forEach((r) => { if (r.type === 'transport' && r.selectedCandidatePairId) pair = st.get(r.selectedCandidatePairId); if (r.type === 'local-candidate' || r.type === 'remote-candidate') cands[r.id] = r; });
      if (!pair) st.forEach((r) => { if (r.type === 'candidate-pair' && (r.selected || (r.nominated && r.state === 'succeeded'))) pair = r; });
      if (!pair || !direct) return;
      const relayed = [cands[pair.localCandidateId], cands[pair.remoteCandidateId]].some((c) => c && c.candidateType === 'relay');
      modeEl.dataset.relay = relayed ? '1' : '';
      if (relayed) { modeEl.textContent = T('🔁 Relayed by Cloudflare · encrypted, nothing saved'); modeEl.title = T('Your networks couldn’t connect directly, so Cloudflare passes the encrypted chat along. It can’t read it.'); }
    } catch (e) {}
  }
  function setMode(m) { direct = m === 'direct'; modeEl.dataset.m = m; drawCallBtn(); if (!direct && call) endCall(false, T('The call ended because the direct connection was lost.')); modeEl.textContent = m === 'direct' ? T('⚡ Direct · nothing saved') : T('Connecting…'); input.disabled = !direct; input.placeholder = direct ? T('Type a message') : T('Connecting…'); if (direct && !matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true }); }
  const sig = (data) => post('/api/chat/signal', { sid, data });
  function closeRTC() { clearTimeout(lostTimer); if (typeof endMedia === 'function') endMedia(); if (call) endCall(false, null); sender = null; clearTimeout(connTimer); try { dc && dc.close(); } catch (e) {} try { pc && pc.close(); } catch (e) {} pc = dc = null; direct = false; pendingIce = []; }
  let lostTimer = 0;
  // Couldn't connect browser to browser: end this pair and look for someone else (the other side does the same).
  function noDirect() {
    if (state !== 'chat') return;
    if (!('RTCPeerConnection' in window)) { sys(T('This browser can’t connect directly to other browsers, so chats can’t start here. Please update it or try another browser.'), 'end'); input.disabled = true; return; }
    sys(T('Couldn’t connect directly with this stranger. Finding someone else…'), 'tip');
    closeRTC(); doNext('nodirect');
  }
  // A direct connection that dropped mid-chat ends the chat; messages never fall back to our server.
  async function lostDirect() {
    if (state !== 'chat') return; clearTimeout(lostTimer); direct = false;
    sys(T('The direct connection was lost, so the chat ended.'), 'tip');
    await post('/api/chat/block', { sid, endOnly: true }); poll();
  }
  function connect(j) {
    closeRTC(); side = j.side || ''; resetReceipts(); callBlock = false; theirCalls = true; drawCallMenu();
    if (!('RTCPeerConnection' in window) || !ICE.length) { noDirect(); return; }
    setMode('connecting');
    // Browser to browser only: if no direct path appears within 8 seconds (some networks block it), find someone else.
    connTimer = setTimeout(() => { if (!direct && state === 'chat') noDirect(); }, 8000);
    try { pc = new RTCPeerConnection({ iceServers: ICE }); } catch (e) { noDirect(); return; }
    pc.onicecandidate = (e) => { if (e.candidate) sig({ ice: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
    pc.ontrack = (e) => { remoteAudio.srcObject = (e.streams && e.streams[0]) || new MediaStream([e.track]); remoteAudio.play().catch(() => {}); meter(remoteAudio.srcObject); };
    pc.onconnectionstatechange = () => { if (!pc || state !== 'chat') return; const cs = pc.connectionState; if (cs === 'failed' || cs === 'closed') lostDirect(); else if (cs === 'disconnected') { clearTimeout(lostTimer); lostTimer = setTimeout(() => { if (pc && pc.connectionState !== 'connected' && state === 'chat') lostDirect(); }, 8000); } else if (cs === 'connected') clearTimeout(lostTimer); };
    if (side === 'a') { wire(pc.createDataChannel('chat', { ordered: true })); pc.createOffer().then((o) => pc.setLocalDescription(o)).then(() => sig({ sdp: pc.localDescription })).catch(() => noDirect()); }
    else pc.ondatachannel = (e) => wire(e.channel);
  }
  function wire(ch) {
    dc = ch;
    dc.onopen = () => { clearTimeout(connTimer); if (state === 'chat') setMode('direct'); sendPref(); checkPath(); };
    dc.onclose = () => { if (state === 'chat') lostDirect(); };
    dc.binaryType = 'arraybuffer'; dc.bufferedAmountLowThreshold = 256 * 1024;
    dc.onmessage = (e) => {
      if (typeof e.data !== 'string') { fileChunk(e.data); return; }
      let d; try { d = JSON.parse(e.data); } catch (x) { return; }
      if (d && (d.t === 'call' || d.t === 'rsdp')) onCall(d);
      else if (d && (d.t === 'file' || d.t === 'fileend' || d.t === 'filedeny' || d.t === 'filecancel')) onFile(d);
      else if (d && d.t === 'shot') sys('📸 ' + T('The stranger may have taken a screenshot.'), 'tip');
      else if (d && d.t === 'opened') { const li = log.querySelector('.chx-msg.me[data-n="' + (+d.n) + '"]'); if (li) { const t = li.querySelector('.chx-oncetag'); if (t) t.textContent = T('Opened'); } }
      else if (d && d.t === 'unsend') unsentHere(log.querySelector('.chx-msg.them[data-g="' + (+d.n) + '"]'), false);
      else incoming(d, false);
    };
  }
  async function onSignal(s) {
    if (!pc || !s) return;
    try {
      if (s.sdp) {
        await pc.setRemoteDescription(s.sdp);
        if (s.sdp.type === 'offer') { const ans = await pc.createAnswer(); await pc.setLocalDescription(ans); sig({ sdp: pc.localDescription }); }
        pendingIce.splice(0).forEach((c) => pc.addIceCandidate(c).catch(() => {}));
      } else if (s.ice) { if (pc.remoteDescription) await pc.addIceCandidate(s.ice); else pendingIce.push(s.ice); }
    } catch (e) {}
  }


  /* ---------- voice calls (browser to browser, never recorded) ---------- */
  const callBtn = $('[data-callbtn]'), callBar = $('[data-callbar]'), callTitle = $('[data-calltitle]'), callSub = $('[data-callsub]');
  const callAsk = $('[data-callask]'), callOn = $('[data-callon]'), callCancel = $('[data-callcancel]'), remoteAudio = $('[data-remote]');
  const muteBtn = $('[data-callmute]'), voiceSel = $('[data-voice]'), callAv = $('[data-callav]');
  let call = null, sender = null;
  const dcSend = (o) => { try { if (dc && dc.readyState === 'open') { dc.send(JSON.stringify(o)); return true; } } catch (e) {} return false; };
  const callsOpen = () => callsOn && !callBlock;
  const sendPref = () => dcSend({ t: 'call', a: 'pref', on: callsOpen() });
  function drawCallBtn() {
    callBtn.hidden = !direct || !!call || !callsOpen();
    callBtn.classList.toggle('off', !theirCalls);
    callBtn.setAttribute('aria-disabled', theirCalls ? 'false' : 'true');
    callBtn.title = theirCalls ? T('Start a voice call') : T('The stranger has voice calls turned off');
  }
  function setCalls(on) {
    callsOn = on; store.set('agints.calls', on ? '1' : '0'); callsBox.checked = on; drawCallMenu();
    if (!on && call) { dcSend({ t: 'call', a: 'end' }); endCall(false, null); }
    sendPref(); drawCallBtn();
    if (state === 'chat') sys(on ? T('Voice calls are on.') : T('Voice calls are off. Nobody can call you, and you can still chat.'), 'tip');
  }
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function showCall(mode, title, sub) {
    callBar.hidden = false; callBtn.hidden = true; callBar.dataset.mode = mode; callTitle.textContent = title; callSub.textContent = sub || '';
    callAsk.hidden = mode !== 'in'; callOn.hidden = mode !== 'on'; callCancel.hidden = mode !== 'out';
  }
  // Ring sounds, made here (quiet).
  let ringCtx = null, ringT = 0;
  function ring(kind) {
    stopRing();
    const beep = () => { try { ringCtx = ringCtx || new (window.AudioContext || window.webkitAudioContext)(); const t = ringCtx.currentTime, g = ringCtx.createGain(); g.connect(ringCtx.destination);
      const tones = kind === 'in' ? [[880, 0], [660, .18], [880, .5], [660, .68]] : [[440, 0], [480, 0]];
      tones.forEach(([f, at]) => { const o = ringCtx.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t + at); o.stop(t + at + (kind === 'in' ? .16 : 1)); });
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'in' ? .12 : .05, t + .02); g.gain.setValueAtTime(kind === 'in' ? .12 : .05, t + (kind === 'in' ? .84 : .98)); g.gain.exponentialRampToValueAtTime(.0001, t + (kind === 'in' ? .86 : 1)); } catch (e) {}
      if (kind === 'in' && navigator.vibrate) navigator.vibrate([200, 100, 200]); };
    beep(); ringT = setInterval(beep, kind === 'in' ? 2000 : 3000);
  }
  function stopRing() { clearInterval(ringT); ringT = 0; }
  // Microphone through a small sound graph, so "Disguise my voice" can change it live without a new call.
  async function getMic() {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(mic), dest = ctx.createMediaStreamDestination(), out = ctx.createGain();
    out.connect(dest);
    let pitch = null; try { await ctx.audioWorklet.addModule('/assets/js/lab/voice-worklet.js'); pitch = new AudioWorkletNode(ctx, 'agints-pitch'); } catch (e) {}
    const ringMod = ctx.createGain(), osc = ctx.createOscillator(); osc.frequency.value = 55; ringMod.gain.value = 0; osc.connect(ringMod.gain); osc.start();
    const v = { mic, ctx, src, dest, out, pitch, ringMod, track: dest.stream.getAudioTracks()[0] };
    route(v, voiceSel.value); return v;
  }
  function route(v, mode) {
    try { v.src.disconnect(); v.pitch && v.pitch.disconnect(); v.ringMod.disconnect(); } catch (e) {}
    if ((mode === 'deep' || mode === 'high') && v.pitch) { v.pitch.parameters.get('pitch').value = mode === 'deep' ? .78 : 1.32; v.src.connect(v.pitch); v.pitch.connect(v.out); }
    else if (mode === 'robot') { v.src.connect(v.ringMod); v.ringMod.connect(v.out); }
    else v.src.connect(v.out);
  }
  voiceSel.addEventListener('change', () => { store.set('agints.callvoice', voiceSel.value); if (call && call.v) route(call.v, voiceSel.value); });
  voiceSel.value = store.get('agints.callvoice') || 'off';
  muteBtn.addEventListener('click', () => { if (!call || !call.v) return; const m = muteBtn.getAttribute('aria-pressed') !== 'true'; muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false'); call.v.out.gain.value = m ? 0 : 1; callSub.dataset.muted = m ? '1' : ''; });
  // A soft glow on Aggie while the other person is talking.
  let meterCtx = null;
  function meter(stream) {
    try { meterCtx = meterCtx || new (window.AudioContext || window.webkitAudioContext)(); const an = meterCtx.createAnalyser(); an.fftSize = 512; meterCtx.createMediaStreamSource(stream).connect(an); const d = new Uint8Array(an.fftSize);
      const loop = () => { if (!call || call.state !== 'on') { callAv.classList.remove('talk'); return; } an.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128)); callAv.classList.toggle('talk', m > 10); requestAnimationFrame(loop); };
      setTimeout(loop, 300); } catch (e) {}
  }
  function startTimer() { call.started = Date.now(); call.timer = setInterval(() => { callSub.textContent = fmt((Date.now() - call.started) / 1000) + (callSub.dataset.muted ? ' · ' + T('muted') : ''); }, 1000); }
  async function attach(v) {
    if (sender) await sender.replaceTrack(v.track);
    else { sender = pc.addTrack(v.track, v.dest.stream); return true; } // first call: needs a fresh offer
    return false;
  }
  callBtn.addEventListener('click', () => {
    if (!direct || call) return;
    if (!theirCalls) { sys('📞 ' + T('The stranger has voice calls turned off. You can keep chatting.'), 'tip'); return; }
    call = { state: 'out' }; dcSend({ t: 'call', a: 'ask' }); showCall('out', T('Calling the stranger…'), T('Waiting for them to accept')); ring('out');
    call.to = setTimeout(() => { if (call && call.state === 'out') { dcSend({ t: 'call', a: 'end' }); endCall(false, T('No answer.')); } }, 30000);
  });
  callCancel.addEventListener('click', () => { dcSend({ t: 'call', a: 'end' }); endCall(false, T('Call cancelled.')); });
  $('[data-calldecline]').addEventListener('click', () => { dcSend({ t: 'call', a: 'decline' }); endCall(false, T('You declined the call.')); });
  $('[data-callaccept]').addEventListener('click', async () => {
    if (!call || call.state !== 'in') return; stopRing(); callSub.textContent = T('Connecting…');
    try { call.v = await getMic(); } catch (e) { dcSend({ t: 'call', a: 'decline' }); endCall(false, T('Microphone access was blocked, so the call could not start.')); return; }
    if (sender) { await sender.replaceTrack(call.v.track); onAir(); }
    call.state = sender ? 'on' : 'answering'; dcSend({ t: 'call', a: 'accept', fresh: !sender });
  });
  $('[data-callend]').addEventListener('click', () => { dcSend({ t: 'call', a: 'end' }); endCall(false, T('Call ended') + (call && call.started ? ' · ' + fmt((Date.now() - call.started) / 1000) : '') + '.'); });
  function onAir() { stopRing(); call.state = 'on'; showCall('on', T('On a call'), '0:00'); muteBtn.setAttribute('aria-pressed', 'false'); remoteAudio.play().catch(() => {}); startTimer(); }
  async function onCall(d) {
    if (d.t === 'rsdp') {
      try {
        await pc.setRemoteDescription(d.sdp);
        if (d.sdp.type === 'offer') { if (call && call.v && !sender) sender = pc.addTrack(call.v.track, call.v.dest.stream); const ans = await pc.createAnswer(); await pc.setLocalDescription(ans); dcSend({ t: 'rsdp', sdp: pc.localDescription }); if (call) onAir(); }
        else if (call && call.state !== 'on') onAir();
      } catch (e) { if (call) { dcSend({ t: 'call', a: 'end' }); endCall(false, T('The call could not connect.')); } }
      return;
    }
    if (d.a === 'pref') { theirCalls = !!d.on; drawCallBtn(); return; }
    if (d.a === 'ask') {
      if (!callsOpen()) { dcSend({ t: 'call', a: 'off' }); return; }
      if (call || state !== 'chat') { dcSend({ t: 'call', a: 'busy' }); return; }
      call = { state: 'in' }; showCall('in', T('The stranger is calling you'), T('Only accept if you want to talk by voice.')); ring('in');
      call.to = setTimeout(() => { if (call && call.state === 'in') { dcSend({ t: 'call', a: 'decline' }); endCall(false, T('Missed call.')); } }, 30000);
      if (document.hidden) { unread++; document.title = '📞 ' + T('Incoming call') + ' · ' + baseTitle; }
    } else if (d.a === 'accept' && call && call.state === 'out') {
      clearTimeout(call.to); callSub.textContent = T('Connecting…');
      try { call.v = await getMic(); } catch (e) { dcSend({ t: 'call', a: 'end' }); endCall(false, T('Microphone access was blocked, so the call could not start.')); return; }
      const fresh = await attach(call.v);
      if (fresh || d.fresh) { const o = await pc.createOffer(); await pc.setLocalDescription(o); dcSend({ t: 'rsdp', sdp: pc.localDescription }); }
      else onAir();
    } else if (d.a === 'decline') endCall(false, T('The stranger declined the call.'));
    else if (d.a === 'busy') endCall(false, T('The stranger can’t take a call right now.'));
    else if (d.a === 'off') { theirCalls = false; endCall(false, T('The stranger has voice calls turned off. You can keep chatting.')); }
    else if (d.a === 'end' && call) endCall(false, call.state === 'in' ? T('Missed call.') : T('The stranger hung up') + (call.started ? ' · ' + fmt((Date.now() - call.started) / 1000) : '') + '.');
  }
  function endCall(send, msg) {
    if (!call) return; stopRing(); clearTimeout(call.to); clearInterval(call.timer);
    if (send) dcSend({ t: 'call', a: 'end' });
    if (call.v) { call.v.mic.getTracks().forEach((t) => t.stop()); try { call.v.ctx.close(); } catch (e) {} }
    if (sender) sender.replaceTrack(null).catch(() => {});
    call = null; callBar.hidden = true; drawCallBtn(); callAv.classList.remove('talk'); callSub.dataset.muted = '';
    if (msg && state === 'chat') sys('📞 ' + msg, 'tip');
  }
  /* ---------- checks run in this browser (direct messages never reach our server) ---------- */
  let WORDS = null;
  const loadWords = () => { if (WORDS) return; WORDS = { re: [], other: [] }; fetch('/api/chat/words').then((r) => r.json()).then((j) => {
    const latin = [], other = [];
    (j.words || []).forEach((w) => { if (/^[\p{Script=Latin}\d\s'$&.-]+$/u.test(w)) latin.push(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); else other.push(w); });
    const re = []; for (let i = 0; i < latin.length; i += 400) re.push(new RegExp('(?<![\\p{L}\\d])(?:' + latin.slice(i, i + 400).join('|') + ')(?![\\p{L}\\d])', 'u'));
    WORDS = { re, other };
  }).catch(() => {}); };
  const norm = (t) => t.toLowerCase().replace(/[013457@$!]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' }[c])).replace(/(\p{L})[.\-_*]+(?=\p{L})/gu, '$1').replace(/(\p{L})\1{2,}/gu, '$1$1');
  function unkind(t) {
    if (!WORDS) return false; const low = t.toLowerCase(), n = norm(t), one = n.replace(/(\p{L})\1+/gu, '$1');
    return WORDS.re.some((r) => r.test(low) || r.test(n) || r.test(one)) || WORDS.other.some((w) => low.includes(w));
  }
  function minor(t) {
    const l = t.toLowerCase();
    return /\b(?:1[0-7]|[89])\s*(?:yo|y\/o|yrs?\s*old|years?\s*old|year-old|yr-old)\b/u.test(l)
      || /\b(?:i\s*'?\s*m|i\s+am|im|my\s+age\s+is|age\s*[:=]?)\s*(?:only\s+|just\s+)?(?:1[0-7]|[89])(?:\s*(?:f|m|male|female|boy|girl|yo)\b|\s*[,.!?]|\s*$)/u.test(l)
      || /\b(?:in|at)\s+(?:class|grade)\s+(?:[5-9]|10)\b/u.test(l);
  }
  const mask = (t) => { let n = 0; const r = (x) => { n++; return '***'; };
    t = t.replace(/(?:https?:\/\/|www\.)\S+/giu, r).replace(/\b[\w-]{2,}\.(?:com|net|org|xyz|io|ru|top|info|biz|site|online|shop|click|link|live|me|co|tk|ml|cn|in|bd|pk|win|vip|app|store|club|gg|ly|to)\b(?:\/\S*)?/giu, r)
      .replace(/[\w.+-]+@[\w-]+\.\w{2,}/gu, r).replace(/\+?\d(?:[\s().-]*\d){6,}/gu, r).replace(/(?<![\w@])@[a-z0-9_.]{3,30}/giu, r)
      .replace(/\b(?:insta(?:gram)?|ig|snap(?:chat)?|sc|telegram|tg|whats\s?app|wa|imo|viber|fb|facebook|discord|tiktok|kik|line|wechat|skype)\s*(?:id|:|-|=|is|me)\s*\S+/giu, r)
      .replace(/\b(?:t\.me|wa\.me|fb\.com|m\.me|discord\.gg)\/\S+/giu, r);
    return [t, n]; };

  /* ---------- messages ---------- */
  const el = (t, c, txt) => { const x = document.createElement(t); if (c) x.className = c; if (txt != null) x.textContent = txt; return x; };
  const scrollDown = () => { log.scrollTop = log.scrollHeight; requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; }); };
  let tx = []; // this browser's own copy, only used if you send a report
  const keep = (who, kind, text) => { tx.push({ who, kind, text, at: new Date().toISOString() }); if (tx.length > 50) tx.shift(); };
  function sys(text, kind = '') { const li = el('li', 'chx-sys ' + kind, text); log.append(li); scrollDown(); }
  function time(iso) { try { return new Date(iso).toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
  function incoming(d, viaServer) {
    if (state !== 'chat' || !d) return;
    if (d.t === 'typing') { typingEl.hidden = false; clearTimeout(theirTypingTimer); theirTypingTimer = setTimeout(() => { typingEl.hidden = true; }, 3500); return; }
    if (d.t === 'seen') { seenN = Math.max(seenN, +d.n || 0); drawReceipts(); return; }
    if (d.t === 'sys') { sys(d.text); return; }
    typingEl.hidden = true;
    if (d.t === 'stk' || d.t === 'msg') gotN++;
    if (d.t === 'react') { onReact(d); return; }
    if (d.t === 'stk') { if (!STICKERS.includes(d.n)) return; bubble(false, '', d.n, d.re ? resolveRe(d.re, false) : undefined).dataset.g = gotN; keep('them', 'sticker', d.n); }
    else if (d.t === 'msg' && typeof d.text === 'string') {
      let text = d.text.slice(0, 1000);
      if (!viaServer) {
        if (minor(text)) { keep('them', 'msg', text); post('/api/chat/report', { sid, reason: 'minor', transcript: tx }); sys(T('This chat ended because it is for adults only.'), 'end'); return; }
        if (unkind(text)) { keep('them', 'msg', text); sys(T('A message from the stranger was hidden because it had unkind or sexual words.'), 'tip'); return; }
        text = mask(text)[0];
      }
      bubble(false, text, '', d.re ? resolveRe(d.re, false) : undefined).dataset.g = gotN; keep('them', 'msg', text);
    } else return;
    sendSeen(); ping(); if (document.hidden) { unread++; document.title = '(' + unread + ') ' + T('New message') + ' · ' + baseTitle; }
  }
  // Computer: hovering a message shows ☺ (react) and ⋯ (reply, copy, delete); right-click opens the same menu.
  const FINE = matchMedia('(hover: hover) and (pointer: fine)');
  function hoverBtns(li) {
    const w = el('div', 'chx-hov');
    const rb = el('button', 'chx-rbtn', '☺'); rb.type = 'button'; rb.setAttribute('aria-label', T('React')); rb.title = T('React');
    const mb = el('button', 'chx-rbtn chx-mbtn'); mb.type = 'button'; mb.setAttribute('aria-label', T('More options')); mb.title = T('Reply, copy or delete');
    mb.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
    mb.addEventListener('click', (e) => { e.stopPropagation(); const r = mb.getBoundingClientRect(); openCtx(li, r.left, r.bottom + 4, mb); });
    w.append(rb, mb); li.append(w);
  }
  let ctx = null;
  function closeCtx() { if (ctx) { ctx.remove(); ctx = null; } }
  function openCtx(li, x, y, from) {
    closeCtx(); closeReact(); if (state !== 'chat' || li.classList.contains('unsent') || (li.classList.contains('me') ? !li.dataset.n : !li.dataset.g)) return;
    ctx = el('div', 'chx-ctx'); ctx.setAttribute('role', 'menu');
    const item = (icon, label, fn, cls) => { const b = el('button', cls || ''); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.innerHTML = icon; b.append(el('span', null, label)); b.addEventListener('click', (e) => { e.stopPropagation(); closeCtx(); fn(); }); ctx.append(b); return b; };
    item('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>', T('Reply'), () => startReply(li));
    item('<span aria-hidden="true">☺</span>', T('React'), () => openReact(li));
    const p = li.querySelector('p:not(.chx-unsent)');
    if (p && !li.dataset.kind) item('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>', T('Copy text'), () => { try { navigator.clipboard.writeText(p.textContent); } catch (e) {} });
    item('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>', T('Delete…'), () => askDelete(li), 'danger');
    document.body.append(ctx);
    const r = ctx.getBoundingClientRect();
    ctx.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + 'px';
    ctx.style.top = (y + r.height > innerHeight - 8 ? Math.max(8, y - r.height - 8 - (from ? from.getBoundingClientRect().height : 0)) : y) + 'px';
    ctx.querySelector('button').focus({ preventScroll: true });
    ctx.addEventListener('keydown', (e) => { const bs = [...ctx.querySelectorAll('button')], i = bs.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i + bs.length - 1) % bs.length].focus(); } else if (e.key === 'Escape') closeCtx(); });
  }
  document.addEventListener('pointerdown', (e) => { if (ctx && !ctx.contains(e.target)) closeCtx(); });
  addEventListener('resize', closeCtx); log.addEventListener('scroll', closeCtx, { passive: true });
  log.addEventListener('contextmenu', (e) => {
    if (!FINE.matches) return; const li = e.target.closest('.chx-msg'); if (!li) return;
    if (li.classList.contains('unsent') || (li.classList.contains('me') ? !li.dataset.n : !li.dataset.g)) return;
    e.preventDefault(); openCtx(li, e.clientX, e.clientY);
  });
  function bubble(me, text, sticker, quoted) {
    const li = el('li', 'chx-msg ' + (me ? 'me' : 'them') + (sticker ? ' stk' : ''));
    if (sticker) { li.innerHTML = stickerSvg(sticker); li.setAttribute('aria-label', T('Sticker') + ': ' + T(stickerName(sticker))); }
    else { const p = el('p'); p.textContent = text; li.append(p); }
    if (quoted !== undefined) li.prepend(quoteEl(quoted));
    li.append(el('time', null, time(new Date().toISOString())));
    hoverBtns(li);
    log.append(li); scrollDown(); return li;
  }
  /* ---------- photos and voice messages, browser to browser in 16 KB pieces ---------- */
  const IMG_MAX = 10 * 1024 * 1024, VOICE_MAX_S = 180, VOICE_MIN_S = 1, CHUNK = 16 * 1024;
  const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  let photosOn = store.get('agints.chatimg') !== '0';
  let outQ = [], outBusy = false, inFile = null, outCur = null;
  const fmtDur = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  function mediaBubble(me, kind, meta) {
    const li = el('li', 'chx-msg chx-media ' + (me ? 'me' : 'them')); li.dataset.kind = kind;
    const box = el('div', 'chx-mbox ' + (kind === 'img' ? 'img' : 'voice'));
    const prog = el('div', 'chx-prog'); prog.append(el('i')); box.append(prog);
    if (kind === 'voice') { const lab = el('span', 'chx-vlab', '🎤 ' + T('Voice message') + (meta.dur ? ' · ' + fmtDur(meta.dur) : '')); box.prepend(lab); }
    else box.prepend(el('span', 'chx-vlab', '📷 ' + T('Photo') + (meta.size ? ' · ' + fmtSize(meta.size) : '')));
    li.append(box, el('time', null, time(new Date().toISOString())));
    hoverBtns(li);
    log.append(li); scrollDown(); return li;
  }
  function setProg(li, f) { const i = li.querySelector('.chx-prog i'); if (i) i.style.width = Math.round(f * 100) + '%'; }
  function fillMedia(li, kind, url, meta, me) {
    const box = li.querySelector('.chx-mbox'); box.textContent = ''; box.classList.add('done');
    if (kind === 'img' && meta.once && !me) {
      // View once: not shown in the chat; opens full screen one time, then the photo is thrown away.
      box.classList.add('once');
      const b = el('button', 'chx-oncebtn'); b.type = 'button';
      b.append(el('span', 'chx-onceic', '1'), el('span', null, T('View-once photo · tap to open')));
      b.addEventListener('click', (e) => {
        e.stopPropagation(); if (!url) return;
        openViewer(url, () => { URL.revokeObjectURL(url); url = ''; b.replaceWith(el('span', 'chx-oncegone', '📷 ' + T('Photo opened'))); dcSend({ t: 'opened', n: +li.dataset.g }); }, T('View once: this photo disappears when you close it.'), meta.protect);
      });
      box.append(b); scrollDown(); return;
    }
    if (kind === 'img') {
      const img = el('img'); img.src = url; img.alt = me ? T('Your photo') : T('Photo from the stranger'); img.decoding = 'async';
      box.append(img);
      if (!me) {
        // Photos from strangers arrive blurred; tap to see.
        box.classList.add('blur');
        const v = el('button', 'chx-reveal', T('Tap to view photo')); v.type = 'button';
        v.addEventListener('click', (e) => { e.stopPropagation(); box.classList.remove('blur'); v.remove(); });
        box.append(v);
      }
      if (meta.protect && !me) { box.classList.add('chx-prot'); guardImg(img); box.append(watermark()); }
      img.addEventListener('click', (e) => { if (box.classList.contains('blur')) return; e.stopPropagation(); openViewer(url, null, null, meta.protect && !me); });
      if (me && meta.once) box.append(el('span', 'chx-oncetag', T('View once')));
      img.onload = scrollDown;
    } else {
      const a = new Audio(); a.preload = 'metadata'; a.src = url;
      const play = el('button', 'chx-vplay'); play.type = 'button'; play.setAttribute('aria-label', T('Play voice message'));
      play.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="pl" d="M8 5v14l11-7z"/><path class="pa" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
      const bar = el('div', 'chx-vbar'); const fillEl = el('i'); bar.append(fillEl);
      const tm = el('span', 'chx-vtime', fmtDur(meta.dur || 0));
      play.addEventListener('click', (e) => { e.stopPropagation(); if (a.paused) { log.querySelectorAll('audio').forEach(() => {}); document.querySelectorAll('.chx-vplay.on').forEach((b) => b !== play && b.click()); a.play().catch(() => {}); } else a.pause(); });
      a.onplay = () => play.classList.add('on'); a.onpause = a.onended = () => { play.classList.remove('on'); if (a.ended) { fillEl.style.width = '0'; tm.textContent = fmtDur(meta.dur || a.duration || 0); } };
      a.ontimeupdate = () => { const d = isFinite(a.duration) && a.duration > 0 ? a.duration : (meta.dur || 1); fillEl.style.width = Math.min(100, a.currentTime / d * 100) + '%'; tm.textContent = fmtDur(a.currentTime); };
      bar.addEventListener('click', (e) => { e.stopPropagation(); const d = isFinite(a.duration) && a.duration > 0 ? a.duration : meta.dur; if (!d) return; const r = bar.getBoundingClientRect(); a.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * d; });
      box.append(play, bar, tm, a);
    }
    scrollDown();
  }
  function openViewer(url, onDone, label, protect) {
    const d = el('dialog', 'chx-viewer' + (protect ? ' chx-prot' : '')); const img = el('img'); img.src = url; img.alt = T('Photo');
    if (protect) { guardImg(img); d.append(watermark()); }
    img.addEventListener('contextmenu', (e) => { if (onDone) e.preventDefault(); });
    const x = el('button', 'chx-ic', '✕'); x.type = 'button'; x.setAttribute('aria-label', T('Close'));
    d.append(img, x); if (label) d.append(el('span', 'chx-vonce', label)); document.body.append(d); d.showModal();
    let done = false; const fin = () => { if (done) return; done = true; d.remove(); if (onDone) onDone(); };
    const close = () => { try { d.close(); } catch (e) {} fin(); };
    x.addEventListener('click', close); d.addEventListener('click', (e) => { if (e.target === d) close(); }); d.addEventListener('close', fin);
  }
  /* Save protection for photos (the sender's choice). A web page can't block screenshots: this makes saving harder
     (no long-press or right-click save, no dragging), marks the photo with a faint watermark, hides it while the
     page isn't in front, and tells the sender when a screenshot key is pressed on a computer. */
  function guardImg(img) {
    img.draggable = false;
    img.addEventListener('contextmenu', (e) => e.preventDefault());
    img.addEventListener('dragstart', (e) => e.preventDefault());
  }
  function watermark() {
    const w = el('div', 'chx-wm'); w.setAttribute('aria-hidden', 'true');
    const txt = 'agints.tech · ' + new Date().toLocaleString(lang, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    for (let i = 0; i < 6; i++) w.append(el('span', null, txt));
    return w;
  }
  const shield = (on) => document.documentElement.classList.toggle('chx-shield', on);
  addEventListener('blur', () => shield(true)); addEventListener('focus', () => shield(false));
  document.addEventListener('visibilitychange', () => shield(document.hidden));
  let shotAt = 0;
  function maybeShot(e) {
    const k = e.key || '';
    const isShot = k === 'PrintScreen' || (e.metaKey && e.shiftKey && /^[345]$/.test(k)) || (e.metaKey && e.shiftKey && /^Digit[345]$/.test(e.code || '')) || (e.key === 's' && e.shiftKey && e.metaKey);
    if (!isShot || !document.querySelector('.chx-prot')) return;
    shield(true); setTimeout(() => shield(false), 1500);
    if (Date.now() - shotAt > 5000) { shotAt = Date.now(); dcSend({ t: 'shot' }); sys('📸 ' + T('The stranger was told you may have taken a screenshot.'), 'tip'); }
  }
  addEventListener('keyup', maybeShot); addEventListener('keydown', maybeShot);

  // Sending: one file at a time, waiting when the channel is full so a big photo doesn't stall text messages.
  function queueFile(kind, blob, meta) {
    if (!(direct && dc && dc.readyState === 'open')) { sys(T('Not sent: the direct connection isn’t ready yet.'), 'tip'); return; }
    const li = mediaBubble(true, kind, { dur: meta.dur, size: blob.size });
    li.classList.add('pending');
    const re = replyTo ? { to: replyTo.to, n: replyTo.n } : undefined;
    if (replyTo) { li.prepend(quoteEl(replyTo.li)); cancelReply(); }
    outQ.push({ kind, blob, meta, li, re }); pump();
  }
  async function pump() {
    if (outBusy || !outQ.length) return; outBusy = true;
    const job = outQ.shift(), id = Math.random().toString(36).slice(2, 10); outCur = job;
    try {
      dc.send(JSON.stringify({ t: 'file', id, kind: job.kind, mime: job.blob.type, size: job.blob.size, dur: job.meta.dur || 0, re: job.re, once: !!job.meta.once, protect: !!job.meta.protect }));
      const buf = await job.blob.arrayBuffer();
      for (let off = 0; off < buf.byteLength; off += CHUNK) {
        if (state !== 'chat' || !dc || dc.readyState !== 'open' || job.denied) throw new Error('stop');
        if (dc.bufferedAmount > 1024 * 1024) await new Promise((res) => { const h = () => { dc.removeEventListener('bufferedamountlow', h); res(); }; dc.addEventListener('bufferedamountlow', h); setTimeout(h, 3000); });
        dc.send(buf.slice(off, off + CHUNK)); setProg(job.li, Math.min(1, (off + CHUNK) / buf.byteLength));
      }
      dc.send(JSON.stringify({ t: 'fileend', id }));
      job.li.classList.remove('pending'); fillMedia(job.li, job.kind, URL.createObjectURL(job.blob), job.meta, true);
      delivered(job.li); keep('me', job.kind, job.kind === 'img' ? '[photo]' : '[voice message ' + fmtDur(job.meta.dur || 0) + ']');
    } catch (e) {
      job.li.classList.remove('pending'); job.li.classList.add('fail');
      if (!job.li.querySelector('.chx-fail')) job.li.append(el('span', 'chx-fail', job.denied ? T('Not sent: the stranger doesn’t accept photos.') : T('Not sent.')));
    }
    outCur = null; outBusy = false; pump();
  }
  // Receiving
  function onFile(d) {
    if (d.t === 'filedeny') { if (outCur && outCur.kind === 'img') outCur.denied = true; outQ.forEach((x) => { if (x.kind === 'img') x.denied = true; }); return; }
    if (d.t === 'file') {
      const okType = d.kind === 'img' ? IMG_TYPES.includes(d.mime) : /^audio\/(webm|ogg|mp4|aac|mpeg)/.test(d.mime || '');
      const max = d.kind === 'img' ? IMG_MAX : 6 * 1024 * 1024;
      if (!okType || !(d.size > 0) || d.size > max || (d.kind === 'voice' && !(d.dur >= VOICE_MIN_S && d.dur <= VOICE_MAX_S + 2))) { inFile = { skip: true, size: d.size || 0, got: 0 }; return; }
      if (d.kind === 'img' && !photosOn) { inFile = { skip: true, size: d.size, got: 0 }; dcSend({ t: 'filedeny', id: d.id }); sys('📷 ' + T('The stranger tried to send a photo. You have photos turned off.'), 'tip'); return; }
      const quoted = d.re ? resolveRe(d.re, false) : undefined;
      const li = mediaBubble(false, d.kind, { dur: d.dur, size: d.size }); li.classList.add('pending');
      if (quoted !== undefined) li.prepend(quoteEl(quoted));
      inFile = { id: d.id, kind: d.kind, mime: d.mime, size: d.size, dur: d.dur, once: d.kind === 'img' && !!d.once, protect: d.kind === 'img' && !!d.protect, parts: [], got: 0, li };
      return;
    }
    if (d.t === 'fileend') {
      const f = inFile; inFile = null; if (!f || f.skip) return;
      if (f.got !== f.size) { f.li.classList.remove('pending'); f.li.classList.add('fail'); f.li.append(el('span', 'chx-fail', T('This photo or voice message didn’t arrive completely.'))); return; }
      const blob = new Blob(f.parts, { type: f.mime });
      f.li.classList.remove('pending'); gotN++; f.li.dataset.g = gotN;
      fillMedia(f.li, f.kind, URL.createObjectURL(blob), { dur: f.dur, once: f.once, protect: f.protect }, false);
      keep('them', f.kind, f.kind === 'img' ? (f.once ? '[view-once photo]' : '[photo]') : '[voice message ' + fmtDur(f.dur || 0) + ']');
      sendSeen(); ping(); if (document.hidden) { unread++; document.title = '(' + unread + ') ' + T('New message') + ' · ' + baseTitle; }
    }
  }
  function fileChunk(buf) {
    const f = inFile; if (!f) return;
    f.got += buf.byteLength;
    if (f.skip) return;
    if (f.got > f.size) { inFile = { skip: true, size: 0, got: 0 }; f.li.classList.add('fail'); return; }
    f.parts.push(buf); setProg(f.li, f.got / f.size);
  }
  // Pick a photo: re-drawn in this browser (removes hidden location data) and made smaller when it's huge.
  async function preparePhoto(file) {
    if (!IMG_TYPES.includes(file.type)) { sys(T('Please choose a JPG, PNG, WebP or GIF photo.'), 'tip'); return null; }
    if (file.size > IMG_MAX) { sys(T('That photo is bigger than 10 MB.'), 'tip'); return null; }
    if (file.type === 'image/gif') return file;
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const out = await new Promise((res) => c.toBlob(res, file.type === 'image/png' && file.size < 3e6 ? 'image/png' : 'image/jpeg', 0.86));
      return out && out.size <= IMG_MAX ? out : file;
    } catch (e) { return file; }
  }
  const photoBtn = $('[data-photobtn]'), photoIn = $('[data-photoin]');
  photoBtn.addEventListener('click', () => { if (state !== 'chat' || !direct) return; photoIn.click(); });
  photoIn.addEventListener('change', async () => {
    const f = photoIn.files && photoIn.files[0]; photoIn.value = ''; if (!f) return;
    const b = await preparePhoto(f); if (!b) return;
    const pd = $('[data-photodlg]'), url = URL.createObjectURL(b);
    pd.querySelector('img').src = url; pd.querySelector('[data-once]').checked = false; pd.querySelector('[data-protect]').checked = store.get('agints.chatprotect') !== '0';
    pd.querySelector('[data-photosize]').textContent = fmtSize(b.size);
    pd.showModal ? pd.showModal() : pd.setAttribute('open', '');
    pd.onclose = () => { URL.revokeObjectURL(url); if (pd.returnValue === 'send' && state === 'chat') { const pr = pd.querySelector('[data-protect]').checked; store.set('agints.chatprotect', pr ? '1' : '0'); queueFile('img', b, { once: pd.querySelector('[data-once]').checked, protect: pr }); } pd.returnValue = ''; };
  });
  $('[data-photocancel]').addEventListener('click', () => $('[data-photodlg]').close('cancel'));
  // Voice messages: tap the mic to start, then send or cancel (1 second to 3 minutes).
  const micBtn = $('[data-micbtn]'), recBar = $('[data-recbar]'), recTime = $('[data-rectime]');
  let rec = null;
  async function startRec() {
    if (rec || state !== 'chat' || !direct) return;
    if (call) { sys(T('You can’t record a voice message during a call.'), 'tip'); return; }
    if (!window.MediaRecorder || !navigator.mediaDevices) { sys(T('This browser can’t record voice messages.'), 'tip'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { sys(T('Microphone access was blocked, so recording could not start.'), 'tip'); return; }
    const mime = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm'].find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
    const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
    rec = { mr, stream, parts: [], t0: Date.now(), send: false, tick: 0 };
    mr.ondataavailable = (e) => { if (e.data && e.data.size) rec.parts.push(e.data); };
    mr.onstop = () => {
      const r = rec; rec = null; r.stream.getTracks().forEach((t) => t.stop()); clearInterval(r.tick);
      recBar.hidden = true; $('.chx-field').classList.remove('rec');
      const dur = Math.min(VOICE_MAX_S, (Date.now() - r.t0) / 1000);
      if (!r.send) return;
      if (dur < VOICE_MIN_S) { sys(T('Voice messages need to be at least 1 second long.'), 'tip'); return; }
      const blob = new Blob(r.parts, { type: (mr.mimeType || 'audio/webm').split(';')[0] });
      queueFile('voice', blob, { dur: Math.round(dur * 10) / 10 });
    };
    mr.start(500);
    recBar.hidden = false; $('.chx-field').classList.add('rec'); recTime.textContent = '0:00';
    rec.tick = setInterval(() => { const s = (Date.now() - rec.t0) / 1000; recTime.textContent = fmtDur(s); if (s >= VOICE_MAX_S) stopRec(true); }, 250);
  }
  function stopRec(sendIt) { if (!rec) return; rec.send = sendIt; try { rec.mr.stop(); } catch (e) {} }
  micBtn.addEventListener('click', () => (rec ? stopRec(true) : startRec()));
  $('[data-recsend]').addEventListener('click', () => stopRec(true));
  $('[data-reccancel]').addEventListener('click', () => stopRec(false));
  function setPhotos(on) { photosOn = on; store.set('agints.chatimg', on ? '1' : '0'); drawPhotoMenu(); sys('📷 ' + (on ? T('Photos from strangers are on. They arrive blurred until you tap them.') : T('Photos from strangers are off.')), 'tip'); }
  const photoLabel = $('[data-photolabel]');
  function drawPhotoMenu() { photoLabel.textContent = photosOn ? T('Photos: on') : T('Photos: off'); }
  drawPhotoMenu();
  function endMedia() { stopRec(false); outQ.forEach((j) => { j.li.classList.remove('pending'); j.li.classList.add('fail'); }); outQ = []; inFile = null; }

  /* ---------- "Sent" and "Seen" under your newest message ---------- */
  let sentN = 0, gotN = 0, seenN = 0, seenSent = 0;
  function resetReceipts() { sentN = gotN = seenN = seenSent = 0; if (typeof cancelReply === 'function') cancelReply(); }
  function delivered(li) { sentN++; li.dataset.n = sentN; li.dataset.at = Date.now(); drawReceipts(); }
  function drawReceipts() {
    log.querySelectorAll('.chx-rcpt').forEach((x) => x.remove());
    const mine = log.querySelectorAll('.chx-msg.me[data-n]:not(.unsent):not(.gone)'); const last = mine[mine.length - 1]; if (!last) return;
    const seen = +last.dataset.n <= seenN;
    const r = el('span', 'chx-rcpt' + (seen ? ' seen' : ''), seen ? '✓✓ ' + T('Seen') : '✓ ' + T('Sent'));
    last.querySelector('time').append(r);
  }
  // Tell the stranger we've seen their messages, only while this page is actually on screen.
  function sendSeen() {
    if (document.hidden || state !== 'chat' || gotN <= seenSent) return;
    seenSent = gotN;
    if (!dcSend({ t: 'seen', n: gotN })) seenSent = gotN - 1;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sendSeen(); });
  const fill = (str, v) => str.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  /* ---------- replies: quote any message ---------- */
  let replyTo = null;
  const replyBar = el('div', 'chx-replying'); replyBar.hidden = true;
  const replyWho = el('b'), replyTxt = el('span', 'chx-rtxt'), replyX = el('button', 'chx-ic', '✕');
  replyX.type = 'button'; replyX.setAttribute('aria-label', T('Cancel reply'));
  const rInfo = el('div', 'chx-rinfo'); rInfo.append(replyWho, replyTxt); replyBar.append(el('span', 'chx-rbar', ''), rInfo, replyX);
  $('.chx-comp').before(replyBar);
  replyX.addEventListener('click', () => { cancelReply(); input.focus({ preventScroll: true }); });
  const snip = (li) => { if (!li) return T('Original message'); if (li.dataset.kind === 'img') return '📷 ' + T('Photo'); if (li.dataset.kind === 'voice') return '🎤 ' + T('Voice message'); const p = li.querySelector('p'); return li.classList.contains('stk') || !p ? '🙂 ' + T('Sticker') : p.textContent.slice(0, 120); };
  const whoOf = (li) => (li && li.classList.contains('me') ? T('You') : T('Stranger'));
  // re.to is from the sender's side: 'me' = the sender's own message, 'you' = the receiver's message.
  function resolveRe(re, mineSide) {
    if (!re || !/^(me|you)$/.test(re.to)) return null;
    const ownMsg = mineSide ? re.to === 'me' : re.to === 'you';
    return log.querySelector(ownMsg ? '.chx-msg.me[data-n="' + (+re.n) + '"]' : '.chx-msg.them[data-g="' + (+re.n) + '"]');
  }
  function quoteEl(li) {
    const q = el('button', 'chx-quote' + (li && li.classList.contains('me') ? ' q-me' : '')); q.type = 'button';
    if (li) q.dataset.ref = li.classList.contains('me') ? 'n:' + li.dataset.n : 'g:' + li.dataset.g;
    q.append(el('b', null, li ? whoOf(li) : T('Stranger')), el('span', null, snip(li)));
    q.addEventListener('click', (e) => { e.stopPropagation(); if (li && li.isConnected) { li.scrollIntoView({ block: 'center', behavior: 'smooth' }); li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); } });
    return q;
  }
  /* ---------- unsend: take back your own message within 10 minutes ---------- */
  const UNSEND_MS = 10 * 60 * 1000;
  function canUnsend(li) { return li.classList.contains('me') && li.dataset.n && !li.classList.contains('unsent') && Date.now() - (+li.dataset.at || 0) < UNSEND_MS && direct; }
  function unsentHere(li, mine) {
    if (!li || li.classList.contains('unsent')) return;
    li.querySelectorAll('img, audio').forEach((m) => { if (m.src && m.src.startsWith('blob:')) URL.revokeObjectURL(m.src); m.removeAttribute('src'); });
    [...li.children].forEach((c) => { if (c.tagName !== 'TIME') c.remove(); });
    li.classList.add('unsent'); li.classList.remove('stk', 'chx-media');
    li.prepend(el('p', 'chx-unsent', mine ? T('You unsent a message') : T('This message was unsent')));
    delete li.dataset.rme; delete li.dataset.rthem;
    const ref = (mine ? 'n:' + li.dataset.n : 'g:' + li.dataset.g);
    log.querySelectorAll('.chx-quote[data-ref="' + ref + '"] span').forEach((x) => { x.textContent = T('Unsent message'); });
    drawReceipts();
  }
  function unsend(li) {
    if (!canUnsend(li)) { sys(T('You can only unsend your messages within 10 minutes.'), 'tip'); return; }
    if (!dcSend({ t: 'unsend', n: +li.dataset.n })) { sys(T('Not sent: the direct connection isn’t ready yet.'), 'tip'); return; }
    unsentHere(li, true);
  }
  // Delete: "Delete for me" (any message, any time, only on this screen) or "Unsend for everyone" (yours, within 10 minutes).
  function hideHere(li) {
    li.querySelectorAll('img, audio').forEach((m) => { if (m.src && m.src.startsWith('blob:')) URL.revokeObjectURL(m.src); m.removeAttribute('src'); });
    li.classList.add('gone'); li.hidden = true; drawReceipts();
  }
  let delDlg = null;
  function askDelete(li) {
    if (!delDlg) {
      delDlg = el('dialog', 'chx-dlg chx-deldlg');
      delDlg.innerHTML = '<h2></h2><p class="small muted"></p><div class="chx-delbtns"><button type="button" class="btn coral" data-del="all"></button><button type="button" class="btn ghost" data-del="me"></button><button type="button" class="btn ghost" data-del="no"></button></div>';
      delDlg.querySelector('[data-del=no]').textContent = T('Cancel');
      root.append(delDlg);
      delDlg.addEventListener('click', (e) => { if (e.target === delDlg) delDlg.close(); });
    }
    const all = delDlg.querySelector('[data-del=all]'), me = delDlg.querySelector('[data-del=me]');
    const canAll = canUnsend(li), mine = li.classList.contains('me');
    delDlg.querySelector('h2').textContent = T('Delete message?');
    delDlg.querySelector('p').textContent = canAll ? T('Unsend removes it for both of you. Delete for me only hides it on this screen.')
      : mine ? T('It’s been more than 10 minutes, so it can only be deleted for you.') : T('This hides it on your screen only. The stranger still has it.');
    all.textContent = T('Unsend for everyone'); all.hidden = !canAll;
    me.textContent = T('Delete for me');
    all.onclick = () => { delDlg.close(); unsend(li); };
    me.onclick = () => { delDlg.close(); hideHere(li); };
    delDlg.querySelector('[data-del=no]').onclick = () => delDlg.close();
    delDlg.showModal ? delDlg.showModal() : delDlg.setAttribute('open', '');
  }
  function startReply(li) {
    const mine = li.classList.contains('me'), n = mine ? li.dataset.n : li.dataset.g; if (!n || state !== 'chat') return;
    replyTo = { li, to: mine ? 'me' : 'you', n: +n };
    replyWho.textContent = fill(T('Replying to {name}'), { name: mine ? T('yourself') : T('the stranger') });
    replyTxt.textContent = snip(li); replyBar.hidden = false; replyBar.classList.remove('in'); void replyBar.offsetWidth; replyBar.classList.add('in');
    input.focus({ preventScroll: true }); scrollDown();
  }
  function cancelReply() { replyTo = null; replyBar.hidden = true; }
  // Phones: swipe a message to the right to reply.
  let sw = null;
  log.addEventListener('touchstart', (e) => { const li = e.target.closest('.chx-msg'); if (!li || e.touches.length > 1) return; sw = { li, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0 }; }, { passive: true });
  log.addEventListener('touchmove', (e) => { if (!sw) return; const dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y; if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx)) { sw.li.style.transform = ''; sw = null; return; } sw.dx = Math.max(0, Math.min(80, dx)); sw.li.style.transform = 'translateX(' + sw.dx + 'px)'; sw.li.classList.toggle('swipe-ok', sw.dx > 55); }, { passive: true });
  log.addEventListener('touchend', () => { if (!sw) return; const { li, dx } = sw; sw = null; li.style.transition = 'transform .25s cubic-bezier(.3,1.5,.5,1)'; li.style.transform = ''; li.classList.remove('swipe-ok'); setTimeout(() => { li.style.transition = ''; }, 260); if (dx > 55) { if (navigator.vibrate) navigator.vibrate(10); swiped = Date.now(); startReply(li); } });
  let swiped = 0;

  /* ---------- reactions: 6 emojis, one per person per message ---------- */
  const REACTS = ['👍', '❤️', '😂', '😮', '😢', '😡'];
  let reactBar = null;
  // to: 'you' = a message the other person sent (their number n), 'me' = a message I sent (their received number n)
  function findMsg(to, n) { return log.querySelector(to === 'mine' ? '.chx-msg.me[data-n="' + n + '"]' : '.chx-msg.them[data-g="' + n + '"]'); }
  function setReact(li, who, e) {
    li.dataset['r' + who] = e || '';
    let box = li.querySelector('.chx-rx');
    const list = [li.dataset.rme, li.dataset.rthem].filter(Boolean);
    if (!list.length) { if (box) box.remove(); return; }
    if (!box) { box = el('span', 'chx-rx'); li.insertBefore(box, li.querySelector('time')); }
    box.textContent = ''; box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    list.forEach((x, i) => { if (i && x === list[0]) { box.firstChild.dataset.n = '2'; return; } box.append(el('span', null, x)); });
    box.setAttribute('aria-label', T('Reactions') + ': ' + list.join(' '));
  }
  function onReact(d) {
    if (REACTS.indexOf(d.e) < 0 && d.e !== '') return;
    const li = findMsg(d.to === 'you' ? 'mine' : 'theirs', +d.n); if (!li || li.classList.contains('unsent')) return;
    setReact(li, 'them', d.e); ping();
  }
  function react(li, e) {
    const mine = li.classList.contains('me'), n = mine ? li.dataset.n : li.dataset.g; if (!n || li.classList.contains('unsent')) return;
    const next = li.dataset.rme === e ? '' : e; setReact(li, 'me', next);
    const msg = { t: 'react', to: mine ? 'me' : 'you', n: +n, e: next };
    dcSend(msg);
  }
  function closeReact() { if (reactBar) { reactBar.remove(); reactBar = null; } }
  function openReact(li) {
    closeReact(); if (state !== 'chat') return;
    if (li.classList.contains('unsent') || (li.classList.contains('me') ? !li.dataset.n : !li.dataset.g)) return;
    reactBar = el('div', 'chx-reactbar'); reactBar.setAttribute('role', 'toolbar'); reactBar.setAttribute('aria-label', T('React'));
    REACTS.forEach((e, i) => { const b = el('button', li.dataset.rme === e ? 'on' : '', e); b.type = 'button'; b.style.setProperty('--i', i); b.setAttribute('aria-label', T('React') + ' ' + e); b.addEventListener('click', (ev) => { ev.stopPropagation(); react(li, e); closeReact(); }); reactBar.append(b); });
    if (!FINE.matches) {
    const rp = el('button', 'chx-replybtn', '↩'); rp.type = 'button'; rp.style.setProperty('--i', 6); rp.setAttribute('aria-label', T('Reply')); rp.title = T('Reply');
    rp.addEventListener('click', (ev) => { ev.stopPropagation(); closeReact(); startReply(li); }); reactBar.append(rp);
    { const un = el('button', 'chx-replybtn chx-unsendbtn'); un.type = 'button'; un.style.setProperty('--i', 7); un.setAttribute('aria-label', T('Delete')); un.title = T('Delete'); un.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'; un.addEventListener('click', (ev) => { ev.stopPropagation(); closeReact(); askDelete(li); }); reactBar.append(un); }
    }
    li.append(reactBar); reactBar.querySelector('button').focus({ preventScroll: true });
    reactBar.addEventListener('keydown', (ev) => { const bs = [...reactBar.querySelectorAll('button')], i = bs.indexOf(document.activeElement); if (ev.key === 'ArrowRight') bs[(i + 1) % bs.length].focus(); else if (ev.key === 'ArrowLeft') bs[(i + bs.length - 1) % bs.length].focus(); else if (ev.key === 'Escape') { closeReact(); input.focus({ preventScroll: true }); } });
  }
  // Tap or click a message (or press its small smiley) to react; double-tap / double-click for a quick ❤️.
  // Press and hold any message (photos and voice messages too) to open the bar.
  let lp = null, lpAt = 0;
  log.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('.chx-msg'); if (!li || e.target.closest('.chx-reactbar') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const x = e.clientX, y = e.clientY;
    lp = { li, x, y, t: setTimeout(() => { lpAt = Date.now(); if (navigator.vibrate) navigator.vibrate(12); openReact(li); lp = null; }, 450) };
  });
  const lpCancel = (e) => { if (!lp) return; if (e && e.type === 'pointermove' && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) < 10) return; clearTimeout(lp.t); lp = null; };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => log.addEventListener(t, lpCancel)); log.addEventListener('pointermove', lpCancel);
  log.addEventListener('contextmenu', (e) => { if (e.target.closest('.chx-msg') && Date.now() - lpAt < 1000) e.preventDefault(); });
  // A tap right after a long press shouldn't also open the photo or play the voice message.
  log.addEventListener('click', (e) => { if (Date.now() - lpAt < 600 && !e.target.closest('.chx-reactbar')) { e.stopPropagation(); e.preventDefault(); } }, true);
  log.addEventListener('click', (e) => {
    const li = e.target.closest('.chx-msg'); if (!li || e.target.closest('.chx-reactbar') || e.target.closest('.chx-quote') || Date.now() - swiped < 400 || Date.now() - lpAt < 600) return;
    if (window.getSelection && String(window.getSelection())) return;
    if (reactBar && reactBar.parentNode === li) { closeReact(); return; }
    openReact(li);
  });
  log.addEventListener('dblclick', (e) => { const li = e.target.closest('.chx-msg'); if (!li || e.target.closest('.chx-reactbar')) return; closeReact(); react(li, '❤️'); if (window.getSelection) window.getSelection().removeAllRanges(); });
  document.addEventListener('click', (e) => { if (reactBar && !e.target.closest('.chx-msg')) closeReact(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeReact(); closeCtx(); if (replyTo && document.activeElement === input) cancelReply(); } });
  let lastSend = 0;
  async function sendMsg(payload) {
    if (state !== 'chat') return;
    const gap = Date.now() - lastSend; if (gap < 260) await new Promise((r) => setTimeout(r, 260 - gap)); lastSend = Date.now();
    if (payload.text != null) {
      if (minor(payload.text)) { const r = await post('/api/chat/send', { sid, text: payload.text }); reset(r.j.msg || 'This chat is only for adults (18+).'); return; }
      if (unkind(payload.text)) { sys(T('That message wasn’t sent. Please keep it kind and not sexual.'), 'tip'); return; }
      const [m, n] = mask(payload.text); payload.text = m;
      if (n && !maskedShown) { maskedShown = true; sys(T('Contact details like phone numbers, links and social media are hidden with *** to keep you safe.'), 'tip'); }
    }
    if (replyTo) { payload.re = { to: replyTo.to, n: replyTo.n }; }
    const q = replyTo ? replyTo.li : undefined; cancelReply();
    const li = payload.sticker ? bubble(true, '', payload.sticker, q) : bubble(true, payload.text, '', q);
    keep('me', payload.sticker ? 'sticker' : 'msg', payload.sticker || payload.text);
    if (direct && dc && dc.readyState === 'open') { try { dc.send(JSON.stringify(payload.sticker ? { t: 'stk', n: payload.sticker, re: payload.re } : { t: 'msg', text: payload.text, re: payload.re })); delivered(li); return; } catch (e) {} }
    li.classList.add('fail'); li.append(el('span', 'chx-fail', T('Not sent: the direct connection isn’t ready yet.')));
  }
  function sendText() {
    const t = input.value.trim(); if (!t || state !== 'chat') return;
    input.value = ''; autosize(); send.disabled = true; $('.chx-field').classList.remove('typed'); typingUntil = 0; sendMsg({ text: t });
  }
  send.addEventListener('click', sendText);
  send.addEventListener('pointerdown', (e) => e.preventDefault()); // keep the keyboard open when tapping Send, like a messaging app
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendText(); } });
  input.addEventListener('input', () => {
    send.disabled = !input.value.trim() || state !== 'chat'; $('.chx-field').classList.toggle('typed', !!input.value.trim()); typingUntil = Date.now() + 3000; autosize();
    if (direct && dc && dc.readyState === 'open' && Date.now() - lastTypingSent > 2000) { lastTypingSent = Date.now(); try { dc.send('{"t":"typing"}'); } catch (e) {} }
  });
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(140, input.scrollHeight) + 'px'; }

  /* ---------- Next / end / leave ---------- */
  async function doNext(why) {
    nextArmed = 0; closePanels();
    if (!sid) { startEl.hidden = false; chatEl.hidden = true; return; }
    setState('wait'); await post('/api/chat/next', { sid, scope, why: why === 'nodirect' ? 'nodirect' : '' }); poll();
  }
  nextBtn.addEventListener('click', () => {
    if (state !== 'chat') { doNext(); return; }
    if (Date.now() - nextArmed < 3000) { doNext(); return; }
    nextArmed = Date.now(); nextLabel.textContent = T('Sure?'); nextBtn.classList.add('armed');
    setTimeout(() => { if (state === 'chat' && Date.now() - nextArmed >= 2900) { nextLabel.textContent = T('Next'); nextBtn.classList.remove('armed'); } }, 3000);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sid && !reportDlg.open && !document.querySelector('.chx-panel:not([hidden])')) { e.preventDefault(); nextBtn.click(); } });
  function leave() { if (!sid) return; const b = new Blob([JSON.stringify({ sid })], { type: 'application/json' }); try { navigator.sendBeacon('/api/chat/leave', b); } catch (e) {} }
  addEventListener('pagehide', leave);
  function reset(msg) { window.agintsChatFit && window.agintsChatFit.off(); closeRTC(); clearTimeout(timer); sid = ''; state = 'idle'; chatEl.hidden = true; startEl.hidden = false; root.classList.remove('on'); note.textContent = msg ? T(msg) : ''; }

  /* ---------- menu, report, block ---------- */
  const menuBtn = $('[data-menubtn]'), menu = $('[data-menu]'), reportDlg = $('[data-report]');
  const toggleMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) menu.querySelector('button').focus(); };
  menuBtn.addEventListener('click', () => toggleMenu(menu.hidden));
  document.addEventListener('click', (e) => { if (!menu.hidden && !e.target.closest('.chx-menu')) toggleMenu(false); });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); toggleMenu(false); menuBtn.focus(); } });
  const callBlockLabel = $('[data-callblocklabel]'), callsLabel = $('[data-callslabel]');
  function drawCallMenu() { callBlockLabel.textContent = callBlock ? T('Allow calls from this stranger') : T('Block calls from this stranger'); callsLabel.textContent = callsOn ? T('Voice calls: on') : T('Voice calls: off'); }
  drawCallMenu();
  const soundLabel = $('[data-soundlabel]'); const drawSound = () => { soundLabel.textContent = T(sound ? 'Sound on' : 'Sound off'); }; drawSound();
  menu.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return; toggleMenu(false);
    const a = b.dataset.act;
    if (a === 'report') openReport();
    if (a === 'block' && sid) { await post('/api/chat/block', { sid }); poll(); }
    if (a === 'end' && sid && state === 'chat') { await post('/api/chat/block', { sid, endOnly: true }); poll(); }
    if (a === 'callblock') {
      callBlock = !callBlock; drawCallMenu();
      if (callBlock && call) { dcSend({ t: 'call', a: 'end' }); endCall(false, null); }
      sendPref(); drawCallBtn();
      sys('📵 ' + (callBlock ? T('You blocked calls from this stranger. You can still chat.') : T('Calls from this stranger are allowed again.')), 'tip');
    }
    if (a === 'calls') setCalls(!callsOn);
    if (a === 'photos') setPhotos(!photosOn);
    if (a === 'sound') { sound = !sound; store.set('agints.chatsound', sound ? '1' : '0'); drawSound(); }
  });
  function buildReasons() {
    const box = $('[data-reasons]'); box.textContent = '';
    Object.entries(REASONS).forEach(([k, v], i) => { const l = el('label', 'chx-reason'); const r = document.createElement('input'); r.type = 'radio'; r.name = 'reason'; r.value = k; if (!i) r.checked = true; l.append(r, el('span', null, T(v))); box.append(l); });
  }
  function openReport() { if (!sid) return; if (reportDlg.showModal) reportDlg.showModal(); else reportDlg.setAttribute('open', ''); }
  $('[data-repcancel]').addEventListener('click', () => reportDlg.close());
  // Back arrow (phones): end the chat and return to the start screen.
  $('[data-back]').addEventListener('click', async () => { if (sid && state === 'chat') await post('/api/chat/block', { sid, endOnly: true }); leave(); reset(); });
  $('[data-repform]').addEventListener('submit', async (e) => {
    e.preventDefault(); const reason = (root.querySelector('input[name=reason]:checked') || {}).value || 'other';
    reportDlg.close(); const r = await post('/api/chat/report', { sid, reason, note: $('[data-repnote]').value, transcript: tx });
    $('[data-repnote]').value = '';
    if (r.ok) { if (state !== 'ended') poll(); else sys(T('Thanks. Your report was sent and you won’t be matched with this person again today.'), 'tip'); }
  });

  /* ---------- emoji ---------- */
  const EMOJI = '😀 😁 😂 🤣 😊 😍 🥰 😘 😎 🤩 🥳 😇 🙂 😉 😜 🤪 🤔 🤗 🤭 😴 😅 😬 🙃 😢 😭 😤 😡 🥺 😳 😱 🤯 😶 🙄 😏 🤤 🥲 👍 👎 👋 🙏 👏 🙌 🤝 ✌️ 🤞 💪 👀 🫶 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 💯 🔥 ✨ ⭐ 🎉 🎶 🎮 ⚽ 🏏 📚 💻 ☕ 🍕 🍔 🍜 🍫 🌍 🌙 ☀️ 🌧️ 🌸 🐱 🐶 🦊 🐼 🦄'.split(' ');
  const emojiPanel = $('[data-emoji]'), emojiBtn = $('[data-emojibtn]'), stkPanel = $('[data-stickers]'), stkBtn = $('[data-stkbtn]');
  EMOJI.forEach((em) => { const b = el('button', null, em); b.type = 'button'; b.addEventListener('click', () => insert(em)); emojiPanel.append(b); });
  function insert(t) { const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? s; input.value = input.value.slice(0, s) + t + input.value.slice(e); input.focus({ preventScroll: true }); input.selectionStart = input.selectionEnd = s + t.length; input.dispatchEvent(new Event('input')); }
  function closePanels() { emojiPanel.hidden = stkPanel.hidden = true; emojiBtn.setAttribute('aria-expanded', 'false'); stkBtn.setAttribute('aria-expanded', 'false'); }
  emojiBtn.addEventListener('click', () => { const o = emojiPanel.hidden; closePanels(); emojiPanel.hidden = !o; emojiBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  stkBtn.addEventListener('click', () => { const o = stkPanel.hidden; closePanels(); stkPanel.hidden = !o; stkBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  [emojiPanel, stkPanel].forEach((p) => p.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closePanels(); input.focus(); } }));

  /* ---------- Aggie stickers (our own drawings) ---------- */
  const NAMES = { wave: 'Hi!', love: 'Love it', laugh: 'Haha', wow: 'Wow', sad: 'Sad', cool: 'Cool', party: 'Party', sleep: 'Sleepy', thanks: 'Thank you', dance: 'Dance', hug: 'Hug', think: 'Hmm' };
  const stickerName = (n) => NAMES[n] || n;
  function stickerSvg(n) {
    const eyesN = '<ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/><circle cx="-40" cy="-22" r="15" fill="#16151d"/><circle cx="52" cy="-22" r="15" fill="#16151d"/>';
    const happy = '<path d="M-70 -24 Q-46 -54 -22 -24 M22 -24 Q46 -54 70 -24" stroke="#16151d" stroke-width="11" fill="none" stroke-linecap="round"/>';
    const closed = '<path d="M-70 -30 Q-46 -10 -22 -30 M22 -30 Q46 -10 70 -30" stroke="#16151d" stroke-width="10" fill="none" stroke-linecap="round"/>';
    const heart = (x) => `<path transform="translate(${x} -30) scale(2.2)" d="M0 8 C-14 -4 -8 -16 0 -8 C8 -16 14 -4 0 8Z" fill="#e0245e"/>`;
    const smile = '<path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/>', big = '<path d="M-44 14 Q0 90 44 14Z" fill="#5A0D14"/><ellipse cx="0" cy="48" rx="20" ry="10" fill="#FF8F9E"/>';
    const o = '<ellipse cx="0" cy="36" rx="16" ry="20" fill="#5A0D14"/>', sad = '<path d="M-30 46 Q0 18 30 46" stroke="#5A0D14" stroke-width="10" fill="none" stroke-linecap="round"/>';
    const cheeks = '<ellipse cx="-86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".7"/><ellipse cx="86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".7"/>';
    const P = {
      wave: [eyesN, smile, '<g class="s-wave"><path d="M110 20 L165 -50" stroke="#E0451D" stroke-width="22" stroke-linecap="round"/><circle cx="165" cy="-50" r="19" fill="#FFD3C2"/></g>'],
      love: [heart(-46) + heart(46), smile, '<path class="s-pop" transform="translate(120 -120) scale(2)" d="M0 8 C-14 -4 -8 -16 0 -8 C8 -16 14 -4 0 8Z" fill="#ff5b8a"/>'],
      laugh: [happy, big, '<path class="s-pop" d="M-100 -20 q-10 20 0 30" stroke="#8fd3ff" stroke-width="8" fill="none"/><path class="s-pop" d="M100 -20 q10 20 0 30" stroke="#8fd3ff" stroke-width="8" fill="none"/>'],
      wow: ['<ellipse cx="-46" cy="-30" rx="32" ry="40" fill="#fff"/><ellipse cx="46" cy="-30" rx="32" ry="40" fill="#fff"/><circle cx="-46" cy="-30" r="12" fill="#16151d"/><circle cx="46" cy="-30" r="12" fill="#16151d"/>', o, '<g class="s-pop" fill="#FFC83D"><path d="M120 -110 l8 22 22 8 -22 8 -8 22 -8 -22 -22 -8 22 -8z"/></g>'],
      sad: [eyesN, sad, '<path class="s-drip" d="M-58 4 q-10 18 0 26 q10 -8 0 -26z" fill="#8fd3ff"/>'],
      cool: ['<path d="M-90 -50 H90 V-30 Q90 0 60 0 H30 Q10 0 6 -30 H-6 Q-10 0 -30 0 H-60 Q-90 0 -90 -30Z" fill="#16151d"/>', smile, ''],
      party: [happy, big, '<path d="M-20 -122 L20 -122 L0 -200Z" fill="#7c5cff"/><circle cx="0" cy="-202" r="10" fill="#FFC83D"/><g class="s-pop"><rect x="-130" y="-120" width="10" height="18" fill="#7ee2a8" transform="rotate(20 -125 -110)"/><rect x="120" y="-100" width="10" height="18" fill="#8fb8ff"/><circle cx="-110" cy="-60" r="7" fill="#FFC83D"/></g>'],
      sleep: [closed, '<ellipse cx="0" cy="36" rx="10" ry="12" fill="#5A0D14"/>', '<g class="s-zz" fill="#6b6478" font-family="Inter,sans-serif" font-weight="800"><text x="96" y="-90" font-size="48">z</text><text x="130" y="-130" font-size="36">z</text></g>'],
      thanks: [happy, smile, '<g class="s-pop"><circle cx="-60" cy="96" r="22" fill="#FFD3C2"/><circle cx="60" cy="96" r="22" fill="#FFD3C2"/></g>'],
      dance: [happy, big, '<g class="s-pop" fill="#ff5b2e" font-family="Inter,sans-serif" font-size="56"><text x="-170" y="-80">♪</text><text x="120" y="-110">♫</text></g>'],
      hug: [closed, smile, '<path d="M-118 30 Q-60 120 0 96 Q60 120 118 30" stroke="#E0451D" stroke-width="22" fill="none" stroke-linecap="round"/>' + heart(0).replace('translate(0 -30)', 'translate(120 -110)')],
      think: ['<ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/><circle cx="-34" cy="-44" r="14" fill="#16151d"/><circle cx="58" cy="-44" r="14" fill="#16151d"/>', '<path d="M-24 40 H24" stroke="#5A0D14" stroke-width="10" stroke-linecap="round"/>', '<text class="s-pop" x="110" y="-100" font-size="80" font-family="Bricolage,Inter,sans-serif" font-weight="800" fill="#16151d">?</text>'],
    };
    const [eyes, mouth, extra] = P[n] || P.wave;
    return `<svg class="stk-svg s-${n}" viewBox="-200 -220 400 360" role="img" aria-hidden="true"><g class="s-body"><circle r="135" fill="#FFF3EC"/><circle r="125" fill="#FF6A3D"/>${cheeks}${eyes}${mouth}</g>${extra}</svg>`;
  }
  function buildStickers() {
    stkPanel.textContent = '';
    STICKERS.forEach((n) => { const b = el('button'); b.type = 'button'; b.innerHTML = stickerSvg(n); b.setAttribute('aria-label', T(stickerName(n))); b.title = T(stickerName(n)); b.addEventListener('click', () => { closePanels(); sendMsg({ sticker: n }); }); stkPanel.append(b); });
  }

  /* ---------- sound ---------- */
  let ac = null;
  function ping() {
    if (!sound) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(1320, t + .08); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .22); } catch (e) {}
  }
})();
