<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Ask questions about a PDF, privately.</h1>
    <p class="muted">Open a contract, policy, manual or report and ask "When does the notice period end?" or "What is the deductible?". You get the answer quoted from the document, with the page it's on. <strong>The PDF never leaves this device</strong>, and nothing you ask is sent anywhere.</p>
  </div>
  <?php require APP . '/views/tools/_ai_missing.php'; ?>
  <div class="card stack">
    <div class="drop" tabindex="0" role="button" data-pick><strong>Choose or drop a PDF</strong><br><span class="small muted">PDFs with text inside. For scans, use Image to text first.</span><input type="file" accept="application/pdf,.pdf" hidden></div>
    <div class="out" data-msg aria-live="polite"></div>
    <form data-ask hidden class="row" style="grid-template-columns:1fr auto;align-items:end">
      <div class="field" style="margin:0"><label for="ap-q">Your question</label><input id="ap-q" data-q maxlength="300" placeholder="For example: What is the notice period?"></div>
      <button class="btn coral" type="submit">Ask</button>
    </form>
    <div class="stack" data-answers aria-live="polite"></div>
    <p class="hint" style="margin:0">How it works: AI models running in your browser find the passages that match your question and pick out the answer. Answers are always quoted from the document, never made up, and work best in English. The first time, about 90 MB of models download from this site.</p>
  </div>
</div></section>
