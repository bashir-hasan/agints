// All-tools page: instant search, favourites and recently used (stored in this browser only).
const q = document.querySelector('[data-ksearch]'), res = document.querySelector('[data-kresults]');
const pre = location.pathname.match(/^\/(es|fr|de|hi|bn|ar|zh|ja)\//); const lp = pre ? '/' + pre[1] : '';
const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
let idx = null;
const load = async () => idx ??= await fetch(q.dataset.index).then(r => r.json()).catch(() => []);
const href = (s) => s.startsWith('/') ? s : lp + '/tools/' + s;
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
function card(t) { const a = document.createElement('a'); a.className = 'kcard'; a.href = href(t[0]); const b = document.createElement('b'); b.textContent = t[1]; const sp = document.createElement('span'); sp.textContent = t[2]; a.append(b, sp); return a; }
async function search() {
  const v = norm(q.value.trim());
  if (!v) { res.hidden = true; res.replaceChildren(); return; }
  const list = await load(), terms = v.split(/\s+/);
  const scored = list.map(t => { const n = norm(t[1]), d = norm(t[2]), s = norm(t[0]); let sc = 0; for (const w of terms) { if (n.startsWith(w)) sc += 5; else if (n.includes(w)) sc += 3; else if (s.includes(w)) sc += 2; else if (d.includes(w)) sc += 1; else return [t, 0]; } return [t, sc]; }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 24);
  res.hidden = false;
  if (!scored.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = '—'; res.replaceChildren(p); return; }
  const g = document.createElement('div'); g.className = 'kgrid'; scored.forEach(([t]) => g.append(card(t))); res.replaceChildren(g);
}
q.addEventListener('input', search);
q.addEventListener('focus', load, { once: true });
q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = res.querySelector('a'); if (a) location.href = a.href; } });
const qs = new URLSearchParams(location.search).get('q'); if (qs) { q.value = qs; search(); }
async function chips(key, sel) {
  const ids = get(key); if (!ids.length) return;
  const list = await load(), by = Object.fromEntries(list.map(t => [t[0], t]));
  const box = document.querySelector('[' + sel + '-list]'), wrap = document.querySelector('[' + sel + ']');
  ids.filter(s => by[s]).slice(0, 12).forEach(s => { const a = document.createElement('a'); a.href = href(s); a.textContent = by[s][1]; box.append(a); });
  if (box.children.length) wrap.hidden = false;
}
chips('agints.fav', 'data-kfav'); chips('agints.recent', 'data-krecent');
