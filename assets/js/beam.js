// Beam: device-to-device file transfer over an encrypted WebRTC data channel.
// The server only passes the connection offer and answer between the two devices. File contents never reach it.
import { kb, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const HIGH = 10 * 1024 * 1024, LOW = 4 * 1024 * 1024; // keep the connection busy, well under Chrome's 16 MB send-queue limit
const ui = { start: $('[data-start]'), wait: $('[data-wait]'), join: $('[data-join]'), live: $('[data-live]'), status: $('[data-status]'), code: $('[data-code]'), qr: $('[data-qr]'), safety: $('[data-safety]'), inbox: $('[data-inbox]'), outbox: $('[data-outbox]') };
let pc = null, dc = null, room = null, polling = false;

const show = (k) => { ['start', 'wait', 'join', 'live'].forEach(x => { ui[x].hidden = x !== k; }); const n = $('[data-startnote]'); if (n) n.hidden = k !== 'start'; if (k !== 'join') stopScan(); };
const status = (t, bad) => { ui.status.textContent = t; ui.status.className = 'out' + (bad ? ' bad' : ''); };
const fmt = (c) => c; // 6 digits, shown without separators
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function api(body) {
  const r = await fetch('/api/beam', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'net'); e.status = r.status; throw e; } return j;
}
function gathered(p) { // wait for all network routes (or 4 seconds), so one offer/answer is enough
  return new Promise(res => { if (p.iceGatheringState === 'complete') return res(); const t = setTimeout(res, 4000); p.addEventListener('icegatheringstatechange', () => { if (p.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); });
}
async function safetyCode(a, b) { // same 4 digits on both screens prove nobody sits in the middle
  const fp = (s) => (s.match(/a=fingerprint:[^\r\n]+/g) || []).join('|');
  const parts = [fp(a), fp(b)].sort().join('#'), h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(parts)));
  return String(((h[0] << 16) | (h[1] << 8) | h[2]) % 10000).padStart(4, '0');
}
function makePc(ice) {
  pc = new RTCPeerConnection({ iceServers: ice });
  pc.addEventListener('connectionstatechange', () => {
    if (pc.connectionState === 'failed') status('Could not connect the two devices directly. Putting both on the same Wi-Fi usually fixes this; some mobile and office networks block direct connections.', true);
    if (pc.connectionState === 'disconnected' || pc.connectionState === 'closed') { if (!ui.live.hidden) status('The other device left. Files you received are still here to save.', true); }
  });
  return pc;
}
function wire(channel) {
  dc = channel; dc.binaryType = 'arraybuffer'; dc.bufferedAmountLowThreshold = LOW;
  dc.addEventListener('open', onOpen); dc.addEventListener('message', onMessage);
  if (dc.readyState === 'open') onOpen();
}
async function onOpen() {
  polling = false; show('live');
  const code = await safetyCode(pc.localDescription.sdp, pc.remoteDescription.sdp);
  ui.safety.textContent = code; status('Connected. Check that both screens show the same number, then send files from either device.');
  route().then(r => { if (r) status('Connected ' + r + '. Check that both screens show the same number, then send files from either device.'); });
  if (room && room.role === 'a') api({ a: 'close', code: room.code, token: room.token }).catch(() => {}); // the room is no longer needed
  if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {});
}

