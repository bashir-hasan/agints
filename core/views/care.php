<?php $link = url('/care/' . $c['token']); ?>
<section class="page"><div class="wrap narrow stack">
  <div class="page-head" style="margin-bottom:0"><span class="tag">Family reminders</span><h1>Reminders for <?= e($c['person_name']) ?></h1>
    <p class="muted">Time zone: <?= e($c['tz']) ?> · alert after <?= (int)$c['follow_up_min'] ?> minutes</p></div>

  <div class="card" data-remember="Reminders for <?= e($c['person_name']) ?>" data-url="<?= e($link) ?>">
    <h3>Connect Telegram (2 steps)</h3>
    <?php if (!tg_on()): ?><p class="muted">The Telegram bot is not connected on this site yet.</p><?php else: ?>
    <ol class="steps">
      <li><strong>You (the person who gets alerts):</strong>
        <?= $c['caregiver_chat'] ? '<span class="pill ok">Connected</span>' : '<a class="btn sm" href="' . e(tg_bot_link('c_' . $c['caregiver_code'])) . '" rel="noopener">Connect my Telegram</a>' ?></li>
      <li><strong><?= e($c['person_name']) ?>:</strong>
        <?php if ($c['person_chat']): ?><span class="pill ok">Connected</span>
        <?php else: $pl = tg_bot_link('p_' . $c['person_code']); ?>
          send this link to <?= e($c['person_name']) ?> and ask them to open it and tap <em>Start</em>:
          <div class="share" style="margin-top:8px"><input id="plink" value="<?= e($pl) ?>" readonly><button class="btn sm" type="button" data-copy="plink">Copy</button><button class="btn sm ghost" type="button" data-share="<?= e($pl) ?>" data-share-title="Your reminders">Share</button></div>
        <?php endif; ?></li>
    </ol>
    <?php if ($c['person_chat']): ?><form method="post" action="/care/<?= e($c['token']) ?>/test"><?= csrf_field() ?><button class="btn sm ghost" type="submit">Send <?= e($c['person_name']) ?> a test message</button></form><?php endif; ?>
    <?php endif; ?>
    <p class="hint">Bookmark this page. It is your private link to manage these reminders. <button class="btn link small" type="button" data-copy-text="<?= e($link) ?>">Copy link</button></p>
  </div>

  <div class="card">
    <h3>Daily reminders</h3>
    <?php if (!$items): ?><p class="muted">No reminders yet.</p><?php else: ?><table><tbody>
      <?php foreach ($items as $i): ?><tr><td class="num" style="text-align:left;width:70px"><strong><?= e($i['at_time']) ?></strong></td><td><?= e($i['label']) ?></td>
        <td class="num"><form method="post" action="/care/<?= e($c['token']) ?>/delete/<?= (int)$i['id'] ?>" data-confirm="Remove this reminder?"><?= csrf_field() ?><button class="btn link small">Remove</button></form></td></tr><?php endforeach; ?>
    </tbody></table><?php endif; ?>
    <form method="post" action="/care/<?= e($c['token']) ?>/item" style="margin-top:16px"><?= csrf_field() ?>
      <div class="row"><div class="field"><label for="label">Reminder</label><input id="label" name="label" maxlength="120" required placeholder="Evening tablet"></div>
      <div class="field"><label for="at">Time</label><input id="at" name="at" type="time" required value="20:00"></div></div>
      <button class="btn coral sm" type="submit">Add reminder</button>
    </form>
  </div>

  <?php if ($recent): ?><div class="card"><h3>Recent</h3><table class="small"><tbody>
    <?php foreach ($recent as $r): $t = (new DateTime($r['due_at'], new DateTimeZone('UTC')))->setTimezone(new DateTimeZone($c['tz'])); ?>
      <tr><td><?= e($t->format('D j M, H:i')) ?></td><td><?= e($r['label']) ?></td><td class="num"><?= $r['taken_at'] ? '<span class="pill ok">Done</span>' : ($r['alerted_at'] ? '<span class="pill bad">Missed</span>' : '<span class="pill warn">Waiting</span>') ?></td></tr>
    <?php endforeach; ?></tbody></table></div><?php endif; ?>

  <form method="post" action="/care/<?= e($c['token']) ?>/remove" data-confirm="Delete these reminders and all their history? This cannot be undone." class="center"><?= csrf_field() ?><button class="btn link small" type="submit">Delete these reminders</button></form>
</div></section>
