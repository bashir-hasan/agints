<section class="page"><div class="wrap stack">
  <div class="narrow center">
    <span class="chipline"><span class="dot" aria-hidden="true"></span> Pricing</span>
    <h1>Start free. Go unlimited when you need it.</h1>
    <p class="muted">Everyone gets <?= free_limit() ?> free tasks a day with every tool, no account needed. Pro removes the limit. Your files are never uploaded on any plan.</p>
  </div>
  <?php require APP . '/views/_plans.php'; ?>
  <div class="narrow stack">
    <h3>Questions</h3>
    <p><strong>What counts as a task?</strong> One finished job: a saved PDF or photo, text read aloud, text recognised from an image. Saving several files from the same tool within a minute counts once. Free tasks reset every day.</p>
    <p><strong>Do I need an account for the free plan?</strong> No. Without an account, your daily count is kept in your own browser. Signed-in users have it counted on their account.</p>
    <p><strong>How do payments work?</strong> Payments are handled securely by Polar, which also handles sales tax and VAT. We never see your card details. You can cancel any time from your account.</p>
    <p><strong>Can I get a refund?</strong> Yes. Within 24 hours of a payment, press <em>Refund my payment</em> on your account page (or email hello@agints.tech) and you get it back in full, no questions asked. <a href="/refund">Refund policy</a>. Your paid plan ends when the refund is made. After that, you can still cancel any time and you won't be charged again.</p>
    <p><strong>Is there a yearly plan?</strong> Yes. Pro yearly is <?= e(plan_prices()['pro']['year']) ?> (one month free) and Business yearly is <?= e(plan_prices()['business']['year']) ?> (two months free).</p>
    <p><strong>What do you store if I pay?</strong> Your email, your plan and your daily task count. Never your documents, photos or videos.</p>
    <p><strong>Need something bigger?</strong> For schools, clinics, HR or government services that want these tools on many websites, email <a href="mailto:hello@agints.tech">hello@agints.tech</a>.</p>
  </div>
</div></section>