// ---- sending: create a room ----
$('[data-send]').addEventListener('click', async () => {
  if (!window.agintsAllow()) return;
  try {
    status('Creating a private room…');
    const r = await api({ a: 'new' }); room = { code: r.code, token: r.token, role: 'a' };
    makePc(r.ice); wire(pc.createDataChannel('beam', { ordered: true }));
    await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
    await api({ a: 'offer', code: room.code, token: room.token, sdp: pc.localDescription.sdp });
    const link = location.origin + '/beam#' + room.code;
    ui.code.textContent = fmt(room.code); $('[data-link]').value = link;
    try { const q = qrcode(0, 'M'); q.addData(link, 'Byte'); q.make(); ui.qr.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); ui.qr.querySelector('svg').setAttribute('aria-label', 'QR code to join'); } catch (e) {}
    show('wait'); status('Waiting for the other device. Open agints.tech/beam on it and type the code, or scan the QR code.');
    polling = true; const until = Date.now() + r.ttl * 60000;
    while (polling && Date.now() < until) {
      await sleep(1500);
      const g = await api({ a: 'get-answer', code: room.code, token: room.token }).catch(() => ({}));
      if (g.joined && !g.sdp) status('The other device joined. Connecting…');
      if (g.sdp) { polling = false; status('Connecting…'); await pc.setRemoteDescription({ type: 'answer', sdp: g.sdp }); }
    }
    if (polling) { polling = false; status('The code expired. Start again.', true); show('start'); }
  } catch (e) { status(e.message === 'slow' ? 'Too many rooms from this network. Try again later.' : e.message === 'off' ? 'Beam is not available on this server yet.' : 'Could not create a room. Check your connection.', true); show('start'); }
});
$('[data-copy]').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('[data-link]').value); $('[data-copy]').textContent = 'Copied'; } catch (e) { $('[data-link]').select(); } });
$('[data-share]')?.addEventListener('click', () => { if (navigator.share) navigator.share({ title: 'Agints Beam', text: 'Join my Beam to get the files', url: $('[data-link]').value }).catch(() => {}); });
if (!navigator.share) $('[data-share]')?.remove();

// ---- receiving: join with a code ----
$('[data-receive]').addEventListener('click', () => { show('join'); if (canScan) startScan(); else { $('[data-scanhint]').hidden = false; $('[data-scan]').hidden = true; $('[data-codein]').focus(); } });
$('[data-joinform]').addEventListener('submit', (e) => { e.preventDefault(); join(); });
let joining = false;
async function join() {
  if (joining) return; joining = true; stopScan();
  const code = $('[data-codein]').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^(\d{6}|[A-Z2-9]{8})$/.test(code)) { joining = false; status('The code has 6 numbers, like 482913.', true); return; }
  try {
    status('Joining…'); const r = await api({ a: 'join', code }); room = { code, token: r.token, role: 'b' };
    makePc(r.ice); pc.addEventListener('datachannel', (ev) => wire(ev.channel));
    let offer = null; const until = Date.now() + 60000;
    while (!offer && Date.now() < until) { const g = await api({ a: 'get-offer', code, token: room.token }); offer = g.sdp; if (!offer) await sleep(1000); }
    if (!offer) throw new Error('none');
    await pc.setRemoteDescription({ type: 'offer', sdp: offer }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
    await api({ a: 'answer', code, token: room.token, sdp: pc.localDescription.sdp }); status('Connecting…');
  } catch (e) { joining = false; status(e.message === 'none' ? 'No room with that code. It may have expired (codes last 15 minutes).' : e.message === 'taken' ? 'Someone already joined this room. Ask for a new code.' : e.message === 'slow' ? 'Too many tries. Wait a few minutes.' : 'Could not join. Check the code and your connection.', true); }
}
$('[data-back]').addEventListener('click', () => { show('start'); status(''); });

