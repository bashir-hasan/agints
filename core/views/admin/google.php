<?php
$n = fn($v) => number_format((float)$v);
$pct = fn($v) => number_format((float)$v * 100, 1) . '%';
$dur = fn($s) => sprintf('%dm %02ds', intdiv((int)$s, 60), (int)$s % 60);
$flagless = fn($s) => $s === '(not set)' || $s === '' ? 'Unknown' : $s;
$bars = function (array $rows, string $title, string $unit = '') use ($n, $flagless) {
    $max = 1; foreach ($rows as $r) $max = max($max, $r[1]);
    ob_start(); ?>
  <div class="panel g-card"><h3><?= e($title) ?></h3>
    <?php if (!$rows): ?><p class="small muted">No data for this period.</p><?php endif; ?>
    <?php foreach ($rows as [$k, $v]): ?><div class="hbar"><span class="hl" title="<?= e($k) ?>"><?= e($flagless($k)) ?></span><span class="ht"><i style="width:<?= round($v / $max * 100) ?>%"></i></span><span class="hn"><?= $n($v) ?><?= e($unit) ?></span></div><?php endforeach; ?>
  </div>
<?php return ob_get_clean(); };
$pair = fn(array $rows) => array_map(fn($r) => [$r['d'][0], $r['m'][0]], $rows);
$spark = function (array $vals, string $label) {
    if (!$vals) return '';
    $max = max(1, ...array_values($vals)); ob_start(); ?>
  <div class="vchart g-chart" role="img" aria-label="<?= e($label) ?>"><?php foreach ($vals as $k => $v): ?><div class="vcol" title="<?= e(is_string($k) && strlen($k) === 8 ? substr($k, 0, 4) . '-' . substr($k, 4, 2) . '-' . substr($k, 6) : $k) ?>: <?= number_format($v) ?>"><i class="t" style="height:<?= max(1, round($v / $max * 100)) ?>%"></i></div><?php endforeach; ?></div>
<?php return ob_get_clean(); };
?>
<div class="stack g-page">
  <div class="g-head">
    <div><span class="eyebrow2">Admin</span><h1 class="g-h1">Google data</h1></div>
    <div class="sbtns" style="margin:0">
      <?php foreach ([7, 28, 90] as $d): ?><a class="btn sm<?= $d === $days ? '' : ' ghost' ?>" href="/admin/google?days=<?= $d ?>">Last <?= $d ?> days</a><?php endforeach; ?>
      <a class="btn sm ghost" href="/admin/google?days=<?= $days ?>&amp;refresh=1" title="Fetch fresh numbers from Google">↻ Refresh</a>
    </div>
  </div>
  <?php require APP . '/views/admin/_nav.php'; ?>

  <?php if (!$ready['key'] || (!$ready['ga'] && !$ready['gsc'])): ?>
  <div class="panel stack">
    <h2>Connect Google Analytics and Search Console</h2>
    <p class="muted" style="margin:0">The G- measurement ID on the site only <em>sends</em> visits to Google. To <em>read</em> the numbers here, Google needs a read-only key. It takes about five minutes, once.</p>
    <div class="sbtns"><a class="btn coral" href="/admin/settings?tab=google">Set it up in Settings → Google data</a></div>
  </div>
  <?php endif; ?>

  <?php if ($ready['key'] && $ready['ga']): ?>
  <section class="g-live panel" data-glive aria-live="polite">
    <div class="g-live-top">
      <div>
        <span class="eyebrow2"><span class="live-dot" aria-hidden="true"></span> Live from Google Analytics</span>
        <div class="g-live-n"><b data-g="now5">–</b><span>people on the site right now</span></div>
        <p class="small muted" style="margin:0"><span data-g="now30">–</span> in the last 30 minutes · updated <span data-g="at">…</span> UTC · refreshes every 30 seconds</p>
      </div>
      <div class="g-mins" data-g="minutes" role="img" aria-label="Active users per minute, last 30 minutes"></div>
    </div>
    <div class="g3">
      <div><h3>Pages being viewed</h3><div data-g="pages" class="g-list"></div></div>
      <div><h3>Countries</h3><div data-g="countries" class="g-list"></div></div>
      <div><h3>Devices</h3><div data-g="devices" class="g-list"></div></div>
    </div>
    <p class="small muted g-err" data-g="err" hidden></p>
  </section>
  <?php endif; ?>

  <?php if ($ready['key'] && $ready['ga']): ?>
  <h2 class="g-h2">Google Analytics · last <?= $days ?> days</h2>
  <?php if ($gaErr): ?><div class="panel"><p style="margin:0">Google Analytics could not be read: <?= e($gaErr) ?></p></div>
  <?php elseif ($ga): ?>
  <div class="kpis g-kpis">
    <div class="kpi"><span class="eyebrow2">Users</span><div class="v"><?= $n($ga['users']) ?></div><p class="small muted" style="margin:0"><?= $n($ga['new']) ?> new</p></div>
    <div class="kpi"><span class="eyebrow2">Sessions</span><div class="v"><?= $n($ga['sessions']) ?></div><p class="small muted" style="margin:0">visits</p></div>
    <div class="kpi"><span class="eyebrow2">Page views</span><div class="v"><?= $n($ga['views']) ?></div><p class="small muted" style="margin:0"><?= $ga['sessions'] ? number_format($ga['views'] / $ga['sessions'], 1) : '0' ?> per session</p></div>
    <div class="kpi"><span class="eyebrow2">Engagement</span><div class="v"><?= $pct($ga['engagement']) ?></div><p class="small muted" style="margin:0"><?= $dur($ga['duration']) ?> average visit</p></div>
  </div>
  <div class="panel"><h3>Users per day</h3><?= $spark($ga['daily'], 'Users per day') ?>
    <?php if ($ga['daily']): $ks = array_keys($ga['daily']); $f = fn($d) => substr($d, 0, 4) . '-' . substr($d, 4, 2) . '-' . substr($d, 6); ?><div class="small muted" style="display:flex;justify-content:space-between"><span><?= e($f($ks[0])) ?></span><span><?= e($f(end($ks))) ?></span></div><?php endif; ?>
  </div>
  <div class="g2"><?= $bars($pair($ga['pages']), 'Top pages (views)') ?><?= $bars($pair($ga['channels']), 'How people found the site (sessions)') ?></div>
  <div class="g2"><?= $bars($pair($ga['sources']), 'Sources (sessions)') ?><?= $bars($pair($ga['countries']), 'Countries (users)') ?></div>
  <div class="g2"><?= $bars($pair($ga['devices']), 'Devices (users)') ?><?= $bars($pair($ga['languages']), 'Browser languages (users)') ?></div>
  <div class="g2"><?= $bars($pair($ga['events']), 'Events') ?><div></div></div>
  <?php endif; endif; ?>

  <?php if ($ready['key'] && $ready['gsc']): ?>
  <h2 class="g-h2">Google Search · last <?= $days ?> days</h2>
  <?php if ($gscErr): ?><div class="panel"><p style="margin:0">Search Console could not be read: <?= e($gscErr) ?></p></div>
  <?php elseif ($gsc): ?>
  <div class="kpis g-kpis">
    <div class="kpi"><span class="eyebrow2">Clicks</span><div class="v"><?= $n($gsc['clicks']) ?></div><p class="small muted" style="margin:0">from Google Search</p></div>
    <div class="kpi"><span class="eyebrow2">Impressions</span><div class="v"><?= $n($gsc['impressions']) ?></div><p class="small muted" style="margin:0">times shown in results</p></div>
    <div class="kpi"><span class="eyebrow2">Click rate</span><div class="v"><?= $pct($gsc['ctr']) ?></div><p class="small muted" style="margin:0">clicks ÷ impressions</p></div>
    <div class="kpi"><span class="eyebrow2">Average position</span><div class="v"><?= $gsc['position'] ? number_format($gsc['position'], 1) : '–' ?></div><p class="small muted" style="margin:0">lower is better</p></div>
  </div>
  <div class="panel"><h3>Impressions per day</h3><?= $spark(array_map(fn($d) => $d['i'], $gsc['daily']), 'Search impressions per day') ?>
    <p class="small muted" style="margin:0">Search Console numbers usually arrive 2 to 3 days late, so the last days look low.</p></div>
  <div class="panel tbl-wrap"><h3>Top searches</h3>
    <?php if (!$gsc['queries']): ?><p class="small muted">No searches yet. New sites often take a few weeks to show up.</p><?php else: ?>
    <div class="g-scroll"><table class="tbl g-qt"><thead><tr><th>Search</th><th>Clicks</th><th>Impressions</th><th>Click rate</th><th>Position</th></tr></thead><tbody>
      <?php foreach ($gsc['queries'] as $r): ?><tr><td><?= e($r['k']) ?></td><td data-l="Clicks"><?= $n($r['c']) ?></td><td data-l="Impressions"><?= $n($r['i']) ?></td><td data-l="Click rate"><?= $pct($r['ctr']) ?></td><td data-l="Position"><?= number_format($r['p'], 1) ?></td></tr><?php endforeach; ?>
    </tbody></table></div><?php endif; ?>
  </div>
  <div class="g2">
    <?= $bars(array_map(fn($r) => [preg_replace('#^https?://[^/]+#', '', $r['k']) ?: '/', $r['c'] ?: 0], $gsc['pages']), 'Pages with the most clicks') ?>
    <?= $bars(array_map(fn($r) => [strtoupper($r['k']), $r['i']], $gsc['countries']), 'Countries (impressions)') ?>
  </div>
  <?php endif; endif; ?>
  <p class="small muted">Numbers come straight from Google's own reports, so they can differ from Agints' built-in analytics (ad blockers, cookie choices and bots are counted differently).</p>
</div>
