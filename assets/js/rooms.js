// Public chatrooms: join with a nickname, talk with everyone, @mention people, emoji and Aggie stickers,
// report a message, mute someone (only for you). Messages pass through our server and are deleted after 10 minutes.
(() => {
  const root = document.querySelector('[data-room]'); if (!root) return;
  const slug = root.dataset.room;
  const $ = (s) => root.querySelector(s);
  const T = (s) => (window.agintsT ? window.agintsT(s) : s);
  const lang = document.documentElement.lang || 'en';
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  let did = store.get('agints.chatdid'); if (!did || !/^[A-Za-z0-9_-]{16,32}$/.test(did)) { did = rid(16); store.set('agints.chatdid', did); }
  const S = window.agintsSticker || { svg: () => '', name: (n) => n };

  const joinEl = $('[data-join]'), ui = $('[data-roomui]'), nick = $('[data-nick]'), adult = $('[data-adult]'), go = $('[data-go]'), note = $('[data-note]');
  const log = $('[data-log]'), input = $('[data-input]'), send = $('[data-send]'), countEl = $('[data-count]'), myEl = $('[data-myname]');
  const plist = $('[data-plist]'), people = $('[data-people]'), peopleBtn = $('[data-peoplebtn]'), typingEl = $('[data-typing]'), typingText = $('[data-typingtext]'), mlist = $('[data-mlist]');
  let token = '', sid = '', me = '', lastId = 0, timer = 0, typingUntil = 0, members = [], admin = null, unread = 0, STICKERS = [], REASONS = {}, reportId = 0;
  const muted = new Set(JSON.parse(store.get('agints.roommute') || '[]'));
  const baseTitle = document.title;
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) })
    .then(async (r) => ({ ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) })).catch(() => ({ ok: false, status: 0, j: {} }));

  fetch('/api/chat/hello', { cache: 'no-store' }).then((r) => r.json()).then((j) => { token = j.token || ''; STICKERS = j.stickers || []; REASONS = j.reasons || {}; buildStickers(); buildReasons(); check(); }).catch(() => { note.textContent = T('The chat is not available right now. Please try again later.'); });
  nick.value = store.get('agints.roomnick') || '';
  adult.checked = store.get('agints.chat18') === '1';
  const check = () => { go.disabled = !adult.checked || !token || nick.value.trim().length < 2; };
  nick.addEventListener('input', check); adult.addEventListener('change', () => { store.set('agints.chat18', adult.checked ? '1' : '0'); check(); });
  nick.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });
  go.addEventListener('click', async () => {
    if (go.disabled) return; go.disabled = true; note.textContent = T('Connecting…');
    const r = await post('/api/room/join', { room: slug, did, name: nick.value.trim(), adult: adult.checked, token, website: $('[data-hp]').value });
    check();
    if (!r.ok) { note.textContent = T(r.j.msg || 'Something went wrong. Please try again.'); return; }
    store.set('agints.roomnick', nick.value.trim());
    sid = r.j.sid; me = r.j.name; myEl.textContent = me; note.textContent = '';
    joinEl.hidden = true; ui.hidden = false; root.classList.add('on'); log.textContent = ''; lastId = 0;
    sys(T('You joined. Be kind, and remember: messages disappear after 10 minutes.'), 'tip');
    if (me !== nick.value.trim()) sys(T('That nickname was taken, so you are {name}.').replace('{name}', me), 'tip');
    poll(); if (!matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true });
    window.agintsChatFit && window.agintsChatFit.on(ui, log);
  });

  /* ---------- polling ---------- */
  async function poll() {
    clearTimeout(timer); if (!sid) return;
    const r = await post('/api/room/poll', { sid, after: lastId, typing: Date.now() < typingUntil });
    if (!sid) return;
    if (r.status === 410 || r.status === 403) { leave(r.j.msg); return; }
    if (r.ok) {
      admin = r.j.admin || null;
      (r.j.msgs || []).forEach(add);
      members = r.j.members || []; countEl.textContent = new Intl.NumberFormat(lang).format(members.length);
      plist.textContent = ''; members.forEach((n) => { const li = el('li'); li.append(avatar(n), el('span', null, n)); if (n === me) li.append(el('em', null, T('you'))); else { const b = el('button', 'cm-a', '@'); b.type = 'button'; b.title = T('Mention'); b.addEventListener('click', () => mention(n)); li.append(b); } plist.append(li); });
      const ty = (r.j.typing || []).filter((n) => !muted.has(n));
      typingEl.hidden = !ty.length;
      if (ty.length) typingText.textContent = ty.length === 1 ? T('{name} is typing…').replace('{name}', ty[0]) : T('{n} people are typing…').replace('{n}', ty.length);
    }
    timer = setTimeout(poll, document.hidden ? 4000 : 1500);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { unread = 0; document.title = baseTitle; if (sid) poll(); } });

  /* ---------- rendering ---------- */
  const el = (t, c, txt) => { const x = document.createElement(t); if (c) x.className = c; if (txt != null) x.textContent = txt; return x; };
  const hue = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) % 360; return h; };
  const avatar = (n) => { const a = el('span', 'cm-av', (n.trim()[0] || '?').toUpperCase()); a.style.setProperty('--h', hue(n)); a.setAttribute('aria-hidden', 'true'); return a; };
  const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 120;
  function sys(text, kind = '') { const stick = nearBottom(); log.append(el('li', 'chx-sys ' + kind, text)); if (stick) log.scrollTop = log.scrollHeight; }
  function time(iso) { try { return new Date(iso).toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
  function withMentions(p, text) {
    // Highlight @name for people in the room (and you).
    const names = members.concat([me]).filter(Boolean).sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!names.length) { p.textContent = text; return false; }
    const re = new RegExp('@(' + names.join('|') + ')(?![\\p{L}\\p{N}_])', 'giu'); let last = 0, m, mine = false;
    while ((m = re.exec(text))) { p.append(document.createTextNode(text.slice(last, m.index))); const b = el('b', 'crm-at' + (m[1].toLowerCase() === me.toLowerCase() ? ' me' : ''), '@' + m[1]); p.append(b); if (m[1].toLowerCase() === me.toLowerCase()) mine = true; last = m.index + m[0].length; }
    p.append(document.createTextNode(text.slice(last)));
    return mine;
  }
  function add(m) {
    if (m.id <= lastId) return; lastId = m.id;
    if (m.sys) {
      const x = /^removed:(\d+)$/.exec(m.text);
      if (x) { const t = log.querySelector('[data-id="' + x[1] + '"]'); if (t) { t.classList.add('removed'); t.querySelector('.crm-txt').textContent = T('This message was removed by a moderator.'); } return; }
      sys(m.text); return;
    }
    if (muted.has(m.name) && !m.me) return;
    const pend = m.me && log.querySelector('.crm-msg.pending');
    if (pend) pend.remove();
    const stick = nearBottom() || m.me;
    const li = el('li', 'crm-msg' + (m.me ? ' mine' : '')); li.dataset.id = m.id; li.dataset.name = m.name;
    const body = el('div', 'crm-b'), head = el('div', 'crm-h');
    head.append(el('b', null, m.name), el('time', null, time(m.at)));
    const p = el('div', 'crm-txt'); let pinged = false;
    if (m.sticker) { p.innerHTML = S.svg(m.sticker); p.classList.add('stk'); }
    else pinged = withMentions(p, m.text);
    const acts = el('div', 'crm-acts');
    if (!m.me) {
      const rp = el('button', 'cm-a', T('Reply')); rp.type = 'button'; rp.addEventListener('click', () => mention(m.name));
      const rep = el('button', 'cm-a', T('Report')); rep.type = 'button'; rep.addEventListener('click', () => openReport(m));
      const mu = el('button', 'cm-a', T('Mute')); mu.type = 'button'; mu.title = T('Hide this person’s messages (only for you)'); mu.addEventListener('click', () => { muted.add(m.name); store.set('agints.roommute', JSON.stringify([...muted].slice(-50))); log.querySelectorAll('.crm-msg').forEach((x) => { if (x.dataset.name === m.name) x.remove(); }); sys(T('You muted {name}. Their messages are hidden for you.').replace('{name}', m.name), 'tip'); });
      acts.append(rp, rep, mu);
    }
    if (admin) { const del = el('button', 'cm-a cm-adm', T('Remove')); del.type = 'button'; del.addEventListener('click', () => post('/api/room/remove', { id: m.id, csrf: admin, ban: false }).then(poll)); const ban = el('button', 'cm-a cm-adm', T('Remove and ban')); ban.type = 'button'; ban.addEventListener('click', () => post('/api/room/remove', { id: m.id, csrf: admin, ban: true }).then(poll)); acts.append(del, ban); }
    body.append(head, p, acts); li.append(avatar(m.name), body);
    if (pinged && !m.me) { li.classList.add('ping'); beep(); }
    log.append(li); if (stick) log.scrollTop = log.scrollHeight;
    if (!m.me && document.hidden && (pinged || unread < 99)) { unread++; document.title = '(' + unread + ') ' + (pinged ? T('You were mentioned') : T('New message')) + ' · ' + baseTitle; }
  }
  let ac = null;
  function beep() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(988, t); o.frequency.setValueAtTime(1318, t + .09); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.1, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .27); } catch (e) {} }

  /* ---------- sending ---------- */
  async function sendMsg(payload) {
    if (!sid) return;
    const li = el('li', 'crm-msg mine pending'); li.append(avatar(me)); const b = el('div', 'crm-b'); const p = el('div', 'crm-txt');
    if (payload.sticker) { p.innerHTML = S.svg(payload.sticker); p.classList.add('stk'); } else p.textContent = payload.text;
    b.append(el('div', 'crm-h', me), p); li.append(b); log.append(li); log.scrollTop = log.scrollHeight;
    const r = await post('/api/room/send', Object.assign({ sid }, payload));
    if (!r.ok) { li.classList.remove('pending'); li.classList.add('fail'); b.append(el('span', 'chx-fail', T(r.j.msg || 'Not sent. Please try again.'))); if (r.status === 403 || r.status === 410) leave(r.j.msg); return; }
    poll();
  }
  function sendText() { const t = input.value.trim(); if (!t) return; input.value = ''; autosize(); send.disabled = true; typingUntil = 0; closeM(); sendMsg({ text: t }); }
  send.addEventListener('click', sendText);
  send.addEventListener('pointerdown', (e) => e.preventDefault()); // keep the keyboard open when tapping Send, like a messaging app
  input.addEventListener('keydown', (e) => {
    if (!mlist.hidden && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(e.key)) { mKey(e); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendText(); }
  });
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); typingUntil = Date.now() + 3000; autosize(); mFind(); });
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(120, input.scrollHeight) + 'px'; }

  /* ---------- @mentions ---------- */
  let mItems = [], mSel = 0;
  function mention(n) { const v = input.value; input.value = (v && !/\s$/.test(v) ? v + ' ' : v) + '@' + n + ' '; input.focus({ preventScroll: true }); input.dispatchEvent(new Event('input')); closeM(); people.hidden = true; peopleBtn.setAttribute('aria-expanded', 'false'); }
  function mFind() {
    const pos = input.selectionStart, before = input.value.slice(0, pos), m = /@([\p{L}\p{N}_.\-]*)$/u.exec(before);
    if (!m) { closeM(); return; }
    const q = m[1].toLowerCase(); mItems = members.filter((n) => n !== me && n.toLowerCase().startsWith(q)).slice(0, 6);
    if (!mItems.length) { closeM(); return; }
    mSel = 0; drawM();
  }
  function drawM() { mlist.textContent = ''; mItems.forEach((n, i) => { const li = el('li'); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === mSel ? 'true' : 'false'); li.append(avatar(n), el('span', null, n)); li.addEventListener('mousedown', (e) => { e.preventDefault(); pick(n); }); mlist.append(li); }); mlist.hidden = false; }
  function pick(n) { const pos = input.selectionStart, before = input.value.slice(0, pos).replace(/@[\p{L}\p{N}_.\-]*$/u, '@' + n + ' '); input.value = before + input.value.slice(pos); input.selectionStart = input.selectionEnd = before.length; closeM(); input.focus({ preventScroll: true }); }
  function mKey(e) { e.preventDefault(); if (e.key === 'Escape') closeM(); else if (e.key === 'ArrowDown') { mSel = (mSel + 1) % mItems.length; drawM(); } else if (e.key === 'ArrowUp') { mSel = (mSel - 1 + mItems.length) % mItems.length; drawM(); } else pick(mItems[mSel]); }
  function closeM() { mlist.hidden = true; mItems = []; }

  /* ---------- people, leave ---------- */
  peopleBtn.addEventListener('click', () => { people.hidden = !people.hidden; peopleBtn.setAttribute('aria-expanded', people.hidden ? 'false' : 'true'); });
  if (matchMedia('(min-width: 1000px)').matches) { people.hidden = false; peopleBtn.setAttribute('aria-expanded', 'true'); }
  function leave(msg) { if (sid) { const b = new Blob([JSON.stringify({ sid })], { type: 'application/json' }); try { navigator.sendBeacon('/api/room/leave', b); } catch (e) {} } clearTimeout(timer); sid = ''; window.agintsChatFit && window.agintsChatFit.off(); ui.hidden = true; joinEl.hidden = false; root.classList.remove('on'); note.textContent = msg ? T(msg) : ''; }
  $('[data-leave]').addEventListener('click', () => leave());
  addEventListener('pagehide', () => { if (sid) { try { navigator.sendBeacon('/api/room/leave', new Blob([JSON.stringify({ sid })], { type: 'application/json' })); } catch (e) {} } });

  /* ---------- report ---------- */
  const dlg = $('[data-report]');
  function buildReasons() { const box = $('[data-reasons]'); box.textContent = ''; Object.entries(REASONS).forEach(([k, v], i) => { const l = el('label', 'chx-reason'); const r = document.createElement('input'); r.type = 'radio'; r.name = 'rreason'; r.value = k; if (!i) r.checked = true; l.append(r, el('span', null, T(v))); box.append(l); }); }
  function openReport(m) { reportId = m.id; $('[data-repwho]').textContent = T('Message from {name}. A person will review it.').replace('{name}', m.name); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); }
  $('[data-repcancel]').addEventListener('click', () => dlg.close());
  $('[data-repform]').addEventListener('submit', async (e) => { e.preventDefault(); dlg.close(); const reason = (root.querySelector('input[name=rreason]:checked') || {}).value || 'other'; const r = await post('/api/room/report', { sid, id: reportId, reason }); sys(r.ok ? T('Thanks. Your report was sent.') : T(r.j.msg || 'Something went wrong. Please try again.'), 'tip'); });

  /* ---------- emoji and stickers ---------- */
  const EMOJI = '😀 😁 😂 🤣 😊 😍 🥰 😘 😎 🤩 🥳 😇 🙂 😉 😜 🤪 🤔 🤗 🤭 😴 😅 😬 🙃 😢 😭 😤 😡 🥺 😳 😱 🤯 🙄 😏 🥲 👍 👎 👋 🙏 👏 🙌 🤝 ✌️ 🤞 💪 👀 🫶 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 💯 🔥 ✨ ⭐ 🎉 🎶 🎮 ⚽ 🏏 📚 💻 ☕ 🍕 🍔 🍜 🌍 🌙 ☀️ 🌸 🐱 🐶 🦊 🐼 🦄'.split(' ');
  const emojiPanel = $('[data-emoji]'), emojiBtn = $('[data-emojibtn]'), stkPanel = $('[data-stickers]'), stkBtn = $('[data-stkbtn]');
  EMOJI.forEach((em) => { const b = el('button', null, em); b.type = 'button'; b.addEventListener('click', () => { const s = input.selectionStart ?? input.value.length; input.value = input.value.slice(0, s) + em + input.value.slice(input.selectionEnd ?? s); input.focus({ preventScroll: true }); input.selectionStart = input.selectionEnd = s + em.length; input.dispatchEvent(new Event('input')); }); emojiPanel.append(b); });
  const closeP = () => { emojiPanel.hidden = stkPanel.hidden = true; emojiBtn.setAttribute('aria-expanded', 'false'); stkBtn.setAttribute('aria-expanded', 'false'); };
  emojiBtn.addEventListener('click', () => { const o = emojiPanel.hidden; closeP(); emojiPanel.hidden = !o; emojiBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  stkBtn.addEventListener('click', () => { const o = stkPanel.hidden; closeP(); stkPanel.hidden = !o; stkBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  function buildStickers() { stkPanel.textContent = ''; STICKERS.forEach((n) => { const b = el('button'); b.type = 'button'; b.innerHTML = S.svg(n); b.setAttribute('aria-label', T(S.name(n))); b.title = T(S.name(n)); b.addEventListener('click', () => { closeP(); sendMsg({ sticker: n }); }); stkPanel.append(b); }); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeP(); closeM(); } });
})();
