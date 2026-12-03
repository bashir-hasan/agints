<section class="page"><div class="wrap auth stack">
  <?php if (demo_on()): ?><a class="demotip" href="/demo"><strong>Just looking around?</strong> Try the Pro, Business and admin demo accounts, no sign-up needed →</a><?php endif; ?>
  <h1>Create your account</h1>
  <p class="muted">You don't need an account to use the tools. Free gives you <?= free_limit() ?> tasks a day without an account. An account lets you go unlimited with Pro, or embed tools on your website with Business. Your files are never stored.</p>
  <?php if ($err): ?><p class="err" role="alert"><?= e($err) ?></p><?php endif; ?>
  <form method="post" action="/signup" class="card stack">
    <?= csrf_field() ?><input type="hidden" name="plan" value="<?= e((string)input('plan')) ?>">
    <div class="field"><label for="su-name">Your name</label><input id="su-name" name="name" value="<?= e($name) ?>" autocomplete="name"></div>
    <div class="field"><label for="su-email">Email</label><input id="su-email" name="email" type="email" required value="<?= e($email) ?>" autocomplete="email"></div>
    <div class="field"><label for="su-pass">Password</label><input id="su-pass" name="password" type="password" required minlength="10" autocomplete="new-password"><p class="hint">At least 10 characters.</p></div>
    <label class="small chk"><input type="checkbox" name="agree" value="1" required> I agree to the <a href="/terms">terms</a> and <a href="/privacy">privacy policy</a></label>
    <button class="btn coral" type="submit">Create account</button>
  </form>
  <p class="small muted center">Already have an account? <a href="/login">Log in</a></p>
</div></section>
