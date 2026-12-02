<?php $tg = tg_on(); ?>
<section class="hero"><div class="wrap">
  <span class="eyebrow"><i></i> Free · No sign-up · Works on any phone</span>
  <h1>Small agents for the <em>annoying</em> parts of everyday life.</h1>
  <p class="lead">Check if a message is a scam. Find subscriptions you forgot. Split a bill without an app. Remind Mum about her pills. Each agent does one job, simply.</p>
  <div class="ctas">
    <a class="btn coral" href="/scam">Check a message now</a>
    <a class="btn ghost" href="#agents">See all six agents</a>
  </div>
  <div class="promise"><span>No account needed</span><span>Files never leave your device</span><span>We never store the messages you check</span></div>
</div></section>

<section class="wrap" id="agents">
  <div class="saved hidden" data-saved>
    <h3>Your saved links on this device</h3>
    <ul></ul>
  </div>
  <div class="agents">
    <a class="agent c1" href="/scam"><span class="badge">Most used</span><div class="ico">🛡️</div><h3>Scam checker</h3>
      <p>Paste a text, email or link. Get a plain answer: scam, be careful, or no warning signs, with the reasons.</p><span class="go">Check a message</span></a>
    <a class="agent c2" href="/subscriptions"><div class="ico">🔁</div><h3>Subscription finder</h3>
      <p>Drop in your bank statement. It finds repeating charges and what they cost you a year. Your file never leaves your browser.</p><span class="go">Find subscriptions</span></a>
    <a class="agent c3" href="/split"><div class="ico">🧾</div><h3>Bill splitter</h3>
      <p>One shared link for a trip, a flat or a dinner. Anyone can add costs. It shows who pays whom, in the fewest payments.</p><span class="go">Start a split</span></a>
    <a class="agent c4" href="/files"><div class="ico">📄</div><h3>Private file tools</h3>
      <p>Merge PDFs, turn photos into a PDF, shrink images, make an ID photo. Everything runs on your device, nothing is uploaded.</p><span class="go">Open file tools</span></a>
    <a class="agent c5" href="/care"><div class="ico">💊</div><h3>Family reminders</h3>
      <p>Set a reminder for a parent. They tap "Done" in Telegram. If they don't, you get an alert so you can call.</p><span class="go">Set up reminders</span></a>
    <a class="agent c6" href="/warranty"><div class="ico">📦</div><h3>Warranty keeper</h3>
      <p>Save what you bought and when. Get told before the return window or warranty ends, with a claim letter ready.</p><span class="go">Add a purchase</span></a>
  </div>
</section>

<section class="wrap">
  <div class="band">
    <div>
      <h2>Forward a message to the bot. Get an answer in seconds.</h2>
      <p>Not sure about a text from "your bank" or "the delivery company"? Forward it to the Agints bot on Telegram. It is the easiest way for parents and grandparents to check before they click.</p>
      <?php if ($tg): ?><a class="btn" href="<?= e(tg_bot_link()) ?>" rel="noopener">Open the Telegram bot</a><?php else: ?><span class="pill">Telegram bot coming soon</span><?php endif; ?>
    </div>
    <div class="phone" aria-hidden="true">
      <div class="bubble me">Your parcel is on hold. Pay the $1.99 customs fee within 24 hours: dhl-parcel-help.top/pay</div>
      <div class="bubble"><b>🚫 Likely a scam. Do not click, reply or pay.</b><br>• Looks like a fake delivery message.<br>• It uses the name DHL but is not an official DHL website.<br>• Puts you under time pressure.</div>
    </div>
  </div>
</section>

<section class="wrap">
  <div class="agents" style="padding-top:0">
    <div class="card"><h3>📱 Install it like an app</h3><p class="muted">On iPhone, tap Share, then "Add to Home Screen". On Android, tap "Install app". No app store, no account.</p><a href="#" class="btn sm" data-install hidden>Install now</a></div>
    <div class="card"><h3>🧩 Browser extension</h3><p class="muted">Right-click any link or text to check it. Get a warning when a site pretends to be a bank or shop.</p><a class="btn sm" href="/extension">Get the extension</a></div>
    <div class="card"><h3>🔒 Built for privacy</h3><p class="muted">Messages you check are not saved. Statements and files are read on your device. Private links can be deleted any time.</p><a class="btn sm ghost" href="/privacy">How we handle data</a></div>
  </div>
</section>
