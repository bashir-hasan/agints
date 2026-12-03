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
    <div class="filters" role="group" aria-label="Game" style="margin-bottom:16px">
      <button type="button" aria-pressed="true" data-game="g2048">2048</button>
      <button type="button" aria-pressed="false" data-game="snake">Snake</button>
      <button type="button" aria-pressed="false" data-game="memory">Memory match</button>
      <button type="button" aria-pressed="false" data-game="ttt">Tic-tac-toe</button>
    </div>
    <div class="gamecard">
      <div class="gamehead"><h2 data-gtitle>2048</h2><div class="gscore"><span>Score <b data-gscore>0</b></span><span>Best <b data-gbest>0</b></span></div></div>
      <p class="small muted" data-ghelp></p>
      <div class="gamebox" data-gbox tabindex="0" aria-label="Game board"></div>
      <div class="sbtns" style="justify-content:center"><button class="btn sm" type="button" data-gnew>New game</button></div>
      <div class="out" data-gmsg role="status" aria-live="polite" style="text-align:center"></div>
    </div>
  </div>
</div></section>
