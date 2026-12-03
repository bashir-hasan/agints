<?php
$bars = function (array $rows, string $label) { $max = max(1, ...array_values(array_map(fn($r) => (int)$r['n'], $rows ?: [['n' => 1]]))); ob_start(); ?>
  <div class="card"><h3><?= e($label) ?></h3><?php if (!$rows): ?><p class="small muted">No data yet.</p><?php endif; ?>
  <?php foreach ($rows as $r): ?><div class="hbar"><span class="hl"><?= e($r['name']) ?></span><span class="ht"><i style="width:<?= round((int)$r['n'] / $max * 100) ?>%"></i></span><span class="hn"><?= number_format((int)$r['n']) ?></span></div><?php endforeach; ?></div>
<?php return ob_get_clean(); };
$tot = ['views' => 0, 'tasks' => 0, 'opens' => 0, 'signups' => 0, 'paid' => 0]; foreach ($daily as $d) foreach ($tot as $k => $_) $tot[$k] += $d[$k];
$maxV = max(1, ...array_values(array_map(fn($d) => max($d['views'], $d['tasks']), $daily)));
?>
<section class="page"><div class="wrap stack">
  <h1>Analytics</h1>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <div class="sbtns"><?php foreach ([7, 30, 90] as $d): ?><a class="btn sm<?= $d === $days ? '' : ' ghost' ?>" href="/admin/analytics?days=<?= $d ?>">Last <?= $d ?> days</a><?php endforeach; ?></div>
  <div class="kpis">
    <div class="card"><div class="big"><?= number_format($tot['views']) ?></div><p class="small muted">page views</p></div>
    <div class="card"><div class="big"><?= number_format($tot['tasks']) ?></div><p class="small muted">tasks finished</p></div>
    <div class="card"><div class="big"><?= number_format($tot['signups']) ?></div><p class="small muted">sign-ups</p></div>
    <div class="card"><div class="big">$<?= number_format($tot['paid'] / 100, 2) ?></div><p class="small muted">paid</p></div>
  </div>
  <div class="card"><h3>Every day: page views <span class="key kv"></span> and tasks <span class="key kt"></span></h3>
    <div class="vchart" role="img" aria-label="Daily page views and tasks">
      <?php foreach ($daily as $day => $d): ?><div class="vcol" title="<?= e($day) ?>: <?= $d['views'] ?> views, <?= $d['tasks'] ?> tasks, <?= $d['signups'] ?> sign-ups"><i class="v" style="height:<?= round($d['views'] / $maxV * 100) ?>%"></i><i class="t" style="height:<?= round($d['tasks'] / $maxV * 100) ?>%"></i></div><?php endforeach; ?>
    </div>
    <div class="small muted" style="display:flex;justify-content:space-between"><span><?= e(array_key_first($daily)) ?></span><span><?= e(array_key_last($daily)) ?></span></div>
  </div>
  <div class="row">
    <?= $bars($tools, 'Tasks by tool') ?>
    <?= $bars($pages, 'Top pages') ?>
  </div>
  <div class="row">
    <?= $bars($refs, 'Where visitors come from') ?>
    <?= $bars($countries, 'Countries (needs Cloudflare)') ?>
  </div>
  <div class="row">
    <?= $bars($devices, 'Devices') ?>
    <?= $bars($utm, 'Campaigns (utm_source)') ?>
  </div>
  <div class="row">
    <?= $bars($bots, 'Search engines and AI crawlers') ?>
    <?= $bars($embeds, 'Embedded tool opens (Business)') ?>
  </div>
  <div class="card tbl-wrap"><h3>Day by day</h3><table class="tbl"><tr><th>Day</th><th class="num">Views</th><th class="num">Tool opens</th><th class="num">Tasks</th><th class="num">Sign-ups</th><th class="num">Paid</th></tr>
    <?php foreach (array_reverse($daily, true) as $day => $d): ?><tr><td><?= e($day) ?></td><td class="num"><?= $d['views'] ?></td><td class="num"><?= $d['opens'] ?></td><td class="num"><?= $d['tasks'] ?></td><td class="num"><?= $d['signups'] ?></td><td class="num"><?= $d['paid'] ? '$' . number_format($d['paid'] / 100, 2) : '' ?></td></tr><?php endforeach; ?></table></div>
  <p class="small muted">Counts only. No IP addresses, cookies or personal data are used for analytics.</p>
</div></section>
