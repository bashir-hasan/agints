// HEIC to JPG: Safari can open HEIC itself; elsewhere libheif (WebAssembly, via heic-to) decodes it. Nothing is uploaded.
import { heicTo } from '/assets/vendor/heic-to/heic-to.min.mjs';

const $ = (s) => document.querySelector(s);
const pick = $('[data-pick]'), input = pick.querySelector('input'), list = $('[data-list]'), msg = $('[data-msg]'), q = $('[data-q]'), fmt = $('[data-fmt]');
const done = []; let queue = Promise.resolve();
const kb = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
q.addEventListener('input', () => { $('[data-qv]').textContent = q.value + '%'; });
fmt.addEventListener('change', () => { q.disabled = fmt.value === 'image/png'; });

async function convert(f, type, quality) {
  try { // native decode (Safari, some Android browsers)
    const bmp = await createImageBitmap(f), cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
    const ctx = cv.getContext('2d'); if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); } ctx.drawImage(bmp, 0, 0);
    return await new Promise((r, j) => cv.toBlob(b => b ? r(b) : j(), type, quality));
  } catch (e) { return heicTo({ blob: f, type, quality }); }
}

function add(f) {
  const li = document.createElement('li'), name = document.createElement('span'), st = document.createElement('span');
  name.textContent = f.name; st.className = 'small muted'; st.textContent = 'Waiting…'; li.append(name, st); list.append(li);
  queue = queue.then(async () => {
    st.textContent = 'Converting…';
    const type = fmt.value, ext = type === 'image/png' ? 'png' : 'jpg';
    try {
      const blob = await convert(f, type, +q.value / 100), outName = f.name.replace(/\.(heic|heif)$/i, '') + '.' + ext;
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = outName; a.className = 'btn sm'; a.textContent = 'Save ' + outName + ' (' + kb(blob.size) + ')';
      const img = document.createElement('img'); img.src = a.href; img.alt = ''; img.className = 'hthumb';
      li.replaceChildren(img, a); done.push(a);
      $('[data-allbar]').classList.toggle('hidden', done.length < 2);
      if (done.length === 1 && list.children.length === 1) a.click();
    } catch (e) { st.textContent = 'Could not convert this file. Is it really a HEIC photo?'; st.className = 'small bad'; }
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
