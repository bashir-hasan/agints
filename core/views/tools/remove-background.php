<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Remove the background from a photo.</h1>
    <p class="muted">People are cut out automatically. For anything else (a product, a pet, a car) just tap it. Save a transparent PNG or put it on white or any colour. <strong>Your photo never leaves this device</strong>: the cut-out runs in your browser.</p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a photo</strong><br><span class="small muted">JPG, PNG or WebP</span><input type="file" accept="image/*" hidden></div>
    <div class="filters" role="group" aria-label="What to keep" data-modes hidden>
      <button type="button" aria-pressed="true" data-mode="person">👤 Person (automatic)</button>
      <button type="button" aria-pressed="false" data-mode="tap">👆 Any object (tap it)</button>
    </div>
    <div class="rbg-stage" data-stage hidden>
      <canvas data-view aria-label="Your photo. Click or tap what to keep; with a keyboard, use the arrow keys and press Enter."></canvas>
      <div class="rbg-busy" data-busy hidden>Working…</div>
      <span class="rbg-tag l" data-cmp-l hidden>Before</span><span class="rbg-tag r" data-cmp-r hidden>After</span>
    </div>
    <label class="rbg-cmp" data-cmpbox hidden><span>Compare with the original</span><input type="range" min="0" max="100" value="0" data-compare></label>
    <p class="hint" data-tip hidden></p>
    <div class="row" data-opts hidden>
      <div class="field"><label for="rb-bg">Background</label><select id="rb-bg" data-bg><option value="none">Transparent (PNG)</option><option value="#ffffff">White</option><option value="custom">Colour…</option></select></div>
      <div class="field"><label for="rb-col">Colour</label><input id="rb-col" type="color" value="#e8f0ff" data-col disabled></div>
    </div>
    <div class="field" data-edgebox hidden><label for="rb-edge">Edge softness <span data-ev>2</span></label><input id="rb-edge" type="range" min="0" max="8" value="2" data-edge></div>
    <div class="sbtns" data-actions hidden><a class="btn coral" data-save download="no-background.png">Save image</a><button class="btn ghost sm" type="button" data-clear>New photo</button></div>
    <div class="out" data-msg aria-live="polite"></div>
  </div>
  <p class="small muted">Good to know: the first cut-out downloads the cut-out engine (about 6 MB for "tap it", 0.3 MB for people) from this site once; after that it works offline. Hair and very fine edges may need a second tap or a softer edge.</p>
</div></section>
