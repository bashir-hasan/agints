// Text tools. Each function takes (text or [a, b], options, translate) and returns a result for the engine.
const words = (s) => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu) || [];
const lines = (s) => s.split(/\r?\n/);
const SMALL = new Set('a an and as at but by en for if in nor of on or per the to vs via up off out so yet de la le el del'.split(' '));
const STOP = new Set('the a an and or but of to in on at for with is it this that was were be are as by from i you he she we they his her their our my your not no so if then than too very can will just its it\'s'.split(' '));
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const parts = (s) => s.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2').replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const fmtNum = (n) => Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
const sentencesOf = (s) => (s.replace(/\s+/g, ' ').match(/[^.!?。！？]+[.!?。！？]+["'”’)]*|[^.!?。！？]+$/g) || []).map(x => x.trim()).filter(x => /[\p{L}\p{N}]/u.test(x));
const paragraphsOf = (s) => s.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
const dur = (min, T) => min < 1 ? Math.max(1, Math.round(min * 60)) + ' ' + T('sec') : (Math.round(min * 10) / 10) + ' ' + T('min');
const esc = (s) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const frag = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };
const syllables = (w) => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (w.length <= 3) return 1; w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); const m = w.match(/[aeiouy]{1,2}/g); return m ? m.length : 1; };

function toCase(s, mode) {
  if (mode === 'upper') return s.toUpperCase();
  if (mode === 'lower') return s.toLowerCase();
  if (mode === 'title') return s.toLowerCase().replace(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu, (w, i, all) => {
    const first = i === 0 || /[.!?:\n]\s*$/.test(all.slice(Math.max(0, i - 3), i));
    return !first && SMALL.has(w) ? w : cap(w);
  });
  if (mode === 'sentence') return s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L}|\n\s*\p{L})/gu, m => m.toUpperCase()).replace(/\bi\b/g, 'I');
  if (mode === 'alternate') { let k = 0; return [...s].map(c => /\p{L}/u.test(c) ? (k++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c).join(''); }
  if (mode === 'inverse') return [...s].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('');
  // Code-style cases work line by line
  return lines(s).map(line => {
    const p = parts(line).map(x => x.toLowerCase());
    if (!p.length) return line;
    switch (mode) {
      case 'camel': return p[0] + p.slice(1).map(cap).join('');
      case 'pascal': return p.map(cap).join('');
      case 'snake': return p.join('_');
      case 'kebab': return p.join('-');
      case 'constant': return p.join('_').toUpperCase();
      case 'dot': return p.join('.');
      case 'path': return p.join('/');
    }
    return line;
  }).join('\n');
}

