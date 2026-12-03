<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Turn speech into text, on your own device.</h1>
    <p class="muted">Transcribe interviews, lectures, voice notes and videos in about 100 languages, with timestamps and subtitles. The speech recognition runs in your browser. <strong>Your recording never leaves this device.</strong></p>
  </div>
  <?php require APP . '/views/tools/_ai_missing.php'; ?>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop audio or video</strong><br><span class="small muted">MP3, WAV, M4A, OGG, WebM, MP4</span><input type="file" accept="audio/*,video/*" hidden></div>
    <div class="row">
      <div class="field"><label for="tr-lang">Language spoken</label><select id="tr-lang" data-lang><option value="">Detect automatically</option><option value="english">English</option><option value="spanish">Spanish</option><option value="french">French</option><option value="german">German</option><option value="portuguese">Portuguese</option><option value="italian">Italian</option><option value="hindi">Hindi</option><option value="bengali">Bengali</option><option value="urdu">Urdu</option><option value="arabic">Arabic</option><option value="indonesian">Indonesian</option><option value="turkish">Turkish</option><option value="russian">Russian</option><option value="chinese">Chinese</option><option value="japanese">Japanese</option><option value="korean">Korean</option></select></div>
      <div class="field" style="align-self:end"><button class="btn ghost" type="button" data-rec>Record from microphone</button></div>
    </div>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Transcribe</button></div>
    <div class="out" data-msg aria-live="polite"></div>
    <div class="stack" data-result hidden>
      <div class="field"><label for="tr-text">Transcript</label><textarea id="tr-text" data-text style="min-height:200px"></textarea></div>
      <div class="sbtns"><button class="btn sm coral" type="button" data-txt>Save .txt</button><button class="btn sm" type="button" data-srt>Subtitles .srt</button><button class="btn sm" type="button" data-vtt>Subtitles .vtt</button><button class="btn sm ghost" type="button" data-copy>Copy</button></div>
      <details><summary style="cursor:pointer;font-weight:600">With timestamps</summary><ul class="hlist" data-chunks></ul></details>
    </div>
    <p class="hint" style="margin:0">The first time, your browser downloads the speech model (about 77 MB) from this site and keeps it for next time. A fast computer transcribes faster than real time; phones are slower.</p>
  </div>
</div></section>
