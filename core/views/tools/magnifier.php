<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Make small print easy to read.</h1>
    <p class="muted">Medicine labels, bills, menus, the back of a form. Point your phone camera at it to zoom in with high contrast, freeze the picture, or turn the words into large print and hear them read out. <strong>The camera picture stays on your screen and is never recorded or sent.</strong></p>
  </div>
  <div class="mag card" data-mag>
    <div class="magview" data-view>
      <video data-video playsinline muted aria-label="Camera view"></video>
      <canvas data-frozen hidden aria-label="Frozen picture"></canvas>
      <div class="magstart" data-startbox>
        <button class="btn coral" type="button" data-start>📷 Start the camera</button>
        <button class="btn ghost sm" type="button" data-photo>or use a photo<input type="file" accept="image/*" hidden></button>
        <p class="small muted" data-camnote></p>
      </div>
    </div>
    <div class="magbar">
      <div class="field"><label for="mg-zoom">Zoom <span data-zv>2×</span></label><input id="mg-zoom" type="range" min="1" max="8" step="0.25" value="2" data-zoom></div>
      <div class="sbtns">
        <button class="btn sm ghost" type="button" data-filter aria-pressed="false">◐ Contrast: Normal</button>
        <button class="btn sm ghost" type="button" data-freeze disabled>⏸ Freeze</button>
        <button class="btn sm ghost hidden" type="button" data-torch aria-pressed="false">🔦 Light</button>
        <button class="btn sm coral" type="button" data-read disabled>Aa Large print</button>
      </div>
    </div>
    <div class="prog hidden" data-prog><div class="bar"><i data-bar></i></div><p class="small muted" data-ptext></p></div>
  </div>
  <div class="card lp hidden" style="margin-top:22px" data-lp>
    <div class="sbtns" style="margin-bottom:12px">
      <button class="btn sm ghost" type="button" data-smaller aria-label="Smaller text">A−</button>
      <button class="btn sm ghost" type="button" data-bigger aria-label="Bigger text">A+</button>
      <button class="btn sm ghost" type="button" data-scheme>Yellow on black</button>
      <button class="btn sm coral" type="button" data-speak>🔊 Read aloud</button>
    </div>
    <div class="lptext" data-lptext tabindex="0"></div>
    <p class="small muted" data-lpnote></p>
  </div>
  <p class="small muted" style="margin-top:16px">Large print reads English text by default. For other languages, use <a href="/ocr">Image to text</a>. This tool helps with reading; it is not a medical device.</p>
</div></section>
