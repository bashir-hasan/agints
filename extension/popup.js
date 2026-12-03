const list = document.getElementById('list'), q = document.getElementById('q');
const open = (path) => { chrome.tabs.create({ url: AGINTS + path }); window.close(); };
function draw() {
  const s = q.value.trim().toLowerCase();
  const items = TOOLS.filter(t => !s || (t.name + ' ' + t.blurb + ' ' + t.slug).toLowerCase().includes(s));
  list.replaceChildren(...items.map(t => {
    const li = document.createElement('li'), a = document.createElement('a'), i = document.createElement('span'), txt = document.createElement('span'), sm = document.createElement('small');
    a.tabIndex = 0; i.className = 'i'; i.textContent = t.icon; txt.textContent = t.name; sm.textContent = t.blurb; txt.append(sm); a.append(i, txt);
    a.addEventListener('click', () => open('/' + t.slug)); a.addEventListener('keydown', (e) => { if (e.key === 'Enter') open('/' + t.slug); });
    li.append(a); return li;
  }));
}
q.addEventListener('input', draw);
q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = list.querySelector('a'); if (a) a.click(); } });
document.querySelectorAll('[data-href]').forEach(a => a.addEventListener('click', () => open(a.dataset.href)));
draw();
