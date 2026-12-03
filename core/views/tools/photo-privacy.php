<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>See what your photos give away, then clean them.</h1>
    <p class="muted">Most phone photos carry hidden details: the exact GPS spot where they were taken, the date and time, and your phone's make and model. Posting them on marketplaces, dating apps or forums can reveal where you live. This tool shows what is hidden, removes all of it, and lets you pixelate faces, number plates or addresses. <strong>Your photos never leave this device.</strong></p>
  </div>
  <div class="card">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop photos</strong><br><span class="small muted">JPG, PNG or WebP. iPhone HEIC photos: convert them first with the HEIC to JPG tool.</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></div>
    <p class="small muted" style="margin:0">iPhone HEIC photos? <a href="/heic-to-jpg">HEIC to JPG</a> converts them first.</p>
    <div class="out" data-msg></div>
  </div>
  <div class="stack" style="margin-top:22px" data-list aria-live="polite"></div>
  <div class="sbtns hidden" style="margin-top:18px" data-allbar><button class="btn coral" type="button" data-all>Download all cleaned photos</button></div>
</div></section>
