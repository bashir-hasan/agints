<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>See what's hidden in a file before you send it.</h1>
    <p class="muted">PDFs, photos and Word, Excel or PowerPoint files often carry your name, company, location, editing time, comments and tracked changes. Check any file, then save a clean copy. <strong>The file never leaves this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a file</strong><br><span class="small muted">PDF, JPG, PNG, HEIC*, DOCX, XLSX, PPTX</span><input type="file" accept=".pdf,image/*,.docx,.xlsx,.pptx" hidden></div>
    <div class="out" data-msg aria-live="polite"></div>
    <div data-result aria-live="polite"></div>
    <div class="sbtns" data-out></div>
    <p class="hint" style="margin:0">* HEIC photos can be checked; to clean them, convert them with HEIC to JPG, which removes the location.</p>
  </div>
</div></section>
