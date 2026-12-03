// Image converter: the browser decodes the image and re-encodes it with a canvas. Nothing is uploaded.
const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), list = $('[data-list]'), msg = $('[data-msg]'), q = $('[data-q]'), fmt = $('[data-fmt]'), bg = $('[data-bg]'), max = $('[data-max]');
const done = []; let queue = Promise.resolve();
const kb = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
q.addEventListener('input', () => { $('[data-qv]').textContent = q.value + '%'; });
fmt.addEventListener('change', () => { q.disabled = fmt.value === 'image/png'; bg.disabled = fmt.value !== 'image/jpeg'; });

async function decode(f) {
  try { return await createImageBitmap(f); } catch (e) {
    // SVG and some ICO files need an <img> to decode
    const url = URL.createObjectURL(f);
    try { const im = new Image(); im.src = url; await im.decode(); const w = im.naturalWidth || 1024, h = im.naturalHeight || 1024; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); return c; }
    finally { URL.revokeObjectURL(url); }
  }
}
async function convert(f) {
  const src = await decode(f), lim = +max.value || 0, s = lim ? Math.min(1, lim / Math.max(src.width, src.height)) : 1;
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(src.width * s)); c.height = Math.max(1, Math.round(src.height * s));
  const x = c.getContext('2d'); if (fmt.value === 'image/jpeg') { x.fillStyle = bg.value; x.fillRect(0, 0, c.width, c.height); }
  x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height);
  const blob = await new Promise((r, j) => c.toBlob(b => b ? r(b) : j(), fmt.value, +q.value / 100));
  if (fmt.value === 'image/webp' && blob.type !== 'image/webp') throw new Error('nowebp');
  return blob;
}
function add(f) {
  const li = document.createElement('li'), name = document.createElement('span'), st = document.createElement('span');
  name.textContent = f.name; st.className = 'small muted'; st.textContent = 'Waiting…'; li.append(name, st); list.append(li);
  queue = queue.then(async () => {
    st.textContent = 'Converting…';
    try {
      const blob = await convert(f), outName = f.name.replace(/\.[^.]+$/, '') + '.' + EXT[fmt.value];
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = outName; a.className = 'btn sm'; a.textContent = 'Save ' + outName + ' (' + kb(blob.size) + ')';
      const img = document.createElement('img'); img.src = a.href; img.alt = ''; img.className = 'hthumb';
      li.replaceChildren(img, a); done.push(a);
      $('[data-allbar]').classList.toggle('hidden', done.length < 2);
    } catch (e) { st.textContent = e.message === 'nowebp' ? 'This browser can\'t save WebP. Choose JPG or PNG.' : 'Could not read this file as an image.'; st.className = 'small bad'; }
  });
}
const take = (files) => { msg.innerHTML = ''; if (!window.agintsBatch(list.children.length + files.length)) return; [...files].forEach(add); };
pick.addEventListener('click', () => input.click());
pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
input.addEventListener('change', () => { take(input.files); input.value = ''; });
['dragover', 'dragenter'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => pick.addEventListener(t, (e) => { e.preventDefault(); pick.classList.remove('over'); }));
pick.addEventListener('drop', (e) => take(e.dataTransfer.files));
$('[data-all]').addEventListener('click', async () => { for (const a of done) { a.click(); await new Promise(r => setTimeout(r, 350)); } });
window.addEventListener('agints-file', (e) => { e.preventDefault(); take([e.detail]); });
