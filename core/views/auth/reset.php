<section class="page"><div class="wrap auth stack">
  <h1>Choose a new password</h1>
  <?php if ($err): ?><p class="err" role="alert"><?= e($err) ?></p><?php endif; ?>
  <form method="post" action="/reset/<?= e($tok) ?>" class="card stack">
    <?= csrf_field() ?>
    <div class="field"><label for="rs-pass">New password</label><input id="rs-pass" name="password" type="password" required minlength="10" autocomplete="new-password"><p class="hint">At least 10 characters.</p></div>
    <button class="btn coral" type="submit">Save password</button>
  </form>
</div></section>
