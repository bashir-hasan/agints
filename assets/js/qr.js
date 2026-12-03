// Static QR codes: the data goes straight into the code. No redirect, no tracking, so they never expire.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  qrcode.stringToBytes = (s) => Array.from(new TextEncoder().encode(s)); // UTF-8, so every language works
  const cv = $('[data-canvas]'), info = $('[data-qinfo]'), warn = $('[data-warn]');
  let tab = 'url', logo = null;
  const f = (k) => { const el = $(`[data-f="${k}"]`); return el.type === 'checkbox' ? el.checked : el.value.trim(); };
  const o = (k) => $(`[data-o="${k}"]`).value;
  const esc = (s) => s.replace(/([\;,:"])/g, '\\$1');

  function payload() {
    switch (tab) {
      case 'url': { let u = f('url'); if (u && !/^[a-z][\w+.-]*:/i.test(u)) u = 'https://' + u; return u; }
      case 'wifi': return f('ssid') ? `WIFI:T:${f('sec')};S:${esc(f('ssid'))};${f('sec') !== 'nopass' ? 'P:' + esc(f('pass')) + ';' : ''}${f('hidden') ? 'H:true;' : ''};` : '';
      case 'contact': {
        if (!f('name') && !f('tel') && !f('email')) return '';
        const v = (s) => s.replace(/([\;,])/g, '\\$1');
        return ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + v(f('name')), 'N:' + v(f('name')) + ';;;;', f('org') && 'ORG:' + v(f('org')), f('tel') && 'TEL:' + f('tel'),
          f('email') && 'EMAIL:' + f('email'), f('web') && 'URL:' + f('web'), f('adr') && 'ADR:;;' + v(f('adr')) + ';;;;', 'END:VCARD'].filter(Boolean).join('\r\n');
      }
      case 'text': return f('text');
      case 'email': { if (!f('to')) return ''; const q = [f('subject') && 'subject=' + encodeURIComponent(f('subject')), f('body') && 'body=' + encodeURIComponent(f('body'))].filter(Boolean).join('&'); return 'mailto:' + f('to') + (q ? '?' + q : ''); }
      case 'phone': {
        const n = f('num').replace(/[^\d+]/g, ''); if (!n) return '';
        if (f('act') === 'sms') return 'SMSTO:' + n + ':' + f('msg');
        if (f('act') === 'wa') return 'https://wa.me/' + n.replace(/^\+/, '') + (f('msg') ? '?text=' + encodeURIComponent(f('msg')) : '');
        return 'tel:' + n;
      }
    }
    return '';
  }

  const lum = (h) => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  let current = null;
  function build() {
    const data = payload(); warn.innerHTML = '';
    const ec = logo ? 'H' : o('ec');
    if (logo && o('ec') !== 'H') $('[data-o="ec"]').value = 'H';
    if (!data) { current = null; draw(null); info.textContent = 'Fill in the details to make your code.'; return; }
    try { const q = qrcode(0, ec); q.addData(data, 'Byte'); q.make(); current = { q, data }; }
    catch (e) { current = null; draw(null); info.textContent = 'That is too much for one QR code. Make it shorter.'; return; }
    const n = current.q.getModuleCount(); draw(current.q);
    info.textContent = `${n}×${n} squares · ${new TextEncoder().encode(data).length} bytes`;
    const fg = o('fg'), bg = o('bg'), L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    const msgs = [];
    if (L1 > L2) msgs.push('Light code on a dark background: some phone cameras can\'t read this. Use a darker colour for the code.');
    if (ratio < 4) msgs.push('The colours are too similar. Scanners need strong contrast.');
    if (n > 61) msgs.push('This code is very dense. Print it at least 4 cm (1.6 in) wide, or shorten the content.');
    msgs.forEach(m => { const p = document.createElement('p'); p.className = 'flash small'; p.textContent = m; warn.append(p); });
  }

  // Draw onto any canvas at any pixel size, with a quiet zone of 4 modules (the standard)
  function render(c, q, px) {
    const cap = o('cap'), n = q ? q.getModuleCount() : 21, quiet = 4, cell = Math.floor(px / (n + quiet * 2)), size = cell * (n + quiet * 2);
    const capH = cap ? Math.round(size * 0.12) : 0;
    c.width = size; c.height = size + capH;
    const x = c.getContext('2d'); x.fillStyle = o('bg'); x.fillRect(0, 0, c.width, c.height);
    if (!q) { x.fillStyle = '#ece6da'; x.fillRect(cell * quiet, cell * quiet, cell * n, cell * n); return; }
    x.fillStyle = o('fg');
    for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (q.isDark(r, col)) x.fillRect((col + quiet) * cell, (r + quiet) * cell, cell, cell);
    if (logo) { const s = Math.round(n * cell * 0.22), p = (size - s) / 2; x.fillStyle = o('bg'); x.fillRect(p - cell, p - cell, s + cell * 2, s + cell * 2); const k = Math.min(s / logo.width, s / logo.height); x.drawImage(logo, p + (s - logo.width * k) / 2, p + (s - logo.height * k) / 2, logo.width * k, logo.height * k); }
    if (cap) { x.fillStyle = o('fg'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${Math.round(capH * 0.5)}px Inter, system-ui, sans-serif`; x.fillText(cap, size / 2, size - cell * 1.5 + capH / 2, size - cell * 4); }
  }
  const draw = (q) => render(cv, q, 600);

  function svg() {
    const { q } = current, n = q.getModuleCount(), quiet = 4, size = n + quiet * 2, cap = o('cap'), capH = cap ? Math.round(size * 0.12) : 0;
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + quiet} ${r + quiet}h1v1h-1z`;
    const xmlEsc = (s) => s.replace(/[<>&"]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[ch]));
    let extra = '';
    if (logo) { const s = n * 0.22, p = (size - s) / 2, lc = document.createElement('canvas'); lc.width = logo.width; lc.height = logo.height; lc.getContext('2d').drawImage(logo, 0, 0);
      extra += `<rect x="${p - 1}" y="${p - 1}" width="${s + 2}" height="${s + 2}" fill="${o('bg')}"/><image x="${p}" y="${p}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid meet" href="${lc.toDataURL('image/png')}"/>`; }
    if (cap) extra += `<text x="${size / 2}" y="${size - 1.5 + capH / 2}" font-family="Helvetica, Arial, sans-serif" font-weight="600" font-size="${capH * 0.5}" text-anchor="middle" dominant-baseline="middle" fill="${o('fg')}">${xmlEsc(cap)}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size + capH}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${o('bg')}"/><path d="${d}" fill="${o('fg')}"/>${extra}</svg>`;
  }
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); };
  $('[data-png]').addEventListener('click', () => { if (!current) return; const c = document.createElement('canvas'); render(c, current.q, 2000); c.toBlob(b => save(b, 'qr-code.png'), 'image/png'); });
  $('[data-svg]').addEventListener('click', () => { if (current) save(new Blob([svg()], { type: 'image/svg+xml' }), 'qr-code.svg'); });

  $$('[data-tabs] button').forEach(b => b.addEventListener('click', () => {
    tab = b.dataset.t; $$('[data-tabs] button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    $$('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== tab); build();
  }));
  document.addEventListener('input', (e) => { if (e.target.closest('[data-pane],[data-o]') || e.target.dataset.o) build(); });
  document.addEventListener('change', (e) => { if (e.target.dataset.o || e.target.dataset.f) build(); });

  const lb = $('[data-logo]'), li = $('input', lb), nl = $('[data-nologo]');
  lb.addEventListener('click', (e) => { if (e.target !== li) li.click(); });
  li.addEventListener('change', async () => { const file = li.files[0]; li.value = ''; if (!file) return; try { logo = await createImageBitmap(file); nl.hidden = false; build(); } catch (e) { warn.innerHTML = '<p class="flash">That logo could not be opened.</p>'; } });
  nl.addEventListener('click', () => { logo = null; nl.hidden = true; build(); });
  // Brand kit (Pro): one tap to use your logo and colour
  fetch('/api/brand', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(async d => {
    if (!d || !d.brand || !(d.plan === 'pro' || d.plan === 'business')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm ghost'; b.textContent = '⭐ Use my brand kit';
    b.addEventListener('click', async () => {
      if (d.brand.accent) $('[data-o="fg"]').value = d.brand.accent;
      if (d.brand.logo) { try { logo = await createImageBitmap(await (await fetch(d.brand.logo)).blob()); nl.hidden = false; } catch (e) {} }
      build();
    });
    $('[data-png]').parentElement.prepend(b);
  }).catch(() => {});
  build();
})();
