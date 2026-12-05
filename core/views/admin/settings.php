<div class="stack">
  <div class="rise"><span class="eyebrow2">Admin</span><h1 style="font-size:clamp(2rem,4vw,3rem);margin:6px 0 0">Settings</h1></div>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <div class="filters" role="tablist" aria-label="Settings sections">
    <?php foreach ($schema as $k => [$label]): ?><a class="btn sm<?= $tab === $k ? '' : ' ghost' ?>" href="/admin/settings?tab=<?= e($k) ?>"<?= $tab === $k ? ' aria-current="page"' : '' ?>><?= e($label) ?></a><?php endforeach; ?>
    <a class="btn sm<?= $tab === 'plans' ? '' : ' ghost' ?>" href="/admin/settings?tab=plans"<?= $tab === 'plans' ? ' aria-current="page"' : '' ?>>Plans</a>
  </div>
  <p class="small muted" style="margin:0">Changes here take effect immediately and override <code>config.php</code>. "Reset" goes back to the value in <code>config.php</code>. The database login and admin key can only be changed in <code>config.php</code>.</p>

<?php if ($tab === 'plans'): ?>
  <form method="post" action="/admin/settings" class="stack"><?= csrf_field() ?><input type="hidden" name="tab" value="plans">
    <div class="g3">
      <?php foreach (plans() as $k => $p): ?>
      <fieldset class="panel stack" style="margin:0">
        <legend class="pill <?= e($k) ?>" style="padding:4px 12px"><?= e($p['name']) ?></legend>
        <div class="field"><label for="pl-<?= e($k) ?>-n">Name</label><input id="pl-<?= e($k) ?>-n" name="<?= e($k) ?>_name" maxlength="30" value="<?= e($p['name']) ?>"></div>
        <div class="field"><label for="pl-<?= e($k) ?>-b">Short description</label><input id="pl-<?= e($k) ?>-b" name="<?= e($k) ?>_blurb" maxlength="160" value="<?= e($p['blurb']) ?>"></div>
        <div class="field"><label for="pl-<?= e($k) ?>-f">Features (one per line)</label><textarea id="pl-<?= e($k) ?>-f" name="<?= e($k) ?>_features" rows="8"><?= e(implode("\n", $p['features'])) ?></textarea></div>
        <p class="small muted" style="margin:0">Price: <?= e($p['price']) ?> <?= e($p['per']) ?><?= $k !== 'free' ? ' (change it under Payments)' : '' ?></p>
        <?php if (!empty($plansText[$k])): ?><label class="small"><input type="checkbox" name="reset_<?= e($k) ?>" value="1"> Reset to the original text</label><?php endif; ?>
      </fieldset>
      <?php endforeach; ?>
    </div>
    <p class="hint" style="margin:0">What each plan actually allows (task limits, batch mode, embeds, team seats) is set by the code and the General settings; this only changes the wording people see.</p>
    <div class="sbtns"><button class="btn coral" type="submit"<?= $demo ? ' disabled' : '' ?>>Save plans</button></div>
  </form>
