<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Turn a PDF into an editable Word file.</h1>
    <p class="muted">Get the text, headings, bold and lists out of a PDF into a .docx you can edit in Word, Google Docs or LibreOffice. Scanned pages can be read with OCR. <strong>Your PDF never leaves this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF</strong><br><span class="small muted">Nothing is uploaded</span><input type="file" accept="application/pdf,.pdf" hidden></div>
    <div class="row">
      <div class="field"><label for="pw-scan">Scanned pages (no text inside)</label><select id="pw-scan" data-scan><option value="picture">Keep them as pictures</option><option value="ocr">Read the text with OCR (slower)</option></select></div>
      <div class="field"><label for="pw-lang">Language for OCR</label><select id="pw-lang" data-lang>
      <option value="eng">English</option><option value="spa">Spanish</option><option value="fra">French</option><option value="deu">German</option><option value="por">Portuguese</option>
      <option value="ita">Italian</option><option value="ind">Indonesian</option><option value="tur">Turkish</option><option value="rus">Russian</option><option value="ara">Arabic</option>
      <option value="hin">Hindi</option><option value="chi_sim">Chinese (simplified)</option><option value="eng+spa">English + Spanish</option><option value="eng+fra">English + French</option></select>
      </div>
    </div>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Convert to Word</button></div>
    <progress data-bar max="1" value="0" hidden style="width:100%"></progress>
    <div class="out" data-msg aria-live="polite"></div><div class="sbtns" data-out></div>
    <p class="hint" style="margin:0">Good to know: text, headings, bold, italics, lists and page breaks are kept. Complex layouts such as tables, columns and text boxes come out as plain paragraphs, and pictures inside text pages are not copied.</p>
  </div>
</div></section>
