// Invoice & receipt maker. Totals are worked out in whole cents. PDF drawn with pdf-lib. Nothing is uploaded.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const KEY = 'agints.invoice', form = $('[data-inv]'), sheet = $('[data-sheet]'), out = $('[data-out]');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const plus = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const guessCur = () => { try { const r = new Intl.Locale(navigator.language).maximize().region; return { US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', IN: 'INR', BD: 'BDT', PK: 'PKR', NG: 'NGN', KE: 'KES', ZA: 'ZAR', AE: 'AED', JP: 'JPY', BR: 'BRL', MX: 'MXN', PH: 'PHP', ID: 'IDR', SG: 'SGD', NZ: 'NZD', CH: 'CHF' }[r] || (['DE', 'FR', 'ES', 'IT', 'NL', 'IE', 'PT', 'BE', 'AT', 'FI'].includes(r) ? 'EUR' : 'USD'); } catch (e) { return 'USD'; } };
  const fresh = (keep = {}) => ({ kind: 'Invoice', number: keep.next || 'INV-0001', currency: keep.currency || guessCur(), date: today(), due: plus(today(), 14),
    from_name: keep.from_name || '', from_contact: keep.from_contact || '', from_addr: keep.from_addr || '', from_tax: keep.from_tax || '', logo: keep.logo || null,
    payment: keep.payment || '', notes: keep.notes ?? 'Thank you for your business!', tax_name: keep.tax_name || 'Tax', tax_rate: keep.tax_rate || '', next: keep.next || 'INV-0001',
    to_name: '', to_contact: '', to_addr: '', discount: '', paid: '', items: [{ d: '', q: 1, p: '' }] });
  let iv; try { iv = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!iv || !Array.isArray(iv.items)) iv = fresh();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(iv)); } catch (e) { out.innerHTML = '<p class="flash">Could not save in this browser (storage full). Try a smaller logo.</p>'; } };

  // Currencies the browser knows
  const curSel = $('[data-currencies]');
  let codes = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR', 'BDT', 'PKR', 'NGN', 'KES', 'ZAR', 'AED', 'SAR', 'JPY', 'CNY', 'SGD', 'PHP', 'IDR', 'MYR', 'BRL', 'MXN', 'CHF', 'NZD', 'TRY', 'EGP'];
  try { if (Intl.supportedValuesOf) codes = [...new Set(codes.concat(Intl.supportedValuesOf('currency')))]; } catch (e) {}
  const curName = (c) => { try { return new Intl.DisplayNames(['en'], { type: 'currency' }).of(c); } catch (e) { return c; } };
  codes.forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c + ' · ' + curName(c); curSel.append(o); });

  /* ---------- Money ---------- */
  const cents = (v) => Math.round((parseFloat(String(v).replace(/,/g, '')) || 0) * 100);
  const digits = () => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: iv.currency }).resolvedOptions().maximumFractionDigits; } catch (e) { return 2; } };
  const money = (c, code) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: iv.currency, currencyDisplay: code ? 'code' : 'symbol' }).format(c / 100); } catch (e) { return iv.currency + ' ' + (c / 100).toFixed(2); } };
  function totals() {
    const rows = iv.items.filter(it => (it.d || '').trim() || cents(it.p)).map(it => { const q = parseFloat(it.q) || 0, unit = cents(it.p); return { d: (it.d || '').trim(), q, unit, line: Math.round(q * unit) }; });
    const sub = rows.reduce((a, r) => a + r.line, 0), disc = Math.min(cents(iv.discount), sub), rate = parseFloat(iv.tax_rate) || 0;
    const tax = Math.round((sub - disc) * rate / 100), total = sub - disc + tax, paid = cents(iv.paid);
    return { rows, sub, disc, rate, tax, total, paid, due: total - paid };
  }

  /* ---------- Form ---------- */
  function fill() {
    $$('[data-k]', form).forEach(el => { el.value = iv[el.dataset.k] ?? ''; });
    drawItems(); labels(); logoUi(); preview();
  }
  function labels() {
    $('[data-duelabel]').textContent = iv.kind === 'Quote' ? 'Valid until' : iv.kind === 'Receipt' ? 'Paid on' : 'Due date';
    $('[data-tolabel]').textContent = iv.kind === 'Quote' ? 'Quote for' : iv.kind === 'Receipt' ? 'Received from' : 'Bill to';
  }
  function drawItems() {
    const box = $('[data-items]'); box.innerHTML = '';
    iv.items.forEach((it, i) => {
      const row = document.createElement('div'); row.className = 'irow';
      [['d', 'Description', 'text'], ['q', 'Qty', 'number'], ['p', 'Price', 'number']].forEach(([k, l, t]) => {
        const f = document.createElement('div'); f.className = 'field i' + k; const id = `it-${i}-${k}`;
        const lab = document.createElement('label'); lab.htmlFor = id; lab.textContent = l;
        const inp = document.createElement('input'); inp.id = id; inp.type = t; inp.value = it[k] ?? ''; if (t === 'number') { inp.min = '0'; inp.step = 'any'; inp.inputMode = 'decimal'; }
        inp.addEventListener('input', () => { it[k] = inp.value; save(); preview(); });
        f.append(lab, inp); row.append(f);
      });
      const del = document.createElement('button'); del.type = 'button'; del.className = 'btn link small'; del.textContent = '✕'; del.setAttribute('aria-label', 'Remove item');
      del.addEventListener('click', () => { iv.items.splice(i, 1); if (!iv.items.length) iv.items.push({ d: '', q: 1, p: '' }); save(); drawItems(); preview(); });
      row.append(del); box.append(row);
    });
  }
  form.addEventListener('input', (e) => { const k = e.target.dataset.k; if (!k) return; iv[k] = e.target.value; if (k === 'kind') labels(); save(); preview(); });
  $('[data-additem]').addEventListener('click', () => { iv.items.push({ d: '', q: 1, p: '' }); save(); drawItems(); preview(); $$('.irow input')[($$('.irow').length - 1) * 3]?.focus(); });

  // Logo, stored as a small data URL
  const lb = $('[data-logo]'), li = $('input', lb), nl = $('[data-nologo]');
  const logoUi = () => { nl.hidden = !iv.logo; };
  lb.addEventListener('click', (e) => { if (e.target !== li) li.click(); });
  li.addEventListener('change', async () => {
    const f = li.files[0]; li.value = ''; if (!f) return;
    try {
      const img = await createImageBitmap(f), s = Math.min(1, 400 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      iv.logo = cv.toDataURL('image/png'); save(); logoUi(); preview();
    } catch (e) { out.innerHTML = '<p class="flash">That logo could not be opened. Use a PNG or JPG.</p>'; }
  });
  nl.addEventListener('click', () => { iv.logo = null; save(); logoUi(); preview(); });

  /* ---------- Preview ---------- */
  const fmtDate = (d) => { if (!d) return ''; try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d; } };
  function preview() {
    const t = totals(), el = (tag, cls, txt) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt !== undefined) x.textContent = txt; return x; };
    sheet.innerHTML = '';
    const top = el('div', 'ivtop'), left = el('div'), right = el('div', 'r');
    if (iv.logo) { const im = el('img', 'logo'); im.src = iv.logo; im.alt = ''; left.append(im); }
    left.append(el('strong', '', iv.from_name || 'Your business'));
    [iv.from_addr, iv.from_contact, iv.from_tax && 'Tax no. ' + iv.from_tax].filter(Boolean).forEach(x => left.append(el('div', 'pre', x)));
    right.append(el('h2', '', iv.kind.toUpperCase()), el('div', '', '# ' + (iv.number || '')), el('div', '', 'Date: ' + fmtDate(iv.date)));
    if (iv.due) right.append(el('div', '', $('[data-duelabel]').textContent + ': ' + fmtDate(iv.due)));
    top.append(left, right); sheet.append(top);
    const to = el('div', 'to'); to.append(el('div', 'lbl', $('[data-tolabel]').textContent), el('strong', '', iv.to_name || 'Client name'));
    [iv.to_addr, iv.to_contact].filter(Boolean).forEach(x => to.append(el('div', 'pre', x))); sheet.append(to);
    const tb = el('table'), hr = el('tr'); ['Description', 'Qty', 'Price', 'Amount'].forEach((h, i) => hr.append(el('th', i ? 'num' : '', h))); tb.append(hr);
    t.rows.forEach(r => { const tr = el('tr'); tr.append(el('td', '', r.d), el('td', 'num', String(r.q)), el('td', 'num', money(r.unit)), el('td', 'num', money(r.line))); tb.append(tr); });
    sheet.append(tb);
    const sum = el('table', 'sum'); const line = (k, v, cls) => { const tr = el('tr', cls); tr.append(el('td', '', k), el('td', 'num', v)); sum.append(tr); };
    line('Subtotal', money(t.sub)); if (t.disc) line('Discount', '−' + money(t.disc)); if (t.rate) line((iv.tax_name || 'Tax') + ' (' + t.rate + '%)', money(t.tax));
    line('Total', money(t.total), 'tot'); if (t.paid) { line('Paid', '−' + money(t.paid)); line(iv.kind === 'Receipt' ? 'Balance' : 'Amount due', money(t.due), 'tot'); }
    sheet.append(sum);
    if (iv.payment) { sheet.append(el('div', 'lbl', 'Payment details'), el('div', 'pre', iv.payment)); }
    if (iv.notes) sheet.append(el('p', 'notes pre', iv.notes));
  }

  /* ---------- PDF ---------- */
  async function makePdf() {
    const { PDFDocument, StandardFonts, rgb } = PDFLib, t = totals();
    const doc = await PDFDocument.create(), page = doc.addPage([595.28, 841.89]);
    doc.setTitle(iv.kind + ' ' + iv.number); doc.setCreator('Agints invoice maker (agints.tech)');
    const R = await doc.embedFont(StandardFonts.Helvetica), B = await doc.embedFont(StandardFonts.HelveticaBold);
    const ok = (s) => { try { R.encodeText(s); return true; } catch (e) { return false; } };
    const symOk = ok(money(123456));
    const m = (c) => money(c, !symOk);
    if (!ok(JSON.stringify([iv.from_name, iv.from_addr, iv.from_contact, iv.from_tax, iv.to_name, iv.to_addr, iv.to_contact, iv.payment, iv.notes, iv.number, t.rows.map(r => r.d)]))) throw Object.assign(new Error(), { nonlatin: true });
    const ink = rgb(.1, .1, .12), grey = rgb(.4, .4, .45), line = rgb(.85, .85, .88), M = 50, W = 495.28, PH = 841.89;
    const txt = (s, x, y, o = {}) => { const f = o.font || R, size = o.size || 10; const w = f.widthOfTextAtSize(s, size); page.drawText(s, { x: o.right ? x - w : x, y, size, font: f, color: o.color || ink }); };
    const multi = (s, x, y, o = {}) => { String(s).split('\n').forEach(l => { txt(l, x, y, o); y -= (o.size || 10) * 1.35; }); return y; };
    let yL = PH - M;
    if (iv.logo) { const img = await doc.embedPng(Uint8Array.from(atob(iv.logo.split(',')[1]), c => c.charCodeAt(0))); const h = 48, w = Math.min(160, h * img.width / img.height); page.drawImage(img, { x: M, y: yL - h, width: w, height: w * img.height / img.width }); yL -= 60; }
    txt(iv.from_name || '', M, yL - 12, { font: B, size: 13 }); yL -= 30;
    yL = multi([iv.from_addr, iv.from_contact, iv.from_tax && 'Tax no. ' + iv.from_tax].filter(Boolean).join('\n'), M, yL, { color: grey, size: 9.5 });
    let yR = PH - M; txt(iv.kind.toUpperCase(), M + W, yR - 22, { font: B, size: 24, right: true }); yR -= 42;
    [['#', iv.number], ['Date', fmtDate(iv.date)], iv.due && [$('[data-duelabel]').textContent, fmtDate(iv.due)]].filter(Boolean).forEach(([k, v]) => { txt(k + '  ' + v, M + W, yR, { right: true, size: 10 }); yR -= 14; });
    let y = Math.min(yL, yR) - 24;
    txt($('[data-tolabel]').textContent.toUpperCase(), M, y, { font: B, size: 8.5, color: grey }); y -= 15;
    txt(iv.to_name || '', M, y, { font: B, size: 11 }); y -= 14;
    y = multi([iv.to_addr, iv.to_contact].filter(Boolean).join('\n'), M, y, { color: grey, size: 9.5 }) - 16;
    // Items table
    const cols = [M, M + 290, M + 370, M + W];
    page.drawRectangle({ x: M, y: y - 6, width: W, height: 22, color: rgb(.95, .94, .92) });
    txt('DESCRIPTION', M + 6, y, { font: B, size: 8.5, color: grey }); txt('QTY', cols[1] + 30, y, { font: B, size: 8.5, color: grey, right: true });
    txt('PRICE', cols[2] + 50, y, { font: B, size: 8.5, color: grey, right: true }); txt('AMOUNT', cols[3] - 6, y, { font: B, size: 8.5, color: grey, right: true });
    y -= 24;
    const wrap = (s, width) => { const out = []; let l = ''; s.split(/\s+/).forEach(w => { const tt = l ? l + ' ' + w : w; if (R.widthOfTextAtSize(tt, 10) <= width) l = tt; else { if (l) out.push(l); l = w; } }); out.push(l); return out; };
    let page2 = false;
    for (const r of t.rows) {
      const ls = wrap(r.d || '', 270);
      if (y - ls.length * 13 < 170) { page2 = true; break; }
      ls.forEach((l, i) => txt(l, M + 6, y - i * 13));
      txt(String(r.q), cols[1] + 30, y, { right: true }); txt(m(r.unit), cols[2] + 50, y, { right: true }); txt(m(r.line), cols[3] - 6, y, { right: true });
      y -= ls.length * 13 + 6; page.drawLine({ start: { x: M, y: y + 2 }, end: { x: M + W, y: y + 2 }, thickness: .6, color: line }); y -= 10;
    }
    if (page2) throw new Error('Too many items for one page. Combine some lines, or split into two invoices.');
    // Totals
    const rows = [['Subtotal', m(t.sub)]];
    if (t.disc) rows.push(['Discount', '-' + m(t.disc)]); if (t.rate) rows.push([(iv.tax_name || 'Tax') + ' (' + t.rate + '%)', m(t.tax)]);
    rows.push(['Total', m(t.total), true]); if (t.paid) { rows.push(['Paid', '-' + m(t.paid)]); rows.push([iv.kind === 'Receipt' ? 'Balance' : 'Amount due', m(t.due), true]); }
    rows.forEach(([k, v, bold]) => { txt(k, M + W - 200, y, { font: bold ? B : R, size: bold ? 12 : 10 }); txt(v, M + W - 6, y, { font: bold ? B : R, size: bold ? 12 : 10, right: true }); y -= bold ? 20 : 15; });
    y -= 14;
    if (iv.payment) { txt('PAYMENT DETAILS', M, y, { font: B, size: 8.5, color: grey }); y = multi(iv.payment, M, y - 14, { size: 9.5 }) - 8; }
    if (iv.notes) multi(iv.notes, M, y, { size: 9.5, color: grey });
    return doc.save();
  }
  const bump = (n) => { const mm = String(n || '').match(/^(.*?)(\d+)(\D*)$/); return mm ? mm[1] + String(+mm[2] + 1).padStart(mm[2].length, '0') + mm[3] : (n || 'INV') + '-2'; };

  $('[data-pdf]').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget; btn.disabled = true; out.innerHTML = '';
    try {
      const blob = new Blob([await makePdf()], { type: 'application/pdf' }), name = (iv.kind + '-' + (iv.number || '')).replace(/[^\w\-]+/g, '-') + '.pdf';
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.className = 'btn sm'; a.textContent = 'Download ' + name;
      out.append(a); a.click();
      if (iv.kind === 'Invoice' && iv.number === iv.next) { iv.next = bump(iv.number); save(); }
    } catch (e) {
      const p = document.createElement('p'); p.className = 'flash';
      p.textContent = e.nonlatin ? 'Some text uses letters the built-in PDF font cannot show. Use Print and choose "Save as PDF" instead.' : (e.message || 'Something went wrong making the PDF.');
      out.append(p);
      if (e.nonlatin) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = 'Print / Save as PDF'; b.onclick = () => window.print(); out.append(b); }
    }
    btn.disabled = false;
  });
  $('[data-new]').addEventListener('click', () => { if (!confirm('Start a new invoice? Your business details are kept.')) return; iv = fresh(iv); save(); fill(); out.innerHTML = ''; });
  $('[data-sample]').addEventListener('click', () => {
    iv = Object.assign(fresh(), { from_name: 'Brightline Studio', from_contact: 'hello@brightline.example', from_addr: '12 Market Street\nAustin, TX 78701', to_name: 'Parcelo Ltd', to_contact: 'accounts@parcelo.example', to_addr: '400 Harbour Road\nSeattle, WA 98101',
      currency: 'USD', tax_rate: '8.25', tax_name: 'Sales tax', payment: 'Bank transfer: Brightline Studio, account details on request\nPayPal: pay@brightline.example', items: [{ d: 'Website design (5 pages)', q: 1, p: '1200' }, { d: 'Logo refresh', q: 1, p: '350' }, { d: 'Content updates (hours)', q: 6, p: '45' }] });
    save(); fill();
  });
  /* ---------- Brand kit (Pro): business details saved to the account ---------- */
  const BRAND_KEYS = ['from_name', 'from_contact', 'from_addr', 'from_tax', 'payment', 'notes', 'tax_name', 'tax_rate', 'currency', 'next', 'logo'];
  let brandApi = null;
  const saveBrand = async (quiet) => {
    if (!brandApi || brandApi.plan === 'free' || brandApi.plan === 'none') return;
    const body = {}; BRAND_KEYS.forEach(k => { if (iv[k] !== undefined && iv[k] !== null) body[k] = iv[k]; });
    const r = await fetch('/api/brand', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': brandApi.csrf }, body: JSON.stringify(body), credentials: 'same-origin' }).catch(() => null);
    if (!quiet) { const p = document.createElement('p'); p.className = 'small ' + (r && r.ok ? 'okt' : 'bad'); p.textContent = r && r.ok ? '✓ Saved to your account. It will fill in on your other devices.' : 'Could not save the brand kit. Please log in again.'; out.replaceChildren(p); }
  };
  fetch('/api/brand', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(d => {
    if (!d) return; brandApi = d;
    const bar = $('[data-pdf]').parentElement;
    if (d.plan === 'pro' || d.plan === 'business') {
      if (d.brand) { BRAND_KEYS.forEach(k => { if (d.brand[k] !== undefined && d.brand[k] !== '') iv[k] = d.brand[k]; }); if (iv.next && !iv.to_name) iv.number = iv.next; save(); fill(); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost sm'; b.textContent = '⭐ Save as my brand kit'; b.addEventListener('click', () => saveBrand(false)); bar.append(b);
      $('[data-pdf]').addEventListener('click', () => setTimeout(() => saveBrand(true), 600));
    } else {
      const a = document.createElement('a'); a.href = '/pricing#pro'; a.className = 'btn link small'; a.textContent = 'Use your details on every device with Pro'; bar.append(a);
    }
  }).catch(() => {});

  fill();
})();
