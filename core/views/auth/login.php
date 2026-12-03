<section class="page"><div class="wrap auth stack">
  <?php if (demo_on()): ?><a class="demotip" href="/demo"><strong>Just looking around?</strong> Try the Pro, Business and admin demo accounts, no sign-up needed →</a><?php endif; ?>
  <h1>Log in</h1>
  <?php if ($err): ?><p class="err" role="alert"><?= e($err) ?></p><?php endif; ?>
  <form method="post" action="/login" class="card stack">
    <?= csrf_field() ?>
    <div class="field"><label for="li-email">Email</label><input id="li-email" name="email" type="email" required value="<?= e($email) ?>" autocomplete="email"></div>
    <div class="field"><label for="li-pass">Password</label><input id="li-pass" name="password" type="password" required autocomplete="current-password"></div>
    <button class="btn coral" type="submit">Log in</button>
    <a class="small" href="/forgot">Forgot your password?</a>
  </form>
  <p class="small muted center">New here? <a href="/signup">Create an account</a>. The tools work without one.</p>
</div></section>