// ---- scanning the other device's QR code with this camera ----
const canScan = 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia;
let stream = null, scanTimer = 0;
function stopScan() { clearInterval(scanTimer); scanTimer = 0; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } const c = $('[data-cam]'); if (c) c.hidden = true; const b = $('[data-scan]'); if (b && canScan) b.hidden = false; }
function codeFrom(text) {
  const t = String(text || '').trim(); let m = t.match(/[#/](\d{6}|[A-Za-z2-9]{8})\s*$/) || t.match(/^(\d{6})$/) || t.match(/^([A-Za-z2-9]{4})-?([A-Za-z2-9]{4})$/);
  if (!m) return null; return (m[2] ? m[1] + m[2] : m[1]).toUpperCase();
}
async function startScan() {
  if (!canScan) return;
  let det; try { const f = await BarcodeDetector.getSupportedFormats(); if (!f.includes('qr_code')) throw 0; det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { $('[data-scanhint]').hidden = false; $('[data-scan]').hidden = true; return; }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
  catch (e) { status('The camera is not available. Allow camera access, or type the code instead.', true); return; }
  const v = $('[data-video]'); v.srcObject = stream; await v.play().catch(() => {});
  $('[data-cam]').hidden = false; $('[data-scan]').hidden = true; status('Point the camera at the QR code on the other device.');
  scanTimer = setInterval(async () => {
    if (!stream || v.readyState < 2) return;
    try { const found = await det.detect(v); for (const f of found) { const c = codeFrom(f.rawValue); if (c) { if (navigator.vibrate) navigator.vibrate(60); $('[data-codein]').value = fmt(c); stopScan(); join(); return; } } } catch (e) {}
  }, 250);
}
$('[data-scan]').addEventListener('click', startScan);
$('[data-scanstop]').addEventListener('click', () => { stopScan(); $('[data-codein]').focus(); });
// Connect as soon as all 6 numbers are typed.
$('[data-codein]').addEventListener('input', (e) => { const d = e.target.value.replace(/\D/g, ''); if (/^\d+$/.test(e.target.value.replace(/\s/g, '')) && d.length === 6) join(); });
if (!canScan) { $('[data-scan]').hidden = true; }

// How the devices are connected: same network (fastest), directly over the internet, or through a relay server.
async function route() {
  try {
    const st = await pc.getStats(); let pair = null; const cand = {};
    st.forEach(r => { if (r.type === 'transport' && r.selectedCandidatePairId) pair = st.get(r.selectedCandidatePairId); if (r.type === 'local-candidate' || r.type === 'remote-candidate') cand[r.id] = r; });
    if (!pair) st.forEach(r => { if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded') pair = r; });
    if (!pair) return '';
    const a = cand[pair.localCandidateId]?.candidateType, b = cand[pair.remoteCandidateId]?.candidateType;
    if (a === 'relay' || b === 'relay') return 'through a relay server (slower)';
    if (a === 'host' && b === 'host') return 'directly on the same network (fastest)';
    return 'directly over the internet';
  } catch (e) { return ''; }
}

// ---- speed ----
const size = (n) => n >= 1e9 ? (n / 1e9).toFixed(2) + ' GB' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
const rate = (bps) => bps >= 1e9 ? (bps / 1e9).toFixed(2) + ' GB/s' : bps >= 1e6 ? (bps / 1e6).toFixed(1) + ' MB/s' : Math.round(bps / 1e3) + ' KB/s';
const bits = (bps) => bps * 8 >= 1e9 ? (bps * 8 / 1e9).toFixed(2) + ' Gbps' : Math.round(bps * 8 / 1e6) + ' Mbps';
const secs = (s) => s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min' : s >= 60 ? Math.floor(s / 60) + ' min ' + Math.round(s % 60) + ' s' : Math.max(1, Math.round(s)) + ' s';
function meter(r, total) { // smoothed speed, shown 4 times a second
  const t0 = performance.now(); let lastT = t0, lastB = 0, speed = 0, shown = 0;
  r.s.setAttribute('aria-live', 'off');
  return {
    tick(done) {
      const now = performance.now(); r.bar.value = done;
      if (now - lastT >= 250) { const inst = (done - lastB) / ((now - lastT) / 1000); speed = speed ? speed * 0.6 + inst * 0.4 : inst; lastT = now; lastB = done; }
      if (now - shown >= 250 && speed) { shown = now; r.s.textContent = `${rate(speed)} · ${bits(speed)} · ${size(done)} of ${size(total)} · ${secs((total - done) / speed)} left`; }
    },
    done(label) { const s = (performance.now() - t0) / 1000; return `${label} · ${size(total)} in ${secs(s)} (${rate(total / Math.max(s, 0.001))} average)`; },
  };
}

// ---- transfer ----
const queue = []; let sending = false, idSeq = 0;
function row(list, name, size) {
  const li = document.createElement('li'), n = document.createElement('span'), bar = document.createElement('progress'), s = document.createElement('span');
  n.textContent = name; n.style.flex = '1'; bar.max = size || 1; bar.value = 0; bar.style.width = '120px'; s.className = 'small muted'; s.textContent = kb(size);
  li.append(n, bar, s); list.prepend(li); return { li, bar, s };
}
async function pump() {
  if (sending) return; sending = true;
  // Biggest piece the other browser accepts (Chrome: 256 KB), so less time is spent on overhead.
  const CHUNK = Math.max(16 * 1024, Math.min(pc.sctp?.maxMessageSize || 65536, 256 * 1024));
  while (queue.length && dc && dc.readyState === 'open') {
    const { file, ui: r } = queue.shift(), id = ++idSeq, m = meter(r, file.size);
    dc.send(JSON.stringify({ t: 'file', id, name: file.name, size: file.size, type: file.type }));
    let off = 0, carry = null;
    const reader = file.stream().getReader();
    const push = async (u8) => {
      if (dc.bufferedAmount + u8.byteLength > HIGH) await new Promise(res => dc.addEventListener('bufferedamountlow', res, { once: true }));
      dc.send(u8); off += u8.byteLength; m.tick(off);
    };
    try {
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        let data = value; if (carry) { const j = new Uint8Array(carry.length + value.length); j.set(carry); j.set(value, carry.length); data = j; carry = null; }
        let p = 0; for (; p + CHUNK <= data.length; p += CHUNK) { if (dc.readyState !== 'open') throw new Error('closed'); await push(data.slice(p, p + CHUNK)); } // a copy: some browsers send a view's whole buffer
        if (p < data.length) carry = data.slice(p);
      }
      if (carry) await push(carry);
    } catch (e) { reader.cancel().catch(() => {}); }
    if (dc.readyState === 'open') dc.send(JSON.stringify({ t: 'end', id }));
    r.bar.remove(); r.s.textContent = off >= file.size ? m.done('Sent') : 'Stopped';
  }
  sending = false;
}
function sendFiles(files) {
  files = files.filter(f => f && f.size >= 0); if (!files.length) return;
  if (!dc || dc.readyState !== 'open') { status('Not connected yet. Connect the two devices first, then add files.', true); return; }
  for (const file of files) queue.push({ file, ui: row(ui.outbox, file.name || 'file', file.size) });
  status(files.length === 1 ? 'Sending…' : 'Sending ' + files.length + ' files…');
  pump();
}
const drop = $('[data-sendpick]'), fin = $('[data-anyfile]'), min = $('[data-mediafile]');
// Read the chosen files once, then clear the picker so the same file can be picked again.
// Some phones fire "input" but not "change" after picking from the gallery, so both are handled.
const picked = (inp) => { const list = [...(inp.files || [])]; if (!list.length) return; inp.value = ''; sendFiles(list); };
for (const inp of [fin, min]) { inp.addEventListener('change', () => picked(inp)); inp.addEventListener('input', () => picked(inp)); }
drop.addEventListener('click', (e) => { if (e.target !== fin) fin.click(); });
drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fin.click(); } });
$('[data-pickmedia]').addEventListener('click', () => min.click());
$('[data-pickfiles]').addEventListener('click', () => fin.click());
['dragover', 'dragenter'].forEach(t => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => sendFiles([...e.dataTransfer.files]));
$('[data-textform]').addEventListener('submit', (e) => {
  e.preventDefault(); const t = $('[data-text]').value.trim(); if (!t || !dc || dc.readyState !== 'open') return;
  dc.send(JSON.stringify({ t: 'text', text: t.slice(0, 20000) })); const r = row(ui.outbox, t.length > 60 ? t.slice(0, 60) + '…' : t, t.length); r.bar.remove(); r.s.textContent = 'Text sent'; $('[data-text]').value = '';
});

let inc = null;
// Big files go straight to disk (in a worker) instead of memory, so phones don't run out of memory and reload the page.
// The worker checks that disk writing works; until it says so, files stay in memory.
let diskOK = false;
let disk = null, diskSeq = 0;
function diskWorker() {
  if (disk) return disk;
  disk = new Worker('/assets/js/beam-disk.js'); disk.postMessage({ t: 'init' });
  disk.onmessage = async (e) => {
    const m = e.data, job = diskJobs.get(m.name);
    if (m.t === 'probe') { diskOK = m.ok; return; }
    if (m.t === 'error') { const j = [...diskJobs.values()].pop(); if (j) fail(j, m.msg === 'QuotaExceededError' ? 'Not enough free space on this device' : 'Could not save to this device'); return; }
    if (m.t === 'closed' && job) {
      diskJobs.delete(m.name);
      try { const f = await (await (await navigator.storage.getDirectory()).getFileHandle(m.name)).getFile(); finish(job, f, m.size); }
      catch (err) { fail(job, 'Could not open the received file'); }
    }
  };
  return disk;
}
const diskJobs = new Map();
const cleanName = (n) => String(n).replace(/[\\/:*?"<>|]/g, '_').slice(0, 200) || 'file';
function fail(job, why) { if (job.ui.bar.isConnected) job.ui.bar.remove(); job.ui.s.className = 'small bad'; job.ui.s.textContent = why; if (inc === job) inc = null; }
function finish(job, data, gotSize) {
  const name = cleanName(job.meta.name), type = job.meta.type || 'application/octet-stream';
  if (job.ui.bar.isConnected) job.ui.bar.remove();
  if (gotSize !== +job.meta.size) { job.ui.s.className = 'small bad'; job.ui.s.textContent = 'Incomplete'; return; }
  const blob = data instanceof Blob && data.type === type ? data : new Blob([data], { type });
  job.ui.s.textContent = job.m.done('Received'); job.ui.li.append(saveLink(blob, name, 'Save'));
  // On phones, sharing lets people put photos and videos straight into their gallery (Save to Photos on iPhone).
  try {
    const file = new File([blob], name, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = /^(image|video)\//.test(type) ? 'Save to Photos' : 'Share';
      b.addEventListener('click', () => navigator.share({ files: [file] }).catch(() => {})); job.ui.li.append(b);
    }
  } catch (e) {}
}
function startIncoming(m) {
  const r = row(ui.inbox, String(m.name).slice(0, 200), +m.size || 0);
  const job = { meta: m, parts: [], got: 0, ui: r, m: meter(r, +m.size || 0), disk: null };
  if (diskOK && (+m.size || 0) > 32 * 1024 * 1024) {
    job.disk = 'beam-' + Date.now() + '-' + (++diskSeq);
    try { navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
    diskJobs.set(job.disk, job); diskWorker().postMessage({ t: 'open', name: job.disk });
    navigator.storage.estimate().then((est) => { if (est.quota && est.quota - (est.usage || 0) < +m.size) r.s.textContent = 'This device may not have enough free space for this file.'; }).catch(() => {});
  } else if ((+m.size || 0) > 400 * 1024 * 1024) {
    r.s.textContent = 'Large file: this browser keeps it in memory, which may fail. Try a recent Chrome, Edge, Firefox or Safari.';
  }
  return job;
}
function onMessage(ev) {
  if (typeof ev.data !== 'string') {
    if (!inc) return;
    const n = ev.data.byteLength; // read before handing the buffer to the worker (it is empty afterwards)
    if (inc.disk) diskWorker().postMessage({ t: 'chunk', buf: ev.data }, [ev.data]); else inc.parts.push(ev.data);
    inc.got += n; inc.m.tick(inc.got); return;
  }
  let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
  if (m.t === 'file') inc = startIncoming(m);
  else if (m.t === 'end' && inc) {
    const job = inc; inc = null;
    if (job.disk) diskWorker().postMessage({ t: 'close', name: job.disk });
    else finish(job, new Blob(job.parts, { type: job.meta.type || 'application/octet-stream' }), job.parts.reduce((a, p) => a + p.byteLength, 0));
  } else if (m.t === 'text') {
    const li = document.createElement('li'), p = document.createElement('p'), b = document.createElement('button');
    p.textContent = String(m.text); p.style.cssText = 'margin:0;flex:1;white-space:pre-wrap;word-break:break-word'; b.type = 'button'; b.className = 'btn sm'; b.textContent = 'Copy';
    b.addEventListener('click', () => navigator.clipboard?.writeText(p.textContent).then(() => { b.textContent = 'Copied'; }).catch(() => {}));
    li.append(p, b); ui.inbox.prepend(li);
  }
}
window.addEventListener('beforeunload', (e) => { if (sending || inc) { e.preventDefault(); e.returnValue = ''; } });
try { if (typeof Worker !== 'undefined' && navigator.storage && navigator.storage.getDirectory) diskWorker(); } catch (e) {}
// Opened from a scanned QR code or a shared link: connect straight away.
if (/^#(\d{6}|[A-Za-z2-9]{8})$/.test(location.hash)) { show('join'); $('[data-codein]').value = fmt(location.hash.slice(1).toUpperCase()); history.replaceState(null, '', location.pathname); join(); }
