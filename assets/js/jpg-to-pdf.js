// JPG to PDF: photos are placed on PDF pages with pdf-lib, in your browser. Nothing is uploaded.
import { kb, dropzone, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const list = $('[data-list]'), msg = $('[data-msg]'), run = $('[data-run]'), out = $('[data-out]');
let items = [];
const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };

function render() {
  list.replaceChildren();
  items.forEach((it, i) => {
    const li = document.createElement('li'), img = document.createElement('img'), name = document.createElement('span'), btns = document.createElement('span');
    img.className = 'hthumb'; img.alt = ''; img.src = it.url; name.textContent = (i + 1) + '. ' + it.file.name; name.style.flex = '1';
    const mk = (label, text, fn, dis) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm ghost'; b.textContent = text; b.setAttribute('aria-label', label); b.disabled = dis; b.addEventListener('click', fn); return b; };
    btns.className = 'sbtns';
    btns.append(mk('Move up ' + it.file.name, '↑', () => { [items[i - 1], items[i]] = [items[i], items[i - 1]]; render(); }, i === 0),
      mk('Move down ' + it.file.name, '↓', () => { [items[i + 1], items[i]] = [items[i], items[i + 1]]; render(); }, i === items.length - 1),
      mk('Remove ' + it.file.name, '✕', () => { URL.revokeObjectURL(it.url); items.splice(i, 1); render(); }, false));
    li.append(img, name, btns); list.append(li);
  });
  run.disabled = !items.length; msg.textContent = items.length ? items.length + ' photo' + (items.length > 1 ? 's' : '') + ', one per page. Use the arrows to change the order.' : '';
}
dropzone($('[data-pick]'), (fs) => { fs.filter(f => /^image\//.test(f.type)).forEach(f => items.push({ file: f, url: URL.createObjectURL(f) })); out.replaceChildren(); render(); });

async function jpegBytes(file) { // re-encode so orientation is applied and any format works
  const bmp = await createImageBitmap(file), cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(bmp, 0, 0);
  const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9)); return { bytes: new Uint8Array(await b.arrayBuffer()), w: bmp.width, h: bmp.height };
}
run.addEventListener('click', async () => {
  if (!items.length || !window.agintsAllow()) return;
  run.disabled = true; out.replaceChildren();
  try {
    const pdf = await PDFLib.PDFDocument.create(), size = $('[data-size]').value, margin = +$('[data-margin]').value, orient = $('[data-orient]').value;
    for (let i = 0; i < items.length; i++) {
      msg.textContent = `Adding photo ${i + 1} of ${items.length}…`;
      const { bytes, w, h } = await jpegBytes(items[i].file), img = await pdf.embedJpg(bytes);
      let pw, ph;
      if (size === 'fit') { pw = w * 0.75 + margin * 2; ph = h * 0.75 + margin * 2; }
      else { [pw, ph] = SIZES[size]; const land = orient === 'landscape' || (orient === 'auto' && w > h); if (land) [pw, ph] = [ph, pw]; }
      const page = pdf.addPage([pw, ph]), s = Math.min((pw - margin * 2) / w, (ph - margin * 2) / h);
      page.drawImage(img, { x: (pw - w * s) / 2, y: (ph - h * s) / 2, width: w * s, height: h * s });
    }
    pdf.setProducer('Agints (agints.tech)'); pdf.setCreator('Agints JPG to PDF');
    const blob = new Blob([await pdf.save()], { type: 'application/pdf' }), a = saveLink(blob, 'photos.pdf');
    a.classList.add('coral'); out.append(a); msg.textContent = `Done: ${items.length} page${items.length > 1 ? 's' : ''}, ${kb(blob.size)}.`; a.click();
  } catch (e) { msg.textContent = 'Something went wrong while making the PDF. One of the photos may not be supported.'; }
  run.disabled = false;
});
