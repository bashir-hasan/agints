// Makes the blog pictures in assets/img/blog/ for every guide that doesn't have them yet:
//   <slug>-shot.webp  1200×675  a screenshot of the guide's tool page
//   <slug>.webp       1200×630  the featured picture (title, Agints branding and the tool screenshot)
//   <slug>.jpg        the same featured picture as JPEG, used for link previews (og:image)
// Usage, from the repo root (config.php must exist, Playwright and PHP installed):
//   node tests/blog-images.js [--base https://agints.tech] [--force] [slug ...]
// Screenshots come from --base (the live site by default, so pages that need the database, like the chat, work).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets/img/blog');
const args = process.argv.slice(2);
const force = args.includes('--force');
const bi = args.indexOf('--base');
const BASE = bi >= 0 ? args[bi + 1] : 'https://agints.tech';
const only = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--base');

const posts = JSON.parse(execFileSync('php', [path.join(ROOT, 'tests/blog_posts.php')], { cwd: ROOT }).toString());
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'assets/fonts', f)).toString('base64');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'assets/img/logo.svg')).toString('base64');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ACCENTS = [['#ff5b2e', '#ffc83d'], ['#8b5cf6', '#ff5b2e'], ['#22c55e', '#ffc83d'], ['#3b82f6', '#8b5cf6'], ['#ec4899', '#ff5b2e'], ['#ffc83d', '#ff5b2e']];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function cover(p, shot) {
  const [a1, a2] = ACCENTS[hash(p.slug) % ACCENTS.length];
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(${font('bricolage-grotesque-latin-800-normal.woff2')});font-weight:800}
@font-face{font-family:I;src:url(${font('inter-latin-500-normal.woff2')});font-weight:500}
@font-face{font-family:I;src:url(${font('inter-latin-600-normal.woff2')});font-weight:600}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#0f0e15;font-family:I,sans-serif;color:#f2eee7;position:relative}
.glow{position:absolute;inset:0;background:radial-gradient(700px 500px at 85% 110%,${a1}55,transparent 70%),radial-gradient(500px 400px at -5% -10%,${a2}33,transparent 70%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:40px 40px}
.brand{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:14px;font:600 22px I}
.brand img{width:44px;height:44px}.brand span{color:#b9b4c3}.brand b{color:${a2};font-weight:600}
.t{position:absolute;left:64px;top:140px;width:560px;font:800 50px/1.08 B;letter-spacing:-.5px}
.tool{position:absolute;left:64px;bottom:56px;display:flex;gap:10px;align-items:center;font:600 19px I;color:#e9e4dc}
.tool i{width:12px;height:12px;border-radius:50%;background:${a1};box-shadow:0 0 0 5px ${a1}33}
.shot{position:absolute;left:660px;top:92px;width:640px;border-radius:18px;overflow:hidden;border:1px solid #ffffff26;box-shadow:0 30px 80px #000a,0 0 0 8px #ffffff0a;transform:rotate(-2deg)}
.shot .bar{height:30px;background:#1d1b26;display:flex;gap:7px;align-items:center;padding:0 12px}.shot .bar i{width:10px;height:10px;border-radius:50%;background:#ffffff30}
.shot img{display:block;width:100%}
</style></head><body><div class="glow"></div><div class="grid"></div>
<div class="brand"><img src="${logo}" alt=""><span>agints.tech · <b>Guide</b></span></div>
<h1 class="t" id="t">${esc(p.title)}</h1>
${p.name ? `<div class="tool"><i></i>Free tool: ${esc(p.name.replace(/^./, (c) => c.toUpperCase()))}</div>` : ''}
<div class="shot"><div class="bar"><i></i><i></i><i></i></div><img src="${shot}" alt=""></div>
<script>const t=document.getElementById('t');let s=50;while(t.scrollHeight>330&&s>30){s-=2;t.style.fontSize=s+'px'}</script>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  // No analytics or cookie notice for these visits.
  await ctx.addInitScript(() => { try { localStorage.setItem('agints.analytics', 'no'); } catch (e) {} });
  const enc = await ctx.newPage();
  const webp = async (png, w, h, type = 'image/webp', q = 0.82) => enc.evaluate(async ([d, w, h, type, q]) => {
    const im = new Image(); im.src = d; await im.decode();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const s = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * s) / 2, 0, im.width * s, im.height * s);
    return c.toDataURL(type, q).split(',')[1];
  }, ['data:image/png;base64,' + png.toString('base64'), w, h, type, q]).then((s) => Buffer.from(s, 'base64'));
  let made = 0;
  for (const p of posts) {
    if (only.length && !only.includes(p.slug)) continue;
    const fShot = path.join(OUT, p.slug + '-shot.webp'), fCover = path.join(OUT, p.slug + '.webp');
    if (!force && fs.existsSync(fShot) && fs.existsSync(fCover) && fs.existsSync(fCover.replace(/\.webp$/, '.jpg'))) continue;
    const pg = await ctx.newPage();
    try {
      await pg.goto(BASE + p.url, { waitUntil: 'load', timeout: 45000 });
      await pg.addStyleTag({ content: '.consent,.chx-online,.chx-human,[data-chat-online-wrap]{display:none!important}*{caret-color:transparent!important}' });
      await pg.waitForTimeout(1500);
      const png = await pg.screenshot({ clip: { x: 0, y: 69, width: 1280, height: 720 } });
      fs.writeFileSync(fShot, await webp(png, 1200, 675));
      const cv = await ctx.newPage(); await cv.setViewportSize({ width: 1200, height: 630 });
      await cv.setContent(cover(p, 'data:image/png;base64,' + png.toString('base64')), { waitUntil: 'load' });
      await cv.evaluate(() => document.fonts.ready); await cv.waitForTimeout(150);
      const coverPng = await cv.screenshot();
      fs.writeFileSync(fCover, await webp(coverPng, 1200, 630));
      fs.writeFileSync(fCover.replace(/\.webp$/, '.jpg'), await webp(coverPng, 1200, 630, 'image/jpeg', 0.86)); // for social apps that don't read WebP
      await cv.close(); made++; console.log('made', p.slug);
    } catch (e) { console.log('FAILED', p.slug, e.message.split('\n')[0]); }
    await pg.close();
  }
  await b.close();
  console.log(made + ' guide(s) done');
})();
