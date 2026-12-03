<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Convert images to JPG, PNG or WebP.</h1>
    <p class="muted">WebP to JPG, PNG to JPG, JPG to PNG, AVIF, GIF, BMP or SVG to anything your phone or website accepts. Convert one or a whole batch. <strong>Your images never leave this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop images</strong><br><span class="small muted">JPG, PNG, WebP, AVIF, GIF, BMP, SVG, ICO · up to 3 at a time free, any number with Pro</span><input type="file" accept="image/*,.svg,.ico,.bmp,.avif" multiple hidden></div>
    <div class="row">
      <div class="field"><label for="ic-fmt">Convert to</label><select id="ic-fmt" data-fmt><option value="image/jpeg">JPG (works everywhere)</option><option value="image/png">PNG (keeps transparency)</option><option value="image/webp">WebP (smallest for websites)</option></select></div>
      <div class="field"><label for="ic-q">Quality <span data-qv>90%</span></label><input id="ic-q" type="range" min="40" max="100" value="90" data-q></div>
    </div>
    <div class="row">
      <div class="field"><label for="ic-bg">Transparent areas in JPG become</label><select id="ic-bg" data-bg><option value="#ffffff">White</option><option value="#000000">Black</option></select></div>
      <div class="field"><label for="ic-max">Longest side (optional)</label><input id="ic-max" type="number" min="16" max="16000" placeholder="Keep size" inputmode="numeric" data-max></div>
    </div>
    <div class="out" data-msg aria-live="polite"></div>
  </div>
  <ul class="hlist" data-list aria-live="polite"></ul>
  <div class="sbtns hidden" data-allbar><button class="btn coral" type="button" data-all>Download all</button></div>
</div></section>
