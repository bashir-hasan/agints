<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Add page numbers and a watermark to a PDF.</h1>
    <p class="muted">Number the pages of a report, thesis or contract, and stamp "DRAFT", "CONFIDENTIAL" or "COPY" across every page. <strong>Your PDF never leaves this device.</strong></p>
  </div>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop PDFs</strong><br><span class="small muted">Up to 3 at a time free · any number with Pro</span><input type="file" accept="application/pdf,.pdf" multiple hidden></div>
    <div class="checks"><label><input type="checkbox" data-on-num checked> Page numbers</label><label><input type="checkbox" data-on-wm> Watermark</label></div>
    <fieldset data-nbox class="stack" style="border:1px solid var(--line);border-radius:16px;padding:16px"><legend style="font-weight:600;padding:0 6px">Page numbers</legend>
      <div class="row3">
        <div class="field"><label for="pn-fmt">Style</label><select id="pn-fmt" data-fmt><option value="n">1</option><option value="page">Page 1</option><option value="of">Page 1 of 9</option><option value="slash">1 / 9</option></select></div>
        <div class="field"><label for="pn-pos">Position</label><select id="pn-pos" data-pos><option value="bottom-center">Bottom centre</option><option value="bottom-right">Bottom right</option><option value="bottom-left">Bottom left</option><option value="top-center">Top centre</option><option value="top-right">Top right</option><option value="top-left">Top left</option></select></div>
        <div class="field"><label for="pn-fs">Text size</label><select id="pn-fs" data-fs><option value="9">Small</option><option value="11" selected>Medium</option><option value="14">Large</option></select></div>
      </div>
      <div class="row"><div class="field"><label for="pn-start">Start at</label><input id="pn-start" type="number" min="0" value="1" data-start inputmode="numeric"></div>
        <div class="field" style="align-self:end"><label style="font-weight:500"><input type="checkbox" data-skip> Don't number the first page (cover)</label></div></div>
    </fieldset>
    <fieldset data-wbox class="stack" style="border:1px solid var(--line);border-radius:16px;padding:16px"><legend style="font-weight:600;padding:0 6px">Watermark</legend>
      <div class="field"><label for="wm-t">Text</label><input id="wm-t" data-wtext value="CONFIDENTIAL" maxlength="60"></div>
      <div class="row3">
        <div class="field"><label for="wm-l">Layout</label><select id="wm-l" data-wlayout><option value="center">Once, in the middle</option><option value="tile">Repeated across the page</option></select></div>
        <div class="field"><label for="wm-fs">Size</label><select id="wm-fs" data-wfs><option value="28">Small</option><option value="54" selected>Medium</option><option value="80">Large</option></select></div>
        <div class="field"><label for="wm-c">Colour</label><input id="wm-c" type="color" value="#c22727" data-wcol style="height:48px;padding:4px"></div>
      </div>
      <div class="row"><div class="field"><label for="wm-op">See-through <span data-opv>20%</span></label><input id="wm-op" type="range" min="5" max="80" value="20" data-op></div>
        <div class="field" style="align-self:end"><label style="font-weight:500"><input type="checkbox" data-wrot checked> Diagonal</label></div></div>
    </fieldset>
    <div class="sbtns"><button class="btn coral" type="button" data-run disabled>Apply to PDF</button></div>
    <div class="out" data-msg aria-live="polite"></div><div class="sbtns" data-out></div>
  </div>
</div></section>
