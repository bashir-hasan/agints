const SITE = 'https://agints.tech';
const $ = (s) => document.querySelector(s);
const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  const r = tab && agintsCheckUrl(tab.url || '');
  if (!r) return;
  const box = $('#site');
  if (r.flags.length) { box.append(el('p', 'bad', '⚠️ This site: ' + r.flags.join(' '))); }
  else if (r.official) box.append(el('p', 'ok', '✓ ' + r.host + ' is the official ' + r.official + ' site.'));
  else box.append(el('p', '', 'No warning signs on ' + r.host + '.'));
});
$('#go').addEventListener('click', async () => {
  const text = $('#t').value.trim(); if (!text) return;
  const out = $('#out'); out.textContent = 'Checking…';
  try {
    const res = await fetch(SITE + '/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
    const r = await res.json();
    out.textContent = '';
    if (r.error) { out.append(el('p', 'bad', r.error)); return; }
    const v = el('div', 'v ' + r.verdict);
    v.append(el('strong', '', r.title));
    const ul = el('ul'); r.reasons.slice(0, 5).forEach(x => ul.append(el('li', '', x))); if (r.reasons.length) v.append(ul);
    if (r.advice[0]) v.append(el('p', '', r.advice[0]));
    out.append(v);
  } catch (e) { out.textContent = 'Could not reach Agints. Check your connection.'; }
});
