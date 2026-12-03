<?php $pp = plan_prices(); $live = fn($k) => !empty($u) && $u['plan'] === $k && in_array($u['plan_status'], ['active', 'trialing', 'canceling', 'manual'], true); ?>
<div class="toolstrip" style="justify-content:center;margin-bottom:18px">
  <div class="seg" role="group" aria-label="Billing period"><button type="button" data-period="month" aria-pressed="true">Monthly</button><button type="button" data-period="year" aria-pressed="false">Yearly · save up to 2 months</button></div>
</div>
<div class="g3">
  <?php foreach (plans() as $key => $p): $paid = isset($pp[$key]); ?>
  <div class="plancard lift<?= $key === 'pro' ? ' hot' : ($key === 'business' ? ' biz' : '') ?>" id="<?= e($key) ?>">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="pill <?= e($key) ?>"><?= e($p['name']) ?></span><?php if ($key === 'pro'): ?><span class="small" style="font-weight:600;color:#c2401a">Most popular</span><?php endif; ?></div>
    <div><span class="pp"<?= $paid ? ' data-month="' . e($pp[$key]['month']) . '" data-year="' . e($pp[$key]['year']) . '"' : '' ?>><?= e($p['price']) ?></span>
      <span class="muted small"<?= $paid ? ' data-month="per month" data-year="per year"' : '' ?>><?= e($p['per']) ?></span></div>
    <?php if ($paid): ?><span class="newtag" data-save hidden style="align-self:flex-start;margin:0"><?= e($pp[$key]['save']) ?></span><?php endif; ?>
    <p class="muted" style="margin:0"><?= e($p['blurb']) ?></p>
    <ul><?php foreach ($p['features'] as $f): ?><li><?= e($f) ?></li><?php endforeach; ?></ul>
    <?php if ($key === 'free'): ?><a class="btn ghost" href="/#tools">Use the tools</a>
    <?php elseif ($live($key)): ?><a class="btn ghost" href="/account">Your current plan</a>
    <?php elseif (!accounts_on()): ?><a class="btn" href="mailto:hello@agints.tech?subject=<?= rawurlencode('Agints ' . $p['name']) ?>">Contact us</a>
    <?php elseif (empty($u)): ?><a class="btn<?= $key === 'pro' ? ' coral' : '' ?>" href="/signup?plan=<?= e($key) ?>">Get <?= e($p['name']) ?></a>
    <?php else: ?><form method="post" action="/checkout/<?= e($key) ?>"><?= csrf_field() ?><input type="hidden" name="period" value="month"><button class="btn<?= $key === 'pro' ? ' coral' : '' ?>" type="submit">Upgrade to <?= e($p['name']) ?></button></form><?php endif; ?>
  </div>
  <?php endforeach; ?>
</div>
