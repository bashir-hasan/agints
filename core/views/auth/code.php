<section class="page"><div class="wrap auth stack">
  <h1>Two-step sign-in</h1>
  <?php if ($err): ?><p class="err" role="alert"><?= e($err) ?></p><?php endif; ?>
  <form method="post" action="/login/code<?= $rec ? '?recovery=1' : '' ?>" class="card stack">
    <?= csrf_field() ?>
    <?php if ($rec): ?>
    <input type="hidden" name="recovery" value="1">
    <div class="field"><label for="tf-code">Recovery code</label><input id="tf-code" name="code" required autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" placeholder="ABCDE-FGHJK" autofocus><p class="hint">Each recovery code works once.</p></div>
    <?php else: ?>
    <div class="field"><label for="tf-code">6-digit code from your authenticator app</label><input id="tf-code" name="code" required inputmode="numeric" pattern="[0-9 ]{6,7}" maxlength="7" autocomplete="one-time-code" autofocus></div>
    <?php endif; ?>
    <button class="btn coral" type="submit">Log in</button>
    <?php if ($rec): ?><a class="small" href="/login/code">Use a code from my app instead</a><?php else: ?><a class="small" href="/login/code?recovery=1">Lost your phone? Use a recovery code</a><?php endif; ?>
  </form>
  <p class="small muted center">Lost your phone and your recovery codes? Email hello@agints.tech from your account's email address.</p>
</div></section>
