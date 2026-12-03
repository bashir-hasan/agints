<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Turn photos into one PDF.</h1>
    <p class="muted">Photos of receipts, ID cards, homework or signed pages become a single tidy PDF, one photo per page. Put them in order, pick A4 or Letter, done. <strong>Your photos never leave this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop photos</strong><br><span class="small muted">JPG, PNG, WebP · as many as you like</span><input type="file" accept="image/*" multiple hidden></div>
    <ul class="hlist" data-list aria-live="polite"></ul>
    <div class="row3">
      <div class="field"><label for="jp-size">Page size</label><select id="jp-size" data-size><option value="a4">A4</option><option value="letter">US Letter</option><option value="fit">Same as the photo</option></select></div>
      <div class="field"><label for="jp-or">Orientation</label><select id="jp-or" data-orient><option value="auto">Automatic</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div>
      <div class="field"><label for="jp-m">Margin</label><select id="jp-m" data-margin><option value="0">None</option><option value="18" selected>Small</option><option value="40">Large</option></select></div>
    </div>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Make PDF</button></div>
    <div class="out" data-msg aria-live="polite"></div><div class="sbtns" data-out></div>
  </div>
</div></section>
