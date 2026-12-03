<section class="page"><div class="wrap auth stack" style="max-width:560px">
<?php if ($codes): ?>
  <h1>Save your recovery codes</h1>
  <?php if ($secret === ''): ?><p class="muted">Your old recovery codes no longer work.</p><?php else: ?><p class="muted"><strong>Two-step sign-in is on.</strong> Other phones and computers have been signed out.</p><?php endif; ?>
  <div class="card stack">
    <p style="margin:0">If you lose your phone, each of these codes lets you log in once. Keep them somewhere safe, like a password manager or on paper. <strong>We can't show them again.</strong></p>
    <pre class="codes" data-codes style="font:600 1.05rem/1.9 ui-monospace,Menlo,Consolas,monospace;columns:2;margin:0;padding:12px 16px;background:var(--paper2,#f3efe7);border-radius:12px;user-select:all"><?= e(implode("\n", $codes)) ?></pre>
    <div class="v3ctas"><button class="btn sm" type="button" data-copy-codes hidden>Copy codes</button><a class="btn sm coral" href="/account#security">I've saved them</a></div>
  </div>
<?php else: ?>
  <h1>Turn on two-step sign-in</h1>
  <p class="muted">After your password, you'll also type a 6-digit code from an app on your phone. Someone who learns your password still can't get in.</p>
  <?php if ($err): ?><p class="err" role="alert"><?= e($err) ?></p><?php endif; ?>
  <div class="card stack">
    <p style="margin:0"><strong>1.</strong> Install an authenticator app if you don't have one: Google Authenticator, Microsoft Authenticator, 1Password or similar.</p>
    <p style="margin:0"><strong>2.</strong> In the app, add an account and scan this code.</p>
    <canvas data-otp-qr data-uri="<?= e($uri) ?>" width="220" height="220" style="width:220px;height:220px;align-self:center;border-radius:12px;background:#fff" aria-label="QR code to scan with your authenticator app"></canvas>
    <p class="small muted" style="margin:0">On this phone? <a href="<?= e($uri) ?>">Open in your authenticator app</a>. Or type this key: <code style="user-select:all;word-break:break-all"><?= e(trim(chunk_split($secret, 4, ' '))) ?></code></p>
    <form method="post" action="/account/2fa" class="stack" style="gap:10px">
      <?= csrf_field() ?>
      <div class="field"><label for="tf-new"><strong>3.</strong> Type the 6-digit code the app shows</label><input id="tf-new" name="code" required inputmode="numeric" pattern="[0-9 ]{6,7}" maxlength="7" autocomplete="one-time-code"></div>
      <div class="v3ctas"><button class="btn coral sm" type="submit">Turn on</button><a class="btn sm ghost" href="/account#security">Cancel</a></div>
    </form>
  </div>
<?php endif; ?>
</div></section>
