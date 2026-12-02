<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Copy the text out of any photo or scan.</h1>
    <p class="muted">A photo of a letter, a screenshot, a scanned PDF, a whiteboard, a receipt. Get editable text you can copy, search or paste into an email, without retyping. <strong>Your images are read on this device and never uploaded.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop images or a scanned PDF</strong><br><span class="small muted">JPG, PNG, WebP or PDF. On a phone you can take a photo.</span><input type="file" accept="image/*,application/pdf,.pdf" multiple hidden></div>
    <div class="field"><label for="ocr-lang">Language of the text</label><select id="ocr-lang" data-lang>
      <option value="eng">English</option><option value="spa">Spanish</option><option value="fra">French</option><option value="deu">German</option><option value="por">Portuguese</option>
      <option value="ita">Italian</option><option value="ind">Indonesian</option><option value="tur">Turkish</option><option value="rus">Russian</option><option value="ara">Arabic</option>
      <option value="hin">Hindi</option><option value="chi_sim">Chinese (simplified)</option><option value="eng+spa">English + Spanish</option><option value="eng+fra">English + French</option></select>
      <p class="hint">The first time you use a language, its reading data (1 to 3 MB) is downloaded once and kept on this device.</p></div>
    <div class="prog hidden" data-prog><div class="bar"><i data-bar></i></div><p class="small muted" data-ptext></p></div>
    <div class="out" data-msg></div>
  </div>
  <div class="card stack hidden" style="margin-top:22px" data-result>
    <div class="field" style="margin:0"><label for="ocr-text">Text found</label><textarea id="ocr-text" data-text style="min-height:260px"></textarea></div>
    <div class="sbtns">
      <button class="btn coral sm" type="button" data-copy-el-ta>Copy text</button>
      <button class="btn ghost sm" type="button" data-txt>Download .txt</button>
    </div>
    <p class="small muted" data-conf></p>
  </div>
</div></section>
