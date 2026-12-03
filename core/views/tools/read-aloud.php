<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Listen to any PDF or text.</h1>
    <p class="muted">For study notes, long letters, articles, or anyone who finds reading tiring: dyslexia, low vision, or a second language. Open a PDF or paste text and your device reads it out, sentence by sentence, with the current line highlighted. <strong>Your document is never uploaded.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF or text file</strong><br><span class="small muted">Scanned pages with no text? Use Image to text first.</span><input type="file" accept="application/pdf,.pdf,text/plain,.txt,.md" hidden></div>
    <p class="small muted" style="margin:0">Scanned pages with no text? Use <a href="/ocr">Image to text</a> first.</p>
    <div class="field"><label for="ra-text">…or paste text</label><textarea id="ra-text" data-text placeholder="Paste anything here"></textarea></div>
    <div class="row3">
      <div class="field"><label for="ra-voice">Voice</label><select id="ra-voice" data-voice></select></div>
      <div class="field"><label for="ra-rate">Speed <span data-ratev>1×</span></label><input id="ra-rate" type="range" min="0.5" max="2" step="0.1" value="1" data-rate></div>
      <div class="field"><label for="ra-size">Text size</label><select id="ra-size" data-size><option value="1">Normal</option><option value="1.3">Large</option><option value="1.7">Extra large</option></select></div>
    </div>
    <div class="sbtns">
      <button class="btn coral" type="button" data-play>▶ Read aloud</button>
      <button class="btn ghost" type="button" data-pause disabled>❚❚ Pause</button>
      <button class="btn ghost" type="button" data-stop disabled>■ Stop</button>
    </div>
    <p class="small muted" data-vnote></p>
    <div class="out" data-msg></div>
  </div>
  <div class="card reader hidden" data-reader aria-live="off"><p class="small muted" style="margin-top:0">Tap any sentence to start reading from there.</p><div data-sents></div></div>
</div></section>
