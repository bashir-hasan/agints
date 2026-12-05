<?php $usd = fn($c) => ($c < 0 ? '−$' : '$') . number_format(abs($c) / 100, 2); ?>
<?php
$spark = function (array $vals, string $color): string {
    $max = max(1, ...$vals); $n = count($vals); $pts = [];
    foreach (array_values($vals) as $i => $v) $pts[] = round($i / max(1, $n - 1) * 200, 1) . ',' . round(38 - $v / $max * 34, 1);
    return '<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="' . implode(' ', $pts) . '" fill="none" stroke="' . $color . '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
};
$col = fn($k) => array_column($daily, $k);
$maxV = max(1, ...array_map(fn($d) => max($d['views'], $d['tasks']), array_values($daily)));
?>
<div class="rise" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
  <div><span class="eyebrow2">Admin</span><h1 style="font-size:clamp(2rem,4vw,3rem);margin:6px 0 0">Dashboard</h1></div>
  <span style="display:flex;gap:8px;flex-wrap:wrap"><?php if (!empty($gLive)): ?><a class="quota g-chip" href="/admin/google" data-glive-chip><span class="live-dot" aria-hidden="true"></span> <b data-n>–</b> on the site now</a><?php endif; ?><span class="quota"><span class="live-dot" aria-hidden="true"></span> Live · <?= e(gmdate('j M Y, H:i')) ?> UTC</span></span>
</div>
<?php require APP . '/views/admin/_nav.php'; ?>
<div class="kpis">
  <div class="kpi reveal"><span class="eyebrow2">Accounts</span><div class="v"><?= number_format($users) ?></div><p class="small muted" style="margin:0"><?= (int)$new30 ?> new in 30 days</p><?= $spark($col('signups'), '#2f6fe4') ?></div>
  <div class="kpi reveal" style="transition-delay:.06s"><span class="eyebrow2">Monthly revenue (est.)</span><div class="v">$<?= number_format($mrr, 2) ?></div><p class="small muted" style="margin:0"><?= (int)($byPlan['pro'] ?? 0) ?> Pro · <?= (int)($byPlan['business'] ?? 0) ?> Business</p><?= $spark($col('paid'), '#1f9d6a') ?></div>
  <div class="kpi reveal" style="transition-delay:.12s"><span class="eyebrow2">Tasks, 30 days</span><div class="v"><?= number_format($usage['done30']) ?></div><p class="small muted" style="margin:0"><?= number_format(array_sum($usage['done'])) ?> all time</p><?= $spark($col('tasks'), '#ff5b2e') ?></div>
  <div class="kpi reveal" style="transition-delay:.18s"><span class="eyebrow2">Page views, 30 days</span><div class="v"><?= number_format($views30) ?></div><p class="small muted" style="margin:0"><?= (int)$blocked ?> blocked · <?= $interest ? array_sum(array_column($interest, 'n')) : 0 ?> upgrade clicks</p><?= $spark($col('views'), '#8a3ffc') ?></div>
</div>
<div class="kpis">
  <div class="kpi"><span class="eyebrow2">Paid, 30 days</span><div class="v"><?= $usd($rev30) ?></div><p class="small muted" style="margin:0"><?= $usd($revAll) ?> all time</p></div>
  <div class="kpi"><span class="eyebrow2">Tool pages opened</span><div class="v"><?= number_format(array_sum($usage['opens'])) ?></div><p class="small muted" style="margin:0">all time</p></div>
</div>
<div class="panel reveal"><h2 style="font-size:1.3rem">Last 30 days: page views <span class="key kv"></span> and tasks <span class="key kt"></span></h2>
  <div class="vchart" role="img" aria-label="Daily page views and tasks for the last 30 days">
    <?php $k = 0; foreach ($daily as $day => $d): ?><div class="vcol" title="<?= e($day) ?>: <?= $d['views'] ?> views, <?= $d['tasks'] ?> tasks"><i class="v" style="height:<?= round($d['views'] / $maxV * 100) ?>%;animation:v3grow .8s <?= $k * 20 ?>ms both;transform-origin:bottom"></i><i class="t" style="height:<?= round($d['tasks'] / $maxV * 100) ?>%;animation:v3grow .8s <?= $k++ * 20 ?>ms both;transform-origin:bottom"></i></div><?php endforeach; ?>
  </div>
  <div class="small muted" style="display:flex;justify-content:space-between"><span><?= e(array_key_first($daily)) ?></span><span><?= e(array_key_last($daily)) ?></span></div>
</div>
  <div class="g2">
    <div class="panel"><h2 style="font-size:1.3rem">Newest accounts</h2><div class="tbl-wrap"><table class="tbl">
      <?php foreach ($recent as $r): ?><tr><td><a href="/admin/users/<?= (int)$r['id'] ?>"><?= e(shown_email($r['email'])) ?></a></td><td><span class="pill <?= e($r['plan']) ?>"><?= e($r['plan']) ?></span></td><td class="small muted"><?= e(substr($r['created_at'], 0, 10)) ?></td></tr><?php endforeach; ?>
      <?php if (!$recent): ?><tr><td class="muted">No accounts yet.</td></tr><?php endif; ?></table></div></div>
    <div class="panel"><h2 style="font-size:1.3rem">Latest payment events</h2><div class="tbl-wrap"><table class="tbl">
      <?php foreach ($events as $ev): ?><tr><td class="small"><?= e($ev['type']) ?></td><td class="small"><?= e(shown_email((string)($ev['email'] ?? ''))) ?></td><td class="small num"><?= $ev['amount'] ? $usd((int)$ev['amount']) : '' ?></td><td class="small muted"><?= e(substr($ev['created_at'], 0, 10)) ?></td></tr><?php endforeach; ?>
      <?php if (!$events): ?><tr><td class="muted">None yet.</td></tr><?php endif; ?></table></div></div>
  </div>
  <div class="panel"><h2 style="font-size:1.3rem">Tools</h2><div class="tbl-wrap"><table class="tbl"><tr><th>Tool</th><th class="num">Opened</th><th class="num">Finished</th></tr>
    <?php foreach (tools() as $slug => $t): ?><tr><td><?= e($t[0]) ?></td><td class="num"><?= (int)($usage['opens'][$slug] ?? 0) ?></td><td class="num"><?= (int)($usage['done'][$slug] ?? 0) ?></td></tr><?php endforeach; ?></table></div></div>