<?php else: [$label, $fields] = $schema[$tab]; ?>
  <form method="post" action="/admin/settings" class="panel stack" autocomplete="off"><?= csrf_field() ?><input type="hidden" name="tab" value="<?= e($tab) ?>">
    <h2><?= e($label) ?></h2>
    <?php foreach ($fields as $k => $f): [$type, $lab] = $f; $id = 'st-' . $k; $src = cfg_source($k); $val = cfg($k, $type === 'pattern' ? $f[3] : ($type === 'int' ? $f[4] : ($f[2] ?? ''))); ?>
      <div class="field">
        <?php if ($type === 'bool'): ?>
          <label style="font-weight:500"><input type="checkbox" name="<?= e($k) ?>" value="1"<?= $val ? ' checked' : '' ?>> <?= e($lab) ?></label>
        <?php else: ?>
          <label for="<?= e($id) ?>"><?= e($lab) ?></label>
          <?php if ($type === 'secret'): ?>
            <input id="<?= e($id) ?>" name="<?= e($k) ?>" type="password" placeholder="<?= $demo ? 'Hidden in the demo' : 'Paste a new value to replace it' ?>" autocomplete="new-password">
            <p class="hint"><?= $demo ? 'Hidden in the demo.' : e(secret_hint($k)) ?></p>
          <?php elseif ($type === 'gkey'): ?>
            <textarea id="<?= e($id) ?>" name="<?= e($k) ?>" rows="4" spellcheck="false" autocomplete="off" style="font-family:ui-monospace,monospace" placeholder="<?= $demo ? 'Hidden in the demo' : '{ &quot;type&quot;: &quot;service_account&quot;, … }  Paste a new key to replace it' ?>"></textarea>
            <p class="hint"><?= $demo ? 'Hidden in the demo.' : e(secret_hint($k)) ?> Only the email and private key are kept, and the key is never shown again.</p>
          <?php elseif ($type === 'emails'): ?>
            <textarea id="<?= e($id) ?>" name="<?= e($k) ?>" rows="3"><?= e($demo ? 'admin@agints.demo' : implode("\n", (array)$val)) ?></textarea>
          <?php elseif ($type === 'json'): ?>
            <textarea id="<?= e($id) ?>" name="<?= e($k) ?>" rows="4" spellcheck="false" style="font-family:ui-monospace,monospace" placeholder='[{"urls":["stun:stun.cloudflare.com:3478"]},{"urls":["turn:turn.example.com:3478"],"username":"...","credential":"..."}]'><?= e($val ? json_encode($val, JSON_UNESCAPED_SLASHES) : '') ?></textarea>
          <?php else: ?>
            <input id="<?= e($id) ?>" name="<?= e($k) ?>" value="<?= e((string)$val) ?>"<?= $type === 'int' ? ' type="number" min="' . (int)$f[2] . '" max="' . (int)$f[3] . '" inputmode="numeric"' : ($type === 'email' ? ' type="email"' : '') ?><?= str_starts_with($k, 'polar_product') ? ' data-product' : '' ?>>
          <?php endif; ?>
        <?php endif; ?>
        <?php if ($src === 'admin'): ?><label class="small muted"><input type="checkbox" name="reset_<?= e($k) ?>" value="1"> Reset (use config.php)</label><?php endif; ?>
      </div>
    <?php endforeach; ?>
    <div class="sbtns"><button class="btn coral" type="submit"<?= $demo ? ' disabled' : '' ?>>Save <?= e(strtolower($label)) ?></button></div>
    <?php if ($demo): ?><p class="small muted" style="margin:0">Read-only demo: saving is turned off.</p><?php endif; ?>
  </form>

  <?php if ($tab === 'google'): ?>
  <div class="panel stack" data-gtest>
    <h2>Connect Google (one time)</h2>
    <ol class="small" style="margin:0;padding-inline-start:20px;line-height:1.7">
      <li>Open <a href="https://console.cloud.google.com/" rel="noopener" target="_blank">Google Cloud Console</a>, create a project, and turn on <b>Google Analytics Data API</b> and <b>Google Search Console API</b> (APIs &amp; Services → Library).</li>
      <li>APIs &amp; Services → Credentials → Create credentials → <b>Service account</b>. Open it → Keys → Add key → JSON. A file downloads; paste all of it above and save.</li>
      <li>Google Analytics → Admin → Property access management → add the service account's email as <b>Viewer</b>. Copy the <b>Property ID</b> (numbers) from Property details into the box above.</li>
      <li>Search Console → Settings → Users and permissions → Add user → the same email, <b>Restricted</b>.</li>
      <li>Press <b>Test connection</b>, then open <a href="/admin/google">Google data</a>.</li>
    </ol>
    <div class="sbtns"><button class="btn sm coral" type="button" data-gtest-go>Test connection</button></div>
    <div class="out" data-gtest-out role="status" aria-live="polite"></div>
    <input type="hidden" data-csrf value="<?= e(csrf()) ?>">
  </div>
  <?php endif; ?>
  <?php if ($tab === 'payments'): ?>
  <div class="panel stack" data-polar>
    <h2>Polar tools</h2>
    <p class="muted" style="margin:0">After saving your access token: test it, pick your products from Polar, and create the webhook with one click.</p>
    <div class="sbtns">
      <button class="btn sm" type="button" data-polar-do="test">Test connection</button>
      <button class="btn sm" type="button" data-polar-do="products">Load products from Polar</button>
      <button class="btn sm" type="button" data-polar-do="webhooks">Check webhooks</button>
      <button class="btn sm coral" type="button" data-polar-do="create-webhook">Create webhook</button>
    </div>
    <p class="small muted" style="margin:0">Webhook address: <code><?= e(url('/webhooks/polar')) ?></code></p>
    <div class="out" data-polar-out role="status" aria-live="polite"></div>
    <div data-polar-list></div>
    <input type="hidden" data-csrf value="<?= e(csrf()) ?>">
  </div>
  <?php elseif ($tab === 'email'): $lastErr = json_decode((string)val("SELECT v FROM settings WHERE k = 'mail_last_error'"), true); ?>
  <form method="post" action="/admin/mail-test" class="panel stack"><?= csrf_field() ?>
    <h2>Send a test email</h2>
    <p class="muted" style="margin:0">Sends a test message to your own address (<?= e(shown_email($u['email'] ?? '')) ?>) the same way sign-up, password reset and alerts are sent. <?= cfg('smtp_host', '') !== '' && cfg('smtp_pass', '') !== '' ? 'Currently sending through <strong>' . e(cfg('smtp_host')) . '</strong> with a login.' : 'Currently using the server\'s built-in mail, which many hosts refuse ("Relaying not permitted"). Fill in SMTP above.' ?></p>
    <?php if ($lastErr): ?><p class="small" style="margin:0;color:var(--bad)">Last failure: <?= e($lastErr) ?></p><?php endif; ?>
    <div class="sbtns"><button class="btn coral sm" type="submit"<?= $demo ? ' disabled' : '' ?>>Send test email</button></div>
  </form>
  <?php elseif ($tab === 'speed'): ?>
  <form method="post" action="/admin/cache-clear" class="panel stack"><?= csrf_field() ?>
    <h2>Clear caches</h2>
    <p class="muted" style="margin:0">Use this after changing settings, plans or blog posts if visitors still see the old version. Browsers fetch fresh scripts and styles, the installed app updates itself, and the LiteSpeed server cache is emptied.</p>
    <p class="small muted" style="margin:0">Scripts and styles are cached for a year and refreshed automatically on every new version (currently <code><?= e(asset_v()) ?></code>). Images, fonts and engine files are cached for 30 days.</p>
    <div class="sbtns"><button class="btn coral sm" type="submit"<?= $demo ? ' disabled' : '' ?>>Clear all caches</button></div>
  </form>
  <?php elseif ($tab === 'analytics'): ?>
  <div class="panel"><p class="small muted" style="margin:0">Google Analytics runs only on public pages, never inside the tools' file handling, never in embeds or the admin area. With the cookie notice on, visitors see a short notice with an Accept button until they press it. The privacy page updates itself to mention it. Plausible is cookie-free and needs no banner.</p></div>
  <?php endif; ?>
<?php endif; ?>
</div>
