<section class="page"><div class="wrap narrow" data-mode="compress">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Compress photos without uploading them.</h1>
    <p class="muted">Make JPG, PNG and WebP photos smaller for email, forms and websites. Pick a quality, or a size limit like "under 200 KB". <strong>Your photos never leave this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop photos</strong><br><span class="small muted">JPG, PNG, WebP · up to 3 at a time free, any number with Pro</span><input type="file" accept="image/*" multiple hidden></div>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="small" style="font-weight:600;margin-bottom:6px">How small?</legend>
      <div class="checks"><label><input type="radio" name="cmode" value="size" checked> Under a size limit</label><label><input type="radio" name="cmode" value="quality"> Choose a quality</label></div></fieldset>
    <div class="row">
      <div class="field" data-sizebox><label for="ci-kb">Each photo under (KB)</label><input id="ci-kb" type="number" min="10" max="20000" value="200" data-kb inputmode="numeric"></div>
      <div class="field" data-qbox hidden><label for="ci-q">Quality <span data-qv>75%</span></label><input id="ci-q" type="range" min="30" max="95" value="75" data-q></div>
      <div class="field"><label for="ci-fmt">Save as</label><select id="ci-fmt" data-fmt><option value="image/jpeg">JPG (works everywhere)</option><option value="image/webp">WebP (smallest)</option><option value="same">Same as the original</option></select></div>
    </div>
    <div class="field"><label for="ci-max">Longest side, in pixels (optional)</label><input id="ci-max" type="number" min="100" max="10000" placeholder="For example 2000" data-max inputmode="numeric"><p class="hint">Phone photos are often 4000 pixels wide. 2000 is plenty for most websites.</p></div>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Compress photos</button><button class="btn ghost sm" type="button" data-clear>Clear</button></div>
    <div class="out" data-msg aria-live="polite"></div>
  </div>
  <ul class="hlist" data-list aria-live="polite"></ul>
  <div class="sbtns" data-allbar hidden><button class="btn coral" type="button" data-all>Download all as ZIP</button></div>
</div></section>
