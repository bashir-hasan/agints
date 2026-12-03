<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Send files between your devices, straight across.</h1>
    <p class="muted">Phone to laptop, laptop to a friend's phone: files go directly from one device to the other over an encrypted connection. No cloud, no account, no size limit beyond your device's memory. <strong>Your files never touch our servers.</strong></p>
  </div>
  <?php if (!db_on()): ?><div class="flash">Beam needs the site's database, which is not set up on this server yet.</div><?php else: ?>
  <div class="card stack">
    <div data-start class="g2">
      <button type="button" class="plancard lift" data-send style="text-align:left;cursor:pointer;font:inherit;color:inherit"><span class="newtag" style="align-self:flex-start;margin:0">On this device</span><strong style="font:800 1.6rem Bricolage,sans-serif">Send</strong><span class="muted">Get a code to share with the other device.</span></button>
      <button type="button" class="plancard lift" data-receive style="text-align:left;cursor:pointer;font:inherit;color:inherit"><span class="newtag" style="align-self:flex-start;margin:0;background:var(--chip)">Got a code?</span><strong style="font:800 1.6rem Bricolage,sans-serif">Receive</strong><span class="muted">Type the code from the other device.</span></button>
    </div>
    <div data-wait hidden class="stack" style="text-align:center">
      <p class="eyebrow2" style="margin:0">Your code</p>
      <div data-code style="font:800 clamp(2.2rem,8vw,3.4rem)/1 Bricolage,sans-serif;letter-spacing:.06em" aria-live="polite"></div>
      <div data-qr style="width:200px;max-width:70%;margin:0 auto;background:#fff;border-radius:12px;padding:6px"></div>
      <div class="row" style="text-align:left"><div class="field"><label for="bm-link">Or send this link</label><input id="bm-link" data-link readonly></div>
        <div class="field" style="align-self:end"><div class="sbtns"><button class="btn sm" type="button" data-copy>Copy link</button><button class="btn sm ghost" type="button" data-share>Share</button></div></div></div>
      <p class="hint" style="margin:0">The code works once and lasts 15 minutes. Keep this page open.</p>
    </div>
    <form data-join hidden data-joinform class="stack">
      <div class="field"><label for="bm-code">Code from the other device</label><input id="bm-code" data-codein autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-2345" maxlength="12" style="font:700 1.6rem Bricolage,sans-serif;letter-spacing:.08em;text-transform:uppercase"></div>
      <div class="sbtns"><button class="btn coral" type="submit">Connect</button><button class="btn ghost sm" type="button" data-back>Back</button></div>
    </form>
    <div data-live hidden class="stack">
      <div class="demohero" style="margin:0"><div><strong>Connected.</strong> Both screens should show <strong data-safety style="font-size:1.3em;letter-spacing:.1em"></strong>. If they don't, close this page.</div><span class="live-dot" aria-hidden="true"></span></div>
      <div class="drop" tabindex="0" role="button" data-sendpick><strong>Choose or drop files to send</strong><br><span class="small muted">Any type, any number</span><input type="file" multiple hidden></div>
      <form data-textform class="row"><div class="field"><label for="bm-text">Or send text or a link</label><input id="bm-text" data-text maxlength="20000" placeholder="Paste a link, address or note"></div><div class="field" style="align-self:end"><button class="btn" type="submit">Send text</button></div></form>
      <div class="g2"><div><h3>Received</h3><ul class="hlist" data-inbox aria-live="polite"></ul></div><div><h3>Sent</h3><ul class="hlist" data-outbox></ul></div></div>
    </div>
    <div class="out" data-status role="status" aria-live="polite"></div>
    <p class="hint" style="margin:0">How it works: our server only helps the two devices find each other (it passes their network addresses and encryption keys for a few minutes, then deletes them). Files travel directly between the devices, encrypted. On some mobile or office networks a direct connection isn't possible.</p>
  </div>
  <?php endif; ?>
</div></section>