/* ---------- Fancy letters ---------- */
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', a = 'abcdefghijklmnopqrstuvwxyz', D = '0123456789';
function mathMap(up, low, dig, ex = {}) {
  const m = {};
  [...A].forEach((c, i) => m[c] = ex[c] || String.fromCodePoint(up + i));
  if (low) [...a].forEach((c, i) => m[c] = ex[c] || String.fromCodePoint(low + i));
  if (dig) [...D].forEach((c, i) => m[c] = String.fromCodePoint(dig + i));
  return m;
}
const zip = (from, to) => { const m = {}; const t = [...to]; [...from].forEach((c, i) => m[c] = t[i]); return m; };
const STYLES = {
  boldsans: ['Bold', mathMap(0x1D5D4, 0x1D5EE, 0x1D7EC)],
  bold: ['Bold serif', mathMap(0x1D400, 0x1D41A, 0x1D7CE)],
  italicsans: ['Italic', mathMap(0x1D608, 0x1D622)],
  italic: ['Italic serif', mathMap(0x1D434, 0x1D44E, 0, { h: 'ℎ' })],
  bolditalicsans: ['Bold italic', mathMap(0x1D63C, 0x1D656)],
  bolditalic: ['Bold italic serif', mathMap(0x1D468, 0x1D482)],
  scriptbold: ['Cursive', mathMap(0x1D4D0, 0x1D4EA)],
  script: ['Script', mathMap(0x1D49C, 0x1D4B6, 0, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' })],
  fraktur: ['Gothic', mathMap(0x1D504, 0x1D51E, 0, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' })],
  frakturbold: ['Gothic bold', mathMap(0x1D56C, 0x1D586)],
  double: ['Outline', mathMap(0x1D538, 0x1D552, 0x1D7D8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' })],
  mono: ['Typewriter', mathMap(0x1D670, 0x1D68A, 0x1D7F6)],
  sans: ['Clean', mathMap(0x1D5A0, 0x1D5BA, 0x1D7E2)],
  wide: ['Wide', mathMap(0xFF21, 0xFF41, 0xFF10)],
  bubble: ['Bubble', Object.assign(mathMap(0x24B6, 0x24D0), zip('0123456789', '⓪①②③④⑤⑥⑦⑧⑨'))],
  bubbledark: ['Dark bubble', Object.assign(mathMap(0x1F150), zip(a, [...A].map((c, i) => String.fromCodePoint(0x1F150 + i)).join('')), zip('0123456789', '⓿❶❷❸❹❺❻❼❽❾'))],
  square: ['Squares', Object.assign(mathMap(0x1F130), zip(a, [...A].map((c, i) => String.fromCodePoint(0x1F130 + i)).join('')))],
  squaredark: ['Dark squares', Object.assign(mathMap(0x1F170), zip(a, [...A].map((c, i) => String.fromCodePoint(0x1F170 + i)).join('')))],
  smallcaps: ['Small caps', zip(a + A, 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ' + 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ')],
  superscript: ['Tiny', zip(a + D, 'ᵃᵇᶜᵈᵉᶠᵍʰᶦʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ' + '⁰¹²³⁴⁵⁶⁷⁸⁹')],
};
const FLIP = zip('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?\'"()[]{}<>_&;', 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ꓭƆꓷƎℲ⅁HIſꓘ⅂WNOԀΌꓤS⊥∩ΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86˙\'¡¿,„)(][}{><‾⅋؛');
function fancy(s, style) {
  if (style === 'strike') return [...s].map(c => /\s/.test(c) ? c : c + '̶').join('');
  if (style === 'underline') return [...s].map(c => /\n/.test(c) ? c : c + '̲').join('');
  if (style === 'flip') return [...s].reverse().map(c => FLIP[c] || c).join('');
  const m = STYLES[style][1];
  return [...s].map(c => m[c] || (style === 'squaredark' || style === 'square' || style === 'bubbledark' ? (m[c.toUpperCase()] || c) : c)).join('');
}
const SMALLBACK = (() => { const m = {}; for (const [k, v] of Object.entries(STYLES.smallcaps[1])) if (k === k.toLowerCase()) m[v] = k; for (const [k, v] of Object.entries(STYLES.superscript[1])) m[v] = k; for (const [k, v] of Object.entries(FLIP)) if (!m[v] && /[^\x00-\x7f]/.test(v)) m[v] = k; return m; })();

/* ---------- Markdown (safe: all input is escaped first) ---------- */
function inline(s) {
  s = esc(s);
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  const safeUrl = (u) => /^(https?:|mailto:|#|\/|\.)/i.test(u.replace(/&amp;/g, '&')) ? u : '#';
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, alt, u) => '<img alt="' + alt + '" src="' + safeUrl(u) + '">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, t, u) => '<a href="' + safeUrl(u) + '" rel="noopener nofollow">' + t + '</a>')
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, x, y) => '<strong>' + (x || y) + '</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/(^|\W)_([^_\s][^_]*)_(?=\W|$)/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, '$1<a href="$2" rel="noopener nofollow">$2</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[i] + '</code>');
}
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
function mdToHtml(src) {
  const L = lines(src), out = [];
  let i = 0;
  const isTableSep = (l) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(l);
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  while (i < L.length) {
    const l = L[i];
    let m;
    if (/^\s*$/.test(l)) { i++; continue; }
    if ((m = l.match(/^(```|~~~)\s*([\w-]*)/))) {
      const fence = m[1], body = []; i++;
      while (i < L.length && !L[i].startsWith(fence)) body.push(L[i++]);
      i++; out.push('<pre><code' + (m[2] ? ' class="language-' + esc(m[2]) + '"' : '') + '>' + esc(body.join('\n')) + '</code></pre>'); continue;
    }
    if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) { const n = m[1].length; out.push('<h' + n + ' id="' + esc(slugify(m[2])) + '">' + inline(m[2]) + '</h' + n + '>'); i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(l)) { const q = []; while (i < L.length && /^\s*>/.test(L[i])) q.push(L[i++].replace(/^\s*>\s?/, '')); out.push('<blockquote>' + mdToHtml(q.join('\n')) + '</blockquote>'); continue; }
    if (l.includes('|') && i + 1 < L.length && isTableSep(L[i + 1])) {
      const head = cells(l); i += 2; const rows = [];
      while (i < L.length && L[i].includes('|') && L[i].trim()) rows.push(cells(L[i++]));
      out.push('<table><thead><tr>' + head.map(h => '<th>' + inline(h) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>'); continue;
    }
    if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
      const ordered = /^\s*\d/.test(l), items = [];
      while (i < L.length && /^\s*([-*+]|\d+[.)])\s+/.test(L[i])) {
        let it = L[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, '');
        while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(L[i])) it += ' ' + L[i++].trim();
        const task = it.match(/^\[([ xX])\]\s+(.*)/);
        items.push(task ? '<li><input type="checkbox" disabled' + (task[1] !== ' ' ? ' checked' : '') + '> ' + inline(task[2]) + '</li>' : '<li>' + inline(it) + '</li>');
      }
      out.push(ordered ? '<ol>' + items.join('') + '</ol>' : '<ul>' + items.join('') + '</ul>'); continue;
    }
    const p = [];
    while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|~~~|\s*>|\s*([-*+]|\d+[.)])\s+)/.test(L[i])) p.push(L[i++]);
    if (!p.length) { p.push(L[i++]); }
    out.push('<p>' + p.map(inline).join('<br>') + '</p>');
  }
  return out.join('\n');
}
function htmlToMd(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,noscript,template,iframe').forEach(n => n.remove());
  const walk = (n, ctx = {}) => {
    if (n.nodeType === 3) return n.textContent.replace(/\s+/g, ' ');
    if (n.nodeType !== 1) return '';
    const kids = () => [...n.childNodes].map(c => walk(c, ctx)).join('');
    const t = n.tagName.toLowerCase();
    switch (t) {
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': return '\n\n' + '#'.repeat(+t[1]) + ' ' + kids().trim() + '\n\n';
      case 'p': case 'div': case 'section': case 'article': case 'header': case 'footer': case 'main': return '\n\n' + kids().trim() + '\n\n';
      case 'br': return '  \n';
      case 'hr': return '\n\n---\n\n';
      case 'strong': case 'b': { const k = kids().trim(); return k ? '**' + k + '**' : ''; }
      case 'em': case 'i': { const k = kids().trim(); return k ? '*' + k + '*' : ''; }
      case 'del': case 's': case 'strike': return '~~' + kids() + '~~';
      case 'code': return n.closest('pre') ? n.textContent : '`' + n.textContent + '`';
      case 'pre': return '\n\n```\n' + n.textContent.replace(/\n$/, '') + '\n```\n\n';
      case 'a': { const h = n.getAttribute('href') || ''; const k = kids().trim(); return h && !/^javascript:/i.test(h) ? '[' + k + '](' + h + ')' : k; }
      case 'img': return '![' + (n.getAttribute('alt') || '') + '](' + (n.getAttribute('src') || '') + ')';
      case 'blockquote': return '\n\n' + kids().trim().split('\n').map(x => '> ' + x).join('\n') + '\n\n';
      case 'ul': case 'ol': {
        const depth = ctx.depth || 0; let k = 0;
        return '\n' + [...n.children].filter(c => c.tagName === 'LI').map(li => '  '.repeat(depth) + (t === 'ol' ? (++k) + '. ' : '- ') + [...li.childNodes].map(c => walk(c, { depth: depth + 1 })).join('').trim()).join('\n') + '\n';
      }
      case 'table': {
        const rows = [...n.querySelectorAll('tr')].map(r => [...r.children].map(c => walk(c).trim().replace(/\|/g, '\\|')));
        if (!rows.length) return '';
        return '\n\n| ' + rows[0].join(' | ') + ' |\n|' + rows[0].map(() => ' --- ').join('|') + '|\n' + rows.slice(1).map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n\n';
      }
      default: return kids();
    }
  };
  return walk(doc.body).replace(/[ \t]+\n/g, (m) => m.endsWith('  \n') ? m : '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------- Diff (longest common subsequence on tokens) ---------- */
function diffTokens(x, y) {
  let s = 0; while (s < x.length && s < y.length && x[s] === y[s]) s++;
  let e = 0; while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
  const A2 = x.slice(s, x.length - e), B2 = y.slice(s, y.length - e);
  const out = x.slice(0, s).map(t => [0, t]);
  if (A2.length * B2.length > 9e6) { A2.forEach(t => out.push([-1, t])); B2.forEach(t => out.push([1, t])); }
  else {
    const n = A2.length, m = B2.length, dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A2[i] === B2[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    let i = 0, j = 0;
    while (i < n && j < m) { if (A2[i] === B2[j]) { out.push([0, A2[i]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push([-1, A2[i++]]); else out.push([1, B2[j++]]); }
    while (i < n) out.push([-1, A2[i++]]); while (j < m) out.push([1, B2[j++]]);
  }
  x.slice(x.length - e).forEach(t => out.push([0, t]));
  return out;
}

/* ---------- Encryption: AES-256-GCM, key from the password with PBKDF2-SHA256 ---------- */
const enc = new TextEncoder();
const b64 = (u8) => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s.replace(/\s+/g, '')), c => c.charCodeAt(0));
async function keyFrom(pw, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');
const rnd = (n) => Math.floor(Math.random() * n);
const loremSentence = () => { const n = 6 + rnd(10); const w = Array.from({ length: n }, () => LOREM[rnd(LOREM.length)]); if (n > 9) w[rnd(n - 2) + 1] += ','; return cap(w.join(' ')) + '.'; };

const REX = {
  email: /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu,
  url: /\b(?:https?:\/\/|www\.)[^\s<>"'()]+[^\s<>"'().,;:!?]/gi,
  phone: /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?)?\d[\d\s.-]{5,}\d/g,
  number: /-?\d+(?:[.,]\d+)*(?:[eE][+-]?\d+)?/g,
  hashtag: /#[\p{L}\p{N}_]+/gu,
  mention: /(?<![\w.])@[\w.]{2,}[\w]/g,
};

export default {
  case: (s, o) => toCase(s, o.mode),
  slug: (s, o) => lines(s).map(l => { let r = l.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, o.sep).replace(new RegExp('^\\' + o.sep + '+|\\' + o.sep + '+$', 'g'), ''); return o.lower ? r.toLowerCase() : r; }).join('\n'),
  stats(s, o, T) {
    const w = words(s).length;
    return { stats: [[T('Words'), fmtNum(w)], [T('Characters'), fmtNum([...s].length)], [T('Characters (no spaces)'), fmtNum([...s.replace(/\s/g, '')].length)], [T('Sentences'), fmtNum(sentencesOf(s).length)], [T('Paragraphs'), fmtNum(paragraphsOf(s).length)], [T('Lines'), fmtNum(s ? lines(s).length : 0)], [T('Reading time'), dur(w / 230, T)], [T('Speaking time'), dur(w / 140, T)]] };
  },
  chars: (s, o, T) => ({ stats: [[T('Characters'), fmtNum([...s].length)], [T('Characters (no spaces)'), fmtNum([...s.replace(/\s/g, '')].length)], [T('Words'), fmtNum(words(s).length)], [T('Lines'), fmtNum(s ? lines(s).length : 0)], [T('Bytes (UTF-8)'), fmtNum(enc.encode(s).length)], ['X / Twitter (280)', 280 - [...s].length], ['SMS (160)', Math.ceil([...s].length / 160) || 0]] }),
  sentences(s, o, T) { const ss = sentencesOf(s); const w = words(s).length; return { stats: [[T('Sentences'), fmtNum(ss.length)], [T('Words'), fmtNum(w)], [T('Average sentence'), (ss.length ? Math.round(w / ss.length * 10) / 10 : 0) + ' ' + T('words')], [T('Longest line'), ss.reduce((m, x) => Math.max(m, words(x).length), 0) + ' ' + T('words')]] }; },
  paragraphs(s, o, T) { const p = paragraphsOf(s); return { stats: [[T('Paragraphs'), fmtNum(p.length)], [T('Words'), fmtNum(words(s).length)], ...p.slice(0, 30).map((x, i) => ['¶ ' + (i + 1), words(x).length + ' ' + T('words')])] }; },
  lines(s, o, T) { const L = s ? lines(s) : []; return { stats: [[T('Lines'), fmtNum(L.length)], [T('Empty lines'), fmtNum(L.filter(l => !l.trim()).length)], [T('Longest line'), L.reduce((m, l) => Math.max(m, [...l].length), 0) + ' ' + T('Characters').toLowerCase()]] }; },
  readtime(s, o, T) { const w = words(s).length; return { stats: [[T('Words'), fmtNum(w)], [T('Reading time'), dur(w / (o.wpm || 230), T)], [T('Speaking time'), dur(w / 140, T)]] }; },
  analyze(s, o, T) {
    const w = words(s), ss = sentencesOf(s), syl = w.reduce((n, x) => n + syllables(x), 0);
    const flesch = w.length && ss.length ? Math.round(206.835 - 1.015 * (w.length / ss.length) - 84.6 * (syl / w.length)) : 0;
    const freq = {}; w.forEach(x => { x = x.toLowerCase(); if (!STOP.has(x) && x.length > 2) freq[x] = (freq[x] || 0) + 1; });
    const top = Object.entries(freq).sort((p, q) => q[1] - p[1]).slice(0, 8).map(([k, v]) => k + ' (' + v + ')').join(', ');
    return { stats: [[T('Words'), fmtNum(w.length)], [T('Unique words'), fmtNum(new Set(w.map(x => x.toLowerCase())).size)], [T('Characters'), fmtNum([...s].length)], [T('Sentences'), fmtNum(ss.length)], [T('Paragraphs'), fmtNum(paragraphsOf(s).length)], [T('Average sentence'), (ss.length ? Math.round(w.length / ss.length * 10) / 10 : 0) + ' ' + T('words')], [T('Readability (Flesch)'), Math.max(0, Math.min(100, flesch))], [T('Reading time'), dur(w.length / 230, T)], [T('Top words'), top || '–']] };
  },
  dupwords(s, o, T) {
    const freq = {}; words(s).forEach(x => { x = x.toLowerCase(); if (o.skip && (STOP.has(x) || x.length < 3)) return; freq[x] = (freq[x] || 0) + 1; });
    return { table: { head: [T('Word'), T('Count')], rows: Object.entries(freq).filter(([, v]) => v >= (o.min || 2)).sort((p, q) => q[1] - p[1]) } };
  },
  phrases(s, o, T) {
    const n = +o.n || 3, w = words(s).map(x => x.toLowerCase()), freq = {};
    for (let i = 0; i + n <= w.length; i++) { const p = w.slice(i, i + n).join(' '); freq[p] = (freq[p] || 0) + 1; }
    return { table: { head: [T('Phrase'), T('Count')], rows: Object.entries(freq).filter(([, v]) => v > 1).sort((p, q) => q[1] - p[1]).slice(0, 300) } };
  },
  dedupe: (s, o) => { const seen = new Set(); return lines(s).filter(l => { let k = o.trim ? l.trim() : l; if (o.ci) k = k.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).join('\n'); },
  noempty: (s) => lines(s).filter(l => l.trim()).join('\n'),
  spaces: (s) => lines(s).map(l => l.replace(/[ \t ]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n'),
  trim: (s) => lines(s).map(l => l.trim()).join('\n'),
  sort(s, o) {
    const L = lines(s).filter((l, i, arr) => l !== '' || i < arr.length - 1);
    const coll = new Intl.Collator(undefined, { sensitivity: o.ci ? 'base' : 'variant', numeric: true });
    const by = { az: (x, y) => coll.compare(x, y), za: (x, y) => coll.compare(y, x), len: (x, y) => x.length - y.length, lenr: (x, y) => y.length - x.length, num: (x, y) => (parseFloat(x.replace(/[^\d.-]/g, '')) || 0) - (parseFloat(y.replace(/[^\d.-]/g, '')) || 0) }[o.by];
    return L.sort(by).join('\n');
  },
  reverse: (s) => lines(s).reverse().join('\n'),
  shuffle: (s) => { const L = lines(s); for (let i = L.length - 1; i > 0; i--) { const r = new Uint32Array(1); crypto.getRandomValues(r); const j = r[0] % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L.join('\n'); },
  repeat: (s, o) => Array.from({ length: Math.max(1, Math.min(10000, o.n || 3)) }, () => s).join(o.sep === 'nl' ? '\n' : o.sep === 'space' ? ' ' : o.sep === 'none' ? '' : ', '),
  reversetext: (s, o) => o.by === 'words' ? lines(s).map(l => l.split(/(\s+)/).reverse().join('')).join('\n') : o.by === 'each' ? lines(s).map(l => l.split(/(\s+)/).map(w => [...w].reverse().join('')).join('')).join('\n') : [...s].reverse().join(''),
  wrap: (s, o) => lines(s).map(l => (o.skip && !l.trim()) ? l : (o.pre || '') + l + (o.suf || '')).join('\n'),
  wordfreq(s, o, T) { const w = words(s).map(x => x.toLowerCase()), freq = {}; w.forEach(x => { if (o.skip && STOP.has(x)) return; freq[x] = (freq[x] || 0) + 1; }); return { table: { head: [T('Word'), T('Count'), '%'], rows: Object.entries(freq).sort((p, q) => q[1] - p[1]).slice(0, 500).map(([k, v]) => [k, v, (v / w.length * 100).toFixed(1)]) } }; },
  number: (s, o) => lines(s).map((l, i) => (Number(o.start || 1) + i) + o.sep + l).join('\n'),
  replace(s, o) {
    if (!o.find) return s;
    let src = o.re ? o.find : o.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (o.word) src = '(?<![\\p{L}\\p{N}_])' + src + '(?![\\p{L}\\p{N}_])';
    let re; try { re = new RegExp(src, 'gu' + (o.ci ? 'i' : '')); } catch (e) { return { error: e.message }; }
    return s.replace(re, o.re ? o.with.replace(/\\n/g, '\n').replace(/\\t/g, '\t') : () => o.with);
  },
  clean(s, o) {
    let r = s.replace(/\r\n?/g, '\n').replace(/[​-‍﻿­]/g, '');
    if (o.bullets) r = r.replace(/^[ \t]*[•●▪◦‣∙·*–-][ \t]+/gm, '');
    if (o.join) r = r.replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2').replace(/([^\n.!?:;])\n(?!\n)(?=[\p{Ll}\p{N}(])/gu, '$1 ');
    if (o.quotes) r = r.replace(/[“”„‟″]/g, '"').replace(/[‘’‚‛′]/g, "'").replace(/…/g, '...');
    if (o.spaces) r = r.replace(/[ \t ]+/g, ' ').replace(/ +\n/g, '\n').replace(/\n{3,}/g, '\n\n');
    return r.trim();
  },
  striphtml(s) { const d = new DOMParser().parseFromString(s.replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)\b[^>]*>/gi, '$&\n'), 'text/html'); d.querySelectorAll('script,style,noscript').forEach(n => n.remove()); return (d.body.textContent || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); },
  quotes: (s, o) => o.to === 'straight' ? s.replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'") : s.replace(/(^|[\s([{—-])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s([{—-])'/g, '$1‘').replace(/'/g, '’'),
  visible: (s) => ({ pre: s.replace(/[​]/g, '[ZWSP]').replace(/‌/g, '[ZWNJ]').replace(/‍/g, '[ZWJ]').replace(/﻿/g, '[BOM]').replace(/ /g, '⍽').replace(/­/g, '[SHY]').replace(/ /g, '·').replace(/\t/g, '→   ').replace(/\r/g, '␍').replace(/\n/g, '¶\n'), text: s }),
  unicode(s, o, T) {
    const kindOf = (c) => /\p{L}/u.test(c) ? 'Letter' : /\p{N}/u.test(c) ? 'Number' : /\p{P}/u.test(c) ? 'Punctuation' : /\p{S}/u.test(c) ? 'Symbol' : /\p{Z}|\s/u.test(c) ? 'Space' : /\p{M}/u.test(c) ? 'Mark' : /\p{Cf}/u.test(c) ? 'Invisible format' : 'Control';
    return { table: { head: [T('Character'), T('Code'), T('Type'), T('Bytes (UTF-8)')], rows: [...s].slice(0, 3000).map(c => [/[\p{L}\p{N}\p{P}\p{S}]/u.test(c) ? c : '␣', 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'), kindOf(c), [...enc.encode(c)].map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')]) } };
  },
  extract(s, o, T) {
    let found = (s.match(REX[o.what]) || []).map(x => x.trim());
    if (o.what === 'phone') found = found.filter(x => x.replace(/\D/g, '').length >= 7 && x.replace(/\D/g, '').length <= 15);
    if (o.uniq) found = [...new Set(o.what === 'email' || o.what === 'url' ? found.map(x => o.what === 'email' ? x.toLowerCase() : x) : found)];
    if (o.what === 'number' && found.length) { const tot = found.reduce((t, x) => t + (parseFloat(x.replace(/,/g, '')) || 0), 0); return found.join('\n') + '\n\n' + T('Total') + ': ' + fmtNum(tot); }
    return found.join('\n');
  },
  lorem(s, o) {
    const n = Math.max(1, Math.min(500, o.n || 3));
    if (o.unit === 'w') { const w = Array.from({ length: n }, () => LOREM[rnd(LOREM.length)]); if (o.classic) w.splice(0, 2, 'lorem', 'ipsum'); return cap(w.slice(0, n).join(' ')) + '.'; }
    if (o.unit === 's') { const ss = Array.from({ length: n }, loremSentence); if (o.classic) ss[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'; return ss.join(' '); }
    const ps = Array.from({ length: n }, () => Array.from({ length: 4 + rnd(4) }, loremSentence).join(' '));
    if (o.classic) ps[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + ps[0];
    return ps.join('\n\n');
  },
  fancyall: (s) => ({ list: (s || 'Agints').length ? [...Object.keys(STYLES).map(k => [STYLES[k][0], fancy(s || 'Agints', k)]), ['Strikethrough', fancy(s || 'Agints', 'strike')], ['Underline', fancy(s || 'Agints', 'underline')], ['Upside down', fancy(s || 'Agints', 'flip')]] : [] }),
  fancy: (s, o) => fancy(s, o.style),
  plain: (s) => [...s.normalize('NFKC').replace(/[̶̵̸̲]/g, '')].map(c => SMALLBACK[c] || c).join(''),
  diff([x, y], o, T) {
    const tok = o.by === 'line' ? (s) => s.split(/(?<=\n)/) : o.by === 'char' ? (s) => [...s] : (s) => s.match(/\s+|[\p{L}\p{N}_'’-]+|[^\s\p{L}\p{N}]/gu) || [];
    const d = diffTokens(tok(x), tok(y));
    let add = 0, del = 0;
    const html = d.map(([k, t]) => { if (k > 0) add++; if (k < 0) del++; return k === 0 ? esc(t) : k > 0 ? '<ins>' + esc(t) + '</ins>' : '<del>' + esc(t) + '</del>'; }).join('');
    const text = d.map(([k, t]) => k === 0 ? t : k > 0 ? '{+' + t + '+}' : '[-' + t + '-]').join('');
    return { html: frag('<p class="small muted">' + esc(T('Added')) + ': ' + add + ' · ' + esc(T('Removed')) + ': ' + del + '</p><div class="kit-diff">' + html + '</div>'), text };
  },
  md: (s) => { const h = mdToHtml(s); return { html: frag('<div class="kit-md">' + h + '</div>'), text: s }; },
  mdhtml: (s) => mdToHtml(s),
  htmlmd: (s) => htmlToMd(s),
  toc(s, o) {
    const max = +o.depth || 3, out = []; let fence = false;
    for (const l of lines(s)) { if (/^(```|~~~)/.test(l)) fence = !fence; if (fence) continue; const m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/); if (m && m[1].length >= 2 && m[1].length <= max) out.push('  '.repeat(m[1].length - 2) + '- [' + m[2].replace(/[[\]]/g, '') + '](#' + slugify(m[2]) + ')'); }
    return out.join('\n');
  },
  mdlinks(s, o, T) {
    const rows = []; let m; const re = /(!?)\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g;
    while ((m = re.exec(s))) rows.push([m[1] ? T('Image') : T('Link'), m[2], m[3]]);
    const bare = s.replace(re, '').match(/https?:\/\/[^\s)<>]+/g) || []; bare.forEach(u => rows.push([T('Link'), '', u]));
    return { table: { head: [T('Type'), T('Text'), T('Link')], rows } };
  },
  mdfmt(s) {
    let fence = false;
    return lines(s).map(l => {
      if (/^(```|~~~)/.test(l)) { fence = !fence; return l; } if (fence) return l;
      return l.replace(/^(\s*)[*+]\s+/, '$1- ').replace(/^(#{1,6})([^#\s])/, '$1 $2').replace(/^(#{1,6}\s+.*?)\s*#+\s*$/, '$1').replace(/\s+$/, '');
    }).join('\n').replace(/\n{3,}/g, '\n\n').replace(/([^\n])\n(#{1,6} )/g, '$1\n\n$2').replace(/^(#{1,6} .*)\n(?!\n)/gm, '$1\n\n').trim() + '\n';
  },
  redact(s, o) {
    const block = (m) => m.replace(/[^\s]/g, '█');
    let r = s;
    if (o.email) r = r.replace(REX.email, block);
    if (o.card) r = r.replace(/\b(?:\d[ -]?){12,19}\b/g, block).replace(/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}\b/g, block);
    if (o.phone) r = r.replace(REX.phone, (m) => m.replace(/\D/g, '').length >= 7 ? block(m) : m);
    (o.words || '').split(',').map(w => w.trim()).filter(Boolean).forEach(w => { r = r.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu'), block); });
    return r;
  },
  async encrypt(s, o, T) {
    if (!o.pw) return { error: T('Enter a password first.') };
    if (!s) return '';
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(o.pw, salt), enc.encode(s)));
    const all = new Uint8Array(4 + 16 + 12 + ct.length); all.set(enc.encode('AGT1')); all.set(salt, 4); all.set(iv, 20); all.set(ct, 32);
    return b64(all);
  },
  async decrypt(s, o, T) {
    if (!o.pw) return { error: T('Enter a password first.') };
    if (!s.trim()) return '';
    try {
      const all = unb64(s.trim());
      if (new TextDecoder().decode(all.slice(0, 4)) !== 'AGT1') throw new Error();
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(20, 32) }, await keyFrom(o.pw, all.slice(4, 20)), all.slice(32));
      return new TextDecoder().decode(pt);
    } catch (e) { return { error: T('Wrong password or damaged text.') }; }
  },
};
