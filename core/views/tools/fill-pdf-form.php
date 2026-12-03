<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Fill in PDF forms, and stop typing your address again.</h1>
    <p class="muted">Open a fillable PDF form, fill it in as a normal web form, and fill common fields (name, email, phone, address) from a profile saved only in this browser. <strong>The PDF and your profile never leave this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF form</strong><br><span class="small muted">Forms with fillable fields</span><input type="file" accept="application/pdf,.pdf" hidden></div>
    <div class="out" data-msg aria-live="polite"></div>
    <div class="stack" data-work hidden>
      <div class="sbtns"><button class="btn" type="button" data-auto>Fill from my profile</button></div>
      <div class="stack" data-fields></div>
      <label style="font-weight:500"><input type="checkbox" data-flat> Lock the answers (flatten, so they can't be changed)</label>
      <div class="sbtns"><button class="btn coral" type="button" data-save>Save filled PDF</button></div>
      <div class="sbtns" data-out></div>
    </div>
    <details>
      <summary style="cursor:pointer;font-weight:600">My autofill profile (saved in this browser only)</summary>
      <div class="row" data-profile style="margin-top:12px"></div>
      <div class="sbtns"><button class="btn sm" type="button" data-psave>Save profile</button><button class="btn sm ghost" type="button" data-pclear>Delete profile</button><span class="small muted" data-pmsg aria-live="polite"></span></div>
      <p class="hint">Don't store ID numbers here. The profile stays in this browser on this device; clearing your browser data deletes it.</p>
    </details>
  </div>
</div></section>
