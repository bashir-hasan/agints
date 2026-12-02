<section class="page"><div class="wrap narrow stack">
  <h1>Setup</h1>
  <?php if ($msg): ?><div class="flash"><?= e($msg) ?></div><?php endif; ?>
  <div class="card"><h3>Telegram</h3>
    <p>Bot token: <?= tg_on() ? '<span class="pill ok">set</span>' : '<span class="pill bad">missing in config.php</span>' ?></p>
    <?php if ($info): ?><p class="small">Webhook: <code><?= e($info['result']['url'] ?? '') ?: 'not set' ?></code><?= !empty($info['result']['last_error_message']) ? '<br>Last error: ' . e($info['result']['last_error_message']) : '' ?></p><?php endif; ?>
    <form method="post" action="/setup?key=<?= e((string)input('key')) ?>"><?= csrf_field() ?><button class="btn sm" <?= tg_on() ? '' : 'disabled' ?>>Connect webhook</button></form></div>
  <div class="card"><h3>Use in the last 30 days</h3><?php if (!$stats): ?><p class="muted">Nothing yet.</p><?php else: ?><table><?php foreach ($stats as $s): ?><tr><td><?= e($s['agent']) ?></td><td class="num"><?= (int)$s['n'] ?></td></tr><?php endforeach; ?></table><?php endif; ?></div>
  <div class="card"><h3>Cron</h3><p class="small">Add in cPanel → Cron Jobs, every minute:<br><code>php <?= e(ROOT) ?>/cron.php</code></p>
    <p class="small">Last run: <?= e(setting('cron_last', 'never')) ?></p></div>
</div></section>
