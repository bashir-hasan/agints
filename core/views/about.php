<section class="page"><div class="wrap narrow stack">
  <span class="tag" style="color:var(--coral);font-weight:600">About</span>
  <h1>Why Agints exists</h1>
  <p>Every day, millions of people upload their passports, contracts, payslips, CVs and family photos to free "online tool" websites, just to sign a form, shrink a photo or merge two PDFs. Most have no idea where those files go, who keeps them, or for how long. Many of these sites also hide the download behind a sign-up or a paywall.</p>
  <p><strong>Agints takes the opposite approach.</strong> Each tool does one everyday job entirely on your own phone or computer. Nothing is uploaded. There is no sign-up and no ads, it works in any country, and it keeps working offline. Browsers became powerful enough for this only recently (WebAssembly, on-device video encoding, built-in speech), which is why it is possible now.</p>

  <h3>Who it helps</h3>
  <ul>
    <li><strong>Job seekers, renters and visa applicants</strong> signing forms and making CVs without handing ID documents to strangers.</li>
    <li><strong>Small shops, freelancers and tradespeople</strong> making invoices and QR codes that never expire or go behind a paywall.</li>
    <li><strong>Students, people with dyslexia or low vision</strong> listening to documents and reading small print.</li>
    <li><strong>Anyone posting photos online</strong>, who can remove hidden location data first.</li>
  </ul>

  <h3>How it will sustain itself</h3>
  <p>The tools on this site stay free for individuals, with no ads and no selling of data, because that is the whole point. The plan to make Agints a lasting business:</p>
  <ul>
    <li><strong>Agints for Business:</strong> a low-cost paid plan for small businesses and teams: brand kits for invoices, QR codes and documents, batch processing, and saved templates. Like every Agints tool, it never uploads files.</li>
    <li><strong>Embeddable tools for organisations:</strong> licensed versions of these tools for websites that collect documents from the public (HR and job portals, schools, clinics, government services), so their users can fill, sign and shrink files on their own devices. This helps those organisations collect less personal data.</li>
  </ul>
  <p class="small muted">These are plans, not live products yet. The free tools are live today.</p>

  <h3>Roadmap</h3>
  <ul>
    <li><strong>Now:</strong> 10 private tools across ten everyday areas, installable as an app, working offline, open source.</li>
    <li><strong>Next:</strong> more languages for the interface and text recognition, and "ask your PDF" with a small AI model that runs on the device.</li>
    <li><strong>Then:</strong> Agints for Business and the embeddable tools.</li>
  </ul>
  <p>Usage is counted anonymously and published openly on the <a href="/stats">usage page</a>.</p>

  <h3 id="built-with">How it's built, and with what</h3>
  <p>The product, the tool designs and the privacy approach are Agints' own. The heavy lifting inside each tool uses respected open-source libraries, each used under its licence and stored on this site (no third-party servers):</p>
  <table class="credits">
    <tr><th>Library</th><th>Used for</th><th>Licence</th></tr>
    <tr><td><a href="https://github.com/mozilla/pdf.js" rel="noopener">pdf.js</a> (Mozilla)</td><td>Showing and reading PDFs</td><td>Apache-2.0</td></tr>
    <tr><td><a href="https://github.com/Hopding/pdf-lib" rel="noopener">pdf-lib</a></td><td>Writing PDFs (signing, CVs, invoices, merging)</td><td>MIT</td></tr>
    <tr><td><a href="https://github.com/naptha/tesseract.js" rel="noopener">tesseract.js</a> + Tesseract language data</td><td>Text recognition (OCR, magnifier)</td><td>Apache-2.0</td></tr>
    <tr><td><a href="https://github.com/Vanilagy/mediabunny" rel="noopener">Mediabunny</a></td><td>Video compression with the browser's WebCodecs</td><td>MPL-2.0 (unmodified)</td></tr>
    <tr><td><a href="https://github.com/hoppergee/heic-to" rel="noopener">heic-to</a> with <a href="https://github.com/strukturag/libheif" rel="noopener">libheif</a></td><td>HEIC to JPG</td><td>LGPL-3.0 (unmodified, replaceable)</td></tr>
    <tr><td><a href="https://github.com/MikeKovarik/exifr" rel="noopener">exifr</a></td><td>Reading hidden photo data</td><td>MIT</td></tr>
    <tr><td><a href="https://github.com/kazuhikoarase/qrcode-generator" rel="noopener">qrcode-generator</a></td><td>QR codes</td><td>MIT</td></tr>
  </table>
  <p>Read aloud uses the speech voices built into your browser. Agints was designed and built by its founder with the help of AI coding assistants (Anthropic's Claude), and every tool was tested before release. The full source is public on <a href="https://github.com/bashir-hasan/agints" rel="noopener">GitHub</a>.</p>

  <h3>Built by</h3>
  <p>Md Bashir Hasan Saikat, a web developer with 300+ projects for clients around the world. Contact: <a href="mailto:hello@agints.tech">hello@agints.tech</a>.</p>
</div></section>
