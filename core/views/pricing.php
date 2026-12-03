<section class="page"><div class="wrap stack">
  <div class="narrow center">
    <span class="tag" style="color:var(--coral);font-weight:600">Pricing</span>
    <h1>Free for everyone. Pay only for business extras.</h1>
    <p class="muted">Every tool is free and unlimited, with no account, forever. That's our promise. Paid plans add things businesses need. Your files are never uploaded on any plan.</p>
  </div>
  <div class="plans">
    <?php foreach (plans() as $key => $p): $cur = $u && $u['plan'] === $key; ?>
    <div class="card plan<?= $key === 'pro' ? ' hot' : '' ?>" id="<?= e($key) ?>">
      <div><span class="pill <?= e($key) ?>"><?= e($p['name']) ?></span><?php if ($key === 'pro'): ?> <span class="small muted">Most popular</span><?php endif; ?></div>
      <div class="price"><?= e($p['price']) ?> <small><?= e($p['per']) ?></small></div>
      <p class="muted" style="margin:0"><?= e($p['blurb']) ?></p>
      <ul><?php foreach ($p['features'] as $f): ?><li><?= e($f) ?></li><?php endforeach; ?></ul>
      <?php if ($key === 'free'): ?><a class="btn ghost" href="/#tools">Use the tools</a>
      <?php elseif ($cur && in_array($u['plan_status'], ['active', 'trialing', 'canceling', 'manual'], true)): ?><a class="btn ghost" href="/account">Your current plan</a>
      <?php elseif (!accounts_on()): ?><a class="btn" href="mailto:hello@agints.tech?subject=<?= rawurlencode('Agints ' . $p['name']) ?>">Contact us</a>
      <?php elseif (!$u): ?><a class="btn<?= $key === 'pro' ? ' coral' : '' ?>" href="/signup?plan=<?= e($key) ?>">Get <?= e($p['name']) ?></a>
      <?php else: ?><form method="post" action="/checkout/<?= e($key) ?>"><?= csrf_field() ?><button class="btn<?= $key === 'pro' ? ' coral' : '' ?>" type="submit" style="width:100%">Upgrade to <?= e($p['name']) ?></button></form><?php endif; ?>
    </div>
    <?php endforeach; ?>
  </div>
  <div class="narrow stack">
    <h3>Questions</h3>
    <p><strong>Will the free tools stay free?</strong> Yes. No limits, no watermarks, no sign-up. Paid plans pay for development so they can stay that way.</p>
    <p><strong>How do payments work?</strong> Payments are handled securely by Polar, which also handles sales tax and VAT. We never see your card details. You can cancel any time from your account.</p>
    <p><strong>What do you store if I pay?</strong> Your email, your plan and, if you save one, your brand kit (business details and logo). Never your documents or photos.</p>
    <p><strong>Need something bigger?</strong> For schools, clinics, HR or government services that want these tools on many websites, email <a href="mailto:hello@agints.tech">hello@agints.tech</a>.</p>
  </div>
</div></section>
