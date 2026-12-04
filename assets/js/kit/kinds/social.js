// Social media helpers. Text never leaves the page.
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 0) => (!isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const pct = (n, d = 2) => fmt(n, d) + '%';
const N = (v) => { const n = Number(v); return isFinite(n) ? n : NaN; };
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(LANG, { granularity: 'grapheme' }) : null;
const graphemes = (s) => seg ? [...seg.segment(s)].length : [...s].length;
const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*|[\u{1F1E6}-\u{1F1FF}]{2}|[\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu;
const URLRE = /https?:\/\/[^\s]+/g;
// X counts each link as 23 and most emoji, CJK and other wide characters as 2.
const xLen = (s) => { let n = 0; const t = s.replace(URLRE, () => { n += 23; return ''; }); for (const ch of (seg ? [...seg.segment(t)].map(x => x.segment) : [...t])) { const c = ch.codePointAt(0); n += (c <= 0x10FF || (c >= 0x2000 && c <= 0x200D) || (c >= 0x2010 && c <= 0x201F) || (c >= 0x2032 && c <= 0x2037)) ? 1 : 2; } return n; };
const ytId = (s) => { s = String(s || '').trim(); const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/|\/v\/)([A-Za-z0-9_-]{11})/); if (m) return m[1]; return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : ''; };
const secs = (s) => { s = String(s || '').trim(); if (!s) return 0; if (/^\d+$/.test(s)) return +s; const m = s.match(/^(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s)?$/i); if (m && (m[1] || m[2] || m[3])) return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); const p = s.split(':').map(Number); if (p.some(isNaN) || p.length > 3) return NaN; return p.reduce((a, b) => a * 60 + b, 0); };
const clock = (t) => { const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60, two = (x) => String(x).padStart(2, '0'); return h ? h + ':' + two(m) + ':' + two(s) : m + ':' + two(s); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const SIZES = [
  ['instagram', 'Instagram', 'Square post', '1080 × 1080', '1:1'], ['instagram', 'Instagram', 'Portrait post', '1080 × 1350', '4:5'], ['instagram', 'Instagram', 'Landscape post', '1080 × 566', '1.91:1'], ['instagram', 'Instagram', 'Story and reel', '1080 × 1920', '9:16'], ['instagram', 'Instagram', 'Profile picture', '320 × 320', '1:1'],
  ['facebook', 'Facebook', 'Feed post', '1080 × 1350', '4:5'], ['facebook', 'Facebook', 'Link share', '1200 × 630', '1.91:1'], ['facebook', 'Facebook', 'Story and reel', '1080 × 1920', '9:16'], ['facebook', 'Facebook', 'Page cover', '851 × 315', '2.7:1'], ['facebook', 'Facebook', 'Event cover', '1920 × 1005', '1.91:1'], ['facebook', 'Facebook', 'Profile picture', '320 × 320', '1:1'],
  ['x', 'X / Twitter', 'Post picture', '1600 × 900', '16:9'], ['x', 'X / Twitter', 'Square post picture', '1080 × 1080', '1:1'], ['x', 'X / Twitter', 'Header', '1500 × 500', '3:1'], ['x', 'X / Twitter', 'Profile picture', '400 × 400', '1:1'],
  ['linkedin', 'LinkedIn', 'Post picture', '1200 × 627', '1.91:1'], ['linkedin', 'LinkedIn', 'Square post', '1080 × 1080', '1:1'], ['linkedin', 'LinkedIn', 'Personal cover', '1584 × 396', '4:1'], ['linkedin', 'LinkedIn', 'Company cover', '1128 × 191', '5.9:1'], ['linkedin', 'LinkedIn', 'Profile picture', '400 × 400', '1:1'],
  ['youtube', 'YouTube', 'Video', '1920 × 1080', '16:9'], ['youtube', 'YouTube', 'Thumbnail', '1280 × 720', '16:9'], ['youtube', 'YouTube', 'Shorts', '1080 × 1920', '9:16'], ['youtube', 'YouTube', 'Channel banner', '2560 × 1440', '16:9'], ['youtube', 'YouTube', 'Profile picture', '800 × 800', '1:1'],
  ['tiktok', 'TikTok', 'Video', '1080 × 1920', '9:16'], ['tiktok', 'TikTok', 'Profile picture', '200 × 200', '1:1'],
  ['pinterest', 'Pinterest', 'Standard pin', '1000 × 1500', '2:3'], ['pinterest', 'Pinterest', 'Square pin', '1000 × 1000', '1:1'], ['pinterest', 'Pinterest', 'Profile picture', '165 × 165', '1:1'],
];

export default {
  limits(s, _, T) {
    const len = graphemes(s);
    const rows = [['X / Twitter', 280, xLen(s)], ['Bluesky', 300, len], ['Threads', 500, len], ['Mastodon', 500, len], ['Pinterest ' + T('description'), 500, len], ['Instagram ' + T('caption'), 2200, len], ['TikTok ' + T('caption'), 4000, len], ['LinkedIn ' + T('post'), 3000, len], ['Facebook ' + T('post'), 63206, len], ['YouTube ' + T('title'), 100, len], ['YouTube ' + T('description'), 5000, len]];
    return { table: { head: [T('Where'), T('Used'), T('Limit'), T('Left'), ''], rows: rows.map(([n, max, used]) => [n, fmt(used), fmt(max), fmt(max - used), used <= max ? '✓' : '✗ ' + fmt(used - max) + ' ' + T('too many')]) }, note: T('X counts every link as 23 characters, and emoji and many non-Latin characters as 2.') };
  },
  thread(s, o, T) {
    const text = s.trim().replace(/[ \t]+/g, ' '); if (!text) return { list: [] };
    const lim = Number(o.limit) || 280, count = (x) => lim === 280 ? xLen(x) : graphemes(x);
    let parts = [], total = 1;
    for (let pass = 0; pass < 4; pass++) { // the numbering takes room, so split again once the count is known
      const tag = o.num === 'none' ? 0 : (o.num === 'dot' ? String(total).length + 2 : String(total).length * 2 + 2), room = lim - tag;
      parts = []; let cur = '';
      for (const w of text.split(/(\s+)/)) {
        if (count(cur + w) <= room) { cur += w; continue; }
        if (cur.trim()) parts.push(cur.trim());
        cur = w.trim();
        while (count(cur) > room) { let cut = room; while (cut > 1 && count(cur.slice(0, cut)) > room) cut--; parts.push(cur.slice(0, cut)); cur = cur.slice(cut); }
      }
      if (cur.trim()) parts.push(cur.trim());
      if (parts.length === total) break; total = parts.length;
    }
    const n = parts.length;
    return { list: parts.map((p, i) => { const k = o.num === 'none' ? '' : o.num === 'dot' ? (i + 1) + '.' : (i + 1) + '/' + n; const v = !k ? p : o.where === 'start' ? k + ' ' + p : p + ' ' + k; return [T('Post') + ' ' + (i + 1) + ' · ' + count(v) + '/' + lim, v]; }) };
  },
  breaks(s) {
    // A blank line becomes a line holding an invisible braille blank, which Instagram keeps.
    return s.replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).map(l => l === '' ? '\u2800' : l).join('\n').replace(/^(\u2800\n)+|(\n\u2800)+$/g, '');
  },
  hashtags(s, o) {
    const seen = new Set(), out = [], max = Math.max(1, Math.min(200, N(o.max) || 30));
    for (let p of s.split(/[\n,;]+|(?<=\S)\s+(?=#)/)) {
      p = p.replace(/^#+/, '').replace(/[^\p{L}\p{M}\p{N}_\s]/gu, ' ').trim(); if (!p) continue;
      const words = p.split(/\s+/);
      const tag = o.style === 'lower' ? words.join('').toLowerCase() : o.style === 'keep' ? words.join('') : words.map(w => w[0].toLocaleUpperCase(LANG) + w.slice(1)).join('');
      const key = tag.toLowerCase(); if (seen.has(key)) continue; seen.add(key); out.push('#' + tag);
      if (out.length >= max) break;
    }
    return out.join(o.sep === 'line' ? '\n' : ' ');
  },
  tagcount(s, _, T) {
    const tags = (s.match(/(?:^|[^\p{L}\p{N}_&])#([\p{L}\p{M}\p{N}_]+)/gu) || []).map(x => x.replace(/^[^#]*#/, '').toLowerCase());
    const ments = (s.match(/(?:^|[^\p{L}\p{N}_.])@([A-Za-z0-9_.]+)/gu) || []);
    const c = {}; tags.forEach(t => c[t] = (c[t] || 0) + 1); const dup = Object.entries(c).filter(([, n]) => n > 1).map(([t, n]) => '#' + t + ' ×' + n);
    return { stats: [[T('Hashtags'), tags.length], [T('Different hashtags'), Object.keys(c).length], [T('Mentions'), ments.length], [T('Characters'), fmt(graphemes(s))]], note: dup.length ? T('Repeated') + ': ' + dup.join(', ') : '' };
  },
  noemoji(s) { return s.replace(EMOJI, '').replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+$/gm, '').replace(/^[ \t]+/gm, ''); },
  chapters(s, _, T) {
    const items = [];
    for (const line of s.split('\n')) {
      const m = line.match(/^\s*[-–•*]?\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–—:|]?\s*(.*)$/) || line.match(/^\s*(.*?)\s*[-–—|]?\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*$/);
      if (!m) continue;
      const [time, title] = /\d:\d{2}$/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
      items.push({ t: secs(time), title: title.trim() || T('Untitled') });
    }
    if (!items.length) return { pre: T('Paste lines like: 0:00 Intro'), text: '' };
    items.sort((a, b) => a.t - b.t);
    const probs = [];
    if (items[0].t !== 0) probs.push(T('The first chapter must start at 0:00.'));
    if (items.length < 3) probs.push(T('YouTube needs at least 3 chapters.'));
    items.forEach((it, i) => { if (i && it.t - items[i - 1].t < 10) probs.push(T('Each chapter must be at least 10 seconds long') + ': ' + clock(items[i - 1].t) + ' → ' + clock(it.t)); });
    const list = items.map(it => clock(it.t) + ' ' + it.title).join('\n');
    return { pre: list, text: list, note: probs.length ? '✗ ' + probs.join(' ') : '✓ ' + T('These timestamps follow YouTube\'s chapter rules. Paste them into the video description.') };
  },
  yttags(s, _, T) {
    const tags = s.split(/[,\n]+/).map(t => t.trim()).filter(Boolean);
    const used = tags.reduce((a, t) => a + t.length + (/\s/.test(t) ? 2 : 0), 0) + Math.max(0, tags.length - 1);
    return { stats: [[T('Tags'), tags.length], [T('Characters used'), used + ' / 500'], [T('Left'), 500 - used]], note: used > 500 ? T('Too long: remove some tags.') : T('YouTube counts the commas, and adds 2 for each tag that has a space in it.') };
  },
  embed(_, o, T) {
    const id = ytId(o.url); if (!id) return { error: T('Paste a YouTube link or an 11-character video ID.') };
    const start = secs(o.start), q = []; if (start > 0) q.push('start=' + start); if (!o.controls) q.push('controls=0');
    const src = 'https://www.youtube' + (o.nocookie ? '-nocookie' : '') + '.com/embed/' + id + (q.length ? '?' + q.join('&') : '');
    const w = Math.max(100, N(o.w) || 560), h = Math.max(60, N(o.h) || 315);
    const ifr = (style) => '<iframe ' + (style ? 'style="position:absolute;inset:0;width:100%;height:100%;border:0" ' : 'width="' + w + '" height="' + h + '" ') + 'src="' + src + '" title="YouTube video" ' + (style ? '' : 'frameborder="0" ') + 'allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    const code = o.resp ? '<div style="position:relative;aspect-ratio:' + w + '/' + h + ';max-width:100%">\n  ' + ifr(true) + '\n</div>' : ifr(false);
    return { pre: code, text: code };
  },
  ytlink(_, o, T) {
    const id = ytId(o.url), t = secs(o.t); if (!id) return { error: T('Paste a YouTube link or an 11-character video ID.') };
    if (isNaN(t)) return { error: T('Write the time like 1:30 or 90.') };
    return 'https://youtu.be/' + id + (t > 0 ? '?t=' + t : '');
  },
  thumbs(_, o, T) {
    const id = ytId(o.url); if (!id) return { error: T('Paste a YouTube link or an 11-character video ID.') };
    const b = 'https://i.ytimg.com/vi/' + id + '/';
    return { list: [[T('Largest (1280 × 720, if the creator uploaded it)'), b + 'maxresdefault.jpg'], [T('Standard (640 × 480)'), b + 'sddefault.jpg'], [T('High (480 × 360)'), b + 'hqdefault.jpg'], [T('Medium (320 × 180)'), b + 'mqdefault.jpg'], [T('Small (120 × 90)'), b + 'default.jpg']] };
  },
  wa(_, o, T) {
    const d = String(o.phone || '').replace(/[^\d]/g, '').replace(/^00/, '');
    if (d.length < 8) return { error: T('Enter the full number with the country code, like +880 1700 000000.') };
    return 'https://wa.me/' + d + (o.msg && o.msg.trim() ? '?text=' + encodeURIComponent(o.msg.trim()) : '');
  },
  tg(_, o, T) {
    const u = String(o.user || '').trim().replace(/^@/, '').replace(/^https?:\/\/t\.me\//, ''), msg = String(o.msg || '').trim(), out = [];
    if (u) { if (!/^[A-Za-z0-9_]{5,32}$/.test(u)) return { error: T('Usernames use 5 to 32 letters, numbers and underscores.') }; out.push([T('Open the chat'), 'https://t.me/' + u]); }
    if (msg) out.push([T('Share the text'), 'https://t.me/share/url?url=' + encodeURIComponent(msg)]);
    if (!out.length) return { error: T('Enter a username or some text.') };
    return { list: out };
  },
  share(_, o, T) {
    const u = String(o.url || '').trim(); if (!/^https?:\/\/\S+$/.test(u)) return { error: T('Enter a full link starting with https://') };
    const U = encodeURIComponent(u), X = encodeURIComponent(String(o.text || '').trim()), both = encodeURIComponent((String(o.text || '').trim() + ' ' + u).trim());
    return { list: [['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + U], ['X / Twitter', 'https://twitter.com/intent/tweet?url=' + U + (X ? '&text=' + X : '')], ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + U], ['WhatsApp', 'https://wa.me/?text=' + both], ['Telegram', 'https://t.me/share/url?url=' + U + (X ? '&text=' + X : '')], ['Reddit', 'https://www.reddit.com/submit?url=' + U + (X ? '&title=' + X : '')], ['Pinterest', 'https://pinterest.com/pin/create/button/?url=' + U + (X ? '&description=' + X : '')], [T('Email'), 'mailto:?subject=' + (X || U) + '&body=' + U]] };
  },
  utm(_, o, T) {
    let url; try { url = new URL(String(o.url || '').trim()); } catch (e) { return { error: T('Enter a full link starting with https://') }; }
    const v = (x) => { x = String(x || '').trim(); return o.lower ? x.toLowerCase().replace(/\s+/g, '_') : x; };
    if (!v(o.source)) return { error: T('Add at least a source.') };
    for (const [k, x] of [['utm_source', o.source], ['utm_medium', o.medium], ['utm_campaign', o.campaign], ['utm_content', o.content], ['utm_term', o.term]]) { if (v(x)) url.searchParams.set(k, v(x)); else url.searchParams.delete(k); }
    return url.toString();
  },
  og(_, o) {
    const m = [], add = (p, v, attr = 'property') => { if (String(v || '').trim()) m.push('<meta ' + attr + '="' + p + '" content="' + esc(String(v).trim()) + '">'); };
    if (o.title) m.push('<title>' + esc(o.title) + '</title>'); add('description', o.desc, 'name');
    add('og:type', o.type); add('og:title', o.title); add('og:description', o.desc); add('og:url', o.url); add('og:image', o.image); add('og:site_name', o.site);
    add('twitter:card', o.image ? 'summary_large_image' : 'summary', 'name'); add('twitter:title', o.title, 'name'); add('twitter:description', o.desc, 'name'); add('twitter:image', o.image, 'name');
    const tw = String(o.tw || '').trim().replace(/^@?/, '@'); if (tw.length > 1) add('twitter:site', tw, 'name');
    const code = m.join('\n'); return { pre: code, text: code };
  },
  sizes(_, o, T) {
    const rows = SIZES.filter(r => o.net === 'all' || r[0] === o.net).map(r => [r[1], T(r[2]), r[3] + ' px', r[4]]);
    return { table: { head: [T('Network'), T('Use'), T('Size'), T('Ratio')], rows }, note: T('These are the sizes most often recommended. Networks change them from time to time, so check before a big campaign.') };
  },
  engage(_, o, T) {
    const e = ['likes', 'comments', 'shares', 'saves'].reduce((a, k) => a + (N(o[k]) || 0), 0), b = N(o.base), p = Math.max(1, N(o.posts) || 1);
    if (!(b > 0)) return { error: T('Enter followers or reach above zero.') };
    const r = e / p / b * 100;
    return { stats: [[T('Engagement rate'), pct(r)], [T('Engagements'), fmt(e)], [T('Per post'), fmt(e / p, 1)]], note: T('Rates differ a lot by network and account size; around 1–3% by followers is common, and rates by reach run higher.') };
  },
  growth(_, o, T) {
    const a = N(o.a), b = N(o.b), d = N(o.days), g = N(o.goal); if (!(a > 0) || isNaN(b) || !(d > 0)) return { error: T('Use values above zero.') };
    const tot = (b - a) / a, daily = Math.pow(b / a, 1 / d) - 1, rows = [[T('Growth'), pct(tot * 100)], [T('New followers'), fmt(b - a)], [T('Per day'), fmt((b - a) / d, 1)], [T('Monthly growth rate'), pct((Math.pow(1 + daily, 30) - 1) * 100)]];
    if (g > b && daily > 0) { const days = Math.log(g / b) / Math.log(1 + daily), dt = new Date(Date.now() + days * 864e5); rows.push([T('Goal reached about'), dt.toLocaleDateString(LANG, { day: 'numeric', month: 'long', year: 'numeric' })]); }
    return { stats: rows, note: g > b && daily > 0 ? T('This assumes you keep growing at the same rate, which rarely holds for long.') : '' };
  },
  ytmoney(_, o, T) {
    const v = N(o.views), r = N(o.rpm); if (isNaN(v) || isNaN(r)) return { error: T('Enter a valid number.') };
    const day = v * r / 1000;
    return { stats: [[T('Per day'), fmt(day, 2)], [T('Per month'), fmt(day * 30, 2)], [T('Per year'), fmt(day * 365, 2)]], note: T('RPM is what you earn per 1,000 views after YouTube\'s share. Find yours in YouTube Studio under Analytics, Revenue. It changes with country, topic and season.') };
  },
  emojiletters(s, o) {
    const sq = (c, base) => String.fromCodePoint(base + c.toUpperCase().charCodeAt(0) - 65);
    return s.replace(/[A-Za-z0-9]/g, (c) => { if (/\d/.test(c)) return o.style === 'reg' ? c + '️⃣' : c; if (o.style === 'reg') return String.fromCodePoint(0x1F1E6 + c.toUpperCase().charCodeAt(0) - 65) + '​'; if (o.style === 'sq') return sq(c, 0x1F130); if (o.style === 'sqb') return sq(c, 0x1F170); if (o.style === 'circ') return sq(c, 0x1F150); return sq(c, 0x24B6); });
  },
  preview(_, o, T) {
    const box = document.createElement('div'); box.className = 'kit-ogp'; const dom = (String(o.url || 'example.com').replace(/^https?:\/\//, '').split('/')[0] || 'example.com');
    let img = ''; if (o.file) { img = URL.createObjectURL(o.file); }
    const card = (cls, label, parts) => { const c = document.createElement('div'); c.className = 'ogp ' + cls; const h = document.createElement('small'); h.textContent = label; c.append(h); const inner = document.createElement('div'); inner.className = 'ogp-in'; if (img) { const i = document.createElement('img'); i.src = img; i.alt = ''; inner.append(i); } else { const ph = document.createElement('div'); ph.className = 'ogp-ph'; ph.textContent = '1200 × 630'; inner.append(ph); } const t = document.createElement('div'); t.className = 'ogp-t'; parts.forEach(([tag, txt]) => { const e = document.createElement(tag); e.textContent = txt; t.append(e); }); inner.append(t); c.append(inner); return c; };
    const cut = (s, n) => (s || '').length > n ? s.slice(0, n - 1) + '…' : (s || '');
    box.append(card('fb', 'Facebook / LinkedIn', [['span', dom.toUpperCase()], ['b', cut(o.title, 88)], ['p', cut(o.desc, 110)]]), card('x', 'X / Twitter', [['b', cut(o.title, 70)], ['span', dom]]), card('wa', 'WhatsApp', [['b', cut(o.title, 60)], ['p', cut(o.desc, 80)], ['span', dom]]));
    const tl = (o.title || '').length, dl = (o.desc || '').length;
    return { html: box, text: '', note: T('Title') + ': ' + tl + ' ' + T('characters') + (tl > 60 ? ' (' + T('may be cut off') + ')' : '') + ' · ' + T('Description') + ': ' + dl + (dl > 155 ? ' (' + T('may be cut off') + ')' : '') + ' · ' + T('Real cards differ a little between apps and devices.') };
  },
  signature(_, o, T) {
    const e = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), c = o.color || '#ff5a36', row = (label, v, href) => v ? '<tr><td style="padding:1px 8px 1px 0;color:#888;font-size:12px">' + e(label) + '</td><td style="font-size:12px">' + (href ? '<a href="' + e(href) + '" style="color:' + c + ';text-decoration:none">' + e(v) + '</a>' : e(v)) + '</td></tr>' : '';
    const web = String(o.web || '').trim(), webHref = web && !/^https?:/.test(web) ? 'https://' + web : web;
    const html = '<table cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;color:#222;line-height:1.4"><tr>' + (o.logo ? '<td style="padding-right:14px;vertical-align:top"><img src="' + e(o.logo) + '" alt="" width="64" style="display:block;border-radius:8px"></td>' : '') + '<td style="vertical-align:top;border-left:3px solid ' + c + ';padding-left:12px"><div style="font-size:15px;font-weight:bold">' + e(o.name) + '</div><div style="font-size:13px;color:#555">' + e([o.role, o.company].filter(Boolean).join(' · ')) + '</div><table cellpadding="0" cellspacing="0" style="margin-top:6px">' + row(T('Phone'), o.phone, o.phone ? 'tel:' + String(o.phone).replace(/[^\d+]/g, '') : '') + row(T('Email'), o.email, o.email ? 'mailto:' + o.email : '') + row(T('Web'), web, webHref) + '</table></td></tr></table>';
    const box = document.createElement('div'); box.className = 'kit-sig'; const prev = document.createElement('div'); prev.className = 'kit-sig-prev'; const ifr = document.createElement('iframe'); ifr.setAttribute('sandbox', ''); ifr.srcdoc = '<!doctype html><meta charset="utf-8"><body style="margin:12px;background:#fff">' + html; ifr.title = T('Preview'); prev.append(ifr); box.append(prev);
    return { html: box, text: html, note: T('Copy the code and paste it into your email app\'s HTML signature setting. For Gmail, select the preview above, copy it and paste it into the signature box.') };
  },
  mailto(_, o, T) {
    const to = String(o.to || '').split(/[,;\s]+/).filter(Boolean).join(','), q = []; if (!to) return { error: T('Add at least one email address.') };
    if (o.cc) q.push('cc=' + encodeURIComponent(o.cc)); if (o.bcc) q.push('bcc=' + encodeURIComponent(o.bcc)); if (o.subj) q.push('subject=' + encodeURIComponent(o.subj)); if (o.body) q.push('body=' + encodeURIComponent(o.body));
    const href = 'mailto:' + to + (q.length ? '?' + q.join('&') : ''); return { list: [[T('Link'), href], ['HTML', '<a href="' + href.replace(/&/g, '&amp;') + '">' + (o.label || to) + '</a>']] };
  },
  sms(_, o, T) {
    const d = String(o.phone || '').replace(/[^\d+]/g, ''); if (d.replace('+', '').length < 6) return { error: T('Enter the full number with the country code, like +880 1700 000000.') };
    const b = o.body ? encodeURIComponent(o.body) : '';
    return { list: [[T('Text message (works on most phones)'), 'sms:' + d + (b ? '?&body=' + b : '')], [T('Phone call'), 'tel:' + d], ['WhatsApp', 'https://wa.me/' + d.replace('+', '') + (b ? '?text=' + b : '')]] };
  },
  username(s, _, T) {
    const u = s.trim().replace(/^@/, ''); if (!u) return { table: { head: [], rows: [] } };
    const R = [['Instagram', /^[A-Za-z0-9._]{1,30}$/, (x) => !/\.\.|^\.|\.$/.test(x), '1–30: letters, numbers, . and _'], ['X / Twitter', /^[A-Za-z0-9_]{4,15}$/, () => true, '4–15: letters, numbers and _'], ['TikTok', /^[A-Za-z0-9._]{2,24}$/, (x) => !/\.$/.test(x), '2–24: letters, numbers, . and _'], ['YouTube', /^[A-Za-z0-9._-]{3,30}$/, () => true, '3–30: letters, numbers, . _ -'], ['Threads', /^[A-Za-z0-9._]{1,30}$/, () => true, '1–30: letters, numbers, . and _'], ['GitHub', /^[A-Za-z0-9-]{1,39}$/, (x) => !/^-|-$|--/.test(x), '1–39: letters, numbers and single -'], ['Telegram', /^[A-Za-z][A-Za-z0-9_]{4,31}$/, (x) => !/_$/.test(x), '5–32: starts with a letter'], ['Reddit', /^[A-Za-z0-9_-]{3,20}$/, () => true, '3–20: letters, numbers, _ and -'], ['LinkedIn URL', /^[A-Za-z0-9-]{3,100}$/, () => true, '3–100: letters, numbers and -']];
    return { table: { head: [T('Platform'), T('Format'), T('Rules')], rows: R.map(([n, re, ok, rule]) => [n, re.test(u) && ok(u) ? '✓ ' + T('Allowed') : '✗ ' + T('Not allowed'), T(rule)]) }, note: T('This checks only the format rules. It cannot tell if the name is already taken.') };
  },
  waformat(s, o, T) {
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = esc(s).replace(/```([\s\S]+?)```/g, '<code>$1</code>').replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<b>$2</b>').replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?:;]|$)/g, '$1<i>$2</i>').replace(/(^|[\s(])~([^~\n]+)~(?=[\s).,!?:;]|$)/g, '$1<s>$2</s>').replace(/^&gt; (.*)$/gm, '<q>$1</q>').replace(/^[-*] (.*)$/gm, '• $1').replace(/\n/g, '<br>');
    const box = document.createElement('div'); box.className = 'kit-wa'; const bubble = document.createElement('div'); bubble.className = 'kit-wa-b';
    const tmp = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html').body.firstChild; bubble.append(...tmp.childNodes); box.append(bubble);
    return { html: box, text: s, note: T('Formatting') + ': *' + T('bold') + '*  _' + T('italic') + '_  ~' + T('strike') + '~  `' + T('code') + '`  > ' + T('quote') + '  - ' + T('list') };
  },
};
