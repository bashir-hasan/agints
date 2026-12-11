<section class="page"><div class="wrap narrow">
  <div class="page-head"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Send files between your devices, straight across.</h1>
    <p class="muted">Phone to laptop, laptop to a friend's phone: files go directly from one device to the other over an encrypted connection. No cloud, no account, no size limit beyond your device's memory. <strong>Your files never touch our servers.</strong></p>
  </div>
  <?php if (!db_on()): ?><div class="flash">Beam needs the site's database, which is not set up on this server yet.</div><?php else: ?>
  <div class="card stack">
    <div data-start class="g2">
      <button type="button" class="plancard lift" data-send style="text-align:left;cursor:pointer;font:inherit;color:inherit"><span class="newtag" style="align-self:flex-start;margin:0">Start here</span><strong style="font:800 1.6rem Bricolage,sans-serif">Show a QR code</strong><span class="muted">This device shows a QR code and a short code. The other device scans or types it.</span></button>
      <button type="button" class="plancard lift" data-receive style="text-align:left;cursor:pointer;font:inherit;color:inherit"><span class="newtag" style="align-self:flex-start;margin:0;background:var(--chip)">Other device shows a code?</span><strong style="font:800 1.6rem Bricolage,sans-serif">Scan or type a code</strong><span class="muted">Point this device's camera at the QR code, or type the short code.</span></button>
    </div>
    <p class="hint" data-startnote style="margin:0">Either device can start, and once connected both can send files and text in either direction.</p>
    <div data-wait hidden class="stack" style="text-align:center">
      <p class="eyebrow2" style="margin:0">Your code</p>
      <div data-code style="font:800 clamp(2.4rem,9vw,3.8rem)/1 Bricolage,sans-serif;letter-spacing:.18em;font-variant-numeric:tabular-nums" aria-live="polite"></div>
      <div data-qr style="width:200px;max-width:70%;margin:0 auto;background:#fff;border-radius:12px;padding:6px"></div>
      <div class="row" style="text-align:left"><div class="field"><label for="bm-link">Or send this link</label><input id="bm-link" data-link readonly></div>
        <div class="field" style="align-self:end"><div class="sbtns"><button class="btn sm" type="button" data-copy>Copy link</button><button class="btn sm ghost" type="button" data-share>Share</button></div></div></div>
      <p class="hint" style="margin:0">The code works once and lasts 15 minutes. Keep this page open.</p>
    </div>
    <form data-join hidden data-joinform class="stack">
      <div class="beam-scan" data-scanbox>
        <button type="button" class="btn coral" data-scan><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 12h10"/></svg> Scan the QR code</button>
        <div class="beam-cam" data-cam hidden><video data-video playsinline muted aria-label="Camera"></video><span class="beam-frame" aria-hidden="true"></span><button type="button" class="btn sm ghost" data-scanstop>Stop camera</button></div>
        <p class="hint" data-scanhint hidden style="margin:0">This browser can't read QR codes itself. Open your phone's camera app and point it at the code: it opens this page and connects on its own.</p>
      </div>
      <div class="field"><label for="bm-code">Or type the code from the other device</label><input id="bm-code" data-codein autocomplete="off" inputmode="numeric" pattern="[0-9 ]*" spellcheck="false" placeholder="123456" maxlength="8" style="font:700 1.6rem Bricolage,sans-serif;letter-spacing:.25em;text-transform:uppercase"></div>
      <div class="sbtns"><button class="btn coral" type="submit">Connect</button><button class="btn ghost sm" type="button" data-back>Back</button></div>
    </form>
    <div data-live hidden class="stack">
      <div class="demohero" style="margin:0"><div><strong>Connected.</strong> Both screens should show <strong data-safety style="font-size:1.3em;letter-spacing:.1em"></strong>. If they don't, close this page.</div><span class="live-dot" aria-hidden="true"></span></div>
      <div class="drop" tabindex="0" role="button" data-sendpick><strong>Choose or drop files to send</strong><br><span class="small muted">Any type, any number, photos and videos too</span><input type="file" multiple hidden data-anyfile></div>
      <div class="sbtns beam-pick"><button type="button" class="btn sm" data-pickmedia>Photos &amp; videos</button><button type="button" class="btn sm ghost" data-pickfiles>Other files</button><input type="file" multiple hidden accept="image/*,video/*" data-mediafile></div>
      <form data-textform class="row"><div class="field"><label for="bm-text">Or send text or a link</label><input id="bm-text" data-text maxlength="20000" placeholder="Paste a link, address or note"></div><div class="field" style="align-self:end"><button class="btn" type="submit">Send text</button></div></form>
      <div class="g2"><div><h3>Received</h3><ul class="hlist" data-inbox aria-live="polite"></ul></div><div><h3>Sent</h3><ul class="hlist" data-outbox></ul></div></div>
    </div>
    <div class="out" data-status role="status" aria-live="polite"></div>
    <p class="hint" style="margin:0">How it works: our server only helps the two devices find each other (it passes their network addresses and encryption keys for a few minutes, then deletes them). Files travel directly between the devices, encrypted. On some mobile or office networks a direct connection isn't possible.</p>
  </div>
  <?php endif; ?>
</div></section>
