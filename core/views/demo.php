<section class="page"><div class="wrap stack">
  <div class="narrow center">
    <span class="tag" style="color:var(--coral);font-weight:600">Demo</span>
    <h1>Try every plan, no sign-up</h1>
    <p class="muted">For reviewers and anyone curious. Each demo opens a shared account with changes disabled. Tool use in a demo is limited to <?= demo_limit() ?> tasks a day per network. Your files are never uploaded, in the demo or anywhere else.</p>
  </div>
  <div class="plans">
    <form method="post" action="/demo/pro" class="card plan"><?= csrf_field() ?>
      <div><span class="pill pro">Pro</span></div><h3 style="margin:0">Pro demo</h3>
      <ul><li>See the account page and plan</li><li>Use every tool without the free daily counter</li><li>Billing and settings shown, but disabled</li></ul>
      <button class="btn coral" type="submit">Open Pro demo</button></form>
    <form method="post" action="/demo/business" class="card plan"><?= csrf_field() ?>
      <div><span class="pill business">Business</span></div><h3 style="margin:0">Business demo</h3>
      <ul><li>Everything in Pro</li><li>Embed settings and the code a customer pastes into their website</li><li>A live preview of an embedded tool</li></ul>
      <button class="btn" type="submit">Open Business demo</button></form>
    <form method="post" action="/demo/admin" class="card plan"><?= csrf_field() ?>
      <div><span class="pill">Admin</span></div><h3 style="margin:0">Admin dashboard demo</h3>
      <ul><li>Revenue, plans, users and payment events</li><li>Analytics: page views, sources, countries, devices, tools</li><li>Read-only, with customers' emails hidden</li></ul>
      <button class="btn ghost" type="submit">Open admin demo</button></form>
  </div>
  <p class="small muted center">Free plan: just open any <a href="/#tools">tool</a>. No account needed.</p>
</div></section>
