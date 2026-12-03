<section class="page"><div class="wrap">
  <div class="page-head narrow"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Black out private details, for real.</h1>
    <p class="muted">Sending a bank statement, a contract or an ID scan but don't want to share everything? Cover account numbers, addresses, signatures or names. Most "black box" tricks only hide the text, so anyone can copy it out from underneath. Here, every redacted page is rebuilt so the hidden text is gone. <strong>Your PDF never leaves this device.</strong></p>
  </div>
  <div class="card narrow" data-start>
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF</strong><br><span class="small muted">Nothing is uploaded</span><input type="file" accept="application/pdf,.pdf" hidden></div>
    <div class="out" data-msg></div>
  </div>
  <div class="hidden" data-work>
    <div class="sbar">
      <span class="small muted" data-count>Drag over anything to black it out.</span>
      <div class="sbtns"><button class="btn sm ghost" type="button" data-undo>Undo</button><button class="btn sm coral" type="button" data-save>Download redacted PDF</button></div>
    </div>
    <div class="sgrid">
      <div class="pages" data-pages></div>
      <aside class="card fields">
        <h3>Find and black out</h3>
        <div class="field"><label for="rd-q">Words or numbers</label><input id="rd-q" data-q placeholder="e.g. a name or account number"></div>
        <div class="stack" style="gap:6px;margin-bottom:12px">
          <label class="small chk"><input type="checkbox" data-p="email"> Email addresses</label>
          <label class="small chk"><input type="checkbox" data-p="phone"> Phone numbers</label>
          <label class="small chk"><input type="checkbox" data-p="long"> Long numbers (accounts, IDs, cards)</label>
          <label class="small chk"><input type="checkbox" data-p="money"> Money amounts</label>
        </div>
        <button class="btn sm" type="button" data-find>Find and mark</button>
        <div data-found></div>
        <label class="small chk" style="margin-top:12px"><input type="checkbox" data-meta checked> Also remove the hidden title and author</label>
      </aside>
    </div>
    <div class="out narrow" data-out></div>
  </div>
</div></section>
