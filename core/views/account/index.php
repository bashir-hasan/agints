<?php
$p = plans()[$u['plan']] ?? plans()['free']; $paid = $u['plan'] !== 'free'; $unl = plan_rank($u['plan']) >= 1 || !empty($u['demo']);
$lim = !empty($u['demo']) ? demo_limit() : user_free_limit($u); $usedN = (int)$used; $frac = $unl ? 1 : min(1, $usedN / max(1, $lim));
$wmax = max(1, max($week)); $first = trim((string)$u['name']) !== '' ? explode(' ', trim($u['name']))[0] : '';
$status = ['active' => 'Active', 'trialing' => 'Trial', 'canceling' => 'Cancelled', 'refunded' => 'Refunded', 'revoked' => 'Ended', 'manual' => 'Set by Agints', 'past_due' => 'Payment problem: please update your card', 'team' => 'Team seat'];
?>
<div class="wrap shell">
  <nav class="side" aria-label="Account sections">
    <a href="#overview" class="on">Overview</a><a href="#plan">Plan and billing</a><?php if (plan_rank($u['plan']) >= 2): ?><a href="#embed">Embed</a><?php endif; ?><?php if ($biz || ($u['plan_status'] ?? '') === 'team'): ?><a href="#team">Team</a><?php endif; ?><a href="#profile">Profile</a><a href="#security">Security</a>
    <form method="post" action="/logout" class="sideout"><?= csrf_field() ?><button type="submit"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg> Log out</button></form>
  </nav>
  <div class="content">
    <div class="rise acc-hello" id="overview">
      <svg class="hx-mascot" viewBox="-180 -180 360 340" aria-hidden="true"><g class="m-wave"><path d="M110 20 L165 -40" stroke="#E0451D" stroke-width="22" stroke-linecap="round"/><circle cx="165" cy="-40" r="19" fill="#FFD3C2"/></g><circle r="135" fill="#FFF3EC"/><circle r="125" fill="#FF6A3D"/><g class="m-orbit"><circle cx="118" cy="-132" r="32" fill="#FFC83D"/></g><g class="m-blink"><ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/><circle cx="-40" cy="-22" r="15" fill="#16151d"/><circle cx="52" cy="-22" r="15" fill="#16151d"/></g><ellipse cx="-86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".6"/><ellipse cx="86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".6"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/></svg>
      <div><span class="eyebrow2">Your account</span><h1>Hi<?= $first ? ', ' . e($first) : '' ?>.</h1><p>Your files stay on your devices. This page only keeps your plan, favourites and settings.</p></div>
      <a class="hx-cta" href="<?= e(lurl('/tools')) ?>">Open a tool <span aria-hidden="true">→</span></a>
    </div>
    <?php if (!$u['verified']): ?><div class="flash">Please confirm your email address (check your inbox). <form method="post" action="/account/resend" style="display:inline"><?= csrf_field() ?><button class="btn link small" type="submit">Send it again</button></form></div><?php endif; ?>

    <div class="g3">
      <div class="panel reveal" id="usage">
        <span class="eyebrow2">Today</span>
        <div class="ringwrap" style="margin-top:12px">
          <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label="<?= $unl ? 'Unlimited tasks' : e($usedN . ' of ' . $lim . ' tasks used today') ?>">
            <circle cx="55" cy="55" r="48" fill="none" style="stroke:var(--chip)" stroke-width="10"/>
            <circle class="ring" cx="55" cy="55" r="48" fill="none" stroke="<?= $unl ? '#1f9d6a' : '#ff5b2e' ?>" stroke-width="10" stroke-linecap="round" stroke-dasharray="302" stroke-dashoffset="<?= round(302 * (1 - $frac)) ?>" transform="rotate(-90 55 55)"/>
            <text x="55" y="62" text-anchor="middle" font-family="Bricolage, sans-serif" font-weight="800" font-size="24" fill="var(--ink)" style="fill:var(--ink)"><?= $unl ? '∞' : $usedN . '/' . $lim ?></text>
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
        <p class="small muted" style="margin:0"><?php if ($u['plan_status']): ?><?= e($status[$u['plan_status']] ?? ucfirst($u['plan_status'])) ?><?= ($u['plan_period'] ?? '') === 'year' ? ' · yearly' : '' ?><?= $u['plan_renews'] ? ($u['plan_status'] === 'canceling' ? ' · ends ' : ' · renews ') . e(date('j M Y', strtotime($u['plan_renews']))) : '' ?><?php else: ?>Free forever. Upgrade any time.<?php endif; ?></p>
        <div class="v3ctas" style="margin-top:16px">
          <?php if ($u['plan'] !== 'business'): ?><a class="btn coral sm" href="#plan">Upgrade</a><?php endif; ?>
          <?php if ($paid && !in_array($u['plan_status'], ['manual', 'team'], true)): ?><form method="post" action="/account/billing"><?= csrf_field() ?><button class="btn sm ghost" style="color:#fff;box-shadow:inset 0 0 0 1.5px #fff" type="submit">Billing and invoices</button></form><?php endif; ?>
        </div>
      </div>
    </div>

    <?php if (!empty($refund)): $cur = strtoupper($refund['currency']) === 'USD' ? '$' : strtoupper($refund['currency']) . ' '; ?>
    <div class="panel reveal" id="refund">
      <?php if ($refund['left'] > 0): ?>
      <h2 style="font-size:1.3rem">Changed your mind?</h2>
      <p class="muted">You can get a full refund of your last payment (<?= e($cur . number_format($refund['left'] / 100, 2)) ?>) until <?= e(date('j M Y, H:i', strtotime($refund['until'] . ' UTC'))) ?> UTC. Your plan goes back to Free straight away.</p>
      <?php else: ?>
      <h2 style="font-size:1.3rem">Your payment was refunded</h2>
      <p class="muted">Finish by ending your paid plan now, so you are not charged again.</p>
      <?php endif; ?>
      <form method="post" action="/account/refund" class="stack" style="gap:10px"><?= csrf_field() ?>
        <label class="small"><input type="checkbox" name="agree" value="1" required> I understand my paid plan ends now<?= $refund['left'] > 0 ? ' and the payment goes back to my card' : '' ?>.</label>
        <div><button class="btn sm" type="submit"><?= $refund['left'] > 0 ? 'Refund my payment' : 'End my plan now' ?></button></div>
      </form>
    </div>
    <?php endif; ?>

    <?php if (empty($u['demo']) && plan_rank($u['plan']) < 1 && invite_bonus_each() > 0): $inv = url('/r/' . invite_code((int)$u['id'])); $nInv = invites_confirmed((int)$u['id']); ?>
    <div class="panel reveal stack" id="invite">
      <h2 style="font-size:1.3rem;margin:0">Invite friends, get more free tasks</h2>
      <p class="muted" style="margin:0">For every friend who signs up with your link and confirms their email, you both get <strong><?= invite_bonus_each() ?> extra free tasks every day</strong>. <?= $nInv ? 'You have ' . $nInv . ' confirmed friend' . ($nInv === 1 ? '' : 's') . ': ' . user_free_limit($u) . ' free tasks a day.' : '' ?></p>
      <div class="row" style="grid-template-columns:1fr auto;align-items:end"><div class="field" style="margin:0"><label for="inv-link">Your invite link</label><input id="inv-link" value="<?= e($inv) ?>" readonly data-copy-src></div><button class="btn sm" type="button" data-copy-btn>Copy link</button></div>
    </div>
    <?php endif; ?>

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
        <p class="small" style="margin-top:14px"><strong>WordPress?</strong> <a href="/downloads/agints-tools.zip" download>Download the Agints Tools plugin</a>, paste your key in Settings → Agints Tools, then use the "Agints tool" block or <code>[agints tool="sign-pdf"]</code>.</p>
      <?php endif; ?>

      <h3 style="margin-top:26px">Your brand</h3>
      <form method="post" action="/account/brand" class="stack"><?= csrf_field() ?>
        <div class="row">
          <div class="field"><label for="br-c">Button colour</label><input id="br-c" type="color" name="color" value="<?= e($brand['color']) ?>" style="height:48px;padding:4px"><p class="hint">Text on buttons switches to black or white automatically so it stays readable.</p></div>
          <div class="field"><label for="br-n">Your company name (shown under the tool)</label><input id="br-n" name="brand_name" maxlength="60" value="<?= e($brand['name']) ?>" placeholder="Example Ltd"></div>
        </div>
        <label style="font-weight:500"><input type="checkbox" name="hide" value="1"<?= $brand['hide'] ? ' checked' : '' ?>> Hide "Powered by Agints"</label>
        <button class="btn sm" type="submit">Save branding</button>
      </form>

      <?php if ($report): $mx = max(1, ...array_map(fn($d) => max($d), array_values($report['daily']))); ?>
      <h3 style="margin-top:26px">Embed analytics · last 30 days</h3>
      <div class="kpis" style="margin:10px 0"><div class="kpi" style="border:1px solid var(--line)"><span class="eyebrow2">Opens</span><div class="v"><?= number_format($report['opens']) ?></div></div><div class="kpi" style="border:1px solid var(--line)"><span class="eyebrow2">Finished tasks</span><div class="v"><?= number_format($report['tasks']) ?></div></div><div class="kpi" style="border:1px solid var(--line)"><span class="eyebrow2">Websites</span><div class="v"><?= count($report['sites']) ?></div></div></div>
      <div class="vchart" role="img" aria-label="Daily embed opens and finished tasks, last 30 days" style="height:110px">
        <?php foreach ($report['daily'] as $day => [$o, $t]): ?><div class="vcol" title="<?= e($day) ?>: <?= $o ?> opens, <?= $t ?> tasks"><i class="v" style="height:<?= round($o / $mx * 100) ?>%"></i><i class="t" style="height:<?= round($t / $mx * 100) ?>%"></i></div><?php endforeach; ?>
      </div>
      <?php if ($report['tools']): ?><div class="tbl-wrap"><table class="tbl"><tr><th>Tool</th><th class="num">Opens</th><th class="num">Tasks</th></tr>
        <?php foreach (array_slice($report['tools'], 0, 8, true) as $s => $v): ?><tr><td><?= e(tools()[$s][0] ?? $s) ?></td><td class="num"><?= (int)($v[0] ?? 0) ?></td><td class="num"><?= (int)($v[1] ?? 0) ?></td></tr><?php endforeach; ?></table></div><?php endif; ?>
      <?php if ($report['sites']): ?><p class="small muted">Top websites: <?= e(implode(', ', array_map(fn($s, $n) => "$s ($n)", array_keys(array_slice($report['sites'], 0, 5, true)), array_slice($report['sites'], 0, 5, true)))) ?></p><?php endif; ?>
      <p class="hint">Counts only. No information about your visitors or their files is collected.</p>
      <?php endif; ?>
    <?php endif; ?>
  </div>

  <?php if ($biz || ($u['plan_status'] ?? '') === 'team'): ?>
  <div class="panel stack reveal" id="team">
    <h2>Team <span class="pill business">Business</span></h2>
    <?php if (($u['plan_status'] ?? '') === 'team'): ?>
      <p class="muted" style="margin:0">You have a seat on <?= e(trim($u['team_owner']['name']) ?: shown_email($u['team_owner']['email'])) ?>'s team, so every tool is unlimited for you.</p>
      <form method="post" action="/account/team-leave"><?= csrf_field() ?><button class="btn sm ghost" type="submit">Leave the team</button></form>
    <?php else: ?>
      <p class="muted" style="margin:0">Invite up to <?= team_seats() ?> people. They get unlimited use of every tool while your Business plan is active. <?= count($team) ?> of <?= team_seats() ?> seats used.</p>
      <?php if ($team): ?><div class="tbl-wrap"><table class="tbl"><tr><th>Person</th><th>Status</th><th></th></tr>
        <?php foreach ($team as $m): ?><tr><td><?= e(trim((string)$m['member_name']) ?: shown_email($m['email'])) ?><br><span class="small muted"><?= e(shown_email($m['email'])) ?></span></td><td><?= $m['accepted_at'] ? '<span class="pill pro">Active</span>' : '<span class="small muted">Invited</span>' ?></td>
          <td><form method="post" action="/account/team-remove"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int)$m['id'] ?>"><button class="btn sm ghost" type="submit" aria-label="Remove <?= e(shown_email($m['email'])) ?>">Remove</button></form></td></tr><?php endforeach; ?>
      </table></div><?php endif; ?>
      <?php if (count($team) < team_seats()): ?><form method="post" action="/account/team-invite" class="row" style="grid-template-columns:1fr auto;align-items:end"><?= csrf_field() ?>
        <div class="field" style="margin:0"><label for="tm-e">Invite by email</label><input id="tm-e" type="email" name="email" required autocomplete="off" placeholder="colleague@example.com"></div>
        <button class="btn sm coral" type="submit">Send invitation</button></form><?php endif; ?>
    <?php endif; ?>
  </div>
  <?php endif; ?>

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
      <h3 style="margin:14px 0 0">Two-step sign-in</h3>
      <?php if (twofa_on($u)): $left = count(json_decode((string)($u['totp_recovery'] ?? '[]'), true) ?: []); ?>
      <p class="muted" style="margin:0"><strong style="color:var(--ink)">On.</strong> You type a code from your authenticator app when you log in. <?= $left ?> recovery code<?= $left === 1 ? '' : 's' ?> left.</p>
      <form method="post" action="/account/2fa-codes" class="stack" style="gap:10px"><?= csrf_field() ?>
        <div class="field"><label for="tf-p1">Your password</label><input id="tf-p1" name="password" type="password" required autocomplete="current-password"></div>
        <div class="field"><label for="tf-c1">Code from your app</label><input id="tf-c1" name="code" required inputmode="numeric" maxlength="12" autocomplete="one-time-code"><p class="hint">Or one of your recovery codes.</p></div>
        <div class="v3ctas"><button class="btn sm" type="submit">Get new recovery codes</button><button class="btn sm ghost" type="submit" formaction="/account/2fa-off">Turn off</button></div>
      </form>
      <?php else: ?>
      <p class="muted" style="margin:0">Off. Add a code from an authenticator app (like Google Authenticator) when you log in, so a stolen password isn't enough to get in.</p>
      <div><a class="btn sm coral" href="/account/2fa">Turn on two-step sign-in</a></div>
      <?php endif; ?>
    </div>

  <form class="danger stack reveal" id="danger" method="post" action="/account/delete"><?= csrf_field() ?>
    <h2 style="font-size:1.3rem">Delete account</h2>
    <p class="small muted">Deletes your account for good. Cancel any subscription first.</p>
    <div class="field"><label for="dl-pass">Your password</label><input id="dl-pass" name="password" type="password" required autocomplete="current-password"></div>
    <button class="btn sm ghost" type="submit">Delete my account</button>
  </form>
  </div>
</div>
