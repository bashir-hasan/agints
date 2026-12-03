<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Turn a photo of your signature into a clean PNG.</h1>
    <p class="muted">Sign a piece of white paper, take a photo, and get a see-through signature you can add to PDFs, Word files and emails. <strong>The photo never leaves this device</strong>, and a signature you choose to remember stays only in this browser.</p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Take or choose a photo of your signature</strong><br><span class="small muted">Dark pen on white paper works best</span><input type="file" accept="image/*" capture="environment" hidden></div>
    <div class="stack" data-controls hidden>
      <div class="sigstage" data-view></div>
      <div class="row3">
        <div class="field"><label for="sp-k">Clean-up strength</label><input id="sp-k" type="range" min="4" max="40" value="16" data-k></div>
        <div class="field"><label for="sp-c">Ink colour</label><select id="sp-c" data-color><option value="black">Black</option><option value="blue">Blue</option><option value="original">As in the photo</option></select></div>
        <div class="field" style="align-self:end"><label style="font-weight:500"><input type="checkbox" data-thick> Make lines thicker</label></div>
      </div>
    </div>
    <div class="out" data-msg aria-live="polite"></div><div class="sbtns" data-out></div>
  </div>
</div></section>
