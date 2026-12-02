<?php $link = url('/warranty/' . $b['token']); $today = new DateTimeImmutable('today'); ?>
<section class="page"><div class="wrap narrow stack">
  <div class="page-head" style="margin-bottom:0"><span class="tag">Warranty keeper</span><h1>Your purchases</h1></div>

  <div class="card" data-remember="Warranty keeper" data-url="<?= e($link) ?>">
    <?php if (tg_on()): ?>
      <?php if ($b['chat_id']): ?><p><span class="pill ok">Telegram connected</span> You will be told before return windows and warranties end.</p>
      <?php else: ?><p><strong>Get a reminder before deadlines:</strong> connect Telegram once.</p><a class="btn sm" href="<?= e(tg_bot_link('w_' . $b['code'])) ?>" rel="noopener">Connect Telegram</a><?php endif; ?>
    <?php endif; ?>
    <p class="hint">Bookmark this page. It is your private link to this list. <button class="btn link small" type="button" data-copy-text="<?= e($link) ?>">Copy link</button></p>
  </div>

  <?php if ($items): ?><div class="card"><div class="tbl"><table>
    <thead><tr><th>Product</th><th>Return by</th><th>Warranty until</th><th></th></tr></thead><tbody>
    <?php foreach ($items as $i): [$ret, $war] = item_dates($i);
      $st = function ($d, $warnDays) use ($today) { if (!$d) return '<span class="muted">—</span>'; $left = (int)$today->diff($d)->format('%r%a');
        $cls = $left < 0 ? 'bad' : ($left <= $warnDays ? 'warn' : 'ok'); $txt = $left < 0 ? 'ended' : ($left === 0 ? 'today' : $left . ' days left');
        return e($d->format('j M Y')) . '<br><span class="pill ' . $cls . '">' . $txt . '</span>'; }; ?>
      <tr><td><strong><?= e($i['product']) ?></strong><br><span class="small muted"><?= e(trim(($i['store'] ?? '') . ' · ' . date('j M Y', strtotime($i['bought_on'])) . ($i['price'] ? ' · ' . $i['price'] : ''), ' ·')) ?></span>
        <?php if ($i['notes']): ?><br><span class="small muted"><?= e($i['notes']) ?></span><?php endif; ?></td>
        <td><?= $st($ret, 3) ?></td><td><?= $st($war, 30) ?></td>
        <td class="num"><?php if ($war && $war >= $today): ?><a class="btn link small" href="/warranty/<?= e($b['token']) ?>/letter/<?= (int)$i['id'] ?>">Claim letter</a><br><?php endif; ?>
          <form method="post" action="/warranty/<?= e($b['token']) ?>/delete/<?= (int)$i['id'] ?>" data-confirm="Remove this item?"><?= csrf_field() ?><button class="btn link small">Remove</button></form></td></tr>
    <?php endforeach; ?></tbody></table></div></div><?php endif; ?>

  <form method="post" action="/warranty/<?= e($b['token']) ?>/item" class="card"><?= csrf_field() ?><h3>Add a purchase</h3><?php require __DIR__ . '/warranty_form.php'; ?><button class="btn coral sm" type="submit">Add</button></form>
  <p class="small muted">Keep the paper or email receipt too. Shops usually ask for proof of purchase.</p>
  <form method="post" action="/warranty/<?= e($b['token']) ?>/remove" data-confirm="Delete this list and everything in it? This cannot be undone." class="center"><?= csrf_field() ?><button class="btn link small">Delete this list</button></form>
</div></section>
