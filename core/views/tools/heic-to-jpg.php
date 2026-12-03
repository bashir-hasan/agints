<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Turn iPhone HEIC photos into JPG.</h1>
    <p class="muted">iPhones save photos as HEIC, which many websites, Windows PCs and online forms won't accept. Convert as many as you like to JPG or PNG. <strong>Your photos never leave this device</strong>, and the hidden location data is removed in the process.</p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop HEIC photos</strong><br><span class="small muted">.heic or .heif · up to 3 at a time free, any number with Pro</span><input type="file" accept=".heic,.heif,image/heic,image/heif" multiple hidden></div>
    <div class="row">
      <div class="field"><label for="hc-fmt">Convert to</label><select id="hc-fmt" data-fmt><option value="image/jpeg">JPG (smaller, works everywhere)</option><option value="image/png">PNG (no quality loss, bigger)</option></select></div>
      <div class="field"><label for="hc-q">JPG quality <span data-qv>90%</span></label><input id="hc-q" type="range" min="50" max="100" value="90" data-q></div>
    </div>
    <div class="out" data-msg></div>
  </div>
  <ul class="hlist" data-list aria-live="polite"></ul>
  <div class="sbtns hidden" data-allbar><button class="btn coral" type="button" data-all>Download all</button></div>
</div></section>
