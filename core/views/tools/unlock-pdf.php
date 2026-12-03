<section class="page"><div class="wrap narrow" data-mode="unlock">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Remove the password from your own PDF.</h1>
    <p class="muted">Bank statements and payslips often arrive locked. Type the password once and save a copy that opens without it. You need the PDF's real password: this tool does not guess or crack passwords. <strong>Your PDF never leaves this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop locked PDFs</strong><br><span class="small muted">Up to 3 at a time free · any number with Pro</span><input type="file" accept="application/pdf,.pdf" multiple hidden></div>
    <ul class="hlist" data-list aria-live="polite"></ul>
    <div class="field"><label for="up-1">The PDF's password</label><input id="up-1" type="password" data-pw autocomplete="off"><p class="hint">For several files, they all need the same password.</p></div>
    <label style="font-weight:500"><input type="checkbox" data-show> Show password</label>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Unlock PDF</button><button class="btn ghost sm" type="button" data-clear>Clear</button></div>
    <div class="out" data-msg aria-live="polite"></div><div class="sbtns" data-out></div>
  </div>
</div></section>
