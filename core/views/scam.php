<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag">Agent 1 · Scam checker</span>
    <h1>Is this message a scam?</h1>
    <p class="muted">Paste a text message, email, social media message or link. You get a plain answer and the reasons. The message is checked and then thrown away; we never store it.</p>
  </div>

  <?php if (!empty($result['error'])): ?><div class="flash"><?= e($result['error']) ?></div><?php endif; ?>
  <?php if ($result && empty($result['error'])): $v = $result['verdict']; ?>
    <div class="verdict <?= e($v) ?>" id="result" tabindex="-1">
      <h2><?= ['scam' => '🚫', 'careful' => '⚠️', 'unclear' => '✅'][$v] ?> <?= e($result['title']) ?></h2>
      <?php if ($result['reasons']): ?><strong>Why:</strong><ul><?php foreach ($result['reasons'] as $r): ?><li><?= e($r) ?></li><?php endforeach; ?></ul><?php endif; ?>
      <?php if ($result['ai']): ?><p style="margin-top:10px"><em><?= e($result['ai']) ?></em></p><?php endif; ?>
      <?php foreach ($result['links'] as $l): if (!empty($l['official'])): ?><p style="margin-top:10px"><span class="pill ok">Official</span> <?= e($l['host']) ?> belongs to <?= e($l['official']) ?>.</p><?php endif; endforeach; ?>
      <strong style="display:block;margin-top:12px">What to do:</strong>
      <ul><?php foreach ($result['advice'] as $a): ?><li><?= e($a) ?></li><?php endforeach; ?></ul>
    </div>
    <p class="small muted" style="margin-top:10px">This is an automatic check based on common scam patterns. It can miss new tricks, so when in doubt, contact the company or person another way.</p>
  <?php endif; ?>

  <form method="post" action="/scam" class="card" style="margin-top:22px">
    <?= csrf_field() ?>
    <div class="field">
      <label for="text">Message or link</label>
      <textarea id="text" name="text" maxlength="5000" required placeholder="Example: Your account has been suspended. Verify your details within 24 hours: secure-paypa1-login.com"><?= e($text) ?></textarea>
    </div>
    <button class="btn coral" type="submit">Check it</button>
    <button class="btn link" type="button" data-paste="text">Paste from clipboard</button>
  </form>

  <div class="stack" style="margin-top:34px">
    <h3>Check faster next time</h3>
    <?php if (tg_on()): ?><p>Forward suspicious messages to <a href="<?= e(tg_bot_link()) ?>">our Telegram bot</a>, or right-click links with the <a href="/extension">browser extension</a>.</p>
    <?php else: ?><p>Right-click links with the <a href="/extension">browser extension</a>.</p><?php endif; ?>
    <h3>The signs we look for</h3>
    <p class="muted">Requests for codes, PINs or passwords · payment by gift card, crypto or wire · time pressure and threats · fake delivery, tax, prize and job messages · "Hi Mum, new number" · links that copy a real brand, hide their destination or use look-alike letters.</p>
  </div>
</div></section>
