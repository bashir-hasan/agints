// Beam: device-to-device file transfer over an encrypted WebRTC data channel.
// The server only passes the connection offer and answer between the two devices. File contents never reach it.
import { kb, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const CHUNK = 64 * 1024, HIGH = 8 * 1024 * 1024;
const ui = { start: $('[data-start]'), wait: $('[data-wait]'), join: $('[data-join]'), live: $('[data-live]'), status: $('[data-status]'), code: $('[data-code]'), qr: $('[data-qr]'), safety: $('[data-safety]'), inbox: $('[data-inbox]'), outbox: $('[data-outbox]') };
let pc = null, dc = null, room = null, polling = false;

const show = (k) => ['start', 'wait', 'join', 'live'].forEach(x => { ui[x].hidden = x !== k; });
const status = (t, bad) => { ui.status.textContent = t; ui.status.className = 'out' + (bad ? ' bad' : ''); };
const fmt = (c) => c.slice(0, 4) + '-' + c.slice(4);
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
  dc = channel; dc.binaryType = 'arraybuffer'; dc.bufferedAmountLowThreshold = 1024 * 1024;
  dc.addEventListener('open', onOpen); dc.addEventListener('message', onMessage);
  if (dc.readyState === 'open') onOpen();
}
async function onOpen() {
  polling = false; show('live');
  const code = await safetyCode(pc.localDescription.sdp, pc.remoteDescription.sdp);
  ui.safety.textContent = code; status('Connected. Check that both screens show the same number, then send files from either device.');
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
$('[data-receive]').addEventListener('click', () => { show('join'); $('[data-codein]').focus(); });
$('[data-joinform]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = $('[data-codein]').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z2-9]{8}$/.test(code)) { status('The code has 8 letters and numbers, like ABCD-2345.', true); return; }
  try {
    status('Joining…'); const r = await api({ a: 'join', code }); room = { code, token: r.token, role: 'b' };
    makePc(r.ice); pc.addEventListener('datachannel', (ev) => wire(ev.channel));
    let offer = null; const until = Date.now() + 60000;
    while (!offer && Date.now() < until) { const g = await api({ a: 'get-offer', code, token: room.token }); offer = g.sdp; if (!offer) await sleep(1000); }
    if (!offer) throw new Error('none');
    await pc.setRemoteDescription({ type: 'offer', sdp: offer }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
    await api({ a: 'answer', code, token: room.token, sdp: pc.localDescription.sdp }); status('Connecting…');
  } catch (e) { status(e.message === 'none' ? 'No room with that code. It may have expired (codes last 15 minutes).' : e.message === 'taken' ? 'Someone already joined this room. Ask for a new code.' : e.message === 'slow' ? 'Too many tries. Wait a few minutes.' : 'Could not join. Check the code and your connection.', true); }
});
$('[data-back]').addEventListener('click', () => { show('start'); status(''); });
if (/^#[A-Za-z2-9]{8}$/.test(location.hash)) { show('join'); $('[data-codein]').value = fmt(location.hash.slice(1).toUpperCase()); history.replaceState(null, '', '/beam'); }

// ---- transfer ----
const queue = []; let sending = false, idSeq = 0;
function row(list, name, size) {
  const li = document.createElement('li'), n = document.createElement('span'), bar = document.createElement('progress'), s = document.createElement('span');
  n.textContent = name; n.style.flex = '1'; bar.max = size || 1; bar.value = 0; bar.style.width = '120px'; s.className = 'small muted'; s.textContent = kb(size);
  li.append(n, bar, s); list.prepend(li); return { li, bar, s };
}
async function pump() {
  if (sending) return; sending = true;
  while (queue.length && dc && dc.readyState === 'open') {
    const { file, ui: r } = queue.shift(), id = ++idSeq;
    dc.send(JSON.stringify({ t: 'file', id, name: file.name, size: file.size, type: file.type }));
    let off = 0;
    while (off < file.size) {
      if (dc.readyState !== 'open') break;
      if (dc.bufferedAmount > HIGH) await new Promise(res => dc.addEventListener('bufferedamountlow', res, { once: true }));
      const buf = await file.slice(off, off + CHUNK).arrayBuffer(); dc.send(buf); off += buf.byteLength; r.bar.value = off;
    }
    dc.send(JSON.stringify({ t: 'end', id })); r.s.textContent = off >= file.size ? 'Sent' : 'Stopped';
  }
  sending = false;
}
function sendFiles(files) { for (const file of files) queue.push({ file, ui: row(ui.outbox, file.name, file.size) }); pump(); }
const drop = $('[data-sendpick]'), fin = drop.querySelector('input');
drop.addEventListener('click', (e) => { if (e.target !== fin) fin.click(); });
drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fin.click(); } });
fin.addEventListener('change', () => { sendFiles([...fin.files]); fin.value = ''; });
['dragover', 'dragenter'].forEach(t => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => sendFiles([...e.dataTransfer.files]));
$('[data-textform]').addEventListener('submit', (e) => {
  e.preventDefault(); const t = $('[data-text]').value.trim(); if (!t || !dc || dc.readyState !== 'open') return;
  dc.send(JSON.stringify({ t: 'text', text: t.slice(0, 20000) })); const r = row(ui.outbox, t.length > 60 ? t.slice(0, 60) + '…' : t, t.length); r.bar.remove(); r.s.textContent = 'Text sent'; $('[data-text]').value = '';
});

let inc = null;
function onMessage(ev) {
  if (typeof ev.data !== 'string') { if (inc) { inc.parts.push(ev.data); inc.got += ev.data.byteLength; inc.ui.bar.value = inc.got; } return; }
  let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
  if (m.t === 'file') { inc = { meta: m, parts: [], got: 0, ui: row(ui.inbox, String(m.name).slice(0, 200), +m.size || 0) }; }
  else if (m.t === 'end' && inc) {
    const blob = new Blob(inc.parts, { type: inc.meta.type || 'application/octet-stream' }), name = String(inc.meta.name).replace(/[\\/:*?"<>|]/g, '_').slice(0, 200) || 'file';
    const ok = blob.size === +inc.meta.size; inc.ui.bar.remove(); inc.ui.s.replaceWith(ok ? saveLink(blob, name) : Object.assign(document.createElement('span'), { className: 'small bad', textContent: 'Incomplete' })); inc = null;
  } else if (m.t === 'text') {
    const li = document.createElement('li'), p = document.createElement('p'), b = document.createElement('button');
    p.textContent = String(m.text); p.style.cssText = 'margin:0;flex:1;white-space:pre-wrap;word-break:break-word'; b.type = 'button'; b.className = 'btn sm'; b.textContent = 'Copy';
    b.addEventListener('click', () => navigator.clipboard?.writeText(p.textContent).then(() => { b.textContent = 'Copied'; }).catch(() => {}));
    li.append(p, b); ui.inbox.prepend(li);
  }
}
window.addEventListener('beforeunload', (e) => { if (sending || inc) { e.preventDefault(); e.returnValue = ''; } });
