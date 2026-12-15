<section class="page"><div class="wrap narrow stack">
  <span class="tag tagc">About</span>
  <h1>Why Agints exists</h1>
  <p>Every day, millions of people upload their passports, contracts, payslips, CVs and family photos to free "online tool" websites, just to sign a form, shrink a photo or merge two PDFs. Most have no idea where those files go, who keeps them, or for how long. Many of these sites also hide the download behind a sign-up or a paywall.</p>
  <p><strong>Agints takes the opposite approach.</strong> Each tool does one everyday job entirely on your own phone or computer. Nothing is uploaded. There is no sign-up and no ads, it works in any country, and it keeps working offline. Browsers became powerful enough for this only recently (WebAssembly, device cameras, built-in speech), which is why it is possible now.</p>

  <h3>Who it helps</h3>
  <ul>
    <li><strong>Job seekers, renters and visa applicants</strong> signing forms and making CVs without handing ID documents to strangers.</li>
    <li><strong>Small shops, freelancers and tradespeople</strong> making invoices and QR codes that never expire or go behind a paywall.</li>
    <li><strong>Students, people with dyslexia or low vision</strong> listening to documents and reading small print.</li>
    <li><strong>Anyone posting photos online</strong>, who can remove hidden location data first.</li>
  </ul>

  <h3>How it makes money</h3>
  <p>No ads and no selling of data, ever. Instead:</p>
  <ul>
    <li><strong>Free:</strong> everyone gets <?= free_limit() ?> tasks a day with every tool, no account needed.</li>
    <li><strong>Pro (<?= e((string)cfg('price_pro', '$4')) ?>/month):</strong> unlimited use, for people who use it every day.</li>
    <li><strong>Business (<?= e((string)cfg('price_business', '$19')) ?>/month):</strong> organisations that collect documents from the public (HR and job portals, schools, clinics, government services) put Agints tools inside their own websites. Their visitors fill, sign and shrink files on their own devices, so the organisation collects less personal data.</li>
  </ul>
  <p>See <a href="/pricing">pricing</a>.</p>

  <h3>Roadmap</h3>
  <ul>
    <li><strong>Now:</strong> 10 private tools across ten everyday areas, installable as an app, working offline, open source.</li>
    <li><strong>Next:</strong> more languages for the interface and text recognition.</li>
    <li><strong>Then:</strong> team accounts for Business, and batch processing for Pro.</li>
  </ul>
  <p>Usage is counted anonymously and published openly on the <a href="/stats">usage page</a>.</p>

  <h3 id="built-with">How it's built, and with what</h3>
  <p>The product, the tool designs and the privacy approach are Agints' own. The heavy lifting inside each tool uses respected open-source libraries, each used under its licence and stored on this site (no third-party servers):</p>
  <table class="credits">
    <tr><th>Library</th><th>Used for</th><th>Licence</th></tr>
    <tr><td><a href="https://github.com/mozilla/pdf.js" rel="noopener">pdf.js</a> (Mozilla)</td><td>Showing and reading PDFs</td><td>Apache-2.0</td></tr>
    <tr><td><a href="https://github.com/Hopding/pdf-lib" rel="noopener">pdf-lib</a></td><td>Writing PDFs (signing, CVs, invoices, merging)</td><td>MIT</td></tr>
    <tr><td><a href="https://github.com/naptha/tesseract.js" rel="noopener">tesseract.js</a> + Tesseract language data</td><td>Text recognition (OCR, magnifier)</td><td>Apache-2.0</td></tr>
    <tr><td><a href="https://github.com/hoppergee/heic-to" rel="noopener">heic-to</a> with <a href="https://github.com/strukturag/libheif" rel="noopener">libheif</a></td><td>HEIC to JPG</td><td>LGPL-3.0 (unmodified, replaceable)</td></tr>
    <tr><td><a href="https://github.com/MikeKovarik/exifr" rel="noopener">exifr</a></td><td>Reading hidden photo data</td><td>MIT</td></tr>
    <tr><td><a href="https://github.com/kazuhikoarase/qrcode-generator" rel="noopener">qrcode-generator</a></td><td>QR codes</td><td>MIT</td></tr>
    <tr><td><a href="https://threejs.org" rel="noopener">three.js</a></td><td>3D games and Lab experiments</td><td>MIT</td></tr>
<tr><td><a href="https://github.com/pmndrs/cannon-es" rel="noopener">cannon-es</a></td><td>Real physics in the Lab physics sandbox</td><td>MIT</td></tr>
<tr><td><a href="https://github.com/gkjohnson/three-gpu-pathtracer" rel="noopener">three-gpu-pathtracer</a> and three-mesh-bvh</td><td>Realistic photo in the Lab physics sandbox</td><td>MIT</td></tr>
<tr><td><a href="https://polyhaven.com" rel="noopener">Poly Haven</a></td><td>Scanned textures, models and HDR skies in the 3D games and Lab</td><td>CC0</td></tr>
<tr><td><a href="https://github.com/Instrument/instrument-serif" rel="noopener">Instrument Serif</a></td><td>The italic display font on the home page</td><td>SIL Open Font License 1.1</td></tr>
<tr><td><a href="https://simpleicons.org" rel="noopener">Simple Icons</a></td><td>Social media icons in the share bar</td><td>CC0</td></tr>
<tr><td><a href="https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words" rel="noopener">List of Dirty, Naughty, Obscene, and Otherwise Bad Words</a> (Shutterstock and contributors)</td><td>Words that keep comments kind (changed: languages merged, very short entries removed)</td><td>CC BY 4.0</td></tr>
  </table>
  <p>Read aloud uses the speech voices built into your browser. Agints was designed and built by its founder with the help of AI coding assistants (Anthropic's Claude), and every tool was tested before release. The full source is public on <a href="https://github.com/bashir-hasan/agints" rel="noopener">GitHub</a>.</p>

  <h3>Built by</h3>
  <p>Md Bashir Hasan Saikat, a web developer with 300+ projects for clients around the world. Contact: <a href="mailto:hello@agints.tech">hello@agints.tech</a>.</p>
</div></section>
