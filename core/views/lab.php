<section class="page"><div class="wrap">
  <div class="page-head">
    <span class="chipline"><span class="dot" aria-hidden="true"></span> Agints Lab · just for fun</span>
    <h1>Play with your camera.</h1>
    <p class="muted">Camera effects that run on your own phone or computer. <strong>Your camera picture never leaves this device</strong> and nothing is saved unless you press Save.</p>
  </div>
  <div id="pane-cam" class="stack">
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

  <p class="muted" style="margin-top:28px">Looking for games? They have their own page: <a href="/games">daily puzzles, 2048, Snake and more</a>.</p>
</div></section>
