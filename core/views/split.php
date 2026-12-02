<?php $link = url('/split/' . $s['token']); $cur = $s['currency']; ?>
<section class="page"><div class="wrap narrow stack">
  <div class="page-head" style="margin-bottom:0"><span class="tag">Bill splitter</span><h1><?= e($s['title']) ?></h1>
    <p class="muted"><?= count($people) ?> people · total <?= e(money_fmt($total, $cur)) ?></p></div>

  <div class="card" data-remember="Split: <?= e($s['title']) ?>" data-url="<?= e($link) ?>">
    <label for="share">Share this link with the group</label>
    <div class="share"><input id="share" value="<?= e($link) ?>" readonly><button class="btn sm" type="button" data-copy="share">Copy</button><button class="btn sm ghost" type="button" data-share="<?= e($link) ?>" data-share-title="<?= e($s['title']) ?>">Share</button></div>
    <div class="hint">Anyone with the link can view and add costs. Keep it within the group.</div>
  </div>

  <div class="card">
    <h3>Who pays whom</h3>
    <?php if (!$pay): ?><p class="muted"><?= $exp ? 'Everyone is settled up. 🎉' : 'Add the first cost below.' ?></p>
    <?php else: ?><table><tbody><?php foreach ($pay as [$from, $to, $amt]): ?>
      <tr><td><strong><?= e($names[$from]) ?></strong> pays <strong><?= e($names[$to]) ?></strong></td><td class="num"><strong><?= e(money_fmt($amt, $cur)) ?></strong></td></tr>
    <?php endforeach; ?></tbody></table><?php endif; ?>
    <details style="margin-top:12px"><summary class="small">Balances</summary><table class="small"><tbody>
      <?php foreach ($people as $p): $b = $bal[$p['id']]; ?><tr><td><?= e($p['name']) ?></td><td class="num" style="color:<?= $b < 0 ? 'var(--bad)' : ($b > 0 ? 'var(--ok)' : 'inherit') ?>"><?= $b > 0 ? 'gets back ' : ($b < 0 ? 'owes ' : '') ?><?= e(money_fmt(abs($b), $cur)) ?></td></tr><?php endforeach; ?>
    </tbody></table></details>
  </div>

  <form method="post" action="/split/<?= e($s['token']) ?>/expense" class="card">
    <?= csrf_field() ?>
    <h3>Add a cost</h3>
    <div class="row3">
      <div class="field"><label for="what">What</label><input id="what" name="what" maxlength="120" placeholder="Dinner"></div>
      <div class="field"><label for="amount">Amount (<?= e($cur) ?>)</label><input id="amount" name="amount" inputmode="decimal" required placeholder="0.00"></div>
      <div class="field"><label for="payer">Paid by</label><select id="payer" name="payer"><?php foreach ($people as $p): ?><option value="<?= (int)$p['id'] ?>"><?= e($p['name']) ?></option><?php endforeach; ?></select></div>
    </div>
    <div class="field"><label>Split equally between</label><div class="checks"><?php foreach ($people as $p): ?><label><input type="checkbox" name="among[]" value="<?= (int)$p['id'] ?>" checked> <?= e($p['name']) ?></label><?php endforeach; ?></div></div>
    <button class="btn coral" type="submit">Add</button>
  </form>

  <?php if ($exp): ?><div class="card"><h3>History</h3><div class="tbl"><table><tbody>
    <?php foreach ($exp as $x): $ids = json_decode($x['shares'], true) ?: []; ?>
      <tr><td><strong><?= e($x['title']) ?></strong><br><span class="small muted"><?= e($names[$x['payer_id']] ?? '?') ?> paid · for <?= count($ids) === count($people) ? 'everyone' : e(implode(', ', array_map(fn($i) => $names[$i] ?? '?', $ids))) ?> · <?= e(date('j M', strtotime($x['created_at']))) ?></span></td>
      <td class="num"><?= e(money_fmt((int)$x['amount_cents'], $cur)) ?></td>
      <td class="num"><form method="post" action="/split/<?= e($s['token']) ?>/delete/<?= (int)$x['id'] ?>" data-confirm="Remove this cost?"><?= csrf_field() ?><button class="btn link small" type="submit">Remove</button></form></td></tr>
    <?php endforeach; ?></tbody></table></div></div><?php endif; ?>

  <form method="post" action="/split/<?= e($s['token']) ?>/person" class="card">
    <?= csrf_field() ?>
    <label for="name">Add someone to the group</label>
    <div class="share"><input id="name" name="name" maxlength="60" required placeholder="Name"><button class="btn sm" type="submit">Add</button></div>
  </form>
</div></section>
