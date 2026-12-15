// All-tools page: instant search, favourites and recently used (stored in this browser only).
const q = document.querySelector('[data-ksearch]'), res = document.querySelector('[data-kresults]');
const pre = location.pathname.match(/^\/(es|fr|de|hi|bn|ar|zh|ja)\//); const lp = pre ? '/' + pre[1] : '';
const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
let idx = null;
const load = async () => idx ??= await fetch(q.dataset.index).then(r => r.json()).catch(() => []);
const href = (s) => s.startsWith('/') ? s : lp + '/tools/' + s;
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const GLY = { text: 'Aa', utilities: '±', security: '🔒', developer: '</>', data: '▦', images: '▣', pdf: '¶', design: '◐', business: '₿', social: '#', media: '▶', files: '⇩', main: '★' };
function card(t, i) {
  const a = document.createElement('a'); a.className = 'kcard'; a.href = href(t[0]); a.style.setProperty('--d', Math.min(i || 0, 24) * 30 + 'ms');
  const ic = document.createElement('span'); ic.className = 'kic k-' + (GLY[t[3]] ? t[3] : 'main'); ic.setAttribute('aria-hidden', 'true'); ic.textContent = GLY[t[3]] || '★';
  const b = document.createElement('b'); b.textContent = t[1]; const sp = document.createElement('span'); sp.className = 'kd'; sp.textContent = t[2];
  const go = document.createElement('span'); go.className = 'kgo'; go.textContent = (window.agintsT ? window.agintsT('Open') : 'Open') + ' →';
  a.append(ic, b, sp, go); return a;
}
async function search() {
  const v = norm(q.value.trim());
  if (!v) { res.hidden = true; res.replaceChildren(); return; }
  const list = await load(), terms = v.split(/\s+/);
  const scored = list.map(t => { const n = norm(t[1]), d = norm(t[2]), s = norm(t[0]); let sc = 0; for (const w of terms) { if (n.startsWith(w)) sc += 5; else if (n.includes(w)) sc += 3; else if (s.includes(w)) sc += 2; else if (d.includes(w)) sc += 1; else return [t, 0]; } return [t, sc]; }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 24);
  res.hidden = false;
  if (!scored.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = '—'; res.replaceChildren(p); return; }
  const g = document.createElement('div'); g.className = 'kgrid'; scored.forEach(([t], i) => g.append(card(t, i))); res.replaceChildren(g);
}
q.addEventListener('input', () => { q.closest('.ksearch').classList.toggle('on', !!q.value); search(); });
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

// Grid or list, remembered in this browser
const page = document.querySelector('[data-kx]');
const setView = (v) => { page.classList.toggle('list', v === 'list'); document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v))); try { localStorage.setItem('agints.view', v); } catch (e) {} };
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
try { if (localStorage.getItem('agints.view') === 'list') setView('list'); } catch (e) {}
// Cards rise in as they scroll into view
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.kgrid').forEach(g => { g.classList.add('rv'); io.observe(g); });
}
// "/" focuses the search box on this page
addEventListener('keydown', (e) => { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && !e.defaultPrevented) { e.preventDefault(); e.stopImmediatePropagation(); q.focus(); } }, true);
