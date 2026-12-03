// Protect / unlock PDF with QPDF (WebAssembly) in your browser. Nothing is uploaded.
// Unlock only works with the PDF's real password: the password you type is checked by QPDF before anything is removed.
import { makeZip, kb, dropzone, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const mode = document.querySelector('[data-mode]').getAttribute('data-mode'); // 'protect' | 'unlock'
const list = $('[data-list]'), msg = $('[data-msg]'), run = $('[data-run]'), out = $('[data-out]');
let files = [];
const results = [];

async function qpdf(args, input) {
  let text = '';
  // This QPDF build binds console.log/error when it starts, so give it quiet ones that collect its messages instead.
  const keep = [console.log, console.error];
  console.log = console.error = (...a) => { text += a.join(' ') + '\n'; };
  let m; try { m = await window.Module({ locateFile: () => '/assets/vendor/qpdf/qpdf.wasm', noInitialRun: true }); } finally { [console.log, console.error] = keep; }
  m.FS.writeFile('/in.pdf', input);
  let code = 0; try { code = m.callMain(args); } catch (e) { code = e && typeof e.status === 'number' ? e.status : 2; }
  let output = null; try { output = m.FS.readFile('/out.pdf'); } catch (e) {}
  return { code, text, output };
}

function render() {
  list.replaceChildren();
  files.forEach((f) => { const li = document.createElement('li'), n = document.createElement('span'), s = document.createElement('span'); n.textContent = f.name; s.className = 'small muted'; s.textContent = kb(f.size); li.append(n, s); list.append(li); });
  run.disabled = !files.length;
}
dropzone($('[data-pick]'), (fs) => {
  const pdfs = fs.filter(f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name));
  const all = files.concat(pdfs); if (!window.agintsBatch(all.length)) return;
  files = all; out.replaceChildren(); results.length = 0; msg.textContent = ''; render();
});
$('[data-clear]').addEventListener('click', () => { files = []; results.length = 0; out.replaceChildren(); render(); });
$('[data-show]')?.addEventListener('change', (e) => document.querySelectorAll('input[data-pw]').forEach(i => { i.type = e.target.checked ? 'text' : 'password'; }));

async function protect(bytes) {
  const user = $('[data-pw]').value, again = $('[data-pw2]').value;
  if (user.length < 4) throw new Error('short'); if (user !== again) throw new Error('match');
  if ((await state(bytes)).enc) throw new Error('already');
  let owner = $('[data-owner]').value;
  const print = $('[data-print]').checked ? 'full' : 'none', copy = $('[data-copy]').checked ? 'y' : 'n', edit = $('[data-edit]').checked ? 'all' : 'none';
  const restricted = print === 'none' || copy === 'n' || edit === 'none';
  if (!owner) owner = restricted ? crypto.getRandomValues(new Uint32Array(4)).join('-') : user; // a random owner password keeps the restrictions in force
  const r = await qpdf(['--encrypt', user, owner, '256', '--print=' + print, '--extract=' + copy, '--modify=' + edit, '--', '/in.pdf', '/out.pdf'], bytes);
  if ((r.code === 0 || r.code === 3) && r.output) return r.output;
  throw new Error('fail');
}
// Note: this WebAssembly build of QPDF exits with 2 when a file can't be opened without its password.
async function state(bytes) {
  const opens = [0, 3].includes((await qpdf(['--show-encryption', '/in.pdf'], bytes)).code);
  const enc = !opens || (await qpdf(['--is-encrypted', '/in.pdf'], bytes)).code === 0;
  return { opens, enc };
}
async function unlock(bytes) {
  const pw = $('[data-pw]').value; if (!pw) throw new Error('empty');
  const st = await state(bytes); if (!st.enc) throw new Error('plain');
  // QPDF only opens the file if the typed password is its real open (user) or permissions (owner) password.
  const check = await qpdf(['--show-encryption', '--password=' + pw, '/in.pdf'], bytes);
  if (check.code !== 0 && check.code !== 3) throw new Error(st.opens ? 'owner' : 'wrong');
  const r = await qpdf(['--password=' + pw, '--decrypt', '/in.pdf', '/out.pdf'], bytes);
  if ((r.code === 0 || r.code === 3) && r.output) return r.output;
  throw new Error('fail');
}
const WHY = { short: 'Use a password of at least 4 characters (longer is safer).', match: 'The two passwords are different.', already: 'This PDF already has a password. Unlock it first.',
  empty: 'Type the PDF\'s password.', plain: 'This PDF has no password.', wrong: 'Wrong password.', owner: 'Wrong password. This PDF opens without a password but its author restricted printing or copying; removing that needs its permissions (owner) password.', fail: 'Could not process this PDF.' };

run.addEventListener('click', async () => {
  if (!files.length || !window.agintsAllow() || !window.agintsBatch(files.length)) return;
  if (!window.Module) { msg.textContent = 'The PDF engine did not load. Refresh the page and try again.'; return; }
  run.disabled = true; out.replaceChildren(); results.length = 0; list.replaceChildren(); let ok = 0;
  for (const f of files) {
    const li = document.createElement('li'), n = document.createElement('span'), s = document.createElement('span'); n.textContent = f.name; s.className = 'small muted'; s.textContent = 'Working…'; li.append(n, s); list.append(li);
    try {
      const data = await (mode === 'protect' ? protect : unlock)(new Uint8Array(await f.arrayBuffer()));
      const name = f.name.replace(/\.pdf$/i, '') + (mode === 'protect' ? '-protected' : '-unlocked') + '.pdf', blob = new Blob([data], { type: 'application/pdf' });
      li.replaceChildren(n, saveLink(blob, name)); results.push({ name, data: blob }); ok++;
    } catch (e) { s.className = 'small bad'; s.textContent = WHY[e.message] || WHY.fail; if (e.message === 'short' || e.message === 'match') break; }
  }
  run.disabled = false;
  if (ok) {
    msg.textContent = mode === 'protect' ? `Done: ${ok} PDF${ok > 1 ? 's' : ''} protected with 256-bit AES. Keep the password safe: it cannot be recovered.` : `Done: ${ok} PDF${ok > 1 ? 's' : ''} unlocked.`;
    if (ok === 1) list.querySelector('a').click();
    else { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn coral'; b.textContent = 'Download all as ZIP'; b.addEventListener('click', async () => { const a = saveLink(await makeZip(results), (mode === 'protect' ? 'protected' : 'unlocked') + '-pdfs.zip'); document.body.append(a); a.click(); a.remove(); }); out.append(b); }
  } else msg.textContent = '';
});
