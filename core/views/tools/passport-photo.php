<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Make a passport or visa photo at home.</h1>
    <p class="muted">Take a photo against a plain wall. Agints finds your face, crops it to the official size, can make the background white, and gives you a single photo for online forms plus a 4×6 print sheet for any photo shop. <strong>Your photo never leaves this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="field"><label for="pp-size">Photo size</label><select id="pp-size" data-size>
      <option value="50.8x50.8x25x35">United States passport or visa: 2 × 2 in (51 × 51 mm)</option>
      <option value="35x45x29x34">UK, EU, Schengen visa: 35 × 45 mm</option>
      <option value="35x45x32x36">Australia passport: 35 × 45 mm</option>
      <option value="50x70x31x36">Canada passport: 50 × 70 mm</option>
      <option value="50.8x50.8x25x35">India passport or visa: 2 × 2 in (51 × 51 mm)</option>
      <option value="33x48x28x33">China visa: 33 × 48 mm</option>
      <option value="45x55x32x36">Bangladesh passport: 45 × 55 mm</option>
      <option value="35x45x30x34">Other 35 × 45 mm (most countries)</option>
    </select><p class="hint">Rules change. Check the official guidance for your document before you submit.</p></div>
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a photo</strong><br><span class="small muted">Face the camera, plain light wall behind you, even light, no glasses glare</span><input type="file" accept="image/*" hidden></div>
    <div class="pp-wrap" data-stage hidden>
      <canvas data-view aria-label="Passport photo preview"></canvas>
      <div class="rbg-busy" data-busy hidden>Finding your face…</div>
    </div>
    <div class="stack" data-adjust hidden>
      <label class="small"><input type="checkbox" data-white checked> Make the background white</label>
      <div class="row">
        <div class="field"><label for="pp-zoom">Head size</label><input id="pp-zoom" type="range" min="80" max="120" value="100" data-zoom></div>
        <div class="field"><label for="pp-up">Move up or down</label><input id="pp-up" type="range" min="-15" max="15" value="0" data-up></div>
      </div>
      <div class="field"><label for="pp-lr">Move left or right</label><input id="pp-lr" type="range" min="-15" max="15" value="0" data-lr></div>
      <p class="hint">The dashed lines show where the top of the head and the chin should be. Adjust until your head fits between them.</p>
    </div>
    <div class="sbtns" data-actions hidden><a class="btn coral" data-single download="passport-photo.jpg">Save photo for online forms</a><a class="btn" data-sheet download="passport-photos-4x6.jpg">Save 4×6 print sheet</a><button class="btn ghost sm" type="button" data-clear>New photo</button></div>
    <div class="out" data-msg aria-live="polite"></div>
  </div>
  <p class="small muted">Print the 4×6 sheet at "actual size" (no fit-to-page) at any photo shop or on photo paper; cut along the grey lines. Agints can't promise an office will accept a photo: lighting, expression and background rules are up to you.</p>
</div></section>
