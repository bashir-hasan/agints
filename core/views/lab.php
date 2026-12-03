<section class="page"><div class="wrap">
  <div class="page-head">
    <span class="chipline"><span class="dot" aria-hidden="true"></span> Agints Lab · just for fun</span>
    <h1>Play with your camera. Play a game.</h1>
    <p class="muted">Camera effects and quick games that run on your own phone or computer. <strong>Your camera picture never leaves this device</strong> and nothing is saved unless you press Save.</p>
  </div>
  <div class="seg" role="tablist" aria-label="Lab sections" style="margin:8px 0 20px">
    <button type="button" role="tab" id="tab-cam" aria-controls="pane-cam" aria-selected="true" data-tab="cam">Camera effects</button>
    <button type="button" role="tab" id="tab-games" aria-controls="pane-games" aria-selected="false" data-tab="games">Games</button>
  </div>

  <div role="tabpanel" id="pane-cam" aria-labelledby="tab-cam" class="stack">
    <div class="labstage">
      <canvas data-stage aria-label="Camera with the chosen effect"></canvas>
      <video data-video playsinline muted hidden></video>
      <div class="labstart"><button class="btn coral lg" type="button" data-start>Start camera</button><p class="small" style="color:#c9c4ba;margin:10px 0 0">Your browser will ask for permission. The picture stays on this device.</p></div>
    </div>
    <div class="filters" role="group" aria-label="Effect">
      <button type="button" aria-pressed="true" data-effect="xray">X-ray</button>
      <button type="button" aria-pressed="false" data-effect="heat">Heat vision</button>
      <button type="button" aria-pressed="false" data-effect="night">Night vision</button>
      <button type="button" aria-pressed="false" data-effect="ascii">ASCII</button>
      <button type="button" aria-pressed="false" data-effect="normal">Normal</button>
    </div>
    <div class="sbtns">
      <button class="btn coral" type="button" data-snap hidden>Take a photo</button>
      <button class="btn ghost" type="button" data-flip hidden>Switch camera</button>
      <button class="btn ghost" type="button" data-bones hidden aria-pressed="true">Bones: on</button>
    </div>
    <div class="out" data-msg role="status" aria-live="polite"></div>
    <ul class="hlist" data-shots aria-label="Your photos"></ul>
    <p class="hint">X-ray is a camera effect for fun, not a real or medical X-ray. The bones follow your body using MediaPipe body tracking, which runs in your browser.</p>
  </div>

  <div role="tabpanel" id="pane-games" aria-labelledby="tab-games" hidden>
    <div class="panel center stack"><h2>Games have their own page now</h2><p class="muted">Daily puzzles (Five, Crowns, Zip, Sun &amp; Moon), Block drop, Colour sort, 2048, Snake and more.</p><div><a class="btn coral" href="/games">Play games</a></div></div>
  </div>
</div></section>
