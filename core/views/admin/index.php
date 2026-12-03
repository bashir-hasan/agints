<?php $usd = fn($c) => '$' . number_format($c / 100, 2); ?>
<section class="page"><div class="wrap stack">
  <h1>Admin</h1>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <div class="kpis">
    <div class="card"><div class="big"><?= number_format($users) ?></div><p class="small muted">accounts · <?= (int)$new30 ?> new in 30 days</p></div>
    <div class="card"><div class="big"><?= (int)($byPlan['pro'] ?? 0) ?> / <?= (int)($byPlan['business'] ?? 0) ?></div><p class="small muted">Pro / Business</p></div>
    <div class="card"><div class="big">$<?= number_format($mrr, 2) ?></div><p class="small muted">monthly recurring revenue (estimate)</p></div>
    <div class="card"><div class="big"><?= $usd($rev30) ?></div><p class="small muted">paid in 30 days · <?= $usd($revAll) ?> all time</p></div>
  </div>
  <div class="kpis">
    <div class="card"><div class="big"><?= number_format(array_sum($usage['done'])) ?></div><p class="small muted">tasks finished (all time)</p></div>
    <div class="card"><div class="big"><?= number_format($usage['done30']) ?></div><p class="small muted">tasks in 30 days</p></div>
    <div class="card"><div class="big"><?= number_format(array_sum($usage['opens'])) ?></div><p class="small muted">tool pages opened</p></div>
    <div class="card"><div class="big"><?= number_format($views30) ?></div><p class="small muted">page views in 30 days · <?= (int)$blocked ?> blocked users · <?= $interest ? array_sum(array_column($interest, 'n')) : 0 ?> early upgrade clicks</p></div>
  </div>
  <div class="row">
    <div class="card"><h3>Newest accounts</h3><div class="tbl-wrap"><table class="tbl">
      <?php foreach ($recent as $r): ?><tr><td><a href="/admin/users/<?= (int)$r['id'] ?>"><?= e(shown_email($r['email'])) ?></a></td><td><span class="pill <?= e($r['plan']) ?>"><?= e($r['plan']) ?></span></td><td class="small muted"><?= e(substr($r['created_at'], 0, 10)) ?></td></tr><?php endforeach; ?>
      <?php if (!$recent): ?><tr><td class="muted">No accounts yet.</td></tr><?php endif; ?></table></div></div>
    <div class="card"><h3>Latest payment events</h3><div class="tbl-wrap"><table class="tbl">
      <?php foreach ($events as $ev): ?><tr><td class="small"><?= e($ev['type']) ?></td><td class="small"><?= e(shown_email((string)($ev['email'] ?? ''))) ?></td><td class="small num"><?= $ev['amount'] ? $usd((int)$ev['amount']) : '' ?></td><td class="small muted"><?= e(substr($ev['created_at'], 0, 10)) ?></td></tr><?php endforeach; ?>
      <?php if (!$events): ?><tr><td class="muted">None yet.</td></tr><?php endif; ?></table></div></div>
  </div>
  <div class="card"><h3>Tools</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Tool</th><th class="num">Opened</th><th class="num">Finished</th></tr>
    <?php foreach (tools() as $slug => $t): ?><tr><td><?= e($t[0]) ?></td><td class="num"><?= (int)($usage['opens'][$slug] ?? 0) ?></td><td class="num"><?= (int)($usage['done'][$slug] ?? 0) ?></td></tr><?php endforeach; ?></table></div></div>
</div></section>
