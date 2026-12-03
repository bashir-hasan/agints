<section class="page"><div class="wrap narrow" data-mode="protect">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Put a password on a PDF.</h1>
    <p class="muted">Lock payslips, contracts and medical letters with strong 256-bit AES encryption before you email them, and choose whether people can print or copy. <strong>Your PDF and password never leave this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop PDFs</strong><br><span class="small muted">Up to 3 at a time free · any number with Pro</span><input type="file" accept="application/pdf,.pdf" multiple hidden></div>
    <ul class="hlist" data-list aria-live="polite"></ul>
    <div class="row">
      <div class="field"><label for="pp-1">Password to open</label><input id="pp-1" type="password" data-pw autocomplete="new-password" minlength="4"></div>
      <div class="field"><label for="pp-2">Type it again</label><input id="pp-2" type="password" data-pw data-pw2 autocomplete="new-password"></div>
    </div>
    <label style="font-weight:500"><input type="checkbox" data-show> Show passwords</label>
    <details><summary style="cursor:pointer;font-weight:600">Restrictions (optional)</summary>
      <div class="stack" style="margin-top:12px">
        <div class="checks"><label><input type="checkbox" data-print checked> Allow printing</label><label><input type="checkbox" data-copy checked> Allow copying text</label><label><input type="checkbox" data-edit checked> Allow changes</label></div>
        <div class="field"><label for="pp-o">Permissions password (optional)</label><input id="pp-o" type="password" data-pw data-owner autocomplete="new-password"><p class="hint">Needed later to lift restrictions. Leave empty and restrictions use a random one nobody knows.</p></div>
      </div></details>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Protect PDF</button><button class="btn ghost sm" type="button" data-clear>Clear</button></div>
    <div class="out" data-msg aria-live="polite"></div><div class="sbtns" data-out></div>
    <p class="hint" style="margin:0">There is no way to recover a forgotten password, for you or for us. Some PDF viewers ignore print and copy restrictions; the password to open is what really protects the file.</p>
  </div>
</div></section>
