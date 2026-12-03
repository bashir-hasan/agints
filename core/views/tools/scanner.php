<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Scan paper documents with your phone.</h1>
    <p class="muted">Take a photo of a letter, receipt or form. The page is found, straightened and cleaned up, and several pages become one PDF. <strong>The photos never leave this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Take a photo of a page</strong><br><span class="small muted">Or choose one. Lay the paper on a darker surface.</span><input type="file" accept="image/*" capture="environment" hidden></div>
    <div class="stack" data-edit hidden>
      <div style="width:100%"><canvas data-stage tabindex="0" aria-label="Photo with page corners. Drag the corners, or use Tab and the arrow keys to move them." style="max-width:100%;touch-action:none;border-radius:12px;display:block;margin:0 auto"></canvas></div>
      <p class="hint" data-kc style="margin:0">Keyboard: focus the photo, Tab picks a corner, arrow keys move it.</p>
      <div class="row">
        <div class="field"><label for="sc-f">Look</label><select id="sc-f" data-filter><option value="enhance">Enhanced colour</option><option value="bw">Black and white (smallest)</option><option value="gray">Greyscale</option><option value="color">Original colour</option></select></div>
        <div class="field" style="align-self:end"><div class="sbtns"><button class="btn coral" type="button" data-add>Add this page</button><button class="btn ghost sm" type="button" data-reset>Use the whole photo</button></div></div>
      </div>
    </div>
    <div class="out" data-msg aria-live="polite"></div>
    <ul class="hlist" data-pages aria-label="Scanned pages"></ul>
    <div class="stack" data-done hidden>
      <div class="row"><div class="field"><label for="sc-s">PDF page size</label><select id="sc-s" data-size><option value="a4">A4</option><option value="letter">US Letter</option><option value="fit">Same as the scan</option></select></div>
        <div class="field" style="align-self:end"><div class="sbtns"><button class="btn coral" type="button" data-pdf>Make PDF</button><button class="btn ghost" type="button" data-jpg>Save as JPGs</button></div></div></div>
    </div>
    <div class="sbtns" data-out></div>
  </div>
</div></section>
