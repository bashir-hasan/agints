<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Shrink a PDF to fit an upload limit.</h1>
    <p class="muted">Visa portals, job sites, university and government forms often reject files over 1, 2 or 5 MB. Make your PDF small enough here. <strong>The PDF never leaves this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF</strong><br><span class="small muted">Nothing is uploaded</span><input type="file" accept="application/pdf,.pdf" hidden></div>
    <div class="vinfo hidden" data-info></div>
    <div class="row">
      <div class="field"><label for="cp-target">Make it</label><select id="cp-target" data-target>
        <option value="0">As small as possible, still readable</option><option value="0.5">Under 500 KB</option><option value="1" selected>Under 1 MB</option>
        <option value="2">Under 2 MB</option><option value="5">Under 5 MB</option><option value="keep">Keep text selectable (lighter compression)</option></select></div>
      <div class="field"><label for="cp-color">Colour</label><select id="cp-color" data-color><option value="color">Keep colour</option><option value="gray">Black and white (smaller)</option></select></div>
    </div>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Compress PDF</button></div>
    <div class="prog hidden" data-prog><div class="bar"><i data-bar></i></div><p class="small muted" data-ptext></p></div>
    <div class="out" data-out></div>
    <p class="hint">To hit a size limit, pages are saved as sharp images, so text in the result can't be selected or searched. Choose "Keep text selectable" if you need that.</p>
  </div>
</div></section>
