<?php
$p = plans()[$u['plan']] ?? plans()['free']; $paid = $u['plan'] !== 'free'; $unl = plan_rank($u['plan']) >= 1 || !empty($u['demo']);
$lim = !empty($u['demo']) ? demo_limit() : free_limit(); $usedN = (int)$used; $frac = $unl ? 1 : min(1, $usedN / max(1, $lim));
$wmax = max(1, max($week)); $first = trim((string)$u['name']) !== '' ? explode(' ', trim($u['name']))[0] : '';
$status = ['active' => 'Active', 'trialing' => 'Trial', 'canceling' => 'Ends at the end of this period', 'manual' => 'Set by Agints', 'past_due' => 'Payment problem: please update your card'];
?>
<div class="wrap shell">
  <nav class="side" aria-label="Account sections">
    <a href="#overview" class="on">Overview</a><a href="#plan">Plan and billing</a><?php if (plan_rank($u['plan']) >= 2): ?><a href="#embed">Embed</a><?php endif; ?><a href="#profile">Profile</a><a href="#security">Security</a>
  </nav>
  <div class="content">
    <div class="rise" id="overview">
      <span class="eyebrow2">Your account</span>
      <h1 style="font-size:clamp(2rem,4.5vw,3.2rem);margin:6px 0 0">Hi<?= $first ? ', ' . e($first) : '' ?>.</h1>
    </div>
    <?php if (!$u['verified']): ?><div class="flash">Please confirm your email address (check your inbox). <form method="post" action="/account/resend" style="display:inline"><?= csrf_field() ?><button class="btn link small" type="submit">Send it again</button></form></div><?php endif; ?>

    <div class="g3">
      <div class="panel reveal" id="usage">
        <span class="eyebrow2">Today</span>
        <div class="ringwrap" style="margin-top:12px">
          <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label="<?= $unl ? 'Unlimited tasks' : e($usedN . ' of ' . $lim . ' tasks used today') ?>">
            <circle cx="55" cy="55" r="48" fill="none" stroke="#efe8dc" stroke-width="10"/>
            <circle class="ring" cx="55" cy="55" r="48" fill="none" stroke="<?= $unl ? '#1f9d6a' : '#ff5b2e' ?>" stroke-width="10" stroke-linecap="round" stroke-dasharray="302" stroke-dashoffset="<?= round(302 * (1 - $frac)) ?>" transform="rotate(-90 55 55)"/>
            <text x="55" y="62" text-anchor="middle" font-family="Bricolage, sans-serif" font-weight="800" font-size="24" fill="#16151d"><?= $unl ? '∞' : $usedN . '/' . $lim ?></text>
          </svg>
          <div><strong><?= $unl ? 'Unlimited' : max(0, $lim - $usedN) . ' left' ?></strong><p class="small muted" style="margin:4px 0 0"><?= $unl ? e($usedN) . ' finished today.' : 'Resets at midnight UTC.' ?></p></div>
        </div>
      </div>
      <div class="panel reveal" style="transition-delay:.08s">
        <span class="eyebrow2">Last 7 days</span>
        <div class="wk" role="img" aria-label="<?= e(array_sum($week) . ' tasks in the last 7 days') ?>">
          <?php $k = 0; $last = array_key_last($week); foreach ($week as $d => $v): ?><div><i class="<?= $d === $last ? 'today' : '' ?>" style="height:<?= max(4, round($v / $wmax * 70)) ?>px;animation-delay:<?= $k++ * 60 ?>ms"></i><span><?= e(substr(gmdate('D', strtotime($d)), 0, 2)) ?></span></div><?php endforeach; ?>
        </div>
        <p class="small muted" style="margin:0"><?= array_sum($week) ?> tasks this week</p>
      </div>
      <div class="panel dark reveal" style="transition-delay:.16s">
        <span class="eyebrow2" style="color:#c9c4ba">Plan</span>
        <div class="bignum" style="margin:10px 0 6px"><?= e($p['name']) ?></div>
        <p class="small muted" style="margin:0"><?php if ($u['plan_status']): ?><?= e($status[$u['plan_status']] ?? ucfirst($u['plan_status'])) ?><?= ($u['plan_period'] ?? '') === 'year' ? ' · yearly' : '' ?><?= $u['plan_renews'] ? ' · renews ' . e(date('j M Y', strtotime($u['plan_renews']))) : '' ?><?php else: ?>Free forever. Upgrade any time.<?php endif; ?></p>
        <div class="v3ctas" style="margin-top:16px">
          <?php if ($u['plan'] !== 'business'): ?><a class="btn coral sm" href="#plan">Upgrade</a><?php endif; ?>
          <?php if ($paid && $u['plan_status'] !== 'manual'): ?><form method="post" action="/account/billing"><?= csrf_field() ?><button class="btn sm ghost" style="color:#fff;box-shadow:inset 0 0 0 1.5px #fff" type="submit">Billing and invoices</button></form><?php endif; ?>
        </div>
      </div>
    </div>

    <div class="panel reveal" id="plan">
      <h2>Plans</h2>
      <p class="muted">Your files are never uploaded on any plan. Cancel any time.</p>
      <?php require APP . '/views/_plans.php'; ?>
    </div>

  <div class="panel reveal" id="embed">
    <h2>Embed on your website <span class="pill business">Business</span></h2>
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
        <?php if (!empty($u['demo'])): ?><p class="small" style="margin-top:14px"><strong>Live preview</strong> of an embedded tool:</p>
        <iframe src="<?= e('/embed/compress-pdf?k=' . $u['embed_key']) ?>" style="width:100%;height:620px;border:1px solid var(--line);border-radius:12px" title="Embedded Compress PDF preview"></iframe><?php endif; ?>
        <form method="post" action="/account/embed-key" style="margin-top:10px"><?= csrf_field() ?><button class="btn link small" type="submit">Create a new key (the old one stops working)</button></form>
      <?php endif; ?>
    <?php endif; ?>
  </div>

  <form class="panel stack reveal" id="profile" method="post" action="/account/profile"><?= csrf_field() ?>
    <h2>Profile</h2>
    <p class="small muted" style="margin:0"><?= e($u['email']) ?></p>
    <div class="field"><label for="pf-name">Name</label><input id="pf-name" name="name" value="<?= e($u['name']) ?>"></div>
    <div class="row"><div class="field"><label for="pf-cur">Current password</label><input id="pf-cur" name="password" type="password" autocomplete="current-password"></div>
      <div class="field"><label for="pf-new">New password (optional)</label><input id="pf-new" name="new_password" type="password" minlength="10" autocomplete="new-password"></div></div>
    <button class="btn sm" type="submit">Save</button>
  </form>

    <div class="panel stack reveal" id="security">
      <h2>Security</h2>
      <p class="muted" style="margin:0">Signed in as <?= e(shown_email($u['email'])) ?><?= $u['last_login'] ? ' · last sign-in ' . e(date('j M Y, H:i', strtotime($u['last_login']))) . ' UTC' : '' ?>.</p>
      <div class="v3ctas" style="margin-top:4px">
        <form method="post" action="/account/logout-all"><?= csrf_field() ?><button class="btn sm" type="submit">Log out everywhere else</button></form>
        <form method="post" action="/logout"><?= csrf_field() ?><button class="btn sm ghost" type="submit">Log out</button></form>
      </div>
      <p class="hint" style="margin:0">"Log out everywhere else" signs out every other phone, tablet and computer using this account. You stay signed in here.</p>
    </div>

  <form class="danger stack reveal" id="danger" method="post" action="/account/delete"><?= csrf_field() ?>
    <h2 style="font-size:1.3rem">Delete account</h2>
    <p class="small muted">Deletes your account for good. Cancel any subscription first.</p>
    <div class="field"><label for="dl-pass">Your password</label><input id="dl-pass" name="password" type="password" required autocomplete="current-password"></div>
    <button class="btn sm ghost" type="submit">Delete my account</button>
  </form>
  </div>
</div>
