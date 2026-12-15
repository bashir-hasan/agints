// Comments under tools and blog posts: load, sort (Top / Latest), show 5 at a time, reply to anyone, like, report,
// and live checks while you type (kind words, no links or spam, no shouting, no repeats). Admins can pin from here.
(() => {
  const box = document.querySelector('[data-comments]'); if (!box) return;
  const page = box.dataset.comments, lang = document.documentElement.lang || 'en';
  const T = (s) => (window.agintsT ? window.agintsT(s) : s);
  const $ = (s, r = box) => r.querySelector(s);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const form = $('[data-cm-form]'), list = $('[data-cm-list]'), more = $('[data-cm-more]'), countEl = $('[data-cm-count]');
  const ta = $('[data-cm-text]'), nameIn = $('[data-cm-name]'), nameBox = $('[data-cm-namebox]'), meAv = $('[data-cm-me]'), note = $('[data-cm-note]'), lenEl = $('[data-cm-len]'), post = $('[data-cm-post]');
  const replying = $('[data-cm-replying]'), rtext = $('[data-cm-rtext]'), formHome = form.parentNode, formNext = form.nextSibling;
  let serverBad = ''; // the word list stays on the server; it tells us when a comment needs rephrasing
  const PER = 5;
  let data = [], token = '', me = null, admin = null, max = 600, sort = store.get('agints.cmsort') === 'new' ? 'new' : 'top', shown = PER, parent = 0, loaded = false, busy = false;
  const openReplies = new Set();

  /* ---------- checks (the server runs the same ones) ---------- */
  const SPAM = ['click here', 'free money', 'casino', 'bet now', 'betting', 'crypto signal', 'whatsapp me', 'dm me', 'telegram me', 'earn $', 'make money', 'work from home', 'loan offer', 'viagra', 'porn', 'xxx', 'onlyfans', 'promo code', 'buy followers', 'seo service'];
  const LINK = /https?:\/\/|www\.|\b[\w-]{2,}\.(com|net|org|xyz|io|ru|top|info|biz|site|online|shop|click|link|live|me|co|tk|ml|cn|in|bd|pk|win|vip|app|store|club)\b|t\.me\/|wa\.me\/|[\w.+-]+@[\w-]+\.\w{2,}/iu;
  function check(t) {
    const low = t.toLowerCase(), f = {};
    f.spam = LINK.test(t) || SPAM.some((s) => low.includes(s));
    f.bad = serverBad !== '' && t === serverBad;
    const letters = t.replace(/[^\p{Lu}\p{Ll}]/gu, ''), up = t.replace(/[^\p{Lu}]/gu, '');
    f.caps = letters.length > 12 && up.length / letters.length > .6;
    f.repeat = /(.)\1{5,}/u.test(t) || /(\b\w+\b)(?:\W+\1\b){2,}/iu.test(t);
    return f;
  }
  function onType() {
    const t = ta.value, f = check(t), n = t.length;
    lenEl.textContent = n + '/' + max; lenEl.classList.toggle('over', n > max);
    box.querySelectorAll('[data-chk]').forEach((c) => { const bad = !!f[c.dataset.chk]; c.classList.toggle('bad', bad); c.classList.toggle('ok', !bad && n > 0); });
    const blocked = f.spam || f.bad || f.caps || f.repeat;
    post.disabled = busy || blocked || n < 3 || n > max;
    if (blocked) say(T('This can’t be posted yet. Fix the part marked in red, then try again.'), 'bad');
    else if (note.dataset.kind === 'bad') say('');
    return !blocked;
  }
  function say(t, kind = '') { note.textContent = t; note.dataset.kind = kind; }

  /* ---------- helpers ---------- */
  const hue = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) % 360; return h; };
  const ini = (s) => (s.trim()[0] || '?').toUpperCase();
  function ago(iso) {
    const d = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    try {
      const r = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
      if (d < 60) return r.format(0, 'second'); if (d < 3600) return r.format(-Math.floor(d / 60), 'minute'); if (d < 86400) return r.format(-Math.floor(d / 3600), 'hour');
      if (d < 2592000) return r.format(-Math.floor(d / 86400), 'day'); return new Date(iso).toLocaleDateString(lang, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) { return new Date(iso).toLocaleDateString(); }
  }
  const el = (tag, cls, txt) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; };
  const api = (url, body) => fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) } : { credentials: 'same-origin', cache: 'no-store' }).then(async (r) => ({ ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) }));
  const heart = '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.4-9.3C1.2 8.2 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.8 3.7 4.4 7.2C19.5 16.4 12 21 12 21z"/></svg>';

  /* ---------- render ---------- */
  function item(c, isReply) {
    const li = el('li', 'cm-item' + (isReply ? ' cm-reply' : '') + (c.pinned ? ' pinned' : '')); li.dataset.id = c.id;
    const av = el('span', 'cm-av', ini(c.name)); av.style.setProperty('--h', hue(c.name)); av.setAttribute('aria-hidden', 'true');
    const body = el('div', 'cm-ibody'), head = el('div', 'cm-ihead');
    head.append(el('b', null, c.name));
    if (c.badge === 'team') head.append(el('span', 'cm-badge', T('Agints team')));
    if (c.pinned) head.append(el('span', 'cm-pin', '📌 ' + T('Pinned')));
    const tm = el('time', 'cm-when', ago(c.at)); tm.dateTime = c.at; tm.title = new Date(c.at).toLocaleString(lang); head.append(tm);
    const p = el('p', 'cm-txt');
    if (c.to) p.append(el('span', 'cm-to', '@' + c.to + ' '));
    p.append(document.createTextNode(c.text));
    const acts = el('div', 'cm-acts');
    const like = el('button', 'cm-like'); like.type = 'button'; like.innerHTML = heart; like.append(el('span', null, c.likes ? String(c.likes) : ''));
    like.setAttribute('aria-pressed', c.liked ? 'true' : 'false'); like.setAttribute('aria-label', T('Like'));
    like.addEventListener('click', async () => {
      like.disabled = true; const r = await api('/api/comments/like', { id: c.id }); like.disabled = false;
      if (r.ok && r.j.ok) { c.liked = r.j.liked; c.likes = r.j.likes; like.setAttribute('aria-pressed', c.liked ? 'true' : 'false'); like.lastChild.textContent = c.likes ? String(c.likes) : ''; like.classList.remove('pop'); void like.offsetWidth; like.classList.add('pop'); }
    });
    const rep = el('button', 'cm-a', T('Reply')); rep.type = 'button'; rep.addEventListener('click', () => replyTo(c, li));
    const rpt = el('button', 'cm-a', T('Report')); rpt.type = 'button';
    rpt.addEventListener('click', async () => { if (rpt.disabled) return; rpt.disabled = true; const r = await api('/api/comments/report', { id: c.id }); rpt.textContent = r.ok ? T('Reported. Thank you.') : T('Report'); if (!r.ok) rpt.disabled = false; });
    acts.append(like, rep, rpt);
    if (admin && !isReply) {
      const pin = el('button', 'cm-a cm-adm', c.pinned ? T('Unpin') : T('Pin')); pin.type = 'button';
      pin.addEventListener('click', async () => { const r = await api('/api/comments/pin', { id: c.id, on: !c.pinned, csrf: admin }); if (r.ok) { c.pinned = r.j.pinned; render(); } });
      acts.append(pin);
    }
    body.append(head, p, acts); li.append(av, body);
    return li;
  }
  function ordered() {
    const tops = data.filter((c) => !c.parent);
    tops.sort((a, b) => (b.pinned - a.pinned) || (sort === 'top' ? (b.likes - a.likes) || (b.id - a.id) : b.id - a.id));
    return tops;
  }
  function render(focusId) {
    const formInList = list.contains(form);
    if (formInList) { formHome.insertBefore(form, formNext); }
    list.textContent = '';
    const tops = ordered(), kids = {};
    data.filter((c) => c.parent).forEach((c) => { (kids[c.parent] = kids[c.parent] || []).push(c); });
    tops.slice(0, shown).forEach((c, i) => {
      const li = item(c, false); li.style.setProperty('--i', Math.min(i, 8)); list.append(li);
      const rs = (kids[c.id] || []).sort((a, b) => a.id - b.id);
      if (rs.length) {
        const ol = el('ol', 'cm-replies'); const open = openReplies.has(c.id) || rs.length <= 2;
        (open ? rs : rs.slice(0, 2)).forEach((r) => ol.append(item(r, true)));
        li.querySelector('.cm-ibody').append(ol);
        if (!open) { const b = el('button', 'cm-a cm-morer', T('View {n} more replies').replace('{n}', rs.length - 2)); b.type = 'button'; b.addEventListener('click', () => { openReplies.add(c.id); render(); }); li.querySelector('.cm-ibody').append(b); }
      }
    });
    if (!tops.length) list.append(el('li', 'cm-empty', T('No comments yet. Be the first to share a tip or a question.')));
    const left = tops.length - shown;
    more.hidden = left <= 0;
    if (left > 0) more.textContent = T('Show more comments') + ' (' + left + ')';
    countEl.textContent = data.length ? String(data.length) : '';
    if (parent) { const host = list.querySelector('[data-id="' + parent + '"]'); if (host) host.after(form); else cancelReply(); }
    if (focusId) { const n = list.querySelector('[data-id="' + focusId + '"]'); if (n) { n.classList.add('new'); n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
  }
  function replyTo(c, li) {
    parent = c.id; rtext.textContent = T('Replying to {name}').replace('{name}', c.name); replying.hidden = false;
    li.after(form); form.classList.add('inreply'); ta.focus();
  }
  function cancelReply() { parent = 0; replying.hidden = true; form.classList.remove('inreply'); formHome.insertBefore(form, formNext); }
  $('[data-cm-cancel]').addEventListener('click', cancelReply);

  /* ---------- load and post ---------- */
  async function load() {
    if (loaded) return; loaded = true;
    const r = await api('/api/comments?page=' + encodeURIComponent(page));
    if (!r.ok) { box.hidden = true; return; }
    data = r.j.comments || []; token = r.j.token; me = r.j.me; admin = r.j.admin || null; max = r.j.max || 600;
    if (me) { nameBox.hidden = true; meAv.textContent = ini(me.name); meAv.style.setProperty('--h', hue(me.name)); }
    else { nameIn.value = store.get('agints.cmname') || ''; if (nameIn.value) { meAv.textContent = ini(nameIn.value); meAv.style.setProperty('--h', hue(nameIn.value)); } }
    render(); onType();
  }
  nameIn.addEventListener('input', () => { const v = nameIn.value.trim(); meAv.textContent = v ? ini(v) : '?'; meAv.style.setProperty('--h', hue(v || '?')); });
  ta.addEventListener('input', onType);
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (busy || !onType()) return;
    if (me && me.demo) { say(T('Comments are turned off in demo accounts.'), 'bad'); return; }
    const name = me ? me.name : nameIn.value.trim();
    if (!me && name.length < 2) { say(T('Please add your name.'), 'bad'); nameIn.focus(); return; }
    busy = true; post.disabled = true; say(T('Posting…'));
    const r = await api('/api/comments', { page, text: ta.value, name, parent, token, website: $('[data-cm-hp]').value });
    busy = false;
    if (r.ok && r.j.ok) {
      if (!me) store.set('agints.cmname', name);
      ta.value = '';
      if (r.j.status === 'live' && r.j.comment) {
        data.unshift(r.j.comment); if (r.j.comment.parent) openReplies.add(r.j.comment.parent);
        const id = r.j.comment.id; cancelReply(); if (sort === 'top' && !r.j.comment.parent) { sort = 'new'; syncSort(); } render(id); say(T('Posted. Thanks for helping others!'), 'ok');
      } else { cancelReply(); say(T('Thanks! Your comment will appear after a quick review.'), 'ok'); }
      onType();
    } else {
      if (r.j.error === 'bad') { serverBad = ta.value; onType(); }
      say(T(r.j.msg || 'Something went wrong. Please try again.'), 'bad'); post.disabled = r.j.error === 'bad';
    }
  });
  more.addEventListener('click', () => { shown += PER; render(); });
  const syncSort = () => box.querySelectorAll('[data-sort]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sort === sort ? 'true' : 'false'));
  box.querySelectorAll('[data-sort]').forEach((b) => b.addEventListener('click', () => { sort = b.dataset.sort; store.set('agints.cmsort', sort); shown = PER; syncSort(); render(); }));
  syncSort();
  // Load when the section comes near the screen, or straight away if the page was opened at #comments.
  if (location.hash === '#comments' || !('IntersectionObserver' in window)) load();
  else { const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '600px' }); io.observe(box); }
  setInterval(() => box.querySelectorAll('time.cm-when').forEach((t) => { t.textContent = ago(t.dateTime); }), 60000);
})();
