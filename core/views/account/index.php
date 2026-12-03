<?php $p = plans()[$u['plan']] ?? plans()['free']; $paid = $u['plan'] !== 'free'; ?>
<section class="page"><div class="wrap narrow stack">
  <h1>Your account</h1>
  <?php if (!$u['verified']): ?><div class="flash">Please confirm your email address (check your inbox). <form method="post" action="/account/resend" style="display:inline"><?= csrf_field() ?><button class="btn link small" type="submit">Send it again</button></form></div><?php endif; ?>

  <div class="card">
    <h3>Plan</h3>
    <p><span class="pill <?= e($u['plan']) ?>"><?= e($p['name']) ?></span>
      <?php if ($u['plan_status']): ?> <span class="small muted"><?= e(['active' => 'Active', 'trialing' => 'Trial', 'canceling' => 'Ends at the end of this period', 'manual' => 'Set by Agints', 'past_due' => 'Payment problem: please update your card'][$u['plan_status']] ?? ucfirst($u['plan_status'])) ?><?= $u['plan_renews'] ? ' · renews ' . e(date('j M Y', strtotime($u['plan_renews']))) : '' ?></span><?php endif; ?></p>
    <div class="sbtns">
      <?php if ($u['plan'] !== 'business'): ?><a class="btn sm coral" href="/pricing">Upgrade</a><?php endif; ?>
      <?php if ($paid && $u['plan_status'] !== 'manual'): ?><form method="post" action="/account/billing"><?= csrf_field() ?><button class="btn sm ghost" type="submit">Manage billing and invoices</button></form><?php endif; ?>
    </div>
  </div>

  <div class="card" id="brand">
    <h3>Brand kit <span class="pill pro">Pro</span></h3>
    <?php if (plan_rank($u['plan']) < 1): ?>
      <p class="muted">Save your business name, address, logo, colours and payment details once, and they fill in automatically in the Invoice maker and QR codes on every device.</p>
      <a class="btn sm" href="/pricing#pro">See Pro</a>
    <?php elseif (!$brand): ?>
      <p class="muted">No brand kit saved yet. Open the Invoice maker, fill in your business details, then tap "Save as my brand kit".</p>
      <a class="btn sm" href="/invoice">Open the Invoice maker</a>
    <?php else: ?>
      <div style="display:flex;gap:14px;align-items:center">
        <?php if (!empty($brand['logo'])): ?><img src="<?= e($brand['logo']) ?>" alt="Your logo" style="max-height:56px;max-width:140px"><?php endif; ?>
        <div><strong><?= e($brand['from_name'] ?? '') ?></strong><br><span class="small muted"><?= e(str_replace("\n", ', ', $brand['from_addr'] ?? '')) ?></span><br><span class="small muted"><?= e($brand['currency'] ?? '') ?><?= !empty($brand['next']) ? ' · next invoice ' . e($brand['next']) : '' ?></span></div>
      </div>
      <div class="sbtns" style="margin-top:12px"><a class="btn sm" href="/invoice">Edit in the Invoice maker</a>
        <form method="post" action="/account/brand-clear"><?= csrf_field() ?><button class="btn sm ghost" type="submit">Delete brand kit</button></form></div>
    <?php endif; ?>
  </div>

  <div class="card" id="embed">
    <h3>Embed on your website <span class="pill business">Business</span></h3>
    <?php if (plan_rank($u['plan']) < 2): ?>
      <p class="muted">Put any Agints tool inside your own website, for example a "sign and send your form" page or a "shrink your PDF before uploading" helper. Your visitors' files stay on their device, so you collect less personal data.</p>
      <a class="btn sm" href="/pricing#business">See Business</a>
    <?php else: ?>
      <form method="post" action="/account/embed" class="stack"><?= csrf_field() ?>
        <div class="field"><label for="em-d">Websites allowed to embed (up to 5)</label><input id="em-d" name="domains" value="<?= e($u['embed_domains']) ?>" placeholder="example.com, apply.example.org"><p class="hint">Separate with spaces or commas. Use *.example.com for all subdomains.</p></div>
        <button class="btn sm" type="submit">Save websites</button></form>
      <?php if ($u['embed_key']): ?>
        <p class="small" style="margin-top:14px">Paste this where you want the tool. Change <code>sign-pdf</code> to any tool's address, for example <code>compress-pdf</code>, <code>redact-pdf</code> or <code>invoice</code>.</p>
        <div class="code">&lt;iframe src="<?= e(url('/embed/sign-pdf?k=' . $u['embed_key'])) ?>" style="width:100%;height:900px;border:0" title="Sign a PDF" allow="camera"&gt;&lt;/iframe&gt;</div>
        <form method="post" action="/account/embed-key" style="margin-top:10px"><?= csrf_field() ?><button class="btn link small" type="submit">Create a new key (the old one stops working)</button></form>
      <?php endif; ?>
    <?php endif; ?>
  </div>

  <form class="card stack" id="profile" method="post" action="/account/profile"><?= csrf_field() ?>
    <h3>Profile</h3>
    <p class="small muted" style="margin:0"><?= e($u['email']) ?></p>
    <div class="field"><label for="pf-name">Name</label><input id="pf-name" name="name" value="<?= e($u['name']) ?>"></div>
    <div class="row"><div class="field"><label for="pf-cur">Current password</label><input id="pf-cur" name="password" type="password" autocomplete="current-password"></div>
      <div class="field"><label for="pf-new">New password (optional)</label><input id="pf-new" name="new_password" type="password" minlength="10" autocomplete="new-password"></div></div>
    <button class="btn sm" type="submit">Save</button>
  </form>

  <div class="sbtns"><form method="post" action="/logout"><?= csrf_field() ?><button class="btn ghost" type="submit">Log out</button></form></div>

  <form class="card stack danger" id="danger" method="post" action="/account/delete"><?= csrf_field() ?>
    <h3>Delete account</h3>
    <p class="small muted">Deletes your account and brand kit for good. Cancel any subscription first.</p>
    <div class="field"><label for="dl-pass">Your password</label><input id="dl-pass" name="password" type="password" required autocomplete="current-password"></div>
    <button class="btn sm ghost" type="submit">Delete my account</button>
  </form>
</div></section>
