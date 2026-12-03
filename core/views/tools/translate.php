<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Translate private text without sending it anywhere.</h1>
    <p class="muted">Letters from the bank, medical instructions, contracts, messages: translate them on your own device. Online translators send your text to their servers; this doesn't. <strong>Your text never leaves this device.</strong></p>
  </div>
  <?php require APP . '/views/tools/_ai_missing.php'; ?>
  <div class="card stack">
    <div class="row" style="grid-template-columns:1fr auto 1fr;align-items:end">
      <div class="field" style="margin:0"><label for="tl-src">From</label><select id="tl-src" data-src><option value="auto">Detect language</option><option value="en">English</option><option value="es">Spanish</option><option value="fr">French</option><option value="de">German</option><option value="pt">Portuguese</option><option value="it">Italian</option><option value="hi">Hindi</option><option value="bn">Bengali</option><option value="ar">Arabic</option><option value="zh">Chinese</option><option value="ja">Japanese</option><option value="ko">Korean</option><option value="ru">Russian</option><option value="tr">Turkish</option><option value="id">Indonesian</option><option value="vi">Vietnamese</option></select></div>
      <button class="btn sm ghost" type="button" data-swap aria-label="Swap languages" style="margin-bottom:6px">⇄</button>
      <div class="field" style="margin:0"><label for="tl-tgt">To</label><select id="tl-tgt" data-tgt><option value="en">English</option><option value="es" selected>Spanish</option><option value="fr">French</option><option value="de">German</option><option value="pt">Portuguese</option><option value="it">Italian</option><option value="hi">Hindi</option><option value="bn">Bengali</option><option value="ar">Arabic</option><option value="zh">Chinese</option><option value="ja">Japanese</option><option value="ko">Korean</option><option value="ru">Russian</option><option value="tr">Turkish</option><option value="id">Indonesian</option><option value="vi">Vietnamese</option></select></div>
    </div>
    <p class="hint" data-route style="margin:0" aria-live="polite"></p>
    <div class="row">
      <div class="field"><label for="tl-in">Text</label><textarea id="tl-in" data-in maxlength="200000" placeholder="Type or paste text"></textarea><label class="btn sm ghost" style="margin-top:8px;display:inline-flex">Open a .txt file<input type="file" accept=".txt,text/plain" data-file hidden></label></div>
      <div class="field"><label for="tl-out">Translation</label><textarea id="tl-out" data-out readonly></textarea><div class="sbtns" style="margin-top:8px"><button class="btn sm" type="button" data-copy>Copy</button><button class="btn sm ghost" type="button" data-save>Save .txt</button></div></div>
    </div>
    <div class="sbtns"><button class="btn coral" type="button" data-run>Translate</button></div>
    <div class="out" data-msg aria-live="polite"></div>
  </div>
</div></section>
