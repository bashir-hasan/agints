<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag">Agent 6 · Warranty keeper</span>
    <h1>Never miss a return window or warranty again.</h1>
    <p class="muted">Save what you bought and when. Agints works out the last day to return it and the last day of the warranty, tells you on Telegram before they end, and writes the claim letter for you.</p>
  </div>
  <form method="post" action="/warranty" class="card"><?= csrf_field() ?><?php require __DIR__ . '/warranty_form.php'; ?><button class="btn coral" type="submit">Save and continue</button></form>
</div></section>
