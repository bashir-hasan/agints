<section class="page"><div class="wrap auth stack">
  <h1>Reset your password</h1>
  <?php if ($sent): ?><div class="card"><p>If there is an account for that email, we've sent a link to choose a new password. It works for 1 hour. Check your spam folder too.</p></div>
  <?php else: ?>
  <form method="post" action="/forgot" class="card stack">
    <?= csrf_field() ?>
    <div class="field"><label for="fg-email">Email</label><input id="fg-email" name="email" type="email" required autocomplete="email"></div>
    <button class="btn coral" type="submit">Send reset link</button>
  </form><?php endif; ?>
  <p class="small muted center"><a href="/login">Back to log in</a></p>
</div></section>
