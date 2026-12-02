<section class="page"><div class="wrap">
  <div class="page-head narrow"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Sign and fill a PDF without uploading it.</h1>
    <p class="muted">Rental forms, visa applications, school permission slips, job contracts. Type on any page, add your signature, tick boxes and add the date. If the PDF has form fields, you can fill them in directly. <strong>Your PDF never leaves this device.</strong></p>
  </div>

  <div class="card narrow" data-start>
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF</strong><br><span class="small muted">Nothing is uploaded</span><input type="file" accept="application/pdf,.pdf" hidden></div>
    <p class="small muted" style="margin:12px 0 0">No PDF to hand? <button class="btn link small" type="button" data-sample>Try a sample form</button></p>
    <div class="out" data-msg></div>
  </div>

  <div class="signer hidden" data-signer>
    <div class="sbar" role="toolbar" aria-label="Add to the page">
      <span class="small muted" data-hint>Pick what to add, then tap the page.</span>
      <div class="sbtns">
        <button class="btn sm ghost" type="button" data-mode="text" aria-pressed="false">Aa Text</button>
        <button class="btn sm ghost" type="button" data-mode="sign" aria-pressed="false">✍️ Signature</button>
        <button class="btn sm ghost" type="button" data-mode="date" aria-pressed="false">📅 Date</button>
        <button class="btn sm ghost" type="button" data-mode="check" aria-pressed="false">✓ Tick</button>
        <button class="btn sm coral" type="button" data-save>Download PDF</button>
      </div>
    </div>
    <div class="sgrid">
      <div class="pages" data-pages aria-live="polite"></div>
      <aside class="card fields hidden" data-fields>
        <h3>Form fields</h3>
        <p class="small muted">This PDF has fillable fields. Fill them here; they are saved into the PDF when you download.</p>
        <div data-fieldlist></div>
        <label class="small" style="font-weight:500;display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-flatten> Lock fields so they can't be changed (flatten)</label>
      </aside>
    </div>
    <div class="out narrow" data-saveout></div>
    <p class="small muted narrow">A signature added here is a picture of your signature, which most everyday forms accept. It is not a certified digital signature.</p>
  </div>
</div></section>

<dialog class="sigdlg" data-sigdlg aria-labelledby="sig-h">
  <h3 id="sig-h">Draw your signature</h3>
  <p class="small muted">Use your finger, a pen or the mouse.</p>
  <canvas class="sigpad" width="600" height="220" data-pad></canvas>
  <label class="small" style="font-weight:500;display:flex;gap:8px;align-items:center"><input type="checkbox" data-remember> Remember on this device</label>
  <div class="sbtns" style="margin-top:12px">
    <button class="btn sm ghost" type="button" data-clear>Clear</button>
    <button class="btn sm ghost" type="button" data-cancel>Cancel</button>
    <button class="btn sm coral" type="button" data-use>Use signature</button>
  </div>
</dialog>
