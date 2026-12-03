<section class="page"><div class="wrap narrow" data-mode="resize">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Resize photos to any size, privately.</h1>
    <p class="muted">Set an exact width and height, a percentage, or a ready-made size for Instagram, YouTube or a profile photo. Resize one photo or a whole batch. <strong>Your photos never leave this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop photos</strong><br><span class="small muted">JPG, PNG, WebP · up to 3 at a time free, any number with Pro</span><input type="file" accept="image/*" multiple hidden></div>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="small" style="font-weight:600;margin-bottom:6px">Resize by</legend>
      <div class="checks"><label><input type="radio" name="rmode" value="px" checked> Pixels</label><label><input type="radio" name="rmode" value="pct"> Percentage</label></div></fieldset>
    <div data-pxbox class="stack">
      <div class="field"><label for="ri-pre">Ready-made size</label><select id="ri-pre" data-preset><option value="">Choose…</option><option value="1080x1080">Instagram post, square (1080 × 1080)</option><option value="1080x1350">Instagram post, portrait (1080 × 1350)</option><option value="1080x1920">Story or reel (1080 × 1920)</option><option value="1280x720">YouTube thumbnail (1280 × 720)</option><option value="1200x630">Link preview (1200 × 630)</option><option value="1500x500">X header (1500 × 500)</option><option value="400x400">Profile photo (400 × 400)</option><option value="1920x1080">Full HD (1920 × 1080)</option></select></div>
      <div class="row"><div class="field"><label for="ri-w">Width (px)</label><input id="ri-w" type="number" min="1" max="16000" data-w inputmode="numeric" placeholder="Auto"></div>
        <div class="field"><label for="ri-h">Height (px)</label><input id="ri-h" type="number" min="1" max="16000" data-h inputmode="numeric" placeholder="Auto"></div></div>
      <div class="checks"><label><input type="checkbox" data-keep checked> Keep the shape (fit inside)</label><label><input type="checkbox" data-crop checked> Otherwise crop to fill exactly</label></div>
    </div>
    <div class="field" data-pctbox hidden><label for="ri-pct">Percentage of the original</label><input id="ri-pct" type="number" min="1" max="400" value="50" data-pct inputmode="numeric"></div>
    <div class="row">
      <div class="field"><label for="ri-fmt">Save as</label><select id="ri-fmt" data-fmt><option value="same">Same as the original</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div>
      <div class="field"><label for="ri-q">Quality <span data-qv>90%</span></label><input id="ri-q" type="range" min="40" max="100" value="90" data-q></div>
    </div>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Resize photos</button><button class="btn ghost sm" type="button" data-clear>Clear</button></div>
    <div class="out" data-msg aria-live="polite"></div>
  </div>
  <ul class="hlist" data-list aria-live="polite"></ul>
  <div class="sbtns" data-allbar hidden><button class="btn coral" type="button" data-all>Download all as ZIP</button></div>
</div></section>
