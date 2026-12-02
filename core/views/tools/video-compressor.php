<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Make a video small enough to send.</h1>
    <p class="muted">Email, job portals, school sites and chat apps all have size limits. Pick a target and your phone or computer shrinks the video with its own video chip, often faster than playing it. <strong>The video never leaves your device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a video</strong><br><span class="small muted">MP4, MOV, WebM or MKV</span><input type="file" accept="video/*,.mov,.mkv" hidden></div>
    <div class="vinfo hidden" data-info></div>
    <div class="row">
      <div class="field"><label for="vc-target">Make it</label><select id="vc-target" data-target>
        <option value="10">Under 10 MB (chat apps, forms)</option>
        <option value="25" selected>Under 25 MB (email attachment)</option>
        <option value="50">Under 50 MB</option>
        <option value="100">Under 100 MB</option>
        <option value="q">As small as possible, still clear</option></select></div>
      <div class="field"><label for="vc-res">Largest size</label><select id="vc-res" data-res>
        <option value="1080">1080p (Full HD)</option><option value="720" selected>720p (HD)</option><option value="480">480p (small screens)</option><option value="0">Keep original</option></select></div>
    </div>
    <label class="small" style="font-weight:500;display:flex;gap:8px;align-items:center"><input type="checkbox" data-mute> Remove the sound</label>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Compress video</button><button class="btn ghost hidden" type="button" data-cancel>Cancel</button></div>
    <div class="prog hidden" data-prog><div class="bar"><i data-bar></i></div><p class="small muted" data-ptext></p></div>
    <div class="out" data-out></div>
  </div>
  <p class="small muted" style="margin-top:16px">Works best in a recent Chrome, Edge or Safari. The result is an MP4 that plays on almost any phone. Very long videos may need a computer, because the result is kept in memory until you save it.</p>
</div></section>
