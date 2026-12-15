// Private chats and groups for signed-in people (stage 3). Messages pass through our server so people who are
// offline still get them, and each one is deleted 24 hours after it was sent.
(() => {
  const T = (s) => (window.agintsT ? window.agintsT(s) : s);
  const lang = document.documentElement.lang || 'en';
  const L = (p) => (lang === 'en' ? p : '/' + lang + p);
  const S = window.agintsSticker || { svg: () => '', name: (n) => n };
  const el = (t, c, txt) => { const x = document.createElement(t); if (c) x.className = c; if (txt != null) x.textContent = txt; return x; };
  const hue = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) % 360; return h; };
  const avatar = (n, cls = '') => { const a = el('span', 'cm-av ' + cls, ((n || '?').trim()[0] || '?').toUpperCase()); a.style.setProperty('--h', hue(n || '?')); a.setAttribute('aria-hidden', 'true'); return a; };
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  function api(csrf, action, body = {}) {
    return fetch('/api/pc/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(Object.assign({ csrf }, body)) })
      .then(async (r) => ({ ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) })).catch(() => ({ ok: false, status: 0, j: {} }));
  }
  const sysText = (t) => {
    const m = /^(created|joined|left|owner|removed_user|renamed):(.*)$/s.exec(t || '');
    if (!m) return t;
    return fill(T({ created: '{name} created the group', joined: '{name} joined', left: '{name} left', owner: '{name} now runs the group', removed_user: '{name} was removed from the group', renamed: 'The group is now called {name}' }[m[1]]), { name: m[2] });
  };
  function copyBtns(root) {
    root.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
      const inp = root.querySelector(b.dataset.copy); if (!inp || !inp.value) return;
      try { await navigator.clipboard.writeText(inp.value); } catch (e) { inp.select(); try { document.execCommand('copy'); } catch (x) {} }
      const t = b.textContent; b.textContent = T('Copied'); setTimeout(() => { b.textContent = t; }, 1500);
    }));
  }
  // Nickname + 18+ step shared by the home page and invite pages.
  async function saveProfile(root, csrf, note) {
    const nick = root.querySelector('[data-nick]'), adult = root.querySelector('[data-adult]');
    if (!adult.checked) { note.textContent = T('Please confirm you are 18 or older.'); return null; }
    const r = await api(csrf, 'profile', { nick: nick.value.trim(), adult: true });
    if (!r.ok) { note.textContent = T(r.j.msg || 'Something went wrong. Please try again.'); return null; }
    return r.j;
  }

  /* ================= invite and message-me pages ================= */
  const gate = document.querySelector('[data-pcgate]');
  if (gate) {
    const csrf = gate.dataset.csrf, note = gate.querySelector('[data-note]'), go = gate.querySelector('[data-gatego]');
    go.addEventListener('click', async () => {
      go.disabled = true; note.textContent = T('Connecting…');
      if (gate.dataset.hasprofile !== '1') { const p = await saveProfile(gate, csrf, note); if (!p) { go.disabled = false; return; } gate.dataset.hasprofile = '1'; }
      const r = await api(csrf, gate.dataset.pcgate, { token: gate.dataset.token });
      if (!r.ok) { note.textContent = T(r.j.msg || 'Something went wrong. Please try again.'); go.disabled = false; return; }
      location.href = L('/chat/c/' + r.j.room);
    });
  }

  /* ================= home: your chats ================= */
  const home = document.querySelector('[data-pchome]');
  if (home) {
    const csrf = home.dataset.csrf, $ = (s) => home.querySelector(s);
    const setup = $('[data-setup]'), main = $('[data-main]'), list = $('[data-pclist]'), empty = $('[data-empty]');
    let timer = 0;
    const myNick = $('[data-mynick]'), myAv = $('[data-myav]');
    const showMe = (n) => { myNick.textContent = n; myAv.textContent = (n[0] || '?').toUpperCase(); myAv.style.setProperty('--h', hue(n)); };
    if (myNick.textContent) showMe(myNick.textContent);
    copyBtns(home);
    $('[data-savenick]').addEventListener('click', async () => {
      const p = await saveProfile(setup, csrf, setup.querySelector('[data-note]')); if (!p) return;
      showMe(p.nick); $('[data-mylink]').value = p.link; setup.hidden = true; main.hidden = false; load();
    });
    setup.querySelector('[data-nick]').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('[data-savenick]').click(); });
    const nf = $('[data-nickform]');
    $('[data-editnick]').addEventListener('click', () => { nf.hidden = !nf.hidden; if (!nf.hidden) { nf.querySelector('input').value = myNick.textContent; nf.querySelector('input').focus(); } });
    nf.addEventListener('submit', async (e) => {
      e.preventDefault(); const r = await api(csrf, 'profile', { nick: nf.querySelector('input').value.trim() });
      if (!r.ok) { alertNote(r.j.msg); return; } showMe(r.j.nick); nf.hidden = true;
    });
    const alertNote = (m) => { const n = $('[data-gnote]'); n.textContent = T(m || 'Something went wrong. Please try again.'); };
    $('[data-relink]').addEventListener('click', async (e) => {
      const r = await api(csrf, 'relink'); if (r.ok) { $('[data-mylink]').value = r.j.link; e.target.textContent = T('New link made. The old one no longer works.'); }
    });
    $('[data-newgroup]').addEventListener('submit', async (e) => {
      e.preventDefault();
      const emoji = (home.querySelector('input[name=gemoji]:checked') || {}).value || '💬';
      const r = await api(csrf, 'create', { title: $('[data-gname]').value.trim(), emoji });
      if (!r.ok) { alertNote(r.j.msg); return; }
      location.href = L('/chat/c/' + r.j.room + '#invite');
    });
    const when = (iso) => {
      const d = new Date(iso), now = new Date();
      try { return d.toDateString() === now.toDateString() ? d.toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString(lang, { weekday: 'short' }); } catch (e) { return ''; }
    };
    async function load() {
      clearTimeout(timer);
      const r = await api(csrf, 'list');
      if (r.ok) {
        const rooms = r.j.rooms || [];
        list.textContent = ''; empty.hidden = rooms.length > 0;
        let total = 0;
        rooms.forEach((c, i) => {
          total += c.unread;
          const li = el('li'); li.style.setProperty('--i', i);
          const a = el('a', 'pch-item' + (c.unread ? ' unread' : '')); a.href = L('/chat/c/' + c.id);
          const icon = c.kind === 'group' ? el('span', 'crm-emoji sm', c.emoji || '💬') : avatar(c.title);
          const mid = el('span', 'pch-t');
          const top = el('span', 'pch-top'); top.append(el('b', null, c.title || T('Someone')));
          if (c.kind === 'group') top.append(el('span', 'pch-tag', fill(T('{n} people'), { n: c.members })));
          let prev = T('No messages yet');
          if (c.last) {
            const body = c.last.kind === 'sys' ? sysText(c.last.text) : c.last.kind === 'sticker' ? '🙂 ' + T('Sticker') : c.last.text;
            prev = c.last.kind === 'sys' ? body : (c.last.mine ? T('You') + ': ' : c.kind === 'group' && c.last.name ? c.last.name + ': ' : '') + body;
          }
          mid.append(top, el('span', 'pch-prev', prev));
          const right = el('span', 'pch-r'); if (c.last) right.append(el('time', null, when(c.last.at)));
          if (c.unread) right.append(el('span', 'pch-badge', c.unread > 99 ? '99+' : String(c.unread)));
          a.append(icon, mid, right); li.append(a); list.append(li);
        });
        document.title = (total ? '(' + total + ') ' : '') + document.title.replace(/^\(\d+\+?\) /, '');
      } else if (r.status === 401) { location.reload(); return; }
      timer = setTimeout(load, document.hidden ? 20000 : 6000);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !main.hidden) load(); });
    if (home.dataset.hasprofile === '1') load();
  }

  /* ================= one conversation ================= */
  const root = document.querySelector('[data-pcconv]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const csrf = root.dataset.csrf, roomId = +root.dataset.pcconv, isGroup = root.dataset.kind === 'group';
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const log = $('[data-log]'), input = $('[data-input]'), send = $('[data-send]'), typingEl = $('[data-typing]'), typingText = $('[data-typingtext]'), mlist = $('[data-mlist]');
  const people = $('[data-people]'), peopleBtn = $('[data-peoplebtn]'), plist = $('[data-plist]'), blockedEl = $('[data-blocked]'), comp = $('[data-comp]');
  let me = root.dataset.me, lastId = 0, timer = 0, typingUntil = 0, members = [], info = {}, readUpTo = 0, unread = 0, STICKERS = [], REASONS = {}, reportId = 0, gone = false;
  const baseTitle = document.title;
  const call = (a, b = {}) => api(csrf, a, Object.assign({ room: roomId }, b));

  fetch('/api/chat/hello', { cache: 'no-store' }).then((r) => r.json()).then((j) => { STICKERS = j.stickers || []; REASONS = j.reasons || {}; buildStickers(); buildReasons(); }).catch(() => {});
  window.agintsChatFit && window.agintsChatFit.on($('[data-roomui]'), log);
  root.classList.add('on');
  if (!matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true });
  const dmAv = $('[data-dmav]'); if (dmAv) { const t = $('[data-title]').textContent; dmAv.textContent = (t[0] || '?').toUpperCase(); dmAv.style.setProperty('--h', hue(t)); }

  async function poll() {
    clearTimeout(timer); if (gone) return;
    const r = await call('poll', { after: lastId, typing: Date.now() < typingUntil });
    if (r.status === 410 || r.status === 404) { end(T(r.j.msg || 'This chat is no longer available.')); return; }
    if (r.status === 401 || r.status === 403) { end(T(r.j.msg || 'Please log in again.')); return; }
    if (r.ok) {
      info = r.j.info || {}; readUpTo = r.j.readUpTo || 0;
      const first = !lastId;
      (r.j.msgs || []).forEach(add);
      if (first && !log.children.length) sys(isGroup ? T('No messages in the last 24 hours. Say hi!') : T('Say hi! Messages disappear after 24 hours.'), 'tip');
      members = r.j.members || [];
      $('[data-title]').textContent = info.title || '';
      if (isGroup) {
        $('[data-gemoji]').textContent = info.emoji || '💬';
        const on = members.filter((m) => m.online).length;
        $('[data-sub]').textContent = fill(T('{n} people'), { n: members.length }) + ' · ' + fill(T('{n} online'), { n: on });
        $('[data-count]').textContent = members.length;
        root.querySelectorAll('[data-owneronly]').forEach((x) => { x.hidden = !info.owner; });
        const inv = $('[data-invite]'); if (info.invite && inv.value !== info.invite) inv.value = info.invite;
        $('[data-invnote]').hidden = !!info.owner;
        $('[data-share]').hidden = !info.owner;
        drawPeople();
      } else {
        const o = members.find((m) => !m.me);
        $('[data-sub]').textContent = o ? (o.online ? T('Online') : T('Private chat')) : T('Left the chat');
        $('[data-blocklabel]').textContent = info.blocked === 'me' ? T('Unblock') : T('Block');
        markSeen();
      }
      const bl = info.blocked;
      blockedEl.hidden = !bl; comp.hidden = !!bl;
      if (bl) blockedEl.textContent = bl === 'me' ? T('You blocked this person. Unblock them from the menu to write again.') : bl === 'them' ? T('You can’t reply to this chat.') : T('This person left the chat.');
      const ty = r.j.typing || [];
      typingEl.hidden = !ty.length;
      if (ty.length) typingText.textContent = isGroup ? (ty.length === 1 ? fill(T('{name} is typing…'), { name: ty[0] }) : fill(T('{n} people are typing…'), { n: ty.length })) : T('Typing…');
    }
    timer = setTimeout(poll, document.hidden ? 5000 : 1500);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { unread = 0; document.title = baseTitle; poll(); } });
  function end(msg) { gone = true; clearTimeout(timer); comp.hidden = true; blockedEl.hidden = false; blockedEl.textContent = msg; setTimeout(() => { location.href = L('/chat/me'); }, 2500); }

  /* ---------- rendering ---------- */
  const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 120;
  function sys(text, kind = '') { const stick = nearBottom(); log.append(el('li', 'chx-sys ' + kind, text)); if (stick) log.scrollTop = log.scrollHeight; }
  function time(iso) { try { const d = new Date(iso); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' }) : d.toLocaleString(lang, { weekday: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
  function withMentions(p, text) {
    const names = members.map((m) => m.name).filter(Boolean).sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!isGroup || !names.length) { p.textContent = text; return false; }
    const re = new RegExp('@(' + names.join('|') + ')(?![\\p{L}\\p{N}_])', 'giu'); let last = 0, m, mine = false;
    while ((m = re.exec(text))) { p.append(document.createTextNode(text.slice(last, m.index))); const isMe = m[1].toLowerCase() === me.toLowerCase(); p.append(el('b', 'crm-at' + (isMe ? ' me' : ''), '@' + m[1])); if (isMe) mine = true; last = m.index + m[0].length; }
    p.append(document.createTextNode(text.slice(last)));
    return mine;
  }
  function add(m) {
    if (m.id <= lastId) return; lastId = m.id;
    if (m.sys) { sys(sysText(m.text)); return; }
    const pend = m.me && log.querySelector('.crm-msg.pending'); if (pend) pend.remove();
    const stick = nearBottom() || m.me;
    const li = el('li', 'crm-msg' + (m.me ? ' mine' : '')); li.dataset.id = m.id;
    const body = el('div', 'crm-b'), head = el('div', 'crm-h');
    head.append(el('b', null, m.name), el('time', null, time(m.at)));
    const p = el('div', 'crm-txt'); let pinged = false;
    if (m.sticker) { p.innerHTML = S.svg(m.sticker); p.classList.add('stk'); } else pinged = withMentions(p, m.text);
    const acts = el('div', 'crm-acts');
    if (!m.me) {
      if (isGroup) { const rp = el('button', 'cm-a', T('Reply')); rp.type = 'button'; rp.addEventListener('click', () => mention(m.name)); acts.append(rp); }
      const rep = el('button', 'cm-a', T('Report')); rep.type = 'button'; rep.addEventListener('click', () => openReport(m)); acts.append(rep);
    }
    body.append(head, p, acts); li.append(avatar(m.name), body);
    if (pinged && !m.me) { li.classList.add('ping'); beep(); } else if (!m.me && lastId && document.hidden) beep();
    log.append(li); if (stick) log.scrollTop = log.scrollHeight;
    if (!m.me && document.hidden) { unread++; document.title = '(' + unread + ') ' + (pinged ? T('You were mentioned') : T('New message')) + ' · ' + baseTitle; }
  }
  function markSeen() {
    log.querySelectorAll('.crm-seen').forEach((x) => x.remove());
    const mine = [...log.querySelectorAll('.crm-msg.mine[data-id]')].filter((x) => +x.dataset.id <= readUpTo).pop();
    if (mine && mine === [...log.querySelectorAll('.crm-msg[data-id]')].filter((x) => x.classList.contains('mine')).pop()) mine.querySelector('.crm-b').append(el('span', 'crm-seen', '✓✓ ' + T('Seen')));
  }
  let ac = null, soundOk = false;
  addEventListener('pointerdown', () => { soundOk = true; }, { once: true });
  function beep() { if (!soundOk) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1175, t + .08); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.08, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .24); } catch (e) {} }

  function drawPeople() {
    plist.textContent = '';
    members.forEach((m) => {
      const li = el('li'); const av = avatar(m.name); if (m.online) av.classList.add('on'); li.append(av, el('span', null, m.name));
      if (m.owner) li.append(el('em', 'pcc-own', T('Owner')));
      if (m.me) li.append(el('em', null, T('you')));
      else {
        const b = el('button', 'cm-a', '@'); b.type = 'button'; b.title = T('Mention'); b.addEventListener('click', () => mention(m.name)); li.append(b);
        if (info.owner && !m.owner) { const x = el('button', 'cm-a cm-adm', T('Remove')); x.type = 'button'; x.addEventListener('click', () => ask(T('Remove {name}?').replace('{name}', m.name), T('They will leave the group and can’t join again with the invite link.'), T('Remove'), async () => { const r = await call('remove', { user: m.id }); if (r.ok) poll(); })); li.append(x); }
      }
      plist.append(li);
    });
  }

  /* ---------- sending ---------- */
  async function sendMsg(payload) {
    if (gone) return;
    const li = el('li', 'crm-msg mine pending'); li.append(avatar(me)); const b = el('div', 'crm-b'); const p = el('div', 'crm-txt');
    if (payload.sticker) { p.innerHTML = S.svg(payload.sticker); p.classList.add('stk'); } else p.textContent = payload.text;
    b.append(el('div', 'crm-h', me), p); li.append(b); log.append(li); log.scrollTop = log.scrollHeight;
    const r = await call('send', payload);
    if (!r.ok) { li.classList.remove('pending'); li.classList.add('fail'); b.append(el('span', 'chx-fail', T(r.j.msg || 'Not sent. Please try again.'))); if (r.status === 410) end(T(r.j.msg)); return; }
    poll();
  }
  function sendText() { const t = input.value.trim(); if (!t) return; input.value = ''; autosize(); send.disabled = true; typingUntil = 0; closeM(); sendMsg({ text: t }); }
  send.addEventListener('click', sendText);
  send.addEventListener('pointerdown', (e) => e.preventDefault());
  input.addEventListener('keydown', (e) => {
    if (!mlist.hidden && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(e.key)) { mKey(e); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); sendText(); }
  });
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); typingUntil = Date.now() + 3000; autosize(); if (isGroup) mFind(); });
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(140, input.scrollHeight) + 'px'; }

  /* ---------- @mentions (groups) ---------- */
  let mItems = [], mSel = 0;
  function mention(n) { const v = input.value; input.value = (v && !/\s$/.test(v) ? v + ' ' : v) + '@' + n + ' '; input.focus({ preventScroll: true }); input.dispatchEvent(new Event('input')); closeM(); if (people) { people.hidden = true; peopleBtn.setAttribute('aria-expanded', 'false'); } }
  function mFind() {
    const before = input.value.slice(0, input.selectionStart), m = /@([\p{L}\p{N}_.\-]*)$/u.exec(before);
    if (!m) { closeM(); return; }
    const q = m[1].toLowerCase(); mItems = members.filter((x) => !x.me && x.name.toLowerCase().startsWith(q)).map((x) => x.name).slice(0, 6);
    if (!mItems.length) { closeM(); return; }
    mSel = 0; drawM();
  }
  function drawM() { mlist.textContent = ''; mItems.forEach((n, i) => { const li = el('li'); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === mSel ? 'true' : 'false'); li.append(avatar(n), el('span', null, n)); li.addEventListener('mousedown', (e) => { e.preventDefault(); pick(n); }); mlist.append(li); }); mlist.hidden = false; }
  function pick(n) { const pos = input.selectionStart, before = input.value.slice(0, pos).replace(/@[\p{L}\p{N}_.\-]*$/u, '@' + n + ' '); input.value = before + input.value.slice(pos); input.selectionStart = input.selectionEnd = before.length; closeM(); input.focus({ preventScroll: true }); }
  function mKey(e) { e.preventDefault(); if (e.key === 'Escape') closeM(); else if (e.key === 'ArrowDown') { mSel = (mSel + 1) % mItems.length; drawM(); } else if (e.key === 'ArrowUp') { mSel = (mSel - 1 + mItems.length) % mItems.length; drawM(); } else pick(mItems[mSel]); }
  function closeM() { mlist.hidden = true; mItems = []; }

  /* ---------- people panel, invite ---------- */
  if (people) {
    const openPeople = (o) => { people.hidden = !o; peopleBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    peopleBtn.addEventListener('click', () => openPeople(people.hidden));
    if (matchMedia('(min-width: 1000px)').matches) openPeople(true);
    $('[data-invbox]').hidden = false;
    copyBtns(root);
    $('[data-reinvite]').addEventListener('click', () => ask(T('Make a new invite link?'), T('The old link stops working. People already in the group stay.'), T('Make a new link'), async () => { const r = await call('invite'); if (r.ok) { $('[data-invite]').value = r.j.invite; info.invite = r.j.invite; } }));
    const shareBtn = $('[data-share]');
    shareBtn.addEventListener('click', async () => { const u = $('[data-invite]').value; if (!u) return; if (navigator.share) { try { await navigator.share({ title: info.title, text: fill(T('Join my group “{name}” on Agints'), { name: info.title }), url: u }); } catch (e) {} } else { try { await navigator.clipboard.writeText(u); shareBtn.textContent = T('Copied'); } catch (e) {} } });
    if (location.hash === '#invite') { openPeople(true); setTimeout(() => sys(T('Your group is ready. Copy the invite link and send it to the people you want in it.'), 'tip'), 600); }
  }

  /* ---------- menu ---------- */
  const menu = $('[data-menu]'), menuBtn = $('[data-menubtn]');
  menuBtn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; menuBtn.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true'); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });
  menu.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return; menu.hidden = true;
    const a = b.dataset.act;
    if (a === 'invite') { if (people) { people.hidden = false; peopleBtn.setAttribute('aria-expanded', 'true'); const i = $('[data-invite]'); if (i.value) { i.focus(); i.select(); } } }
    else if (a === 'leave') ask(isGroup ? T('Leave this group?') : T('Delete this chat?'), isGroup ? (info.owner ? T('Someone else in the group will take it over.') : T('You can join again later if you still have the invite link.')) : T('It disappears from your chats. The other person can still see their copy until the messages expire.'), isGroup ? T('Leave') : T('Delete'), async () => { const r = await call('leave'); if (r.ok) location.href = L('/chat/me'); });
    else if (a === 'delete') ask(T('Delete this group for everyone?'), T('All its messages are deleted and the invite link stops working. This can’t be undone.'), T('Delete group'), async () => { const r = await call('delete'); if (r.ok) location.href = L('/chat/me'); });
    else if (a === 'block') { const un = info.blocked === 'me'; ask(un ? T('Unblock this person?') : T('Block this person?'), un ? T('You will be able to message each other again.') : T('They won’t be able to message you, and you won’t see new messages from them.'), un ? T('Unblock') : T('Block'), async () => { await call(un ? 'unblock' : 'block'); poll(); }); }
    else if (a === 'rename') {
      const box = el('div', 'pcc-rename'); const inp = el('input'); inp.type = 'text'; inp.maxLength = 40; inp.value = info.title || ''; inp.setAttribute('aria-label', T('Group name')); box.append(inp);
      ask(T('Rename group'), '', T('Save'), async () => { const r = await call('rename', { title: inp.value.trim(), emoji: info.emoji }); if (!r.ok) sys(T(r.j.msg || 'Something went wrong. Please try again.'), 'tip'); poll(); }, box);
      setTimeout(() => inp.focus(), 50);
    }
  });
  const cdlg = $('[data-confirm]'); let cfn = null;
  function ask(title, text, yes, fn, extra) { $('[data-ctitle]').textContent = title; $('[data-ctext]').textContent = text; $('[data-ctext]').hidden = !text; $('[data-cyes]').textContent = yes; const x = $('[data-cextra]'); x.textContent = ''; if (extra) x.append(extra); cfn = fn; cdlg.showModal ? cdlg.showModal() : cdlg.setAttribute('open', ''); }
  $('[data-cno]').addEventListener('click', () => cdlg.close());
  cdlg.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); cdlg.close(); if (cfn) cfn(); cfn = null; });

  /* ---------- report ---------- */
  const dlg = $('[data-report]');
  function buildReasons() { const box = $('[data-reasons]'); box.textContent = ''; Object.entries(REASONS).forEach(([k, v], i) => { const l = el('label', 'chx-reason'); const r = document.createElement('input'); r.type = 'radio'; r.name = 'preason'; r.value = k; if (!i) r.checked = true; l.append(r, el('span', null, T(v))); box.append(l); }); }
  function openReport(m) { reportId = m.id; $('[data-repwho]').textContent = fill(T('Message from {name}. A person will review it.'), { name: m.name }); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); }
  $('[data-repcancel]').addEventListener('click', () => dlg.close());
  $('[data-repform]').addEventListener('submit', async (e) => { e.preventDefault(); dlg.close(); const reason = (root.querySelector('input[name=preason]:checked') || {}).value || 'other'; const r = await call('report', { id: reportId, reason }); sys(r.ok ? T('Thanks. Your report was sent.') : T(r.j.msg || 'Something went wrong. Please try again.'), 'tip'); });

  /* ---------- emoji and stickers ---------- */
  const EMOJI = '😀 😁 😂 🤣 😊 😍 🥰 😘 😎 🤩 🥳 😇 🙂 😉 😜 🤪 🤔 🤗 🤭 😴 😅 😬 🙃 😢 😭 😤 😡 🥺 😳 😱 🤯 🙄 😏 🥲 👍 👎 👋 🙏 👏 🙌 🤝 ✌️ 🤞 💪 👀 🫶 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 💯 🔥 ✨ ⭐ 🎉 🎶 🎮 ⚽ 🏏 📚 💻 ☕ 🍕 🍔 🍜 🌍 🌙 ☀️ 🌸 🐱 🐶 🦊 🐼 🦄'.split(' ');
  const emojiPanel = $('[data-emoji]'), emojiBtn = $('[data-emojibtn]'), stkPanel = $('[data-stickers]'), stkBtn = $('[data-stkbtn]');
  EMOJI.forEach((em) => { const b = el('button', null, em); b.type = 'button'; b.addEventListener('click', () => { const s = input.selectionStart ?? input.value.length; input.value = input.value.slice(0, s) + em + input.value.slice(input.selectionEnd ?? s); input.focus({ preventScroll: true }); input.selectionStart = input.selectionEnd = s + em.length; input.dispatchEvent(new Event('input')); }); emojiPanel.append(b); });
  const closeP = () => { emojiPanel.hidden = stkPanel.hidden = true; emojiBtn.setAttribute('aria-expanded', 'false'); stkBtn.setAttribute('aria-expanded', 'false'); };
  emojiBtn.addEventListener('click', () => { const o = emojiPanel.hidden; closeP(); emojiPanel.hidden = !o; emojiBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  stkBtn.addEventListener('click', () => { const o = stkPanel.hidden; closeP(); stkPanel.hidden = !o; stkBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  function buildStickers() { stkPanel.textContent = ''; STICKERS.forEach((n) => { const b = el('button'); b.type = 'button'; b.innerHTML = S.svg(n); b.setAttribute('aria-label', T(S.name(n))); b.title = T(S.name(n)); b.addEventListener('click', () => { closeP(); sendMsg({ sticker: n }); }); stkPanel.append(b); }); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeP(); closeM(); } });
  store.get('x');
  poll();
})();
