// Photo privacy cleaner: read hidden data with exifr, re-draw the pixels on a canvas (which drops every hidden tag),
// and optionally pixelate parts of the photo. Nothing is uploaded.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const pick = $('[data-pick]'), input = $('input', pick), list = $('[data-list]'), msg = $('[data-msg]'), allbar = $('[data-allbar]');
  const jobs = [];
  const kb = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const el = (t, cls, txt) => { const x = document.createElement(t); if (cls) x.className = cls; if (txt !== undefined) x.textContent = txt; return x; };

  async function inspect(file) {
    let tags = {};
    try { tags = await exifr.parse(file, { tiff: true, ifd0: true, exif: true, gps: true, xmp: true, iptc: true, icc: false, mergeOutput: true }) || {}; } catch (e) {}
    const found = [];
    if (typeof tags.latitude === 'number' && typeof tags.longitude === 'number') found.push(['bad', 'Exact location', tags.latitude.toFixed(5) + ', ' + tags.longitude.toFixed(5) + ' (anyone can put this into a map)']);
    const when = tags.DateTimeOriginal || tags.CreateDate || tags.ModifyDate;
    if (when) found.push(['warn', 'Date and time taken', when instanceof Date ? when.toLocaleString() : String(when)]);
    const cam = [tags.Make, tags.Model].filter(Boolean).join(' ');
    if (cam) found.push(['warn', 'Phone or camera', cam]);
    if (tags.LensModel) found.push(['warn', 'Lens', String(tags.LensModel)]);
    if (tags.BodySerialNumber || tags.SerialNumber) found.push(['bad', 'Device serial number', String(tags.BodySerialNumber || tags.SerialNumber)]);
    const who = tags.Artist || tags.Copyright || tags.creator || tags.OwnerName || tags.CameraOwnerName;
    if (who) found.push(['bad', 'Name of the owner', Array.isArray(who) ? who.join(', ') : String(who)]);
    if (tags.Software) found.push(['', 'Software', String(tags.Software)]);
    const other = Object.keys(tags).length;
    return { found, other };
  }

  async function add(file) {
    const job = { file, rects: [] }; jobs.push(job);
    const card = el('div', 'card pcard'), head = el('div', 'phead');
    const thumb = el('canvas', 'pthumb'); thumb.setAttribute('aria-label', 'Photo preview. Drag on it to mark areas to pixelate.');
    const info = el('div'); info.append(el('strong', '', file.name), el('div', 'small muted', kb(file.size)));
    head.append(info); card.append(head);
    const report = el('ul', 'tags'); card.append(report);
    const wrap = el('div', 'pwrap'); wrap.append(thumb); card.append(wrap);
    const hint = el('p', 'small muted', 'To hide a face, number plate or address: drag a box over it on the photo.'); card.append(hint);
    const bar = el('div', 'sbtns'), undo = el('button', 'btn sm ghost', 'Undo box'), go = el('button', 'btn sm coral', 'Download cleaned photo'), out = el('div', 'out');
    undo.type = go.type = 'button'; bar.append(go, undo); card.append(bar, out); list.append(card);
    allbar.classList.toggle('hidden', jobs.length < 2);

    try { job.img = await createImageBitmap(file); }
    catch (e) { card.replaceChildren(el('strong', '', file.name), el('p', 'flash', 'This photo could not be opened. If it is an iPhone HEIC photo, convert it to JPG first.')); return; }
    const { found, other } = await inspect(file);
    if (found.length) found.forEach(([lvl, k, v]) => { const li = el('li', lvl); li.append(el('b', '', k + ': '), document.createTextNode(v)); report.append(li); });
    else report.append(el('li', 'ok', other ? 'No location or camera details found, but ' + other + ' other hidden tags will be removed.' : 'No hidden details found. Cleaning will still re-save it safely.'));

    const draw = (cv, w) => {
      const s = w / job.img.width; cv.width = Math.round(job.img.width * s); cv.height = Math.round(job.img.height * s);
      const ctx = cv.getContext('2d'); ctx.drawImage(job.img, 0, 0, cv.width, cv.height);
      job.rects.forEach(r => pixelate(ctx, r, cv.width, cv.height));
      return cv;
    };
    const redraw = () => draw(thumb, Math.min(job.img.width, 1200));
    redraw();

    // Drag to mark boxes (stored as fractions so they apply at full size)
    let start = null, live = null;
    const pos = (e) => { const r = thumb.getBoundingClientRect(); return [Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1), Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1)]; };
    thumb.addEventListener('pointerdown', (e) => { e.preventDefault(); thumb.setPointerCapture(e.pointerId); start = pos(e); live = { x: start[0], y: start[1], w: 0, h: 0 }; job.rects.push(live); });
    thumb.addEventListener('pointermove', (e) => { if (!start) return; const p = pos(e); Object.assign(live, { x: Math.min(start[0], p[0]), y: Math.min(start[1], p[1]), w: Math.abs(p[0] - start[0]), h: Math.abs(p[1] - start[1]) }); redraw(); });
    const end = () => { if (!start) return; start = null; if (live.w < 0.01 || live.h < 0.01) job.rects.pop(); redraw(); };
    thumb.addEventListener('pointerup', end); thumb.addEventListener('pointercancel', end);
    undo.addEventListener('click', () => { job.rects.pop(); redraw(); });

    job.clean = async () => {
      const cv = draw(document.createElement('canvas'), job.img.width);
      const png = file.type === 'image/png', type = png ? 'image/png' : 'image/jpeg';
      const blob = await new Promise(r => cv.toBlob(r, type, 0.92));
      const name = file.name.replace(/\.[^.]+$/, '') + '-clean.' + (png ? 'png' : 'jpg');
      const a = el('a', 'btn sm', 'Saved: ' + name + ' (' + kb(blob.size) + ')'); a.href = URL.createObjectURL(blob); a.download = name;
      out.replaceChildren(a); a.click();
      const after = await inspect(blob);
      out.append(el('p', 'small ' + (after.found.length ? 'bad' : 'okt'), after.found.length ? 'Warning: some details are still present.' : '✓ Checked: the saved copy has no location, date or camera details.'));
    };
    go.addEventListener('click', async () => { go.disabled = true; try { await job.clean(); } catch (e) { out.replaceChildren(el('p', 'flash', 'Could not save this photo.')); } go.disabled = false; });
  }

  function pixelate(ctx, r, W, H) {
    const x = Math.round(r.x * W), y = Math.round(r.y * H), w = Math.max(1, Math.round(r.w * W)), h = Math.max(1, Math.round(r.h * H));
    const block = Math.max(6, Math.round(Math.max(w, h) / 10)), d = ctx.getImageData(x, y, w, h), p = d.data;
    for (let by = 0; by < h; by += block) for (let bx = 0; bx < w; bx += block) {
      let rs = 0, gs = 0, bs = 0, n = 0;
      for (let yy = by; yy < Math.min(by + block, h); yy++) for (let xx = bx; xx < Math.min(bx + block, w); xx++) { const i = (yy * w + xx) * 4; rs += p[i]; gs += p[i + 1]; bs += p[i + 2]; n++; }
      rs /= n; gs /= n; bs /= n;
      for (let yy = by; yy < Math.min(by + block, h); yy++) for (let xx = bx; xx < Math.min(bx + block, w); xx++) { const i = (yy * w + xx) * 4; p[i] = rs; p[i + 1] = gs; p[i + 2] = bs; p[i + 3] = 255; }
    }
    ctx.putImageData(d, x, y);
  }

  const take = (files) => { msg.innerHTML = ''; [...files].forEach(f => { if (/^image\/(jpeg|png|webp)$/.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name)) add(f); else msg.innerHTML = '<p class="flash">Some files were skipped: only JPG, PNG and WebP photos work here.</p>'; }); };
  pick.addEventListener('click', (e) => { if (!e.target.closest('a')) input.click(); });
  pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { take(input.files); input.value = ''; });
  ['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
  pick.addEventListener('drop', (e) => take(e.dataTransfer.files));
  $('[data-all]').addEventListener('click', async () => { for (const j of jobs) if (j.clean) { await j.clean(); await new Promise(r => setTimeout(r, 400)); } });
})();
