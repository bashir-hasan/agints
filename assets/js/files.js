// Private file tools: everything runs on this device with pdf-lib and canvas. Nothing is uploaded.
(() => {
  const cards = document.querySelectorAll('[data-tool]');
  const kb = (n) => (n / 1024).toFixed(0) + ' KB';
  const saveBlob = (blob, name, out) => {
    const url = URL.createObjectURL(blob);
    out.innerHTML = '';
    const a = document.createElement('a'); a.href = url; a.download = name; a.className = 'btn sm'; a.textContent = 'Download ' + name + ' (' + kb(blob.size) + ')';
    out.append(a); a.click();
  };
  const fail = (out, msg) => { out.innerHTML = ''; const p = document.createElement('p'); p.className = 'flash'; p.textContent = msg; out.append(p); };
  const readBuf = (f) => f.arrayBuffer();
  const loadImg = (f) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(f); });
  const toJpeg = (canvas, q) => new Promise(r => canvas.toBlob(r, 'image/jpeg', q));

  cards.forEach(card => {
    const tool = card.dataset.tool, input = card.querySelector('input[type=file]'), pick = card.querySelector('[data-pick]');
    const run = card.querySelector('[data-run]'), out = card.querySelector('.out'), list = card.querySelector('.filelist');
    let files = [];
    const refresh = () => {
      run.disabled = !files.length;
      if (!list) return;
      list.innerHTML = '';
      files.forEach((f, i) => {
        const li = document.createElement('li'), name = document.createElement('span'), ctl = document.createElement('span');
        name.textContent = (i + 1) + '. ' + f.name + ' · ' + kb(f.size);
        const mk = (t, fn, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn link small'; b.textContent = t; b.setAttribute('aria-label', label); b.onclick = fn; return b; };
        if (i > 0) ctl.append(mk('↑', () => { [files[i - 1], files[i]] = [files[i], files[i - 1]]; refresh(); }, 'Move up'));
        ctl.append(mk('✕', () => { files.splice(i, 1); refresh(); }, 'Remove'));
        li.append(name, ctl); list.append(li);
      });
    };
    const add = (fl) => { const arr = [...fl]; files = input.multiple ? files.concat(arr) : arr.slice(0, 1); refresh(); if (tool === 'idphoto') idPreview(); };
    pick.addEventListener('click', () => input.click());
    pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    input.addEventListener('change', () => { add(input.files); input.value = ''; });
    ['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
    pick.addEventListener('drop', (e) => add(e.dataTransfer.files));

    // ID photo preview
    let img = null;
    const canvas = card.querySelector('canvas');
    const idDraw = (cv) => {
      const [w, h] = card.querySelector('[data-size]').value.split('x').map(Number);
      const zoom = +card.querySelector('[data-zoom]').value / 100, dx = +card.querySelector('[data-x]').value / 100, dy = +card.querySelector('[data-y]').value / 100;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      if (!img) return;
      const target = w / h, src = img.width / img.height;
      let sw = src > target ? img.height * target : img.width, sh = src > target ? img.height : img.width / target;
      sw /= zoom; sh /= zoom;
      const sx = Math.min(Math.max((img.width - sw) / 2 + dx * img.width / 2, 0), img.width - sw);
      const sy = Math.min(Math.max((img.height - sh) / 2 + dy * img.height / 2, 0), img.height - sh);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    };
    const idSize = () => { const [w, h] = card.querySelector('[data-size]').value.split('x').map(Number); return [w, h]; };
    const idPreview = async () => {
      if (files[0]) { try { img = await loadImg(files[0]); } catch (e) { fail(out, 'That photo could not be opened.'); return; } }
      const [w, h] = idSize(); canvas.width = 300; canvas.height = Math.round(300 * h / w); idDraw(canvas);
    };
    const preset = card.querySelector('[data-preset]');
    if (preset) preset.addEventListener('change', () => { if (preset.value) card.querySelector('[data-kb]').value = preset.value; });
    if (tool === 'idphoto') card.querySelectorAll('select,input[type=range]').forEach(i => i.addEventListener('input', idPreview));

    run.addEventListener('click', async () => {
      run.disabled = true; const label = run.textContent; run.textContent = 'Working…';
      try {
        if (tool === 'merge') {
          const doc = await PDFLib.PDFDocument.create();
          for (const f of files) {
            let src;
            try { src = await PDFLib.PDFDocument.load(await readBuf(f)); } catch (e) { throw new Error(f.name + ' is protected by a password or is not a valid PDF.'); }
            (await doc.copyPages(src, src.getPageIndices())).forEach(p => doc.addPage(p));
          }
          saveBlob(new Blob([await doc.save()], { type: 'application/pdf' }), 'merged.pdf', out);
        } else if (tool === 'img2pdf') {
          const doc = await PDFLib.PDFDocument.create();
          for (const f of files) {
            const im = await loadImg(f);
            const scale = Math.min(1, 2000 / Math.max(im.width, im.height));
            const cv = document.createElement('canvas'); cv.width = Math.round(im.width * scale); cv.height = Math.round(im.height * scale);
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            const jpg = await doc.embedJpg(await (await toJpeg(cv, 0.85)).arrayBuffer());
            const A4 = [595.28, 841.89], landscape = cv.width > cv.height, pw = landscape ? A4[1] : A4[0], ph = landscape ? A4[0] : A4[1];
            const s = Math.min((pw - 36) / cv.width, (ph - 36) / cv.height);
            const page = doc.addPage([pw, ph]);
            page.drawImage(jpg, { x: (pw - cv.width * s) / 2, y: (ph - cv.height * s) / 2, width: cv.width * s, height: cv.height * s });
          }
          saveBlob(new Blob([await doc.save()], { type: 'application/pdf' }), 'photos.pdf', out);
        } else if (tool === 'shrink') {
          const im = await loadImg(files[0]);
          const maxKB = +card.querySelector('[data-kb]').value || 200, maxW = +card.querySelector('[data-w]').value || 1600;
          let scale = Math.min(1, maxW / Math.max(im.width, im.height)), blob = null;
          for (let pass = 0; pass < 8; pass++) {
            const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.width * scale)); cv.height = Math.max(1, Math.round(im.height * scale));
            const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0, cv.width, cv.height);
            let lo = 0.3, hi = 0.92, best = null;
            for (let i = 0; i < 7; i++) { const q = (lo + hi) / 2, b = await toJpeg(cv, q); if (b.size <= maxKB * 1024) { best = b; lo = q; } else hi = q; }
            if (best) { blob = best; break; }
            scale *= 0.8;
          }
          if (!blob) throw new Error('Could not get the photo that small. Try a bigger size limit.');
          saveBlob(blob, files[0].name.replace(/\.[^.]+$/, '') + '-small.jpg', out);
        } else if (tool === 'idphoto') {
          const [w, h] = idSize();
          const cv = document.createElement('canvas'); cv.width = Math.round(w / 25.4 * 600); cv.height = Math.round(h / 25.4 * 600); // 600 dpi
          idDraw(cv);
          saveBlob(await toJpeg(cv, 0.95), `id-photo-${w}x${h}mm.jpg`, out);
        }
      } catch (e) { fail(out, e.message || 'Something went wrong with that file.'); }
      run.textContent = label; run.disabled = !files.length;
    });
  });
})();
