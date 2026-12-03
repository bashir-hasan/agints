<section class="page"><div class="wrap">
  <div class="page-head narrow"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>File tools that never upload your files.</h1>
    <p class="muted">Most free PDF and photo sites upload your passport, contract or payslip to their servers. These tools run entirely on your phone or computer. Nothing is sent anywhere, and they work offline once this page has loaded.</p>
  </div>
  <div class="tools">
    <div class="card" data-tool="merge"><h3>📎 Merge PDFs</h3><p class="muted small">Combine several PDFs into one, in the order you choose.</p>
      <div class="drop" tabindex="0" role="button" data-pick>Choose PDF files<input type="file" accept="application/pdf" multiple hidden></div>
      <ul class="filelist"></ul><button class="btn coral sm" type="button" data-run disabled>Merge</button><div class="out"></div></div>

    <div class="card" data-tool="img2pdf"><h3>🖼️ Photos to PDF</h3><p class="muted small">Turn photos of documents or receipts into one PDF, one photo per page.</p>
      <div class="drop" tabindex="0" role="button" data-pick>Choose photos<input type="file" accept="image/*" multiple hidden></div>
      <ul class="filelist"></ul><button class="btn coral sm" type="button" data-run disabled>Make PDF</button><div class="out"></div></div>

    <div class="card" data-tool="shrink"><h3>🗜️ Shrink a photo</h3><p class="muted small">Make a photo small enough for an online form, for example under 200 KB.</p>
      <div class="drop" tabindex="0" role="button" data-pick>Choose a photo<input type="file" accept="image/*" hidden></div>
      <div class="field" style="margin-top:12px"><label for="ft-preset">Preset</label><select id="ft-preset" data-preset>
        <option value="">Choose a common limit…</option><option value="100">Under 100 KB</option><option value="200">Under 200 KB</option>
        <option value="240">Under 240 KB (US visa photo upload)</option><option value="500">Under 500 KB</option><option value="1000">Under 1 MB</option></select></div>
      <div class="row"><div class="field"><label for="ft-kb">Max size (KB)</label><input id="ft-kb" type="number" min="20" max="5000" value="200" data-kb></div>
        <div class="field"><label for="ft-w">Max width (px)</label><input id="ft-w" type="number" min="200" max="6000" value="1600" data-w></div></div>
      <button class="btn coral sm" type="button" data-run disabled>Shrink</button><div class="out"></div></div>

    <div class="card" data-tool="idphoto"><h3>🪪 ID photo maker</h3><p class="muted small">Crop a photo to an official size for passport and visa forms. Check your country's rules for background and pose. <a href="/passport-photo">Want automatic face cropping and a white background? Try the passport photo maker.</a></p>
      <div class="drop" tabindex="0" role="button" data-pick>Choose a photo<input type="file" accept="image/*" hidden></div>
      <div class="field" style="margin-top:12px"><label for="ft-size">Size</label><select id="ft-size" data-size>
        <option value="35x45">35 × 45 mm (UK, EU, India, Bangladesh and many others)</option>
        <option value="51x51">2 × 2 in, 51 × 51 mm (USA)</option>
        <option value="50x70">50 × 70 mm (Canada)</option>
        <option value="33x48">33 × 48 mm (China visa)</option>
        <option value="35x35">35 × 35 mm</option></select></div>
      <div class="row"><div class="field"><label for="ft-zoom">Zoom</label><input id="ft-zoom" type="range" min="100" max="300" value="100" data-zoom></div>
        <div class="field"><label for="ft-y">Move up / down</label><input id="ft-y" type="range" min="-50" max="50" value="0" data-y></div></div>
      <div class="field"><label for="ft-x">Move left / right</label><input id="ft-x" type="range" min="-50" max="50" value="0" data-x></div>
      <canvas class="preview" width="350" height="450"></canvas>
      <button class="btn coral sm" type="button" data-run disabled>Download photo</button><div class="out"></div></div>
  </div>
</div></section>
