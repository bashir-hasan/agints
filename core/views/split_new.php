<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag">Agent 3 · Bill splitter</span>
    <h1>Split costs with one link.</h1>
    <p class="muted">For trips, shared flats, dinners and gifts. Make a group, send the link, and anyone with it can add what they paid. Nobody needs an app or an account.</p>
  </div>
  <form method="post" action="/split" class="card">
    <?= csrf_field() ?>
    <div class="row">
      <div class="field"><label for="title">Name</label><input id="title" name="title" maxlength="120" placeholder="Lisbon trip"></div>
      <div class="field"><label for="currency">Currency</label><select id="currency" name="currency"><?php foreach (currencies() as $c): ?><option><?= e($c) ?></option><?php endforeach; ?></select></div>
    </div>
    <div class="field"><label for="people">Who is in the group?</label><textarea id="people" name="people" style="min-height:110px" required placeholder="Sam&#10;Priya&#10;Ahmed"></textarea><div class="hint">One name per line or separated by commas. You can add more later.</div></div>
    <button class="btn coral" type="submit">Create the group</button>
  </form>
</div></section>
