<?php
$u = usage(); $n = array_sum($u['done']);
$tints = ['pdf' => 't1', 'photos' => 't3', 'work' => 't2', 'access' => 't5'];
?>
<section class="v3hero"><div class="wrap grid">
  <div class="rise">
    <span class="chipline"><span class="dot" aria-hidden="true"></span> <?= count(tools()) ?> free tools · no sign-up · works offline</span>
    <h1>Your files stay <span class="scrib">yours<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14 Q 60 2 110 10 T 197 7" stroke="#ffc83d" stroke-width="6" fill="none" stroke-linecap="round"/></svg></span>.<br>Always.</h1>
    <p class="lead">Sign, compress, redact, protect and convert PDFs and photos right in your browser. Most free tool sites upload your passport or payslip to their servers. Agints never does.</p>
    <div class="v3ctas">
      <a class="btn coral lg" href="#tools">Pick a tool</a>
      <?php if (demo_on()): ?><a class="btn ghost lg" href="/demo">Try the live demo</a><?php else: ?><a class="btn ghost lg" href="/privacy">How it stays private</a><?php endif; ?>
    </div>
    <ul class="stdchips" aria-label="Built for">
      <li>No uploads</li><li>Works offline</li><li>WCAG 2.2 AA target</li><li>Open source</li><?php if ($n >= 100): ?><li><a href="/stats"><?= number_format($n) ?> tasks done</a></li><?php endif; ?>
    </ul>
  </div>
  <div class="stage rise" style="animation-delay:.15s" aria-hidden="true">
    <div class="phone">
      <div class="doc"><b>PDF</b> lease-2026.pdf<i></i><i></i><div class="sig">B. Hasan</div></div>
      <div class="ok">Signed on this device</div>
    </div>
    <div class="path"></div><div class="packet"></div>
    <div class="server">their<br>server</div>
    <div class="zero">0 bytes<small>sent to any server</small></div>
  </div>
</div></section>

<div class="marquee" aria-hidden="true"><div>
  <?php for ($k = 0; $k < 2; $k++) foreach (tools() as $t): ?><span><?= e($t[0]) ?></span><?php endforeach; ?>
</div></div>

<?php if (demo_on()): ?>
<section class="wrap" style="padding-top:36px"><div class="demohero reveal">
  <div><strong>Reviewing Agints?</strong> Open ready-made Pro, Business and admin demo accounts in one click. No sign-up, nothing uploaded.</div>
  <a class="btn coral sm" href="/demo">Open the demo</a>
</div></section>
<?php endif; ?>

<section class="v3tools" id="tools"><div class="wrap">
  <div class="head">
    <h2>Every tool runs on your device.</h2>
    <div class="filters" role="group" aria-label="Filter tools">
      <button type="button" aria-pressed="true" data-filter="">All</button>
      <?php foreach (tool_groups() as $k => $label): ?><button type="button" aria-pressed="false" data-filter="<?= e($k) ?>"><?= e($label) ?></button><?php endforeach; ?>
    </div>
  </div>
  <div class="tgrid">
    <?php $i = 0; foreach (tools() as $slug => [$name, $industry, $icon, $tint, $blurb, $cta]): $g = tool_meta($slug)[0]; ?>
    <a class="tcard lift reveal" style="transition-delay:<?= min($i++ * 40, 400) ?>ms" href="<?= e(tool_url($slug)) ?>" data-group="<?= e($g) ?>">
      <span class="ti <?= $tints[$g] ?? 't6' ?>"><?= tool_icon($slug) ?></span>
      <span class="ta"><?= e($industry) ?></span>
      <span class="tn"><?= e($name) ?></span>
      <span class="tb"><?= e($blurb) ?></span>
      <span class="tg"><?= e($cta) ?> →</span>
    </a>
    <?php endforeach; ?>
  </div>
</div></section>

<section class="section"><div class="wrap">
  <h2 class="reveal" style="font-size:clamp(1.8rem,3.6vw,2.8rem);max-width:720px">How a website works without uploading.</h2>
  <div class="steps3">
    <div class="stepc reveal"><div class="n">01</div><h3>Open a tool</h3><p>Your browser downloads the tool, not the other way round. It is cached so it opens instantly next time.</p></div>
    <div class="stepc reveal" style="transition-delay:.1s"><div class="n">02</div><h3>Drop your file</h3><p>Code running on your phone or computer reads it. Turn on airplane mode and it still works. Try it.</p></div>
    <div class="stepc reveal" style="transition-delay:.2s"><div class="n">03</div><h3>Save the result</h3><p>The finished file goes straight to your Downloads. Nothing is stored, logged or sent anywhere.</p></div>
  </div>
</div></section>

<section class="section"><div class="wrap">
  <div class="darkband reveal">
    <div>
      <span class="newtag">For sensitive paperwork</span>
      <h2>Contracts, IDs, payslips and medical letters.</h2>
      <p>Because files never reach our servers, there is nothing for us to store, leak or hand over. No health information, ID scans or bank statements ever reach Agints.</p>
      <a class="btn coral" href="/privacy">Read the privacy page</a>
    </div>
    <div class="privacy-card" style="background:#24222c;border-color:#24222c">
      <ul style="color:#efe9df">
        <li>No file uploads, ever</li><li>No ads and no tracking pixels</li><li>Works offline once loaded</li><li>Strict security headers on every page</li><li>Source code public on GitHub</li>
      </ul>
    </div>
  </div>
</div></section>

<?php $latest = array_slice(blog_posts(), 0, 4); if ($latest): ?>
<section class="section"><div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:18px"><h2 style="margin:0">Guides</h2><a class="btn ghost sm" href="/blog">All guides</a></div>
  <div class="tgrid">
    <?php foreach ($latest as $p): ?><a class="tcard lift reveal" href="/blog/<?= e($p['slug']) ?>"><span class="ta">Guide</span><span class="tn" style="font-size:1.1rem"><?= e($p['title']) ?></span><span class="tb"><?= e($p['description']) ?></span><span class="tg">Read →</span></a><?php endforeach; ?>
  </div>
</div></section>
<?php endif; ?>

<section class="section" style="padding-bottom:80px"><div class="wrap">
  <div class="ctaband reveal">
    <h2>Start with <?= free_limit() ?> free tasks a day.</h2>
    <div class="v3ctas" style="margin:0">
      <a class="btn lg" href="#tools">Pick a tool</a>
      <a class="btn ghost lg" href="/pricing">See plans</a>
      <a href="#" class="btn ghost lg" data-install hidden>Install app</a>
    </div>
  </div>
</div></section>
