<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag">Agent 2 · Subscription finder</span>
    <h1>Find the subscriptions you forgot.</h1>
    <p class="muted">Download a statement from your online banking as a CSV file, or copy the list of transactions and paste it. Agints finds charges that repeat every week, month or year. <strong>Everything happens in your browser. Your statement is never uploaded.</strong></p>
  </div>

  <div class="card stack">
    <div class="drop" data-drop="csv" tabindex="0" role="button">
      <strong>Choose or drop a CSV statement</strong><br><span class="small muted">Works with most banks and card providers</span>
      <input type="file" accept=".csv,text/csv,.txt" hidden data-file="csv">
    </div>
    <div class="field">
      <label for="paste">…or paste transactions</label>
      <textarea id="paste" placeholder="2026-10-03  NETFLIX.COM  15.49&#10;2026-11-03  NETFLIX.COM  15.49&#10;2026-11-12  SPOTIFY P1A2B3  11.99"></textarea>
    </div>
    <button class="btn coral" type="button" data-subs-run>Find subscriptions</button>
    <button class="btn link" type="button" data-subs-demo>Try with sample data</button>
  </div>

  <div id="subs-out" class="stack" style="margin-top:26px" aria-live="polite"></div>

  <details style="margin-top:30px"><summary><strong>How it works</strong></summary>
    <p class="muted" style="margin-top:10px">We group charges with the same name, then look for amounts that come back at a steady rhythm (about every 7, 30, 90 or 365 days) and stay about the same. You need at least two months of history for monthly charges. Nothing is sent to a server, so it also works offline once the page is loaded.</p>
  </details>
</div></section>
<script src="/assets/js/subs.js?v=<?= APP_VERSION ?>" defer></script>
