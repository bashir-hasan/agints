<section class="page"><div class="wrap">
  <div class="page-head narrow"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Reorder, rotate, delete and split PDF pages.</h1>
    <p class="muted">Fix a sideways scan, remove a blank page, put pages in the right order, combine files, or pull out just the pages a form asks for. <strong>Your PDFs never leave this device.</strong></p>
  </div>
  <div class="card narrow" data-start>
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop one or more PDFs</strong><br><span class="small muted">Nothing is uploaded</span><input type="file" accept="application/pdf,.pdf" multiple hidden></div>
    <div class="out" data-msg></div>
  </div>
  <div class="hidden" data-work>
    <div class="sbar" role="toolbar" aria-label="Page actions">
      <span class="small muted" data-count></span>
      <div class="sbtns">
        <button class="btn sm ghost" type="button" data-all>Select all</button>
        <button class="btn sm ghost" type="button" data-rotsel>↻ Rotate selected</button>
        <button class="btn sm ghost" type="button" data-delsel>🗑 Delete selected</button>
        <button class="btn sm ghost" type="button" data-addmore>+ Add PDF</button>
      </div>
    </div>
    <p class="small muted">Drag pages to reorder (or use the arrows). Tap a page to select it.</p>
    <div class="thumbs" data-thumbs aria-live="polite"></div>
    <div class="card" style="margin-top:20px">
      <div class="sbtns">
        <button class="btn coral" type="button" data-save>Download PDF</button>
        <button class="btn ghost" type="button" data-extract>Download selected pages only</button>
        <span class="small muted" style="align-self:center">or split every</span>
        <input type="number" min="1" value="1" style="width:80px" data-every aria-label="Pages per file">
        <button class="btn ghost" type="button" data-split>Split</button>
      </div>
      <div class="out" data-out></div>
    </div>
  </div>
</div></section>
