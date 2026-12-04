// More text tools. Plain functions over the text you type; nothing is sent anywhere.
const LANG = document.documentElement.lang || 'en';
const fmt = (n, d = 0) => (!isFinite(n)) ? '—' : Number(n).toLocaleString(LANG, { maximumFractionDigits: d });
const lines = (s) => s.replace(/\r\n?/g, '\n').split('\n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const seg = (s, g) => Intl.Segmenter ? [...new Intl.Segmenter(LANG, { granularity: g }).segment(s)] : null;
const words = (s) => { const sg = seg(s, 'word'); return sg ? sg.filter(x => x.isWordLike).map(x => x.segment) : (s.match(/[\p{L}\p{N}'’]+/gu) || []); };
const NATO = { a: 'Alfa', b: 'Bravo', c: 'Charlie', d: 'Delta', e: 'Echo', f: 'Foxtrot', g: 'Golf', h: 'Hotel', i: 'India', j: 'Juliett', k: 'Kilo', l: 'Lima', m: 'Mike', n: 'November', o: 'Oscar', p: 'Papa', q: 'Quebec', r: 'Romeo', s: 'Sierra', t: 'Tango', u: 'Uniform', v: 'Victor', w: 'Whiskey', x: 'X-ray', y: 'Yankee', z: 'Zulu', 0: 'Zero', 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine' };
// Grade 1 (uncontracted) braille; dots 1-6 as bits on U+2800.
const BR = (() => { const d = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356', ',': '2', ';': '23', ':': '25', '.': '256', '!': '235', '?': '236', "'": '3', '-': '36', '(': '2356', ')': '2356', '"': '2356', '/': '34' }, m = {}; for (const [k, v] of Object.entries(d)) m[k] = String.fromCharCode(0x2800 + [...v].reduce((a, x) => a | (1 << (x - 1)), 0)); return m; })();
const BR_NUM = String.fromCharCode(0x2800 | 0b111100), BR_CAP = String.fromCharCode(0x2800 | 0b100000);
const DIGITS = { latin: '0123456789', bengali: '০১২৩৪৫৬৭৮৯', devanagari: '०१२३४५६७८९', arabic: '٠١٢٣٤٥٦٧٨٩', persian: '۰۱۲۳۴۵۶۷۸۹', fullwidth: '０１２３４５６７８９' };
const syl = (w) => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return 0; if (w.length <= 3) return 1; w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); const m = w.match(/[aeiouy]{1,2}/g); return Math.max(1, m ? m.length : 1); };
const STOP = new Set('a an the and or but if of to in on at by for with from as is are was were be been being it its this that these those i you he she we they me him her us them my your our their not no so do does did have has had will would can could should may might must than then there here what which who whom whose when where why how all any each few more most other some such only own same too very just also into over under again out up down off about'.split(' '));

export default {
  nobreaks(s, o) {
    const join = o.with === 'none' ? '' : ' ';
    if (o.paras) return s.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, join).trim()).filter(Boolean).join('\n\n');
    return s.replace(/\s*\r?\n\s*/g, join).trim();
  },
  wrap(s, o) {
    const w = Math.max(10, Math.min(500, Number(o.width) || 80));
    return lines(s).map(l => { if (l.length <= w) return l; const out = []; let cur = ''; for (const word of l.split(/(\s+)/)) { if ((cur + word).length > w && cur.trim()) { out.push(cur.trimEnd()); cur = word.trimStart(); } else cur += word; while (o.hard && cur.length > w) { out.push(cur.slice(0, w)); cur = cur.slice(w); } } if (cur) out.push(cur.trimEnd()); return out.join('\n'); }).join('\n');
  },
  strip(s, o) {
    if (o.mode === 'punct') return s.replace(/[\p{P}\p{S}]/gu, o.keepApos ? (m) => (m === "'" || m === '’' ? m : '') : '').replace(/[ \t]{2,}/g, ' ');
    if (o.mode === 'accents') return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[Ææ]/g, (m) => m === 'Æ' ? 'AE' : 'ae').replace(/[Øø]/g, (m) => m === 'Ø' ? 'O' : 'o').replace(/[Łł]/g, (m) => m === 'Ł' ? 'L' : 'l').replace(/đ/g, 'd').replace(/Đ/g, 'D').normalize('NFC');
    if (o.mode === 'digits') return s.replace(/\p{Nd}/gu, '').replace(/[ \t]{2,}/g, ' ');
    if (o.mode === 'ascii') return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '').replace(/ {2,}/g, ' ');
    return s;
  },
  invisible(s, _, T) {
    const found = {}; const names = { '​': 'zero-width space', '‌': 'zero-width non-joiner', '‍': 'zero-width joiner', '⁠': 'word joiner', '﻿': 'byte order mark', '­': 'soft hyphen', ' ': 'non-breaking space', ' ': 'narrow no-break space', ' ': 'figure space', ' ': 'thin space', '‎': 'left-to-right mark', '‏': 'right-to-left mark', '‪': 'direction mark', '‫': 'direction mark', '‬': 'direction mark', '‭': 'direction mark', '‮': 'direction mark', '⁦': 'direction mark', '⁧': 'direction mark', '⁨': 'direction mark', '⁩': 'direction mark' };
    const out = s.replace(/[​-‏⁠﻿­    ‪-‮⁦-⁩]/g, (c) => { found[names[c]] = (found[names[c]] || 0) + 1; return /[    ]/.test(c) ? ' ' : ''; });
    const list = Object.entries(found).map(([k, n]) => T(k) + ' ×' + n).join(', ');
    return { text: out, pre: out, note: list ? T('Removed') + ': ' + list : (s ? '✓ ' + T('No hidden characters found.') : '') };
  },
  split(s, o) {
    const sep = o.sep === 'custom' ? (o.custom || ',') : { comma: ',', semi: ';', pipe: '|', tab: '\t', space: ' ' }[o.sep] || ',';
    let parts = (o.sep === 'space' ? s.split(/\s+/) : s.split(sep)).map(x => o.trim ? x.trim() : x);
    if (o.unquote) parts = parts.map(x => x.replace(/^(["'])(.*)\1$/, '$2'));
    if (o.empty) parts = parts.filter(x => x !== '');
    return parts.join('\n');
  },
  join(s, o) {
    let l = lines(s); if (o.trim) l = l.map(x => x.trim()); if (o.empty) l = l.filter(Boolean); if (o.unique) l = [...new Set(l)];
    const q = { none: '', single: "'", double: '"' }[o.quote] || '', sep = { comma: ', ', commanospace: ',', semi: '; ', pipe: ' | ', space: ' ', tab: '\t', custom: o.custom ?? ', ' }[o.sep] ?? ', ';
    return (o.wrap === 'brackets' ? '[' : o.wrap === 'parens' ? '(' : '') + l.map(x => q + (q ? x.split(q).join('\\' + q) : x) + q).join(sep) + (o.wrap === 'brackets' ? ']' : o.wrap === 'parens' ? ')' : '');
  },
  filter(s, o, T) {
    const q = String(o.q || ''); if (!q) return s;
    let re; try { re = new RegExp(o.regex ? q : reEsc(q), o.cs ? '' : 'i'); } catch (e) { return { error: T('That pattern is not valid.') }; }
    const all = lines(s), kept = all.filter(l => re.test(l) === (o.mode === 'keep'));
    return { text: kept.join('\n'), pre: kept.join('\n'), note: fmt(kept.length) + ' / ' + fmt(all.length) + ' ' + T('lines kept') };
  },
  column(s, o) {
    const sep = { comma: ',', tab: '\t', semi: ';', pipe: '|', space: /\s+/, custom: o.custom || ',' }[o.sep] ?? ',', want = String(o.cols || '1').split(/[\s,]+/).map(x => x.split('-').map(Number)).flatMap(([a, b]) => b ? Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i) : [a]).filter(n => n > 0);
    return lines(s).map(l => { const p = l.split(sep); return want.map(n => (p[n - 1] ?? '').trim()).join(o.sep === 'space' ? ' ' : typeof sep === 'string' ? sep : ' '); }).join('\n');
  },
  nato(s, o) {
    return lines(s).map(l => [...l].map(c => { const k = c.toLowerCase(); if (NATO[k]) return o.caps && c !== k ? NATO[k].toUpperCase() : NATO[k]; return c === ' ' ? '/' : c; }).filter(x => x !== '').join(' ')).join('\n');
  },
  braille(s) {
    return lines(s).map(l => { let out = '', num = false; for (const c of l) { if (/\d/.test(c)) { if (!num) { out += BR_NUM; num = true; } out += BR['jabcdefghi'[+c]]; continue; } num = false; const k = c.toLowerCase(); if (BR[k]) out += (c !== k ? BR_CAP : '') + BR[k]; else if (c === ' ') out += '⠀'; else out += c; } return out; }).join('\n');
  },
  anagram([a, b], _, T) {
    const n = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]/gu, '');
    if (!a.trim() || !b.trim()) return { stats: [], note: T('Type a word or phrase in each box.') };
    const x = [...n(a)].sort().join(''), y = [...n(b)].sort().join(''), ok = x === y;
    const cnt = (s) => [...s].reduce((m, c) => (m[c] = (m[c] || 0) + 1, m), {}), ca = cnt(x), cb = cnt(y), diff = [...new Set([...x, ...y])].filter(c => ca[c] !== cb[c]).map(c => c + ' ' + (ca[c] || 0) + '/' + (cb[c] || 0));
    return { stats: [[T('Result'), ok ? '✓ ' + T('Anagrams') : '✗ ' + T('Not anagrams')], [T('Letters'), fmt(x.length) + ' / ' + fmt(y.length)]], note: ok ? '' : T('Letters that differ') + ': ' + diff.join(', ') };
  },
  palindrome(s, _, T) {
    if (!s.trim()) return { stats: [] };
    const n = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]/gu, ''), c = [...n(s)], ok = c.length > 0 && c.join('') === [...c].reverse().join('');
    const ls = lines(s).filter(l => l.trim()), each = ls.length > 1 ? ls.filter(l => { const k = [...n(l)]; return k.length > 1 && k.join('') === [...k].reverse().join(''); }) : [];
    return { stats: [[T('Result'), ok ? '✓ ' + T('Palindrome') : '✗ ' + T('Not a palindrome')], [T('Letters checked'), fmt(c.length)]], note: each.length ? T('Lines that are palindromes') + ': ' + each.join(' · ') : T('Spaces, punctuation and capitals are ignored.') };
  },
  readability(s, _, T) {
    const ws = words(s); if (!ws.length) return { stats: [] };
    const sents = Math.max(1, (seg(s, 'sentence') || s.split(/[.!?]+\s/)).filter(x => (x.segment ?? x).trim()).length), sy = ws.reduce((a, w) => a + syl(w), 0), poly = ws.filter(w => syl(w) >= 3).length;
    const wps = ws.length / sents, spw = sy / ws.length, fre = 206.835 - 1.015 * wps - 84.6 * spw, fk = 0.39 * wps + 11.8 * spw - 15.59, fog = 0.4 * (wps + 100 * poly / ws.length);
    const band = fre >= 90 ? 'Very easy' : fre >= 80 ? 'Easy' : fre >= 70 ? 'Fairly easy' : fre >= 60 ? 'Plain English' : fre >= 50 ? 'Fairly hard' : fre >= 30 ? 'Hard' : 'Very hard';
    return { stats: [[T('Reading ease (0–100)'), fmt(fre, 0)], [T('Level'), T(band)], [T('School grade (Flesch-Kincaid)'), fmt(Math.max(0, fk), 1)], [T('Fog index'), fmt(fog, 1)], [T('Words per sentence'), fmt(wps, 1)], [T('Long words (3+ syllables)'), fmt(poly / ws.length * 100, 0) + '%']], note: T('These formulas were made for English. Aim for 60 or more for most web pages.') };
  },
  density(s, o, T) {
    const ws = words(s).map(w => w.toLowerCase()); if (!ws.length) return { table: { head: [], rows: [] } };
    const n = Number(o.n) || 1, c = {};
    for (let i = 0; i + n <= ws.length; i++) { const g = ws.slice(i, i + n); if (o.stop && (STOP.has(g[0]) || STOP.has(g[n - 1]))) continue; const k = g.join(' '); c[k] = (c[k] || 0) + 1; }
    const total = Math.max(1, ws.length - n + 1), rows = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, Math.max(5, Math.min(200, Number(o.top) || 30)));
    return { table: { head: [T('Phrase'), T('Times'), T('Density')], rows: rows.map(([k, v]) => [k, v, fmt(v / total * 100, 2) + '%']) }, note: fmt(ws.length) + ' ' + T('words') };
  },
  tabs(s, o) {
    const n = Math.max(1, Math.min(16, Number(o.n) || 4));
    if (o.mode === 'tospaces') return lines(s).map(l => { let out = ''; for (const c of l) out += c === '\t' ? ' '.repeat(n - out.length % n) : c; return out; }).join('\n');
    return lines(s).map(l => l.replace(new RegExp('^((?: {' + n + '})+)'), (m) => '\t'.repeat(m.length / n))).join('\n');
  },
  tohtml(s, o) {
    const paras = s.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const link = (t) => o.links ? t.replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]]/g, (u) => '<a href="' + u + '">' + u + '</a>') : t;
    return paras.map(p => '<p>' + link(esc(p)).replace(/\n/g, o.br ? '<br>\n' : ' ') + '</p>').join('\n');
  },
  pick(s, o, T) {
    let l = lines(s).map(x => x.trim()).filter(Boolean); if (o.unique) l = [...new Set(l)];
    if (!l.length) return '';
    const n = Math.max(1, Math.min(l.length, Number(o.n) || 1)), a = [...l], r = new Uint32Array(a.length); crypto.getRandomValues(r);
    for (let i = a.length - 1; i > 0; i--) { const j = r[i] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return { text: a.slice(0, n).join('\n'), pre: a.slice(0, n).join('\n'), note: T('Picked') + ' ' + fmt(n) + ' / ' + fmt(l.length) + '. ' + T('Change anything to pick again.') };
  },
  bullets(s, o) {
    const l = lines(s).map(x => x.replace(/^\s*(?:[-*•·▪◦‣]|\d+[.)])\s+/, '').trim()).filter(Boolean);
    if (o.style === 'html-ul' || o.style === 'html-ol') { const t = o.style === 'html-ul' ? 'ul' : 'ol'; return '<' + t + '>\n' + l.map(x => '  <li>' + esc(x) + '</li>').join('\n') + '\n</' + t + '>'; }
    return l.map((x, i) => ({ dash: '- ', dot: '• ', star: '* ', num: (i + 1) + '. ', paren: (i + 1) + ') ', check: '☐ ', alpha: String.fromCharCode(97 + i % 26) + ') ' }[o.style] || '- ') + x).join('\n');
  },
  charfreq(s, o, T) {
    const c = {}; let total = 0;
    for (const ch of (seg(s, 'grapheme') || [...s]).map(x => x.segment ?? x)) { if (/\s/.test(ch) && !o.spaces) continue; const k = o.cs ? ch : ch.toLowerCase(); c[k] = (c[k] || 0) + 1; total++; }
    const rows = Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return { table: { head: [T('Character'), T('Times'), T('Share')], rows: rows.map(([k, v]) => [k === ' ' ? '␠' : k === '\n' ? '↵' : k === '\t' ? '⇥' : k, v, fmt(v / total * 100, 2) + '%']) }, note: fmt(total) + ' ' + T('characters') + ' · ' + fmt(rows.length) + ' ' + T('different') };
  },
  sentences(s) {
    const sg = seg(s.replace(/\s*\n\s*/g, ' '), 'sentence');
    return (sg ? sg.map(x => x.segment.trim()) : s.replace(/\s*\n\s*/g, ' ').split(/(?<=[.!?।۔。！？])\s+/)).filter(Boolean).join('\n');
  },
  digits(s, o) {
    const to = DIGITS[o.to] || DIGITS.latin, map = {};
    for (const set of Object.values(DIGITS)) [...set].forEach((d, i) => { map[d] = to[i]; });
    return s.replace(/[0-9০-৯०-९٠-٩۰-۹０-９]/g, (d) => map[d] || d);
  },
  revwords(s, o) { return lines(s).map(l => { const w = l.split(/(\s+)/).filter(x => x !== ''); const words = w.filter(x => !/^\s+$/.test(x)).reverse(); let k = 0; return w.map(x => /^\s+$/.test(x) ? x : words[k++]).join(''); }).join('\n'); },
  shufwords(s, o) { const r = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }; const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    if (o.mode === 'letters') return s.replace(/\p{L}{4,}/gu, (w) => w[0] + mix([...w.slice(1, -1)]).join('') + w[w.length - 1]);
    return o.mode === 'lines' ? lines(s).map(l => mix(l.split(/\s+/).filter(Boolean)).join(' ')).join('\n') : mix(s.split(/\s+/).filter(Boolean)).join(' '); },
  syllables(s, _, T) { const ws = words(s).filter(w => /[a-z]/i.test(w)); if (!ws.length) return { table: { head: [], rows: [] } };
    const rows = [...new Set(ws.map(w => w.toLowerCase()))].slice(0, 500).map(w => [w, syl(w)]), total = ws.reduce((a, w) => a + syl(w), 0);
    return { table: { head: [T('Word'), T('Syllables')], rows }, note: T('Total') + ': ' + fmt(total) + ' ' + T('syllables in') + ' ' + fmt(ws.length) + ' ' + T('words') + ' · ' + T('Counted by English spelling rules, so a few words may be off by one.') }; },
  multirep(s, o, T) { const pairs = String(o.rules || '').split('\n').map(l => l.split(/\s*(?:=>|→|\t)\s*/)).filter(p => p.length >= 2 && p[0] !== ''); let out = s, n = 0;
    for (const [a, b] of pairs) { let re; try { re = new RegExp(o.regex ? a : (o.whole ? '\\b' + reEsc(a) + '\\b' : reEsc(a)), 'g' + (o.cs ? '' : 'i') + 'u'); } catch (e) { return { error: T('That pattern is not valid.') + ' ' + a }; } out = out.replace(re, (...m) => { n++; return o.regex ? b.replace(/\$(\d)/g, (_, d) => m[+d] ?? '') : b; }); }
    return { text: out, pre: out, note: fmt(n) + ' ' + T('replacements') }; },
  rmwords(s, o, T) { const list = String(o.words || '').split(/[\n,]+/).map(w => w.trim()).filter(Boolean); if (!list.length) return s;
    const re = new RegExp('(^|[^\\p{L}\\p{N}_])(' + list.map(reEsc).join('|') + ')(?=$|[^\\p{L}\\p{N}_])', 'g' + (o.cs ? '' : 'i') + 'u'); let n = 0;
    const out = s.replace(re, (m, pre) => { n++; return pre; }).replace(/[ \t]{2,}/g, ' ').replace(/ +([,.;:!?])/g, '$1').replace(/^[ \t]+|[ \t]+$/gm, '');
    return { text: out, pre: out, note: fmt(n) + ' ' + T('words removed') }; },
  piglatin(s) { return s.replace(/[A-Za-z]+/g, (w) => { const cap = /^[A-Z]/.test(w), l = w.toLowerCase(), m = l.match(/^([^aeiou]*(?:qu)?)(.*)$/); let r = !m[1] ? l + 'way' : m[2] ? m[2] + m[1] + 'ay' : l + 'ay'; return cap ? r[0].toUpperCase() + r.slice(1) : r; }); },
  glitch(s, o) { const up = [...'̍̎̄̅̿̑̆̐͒͗͑̇̈̊͂̓̈́͊͋͌̃̂̌͐̀́̋̏̒̓̔̽̉ͣͤͥͦͧͨͩͪͫͬͭͮͯ̾͛͆̚'], down = [...'̖̗̘̙̜̝̞̟̠̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎͓͔͕͖͙͚̣ͅ'], n = Math.max(1, Math.min(15, Number(o.level) || 4)), r = (a) => a[Math.floor(Math.random() * a.length)];
    return [...s].map(c => /\s/.test(c) ? c : c + Array.from({ length: n }, () => r(up)).join('') + Array.from({ length: n }, () => r(down)).join('')).join(''); },
  leet(s, o) { const basic = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7' }, adv = { a: '4', b: '8', c: '(', d: '|)', e: '3', g: '6', h: '#', i: '1', l: '|', o: '0', s: '$', t: '7', z: '2' }, m = o.level === 'adv' ? adv : basic;
    if (o.back) { const rev = {}; for (const [k, v] of Object.entries(m)) rev[v] = k; return s.replace(/\|\)|[48(3#1|0$7265]/g, (c) => rev[c] || c); }
    return s.replace(/[a-z]/gi, (c) => m[c.toLowerCase()] || c); },
  sortwords(s, o) { let w = s.split(/[\s,]+/).filter(Boolean); if (o.unique) { const seen = new Set(); w = w.filter(x => { const k = x.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
    const col = new Intl.Collator(LANG, { numeric: true, sensitivity: 'base' }); w.sort(o.by === 'len' ? (a, b) => a.length - b.length || col.compare(a, b) : col.compare); if (o.desc) w.reverse(); return w.join(o.sep === 'line' ? '\n' : o.sep === 'comma' ? ', ' : ' '); },
  combine([a, b], o, T) { const A = lines(a).map(x => x.trim()).filter(Boolean), B = lines(b).map(x => x.trim()).filter(Boolean); if (!A.length || !B.length) return { pre: T('Put one list in each box.'), text: '' };
    const sep = o.sep === 'none' ? '' : o.sep === 'dash' ? '-' : ' ', out = []; for (const x of A) for (const y of B) { out.push(x + sep + y); if (o.both) out.push(y + sep + x); }
    const res = out.slice(0, 20000).map(x => o.wrap === 'quotes' ? '"' + x + '"' : o.wrap === 'brackets' ? '[' + x + ']' : x).join('\n'); return { text: res, pre: res, note: fmt(out.length) + ' ' + T('combinations') }; },
};
