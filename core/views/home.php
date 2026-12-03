<?php
$groups = [];
foreach (tools() as $slug => $t) $groups[] = [$slug, $t];
?>
<section class="hero"><div class="wrap">
  <span class="eyebrow"><i></i> Free to start · No sign-up · Works on any phone or computer</span>
  <h1>Everyday tools that <em>never upload</em> your files.</h1>
  <p class="lead">Sign a PDF, make a CV, clean the location out of a photo, read a document aloud. Most free tool sites upload your passport, contract or payslip to their servers. Agints does the work on your own device instead.</p>
  <div class="ctas">
    <a class="btn coral" href="#tools">See all tools</a>
    <?php if (demo_on()): ?><a class="btn" href="/demo">Try the live demo</a><?php endif; ?>
    <a class="btn ghost" href="/privacy">How it stays private</a>
  </div>
  <?php $u = usage(); $n = array_sum($u['done']); ?>
  <div class="promise"><?php if ($n >= 100): ?><span><a href="/stats"><?= number_format($n) ?> tasks done so far</a></span><?php endif; ?><span><?= free_limit() ?> free tasks a day</span><span>No account</span><span>Files never leave your device</span><span>Works offline once loaded</span><span>Open source</span></div>
</div></section>

<?php if (demo_on()): ?>
<section class="wrap"><div class="demohero">
  <div><strong>Reviewing Agints?</strong> Open ready-made Pro, Business and admin demo accounts in one click. No sign-up, nothing uploaded.</div>
  <a class="btn coral sm" href="/demo">Open the demo</a>
</div></section>
<?php endif; ?>
<section class="wrap" id="tools">
  <div class="agents">
    <?php foreach ($groups as [$slug, [$name, $industry, $icon, $tint, $blurb, $cta]]): ?>
    <a class="agent c<?= (int)$tint ?>" href="<?= e(tool_url($slug)) ?>"><span class="ind"><?= e($industry) ?></span><div class="ico" aria-hidden="true"><?= $icon ?></div><h3><?= e($name) ?></h3>
      <p><?= e($blurb) ?></p><span class="go"><?= e($cta) ?></span></a>
    <?php endforeach; ?>
  </div>
</section>

<?php $latest = array_slice(blog_posts(), 0, 4); if ($latest): ?>
<section class="wrap" style="padding-bottom:30px">
  <h2 style="font-size:1.6rem">Guides</h2>
  <div class="agents" style="padding-top:8px"><?php foreach ($latest as $p): ?><a class="card post-card" href="/blog/<?= e($p['slug']) ?>" style="text-decoration:none;color:inherit"><h3 style="font-size:1.05rem;margin:0 0 6px"><?= e($p['title']) ?></h3><p class="small muted" style="margin:0"><?= e($p['description']) ?></p></a><?php endforeach; ?></div>
  <a class="btn ghost sm" href="/blog">All guides</a>
</section>
<?php endif; ?>

<section class="wrap">
  <div class="band">
    <div>
      <h2>How can a website work without uploading?</h2>
      <p>When you open a tool, your browser downloads the tool itself, not the other way round. Your file is read by code running on your phone or computer, and the result is saved straight back to it. You can check this yourself: load a tool, turn on airplane mode, and it still works.</p>
      <a class="btn" href="/privacy">Read the privacy page</a>
    </div>
    <div class="phone" aria-hidden="true">
      <div class="bubble">📄 passport-scan.pdf<br><small>Stays on this device</small></div>
      <div class="bubble me">✍️ Signed and filled on your phone</div>
      <div class="bubble">⬇️ Saved to Downloads. Nothing sent to any server.</div>
    </div>
  </div>
</section>

<section class="wrap">
  <div class="agents" style="padding-top:0">
    <div class="card"><h3>📱 Install it like an app</h3><p class="muted">On iPhone, tap Share, then "Add to Home Screen". On Android or desktop, tap "Install app". No app store, no account.</p><a href="#" class="btn sm" data-install hidden>Install now</a></div>
    <div class="card"><h3>✈️ Works offline</h3><p class="muted">Once you have opened a tool, it keeps working without a connection. Useful at the visa office, on a train or with slow data.</p></div>
    <div class="card"><h3>🔓 Open source</h3><p class="muted">The code is public on GitHub, so anyone can check that files are never sent anywhere.</p><a class="btn sm ghost" href="https://github.com/bashir-hasan/agints" rel="noopener">View the code</a></div>
  </div>
</section>
