<section class="page"><div class="wrap narrow stack">
  <h1>Setup</h1>
  <div class="card"><h3>Database</h3><p><?= db_on() ? '<span class="pill ok">connected</span> Anonymous page counts are on.' : '<span class="pill warn">not set</span> The tools work without it. Add db_* in config.php to count page opens.' ?></p></div>
  <div class="card"><h3>Tool page opens, last 30 days</h3>
    <?php if (!$stats): ?><p class="muted">Nothing yet.</p><?php else: ?><table><?php foreach ($stats as $s): ?><tr><td><?= e($s['agent']) ?></td><td class="num"><?= (int)$s['n'] ?></td></tr><?php endforeach; ?></table>
    <p class="small muted">All time: <?= (int)$total ?></p><?php endif; ?></div>
</div></section>
