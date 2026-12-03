<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Turn PDF pages into JPG or PNG images.</h1>
    <p class="muted">Save every page, or just the ones you need, as sharp images for slides, social posts or forms that only accept photos. <strong>Your PDF never leaves this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF</strong><br><span class="small muted">Nothing is uploaded</span><input type="file" accept="application/pdf,.pdf" hidden></div>
    <div class="row3">
      <div class="field"><label for="pj-fmt">Format</label><select id="pj-fmt" data-fmt><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></div>
      <div class="field"><label for="pj-dpi">Quality</label><select id="pj-dpi" data-dpi><option value="96">Screen (96 DPI)</option><option value="150" selected>Good (150 DPI)</option><option value="300">Print (300 DPI)</option></select></div>
      <div class="field"><label for="pj-range">Pages</label><input id="pj-range" data-range placeholder="All, or 1-3, 5"></div>
    </div>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Convert to images</button></div>
    <div class="out" data-msg aria-live="polite"></div>
  </div>
  <ul class="hlist" data-list aria-live="polite"></ul>
  <div class="sbtns" data-allbar hidden><button class="btn coral" type="button" data-all>Download all as ZIP</button></div>
</div></section>
