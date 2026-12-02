<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag">Agent 5 · Family reminders</span>
    <h1>Remind a parent. Know if they missed it.</h1>
    <p class="muted">For medicine, blood pressure checks, drinking water, or anything that matters. They get a Telegram message and tap <strong>Done</strong>. If they don't answer in time, you get an alert, so you know when to call.</p>
  </div>
  <?php if (!tg_on()): ?><div class="flash">The Telegram bot is not connected yet, so reminders cannot be sent. You can still set them up.</div><?php endif; ?>
  <form method="post" action="/care" class="card">
    <?= csrf_field() ?>
    <div class="row">
      <div class="field"><label for="person_name">Who are the reminders for?</label><input id="person_name" name="person_name" maxlength="60" required placeholder="Mum"></div>
      <div class="field"><label for="tz">Their time zone</label><select id="tz" name="tz" data-tz><?php foreach (timezones() as $z): ?><option<?= $z === 'UTC' ? ' selected' : '' ?>><?= e($z) ?></option><?php endforeach; ?></select></div>
    </div>
    <div class="row">
      <div class="field"><label for="label">First reminder</label><input id="label" name="label" maxlength="120" placeholder="Take blood pressure tablet"></div>
      <div class="field"><label for="at">Every day at</label><input id="at" name="at" type="time" value="09:00"></div>
    </div>
    <div class="field"><label for="follow_up">Alert me if not done within</label><select id="follow_up" name="follow_up"><option value="15">15 minutes</option><option value="30" selected>30 minutes</option><option value="60">1 hour</option><option value="120">2 hours</option></select></div>
    <button class="btn coral" type="submit">Continue</button>
  </form>
</div></section>
