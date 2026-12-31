<?php
$u = usage(); $n = array_sum($u['done']);
$tints = ['pdf' => 't1', 'photos' => 't3', 'work' => 't2', 'access' => 't5'];
?>
<?php
$kitN = count(kit_tools()); $allN = $kitN + count(tools());
$byCat = kit_by_cat(); $cats = kit_cats();
$top = $u['opens']; arsort($top);
$most = array_slice(array_keys($top), 0, 5);
foreach (['compress-pdf', 'sign-pdf', 'image-converter', 'remove-background', 'passport-photo'] as $d) if (count($most) < 5 && !in_array($d, $most, true)) $most[] = $d;
$favs = tools();
?>
<section class="ah" data-home>
<div class="hx-glow" aria-hidden="true"><i></i><i></i></div>
<div class="wrap hx">
  <div class="hx-main">
    <?php $NEWS = [['Two Strangers', 'one random person, browser to browser, nothing saved', lurl('/chat')], ['Talk to Aggie', 'say something, it repeats it in 14 funny voices', lurl('/lab/aggie')], ['Exchange rates', 'live Bitcoin, stablecoins and 160+ currencies', lurl('/rates')], ['Beam', 'send files from phone to PC, no upload', lurl('/beam')], ['Remove background', 'now with a before/after slider', lurl('/remove-background')]]; ?>
    <a class="hx-pill hx-news" href="<?= e($NEWS[0][2]) ?>" data-news><span class="dot" aria-hidden="true"></span><span class="hx-newtag">New</span><span class="hx-roll"><?php foreach ($NEWS as $i => [$n, $d, $h]): ?><span class="hx-ni<?= $i ? '' : ' on' ?>" data-href="<?= e($h) ?>"<?= $i ? ' aria-hidden="true"' : '' ?>><b><?= e($n) ?></b><span class="hx-nd"><?= e($d) ?></span></span><?php endforeach; ?></span><span class="hx-arr" aria-hidden="true">→</span></a>
    <h1><?= $allN ?> free tools.<br><em>Nothing uploaded.</em></h1>
    <p class="hx-sub">PDF, photo, text, money and developer tools that run right in your browser. Your files never leave your device. No sign-up, no installs.</p>
    <div class="hx-srow">
      <button type="button" class="hx-search" data-search-open aria-label="Search tools (/)">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <span class="hx-q" data-typer data-words="compress pdf|remove background|passport photo|loan calculator|json formatter|sign pdf">Try “compress pdf”</span>
        <kbd aria-hidden="true">/</kbd>
        <span class="hx-go" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </button>
      <a class="hx-chatbtn" href="<?= e(lurl('/chat')) ?>" aria-label="<?= e(t('Talk to a stranger')) ?>" title="<?= e(t('Talk to a stranger')) ?>"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="3"/></svg><span><?= e(t('Chat')) ?></span><i aria-hidden="true"></i></a>
    </div>
    <?php if (SUPPORT_URL !== ''): ?><div class="hx-sup"><a class="supbtn" href="<?= e(SUPPORT_URL) ?>" target="_blank" rel="noopener"><?php include APP . '/views/_cup.php'; ?><span class="ns-t"><b><?= e(t('Buy me a coffee')) ?></b><span><?= e(t('Support Agints')) ?></span></span></a></div><?php endif; ?>
    <div class="hx-stats"><span><b><?= $allN ?></b> tools</span><span><b><?= count(langs()) ?></b> languages</span><?php if (live_on()): $lc = live_counts(); ?><span class="hx-live" data-live><span class="lv-dot" aria-hidden="true"></span><span><b data-live-online><?= number_format($lc['online']) ?></b> <?= e(t('online now')) ?></span></span><span><b data-live-day><?= number_format($lc['day']) ?></b> <?= e(t('visitors in 24 hours')) ?></span><?php endif; ?><span class="hx-lock"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Runs on your device</span></span></div>
    <div class="ah-suggest" data-drop-out hidden aria-live="polite"></div>
  </div>

  <div class="hx-bento">
    <div class="hx-aggie" data-aggie>
      <span class="hx-bubble" data-bubble aria-live="polite">Hi! I’m Aggie. Drop a file on me and I’ll find the right tool.</span>
      <div class="hx-drop" data-drop tabindex="0" role="button" aria-label="Drop a file, or press to choose one">
        <svg class="hx-mascot" viewBox="-180 -180 360 340" aria-hidden="true" data-mascot>
          <ellipse cx="0" cy="150" rx="105" ry="14" class="m-shadow"/>
          <ellipse cx="-48" cy="128" rx="32" ry="18" fill="#C93A16"/><ellipse cx="48" cy="128" rx="32" ry="18" fill="#C93A16"/>
          <path d="M-110 20 L-165 70" stroke="#E0451D" stroke-width="22" stroke-linecap="round"/><circle cx="-165" cy="70" r="19" fill="#FFD3C2"/>
          <g class="m-wave"><path d="M110 20 L165 -30" stroke="#E0451D" stroke-width="22" stroke-linecap="round"/><circle cx="165" cy="-30" r="19" fill="#FFD3C2"/></g>
          <circle r="135" fill="#FFF3EC"/><circle r="125" fill="#FF6A3D"/>
          <g class="m-orbit"><circle cx="118" cy="-132" r="32" fill="#FFC83D"/><circle cx="108" cy="-142" r="9" fill="#fff" opacity=".6"/></g>
          <g class="m-blink"><ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/>
            <g data-pupils><circle cx="-46" cy="-24" r="15" fill="#16151d"/><circle cx="46" cy="-24" r="15" fill="#16151d"/><circle cx="-41" cy="-30" r="5" fill="#fff"/><circle cx="51" cy="-30" r="5" fill="#fff"/></g></g>
          <path d="M-66 -86 Q-50 -100 -28 -92 M66 -86 Q50 -100 28 -92" stroke="#8C2A10" stroke-width="8" fill="none" stroke-linecap="round" data-brows/>
          <ellipse cx="-86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".55" data-blush/><ellipse cx="86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".55" data-blush/>
          <path d="M-26 24 Q0 52 26 24 Z" fill="#5A0D14" data-mouth/>
        </svg>
      </div>
      <input type="file" hidden data-drop-input>
      <div class="hx-aggie-t">
        <b>Your private tool kit</b>
        <span>Drop a file on Aggie. It finds the right tool.</span>
        <a class="hx-cta" href="<?= e(lurl('/tools')) ?>">Explore all tools <span aria-hidden="true">→</span></a>
        <a class="hx-talk" href="<?= e(lurl('/lab/aggie')) ?>"><span aria-hidden="true">🎙️</span> <span>Talk to Aggie</span></a>
      </div>
    </div>
    <a class="hx-card" href="/compress-pdf">
      <span class="hx-viz hx-pdf"><span class="hx-doc" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b data-shrink>8.4 MB</b></span>
      <span class="hx-t"><b>Compress PDF</b><span>Shrink for 1–5 MB upload limits</span></span>
    </a>
    <a class="hx-card" href="/remove-background">
      <span class="hx-viz hx-bg" aria-hidden="true"><span class="hx-wipe"></span><svg viewBox="0 0 70 70"><circle cx="35" cy="26" r="15" fill="#FFC83D"/><path d="M8 70 Q35 30 62 70Z" fill="#FF5B2E"/></svg></span>
      <span class="hx-t"><b>Remove background</b><span>Clean cut-outs in one click</span></span>
    </a>
    <a class="hx-card dark" href="/beam">
      <span class="hx-viz hx-code" aria-hidden="true"><?php foreach ([4, 8, 2, 0, 6, 1] as $i => $d): ?><span class="<?= $i === 3 ? 'on' : '' ?>"><span style="--y:<?= -$d ?>;animation-delay:<?= $i * 0.08 ?>s"><?php for ($k = 0; $k < 10; $k++): ?><i><?= $k ?></i><?php endfor; ?></span></span><?php endforeach; ?></span>
      <span class="hx-t"><b>Beam</b><span>Phone to PC with a 6-digit code</span></span>
    </a>
    <a class="hx-card chat" href="<?= e(lurl('/chat')) ?>">
      <span class="hx-viz hx-chatv" aria-hidden="true"><span class="hxv-b t">Hi! 👋</span><span class="hxv-b m">Hello 🌍</span><span class="hxv-dots"><i></i><i></i><i></i></span><span class="hxv-new">New</span></span>
      <span class="hx-t"><b>Two Strangers</b><span>Random chat, browser to browser</span></span>
    </a>
  </div>
</div>
<div class="wrap hx-mine">
  <section class="ah-block">
    <div class="ah-h"><h2>★ Your tools</h2><button type="button" class="ah-link" data-fav-edit>Edit</button></div>
    <div class="ah-favs" data-favs>
      <?php foreach (['compress-pdf', 'sign-pdf', 'remove-background', 'beam'] as $s): ?><a href="<?= e(tool_url($s)) ?>" class="ah-fav"><span class="ah-ic g-<?= e(tool_meta($s)[0]) ?>"><?= tool_icon($s) ?></span><span><?= e(t($favs[$s][0])) ?></span></a><?php endforeach; ?>
    </div>
    <p class="ah-note" data-favs-note>Tap ☆ on any tool to keep it here. Saved in this browser only.</p>
  </section>
  <section class="ah-block" data-recent-box hidden>
    <div class="ah-h"><h2>Recent</h2><button type="button" class="ah-link" data-recent-clear>Clear</button></div>
    <div class="ah-recent" data-recent></div>
  </section>
  <a class="ah-puzzle" href="/games">
    <span class="ah-pz-ic" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M7 10v4M5 12h4M15 11h.01M18 13h.01"/></svg></span>
    <span class="ah-pz-t"><b>15 games</b><span>Brick breaker · Sudoku · Maze chase · more</span></span>
    <span class="ah-pz-go">Play</span>
  </a>
</div>

<div class="wrap ah-lower">
  <section class="ah-block">
    <div class="ah-h"><h2>Browse by job</h2><a class="ah-link" href="<?= e(lurl('/tools')) ?>">All <?= $allN ?> tools</a></div>
    <div class="ah-jobs">
      <a class="ah-job" href="#tools"><b class="n c-main"><?= count(tools()) ?></b><b>Main tools</b><span>PDF, photos, scanner, invoice</span></a>
      <?php $ci = 0; foreach ($cats as $k => [$cn, $cic, $cp]): if (empty($byCat[$k])) continue; ?><a class="ah-job" href="<?= e(lurl('/tools/c/' . $k)) ?>"><b class="n c-<?= e($k) ?>"><?= count($byCat[$k]) ?></b><b><?= e($cn) ?></b><span><?= e($cp) ?></span></a><?php endforeach; ?>
    </div>
  </section>
  <section class="ah-block">
    <div class="ah-h"><h2>Most used</h2><a class="ah-link" href="/stats">Live numbers</a></div>
    <ol class="ah-most">
      <?php foreach ($most as $i => $s): ?><li><a href="<?= e(tool_url($s)) ?>"><span class="r"><?= $i + 1 ?></span><span class="ah-ic sm g-<?= e(tool_meta($s)[0]) ?>"><?= tool_icon($s, 18) ?></span><span class="nm"><?= e(t($favs[$s][0])) ?></span><span class="go" aria-hidden="true">›</span></a></li><?php endforeach; ?>
    </ol>
  </section>
</div></section>

<?php require APP . '/views/_ticker.php'; ?>

<?php if (chat_on()): $chatOnline = (int)val("SELECT COUNT(*) FROM chat_peers WHERE state IN ('wait','chat') AND seen > UTC_TIMESTAMP() - INTERVAL 20 SECOND"); ?>
<section class="wrap hxc-wrap">
  <a class="hxc reveal" href="<?= e(lurl('/chat')) ?>" data-hxc>
    <div class="hxc-copy">
      <span class="hxc-pill"><span class="rt-dot on" aria-hidden="true"></span> <span>New</span><span data-chat-online-wrap<?= $chatOnline > 0 ? '' : ' hidden' ?>> · <b data-chat-online><?= $chatOnline ?></b> <span>online now</span></span></span>
      <h2>Two <em>Strangers.</em></h2>
      <p>One random person, anywhere in the world. Messages go straight from your browser to theirs and are never saved.</p>
      <ul class="hxc-feats">
        <li><span aria-hidden="true">⚡</span> <span>Browser to browser</span></li>
        <li><span aria-hidden="true">🙈</span> <span>No signup</span></li>
        <li><span aria-hidden="true">🛡️</span> <span>Safety filters</span></li>
        <li><span aria-hidden="true">🔞</span> <span>Adults only</span></li>
      </ul>
      <span class="hxc-cta"><span>Start chatting</span> <span class="hxc-arr" aria-hidden="true">→</span></span>
    </div>
    <div class="hxc-demo" aria-hidden="true">
      <div class="hxc-phone">
        <div class="hxc-bar"><i></i><b>Stranger</b><small>⚡ Direct</small></div>
        <div class="hxc-msgs">
          <span class="hxc-m them" style="--d:0">Hi! 👋 Where are you from?</span>
          <span class="hxc-m me" style="--d:1">Dhaka 🇧🇩 and you?</span>
          <span class="hxc-m them" style="--d:2">Tokyo! Love cricket too 🏏</span>
          <span class="hxc-m me stk" style="--d:3"><svg viewBox="-140 -150 280 280"><circle r="125" fill="#FF6A3D"/><path d="M-70 -24 Q-46 -54 -22 -24 M22 -24 Q46 -54 70 -24" stroke="#16151d" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-44 14 Q0 90 44 14Z" fill="#5A0D14"/><ellipse cx="-86" cy="22" rx="20" ry="12" fill="#FFB3BE"/><ellipse cx="86" cy="22" rx="20" ry="12" fill="#FFB3BE"/></svg></span>
          <span class="hxc-typing" style="--d:4"><i></i><i></i><i></i></span>
        </div>
      </div>
      <span class="hxc-orb o1">🌍</span><span class="hxc-orb o2">💬</span><span class="hxc-orb o3">✨</span>
    </div>
  </a>
</section>
<?php endif; ?>

<?php if (demo_on()): ?>
<section class="wrap" style="padding-top:36px"><div class="demohero reveal">
  <div><strong>Reviewing Agints?</strong> Open ready-made Pro, Business and admin demo accounts in one click. No sign-up, nothing uploaded.</div>
  <a class="btn coral sm" href="/demo">Open the demo</a>
</div></section>
<?php endif; ?>

<?php
// Home tool list: the main tools plus a few from each of the kit categories, filterable by category.
$homeCat = ['sign-pdf' => 'pdf', 'compress-pdf' => 'pdf', 'organize-pdf' => 'pdf', 'redact-pdf' => 'pdf', 'pdf-to-word' => 'pdf', 'pdf-to-jpg' => 'pdf', 'jpg-to-pdf' => 'pdf', 'fill-pdf-form' => 'pdf', 'protect-pdf' => 'pdf', 'unlock-pdf' => 'pdf', 'page-numbers' => 'pdf', 'scanner' => 'pdf',
  'compress-image' => 'images', 'resize-image' => 'images', 'photo-privacy' => 'images', 'heic-to-jpg' => 'images', 'remove-background' => 'images', 'passport-photo' => 'images', 'image-converter' => 'images', 'signature-from-photo' => 'images',
  'beam' => 'files', 'files' => 'files', 'resume' => 'business', 'invoice' => 'business', 'subscriptions' => 'business', 'ocr' => 'text', 'qr-code' => 'utilities', 'hidden-data' => 'security', 'read-aloud' => 'access', 'magnifier' => 'access'];
$catTint = ['pdf' => 't1', 'images' => 't3', 'business' => 't2', 'access' => 't5', 'text' => 't4', 'utilities' => 't2', 'security' => 't5', 'developer' => 't6', 'data' => 't4', 'design' => 't3', 'social' => 't1', 'media' => 't6', 'files' => 't4'];
$homeCats = $cats + ['access' => ['Accessibility', '♿', 'Read aloud, magnify and large print.']];
$catCount = []; foreach ($homeCats as $ck => $_) $catCount[$ck] = count($byCat[$ck] ?? []);
foreach ($homeCat as $hs => $hc) if (isset(tools()[$hs])) $catCount[$hc]++;
$PER = 11;
?>
<section class="v3tools" id="tools"><div class="wrap">
  <div class="head">
    <div>
      <h2>Every tool runs on your device.</h2>
      <p class="muted" style="margin:8px 0 0"><?= $allN ?> free tools in <?= count($homeCats) ?> categories. Nothing is uploaded.</p>
    </div>
    <div class="tsearch"><label for="tool-q" class="sr">Search tools</label><input id="tool-q" type="search" placeholder="Search <?= $allN ?> tools…" autocomplete="off" data-toolq aria-describedby="tool-q-n"><span class="sr" id="tool-q-n" aria-live="polite" data-toolq-n></span></div>
  </div>
  <div class="filters hfilters" role="group" aria-label="Filter tools">
    <button type="button" aria-pressed="true" data-filter="">All <small><?= $allN ?></small></button>
    <?php foreach ($homeCats as $ck => [$cn, $ci]): if (!$catCount[$ck]) continue; ?><button type="button" aria-pressed="false" data-filter="<?= e($ck) ?>"><span aria-hidden="true"><?= e($ci) ?></span> <?= e($cn) ?> <small><?= $catCount[$ck] ?></small></button><?php endforeach; ?>
  </div>
  <div class="tgrid">
    <?php $i = 0; foreach (tools() as $slug => [$name, $industry, $icon, $tint, $blurb, $cta]): $g = $homeCat[$slug] ?? 'business'; ?>
    <a class="tcard lift reveal" style="transition-delay:<?= min($i++ * 40, 400) ?>ms" href="<?= e(tool_url($slug)) ?>" data-group="<?= e($g) ?>">
      <span class="ti <?= $catTint[$g] ?? 't6' ?>"><?= tool_icon($slug) ?></span>
      <span class="ta"><?= e($industry) ?></span>
      <span class="tn"><?= e($name) ?></span>
      <span class="tb"><?= e($blurb) ?></span>
      <span class="tg"><?= e($cta) ?> →</span>
    </a>
    <?php endforeach; ?>
    <?php foreach ($cats as $ck => [$cn, $ci]): if (empty($byCat[$ck])) continue; foreach (array_slice($byCat[$ck], 0, $PER, true) as $ks => $kt): if (isset(kit_aliases()[$ks])) continue; ?>
    <a class="tcard lift kx" href="<?= e(lurl('/tools/' . $ks)) ?>" data-group="<?= e($ck) ?>" data-extra hidden>
      <span class="ti <?= $catTint[$ck] ?? 't6' ?>" aria-hidden="true"><b class="tglyph"><?= e($ci) ?></b></span>
      <span class="ta"><?= e($cn) ?></span>
      <span class="tn"><?= e(t($kt[0])) ?></span>
      <span class="tb"><?= e(t($kt[1])) ?></span>
      <span class="tg">Open →</span>
    </a>
    <?php endforeach; ?>
    <a class="tcard tmore" href="<?= e(lurl('/tools/c/' . $ck)) ?>" data-group="<?= e($ck) ?>" data-extra hidden>
      <span class="ta"><?= e($cn) ?></span>
      <span class="tn">See all <?= count($byCat[$ck]) ?> tools</span>
      <span class="tg">Open the category →</span>
    </a>
    <?php endforeach; ?>
  </div>
  <div class="tsearchall" data-toolq-all hidden><a class="btn" href="<?= e(lurl('/tools')) ?>" data-toolq-link>Search all <?= $allN ?> tools →</a></div>
  <div class="tmorebar" data-morebar>
    <button type="button" class="btn" data-loadmore>Load more tools</button>
    <a class="btn ghost" href="<?= e(lurl('/tools')) ?>" data-seeall data-base="<?= e(lurl('/tools')) ?>"><span data-l-all>See all <?= $allN ?> tools →</span><span data-l-cat hidden>See every tool in this category →</span></a>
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
        <li>No file uploads, ever</li><li><?= cfg('ga4_id', GA4_DEFAULT) ? 'No ads' : 'No ads and no tracking pixels' ?></li><li>Works offline once loaded</li><li>Strict security headers on every page</li><li>Source code public on GitHub</li>
      </ul>
    </div>
  </div>
</div></section>

<section class="section"><div class="wrap">
  <div class="darkband reveal" style="background:#0a0b10">
    <div>
      <span class="newtag">New · Agints Lab</span>
      <h2>See your own X-ray.</h2>
      <p>Turn on your camera for an X-ray effect with bones that follow you, plus heat vision, night vision and an ASCII camera. All on your device, nothing uploaded.</p>
      <div class="v3ctas" style="margin-top:18px"><a class="btn coral" href="/lab">Try the X-ray camera</a><a class="btn ghost" style="color:#fff;box-shadow:inset 0 0 0 1.5px #fff" href="/games">Play games</a></div>
    </div>
    <div aria-hidden="true" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:300px;justify-self:center">
      <?php foreach ([2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4] as $v): ?><span style="aspect-ratio:1;border-radius:10px;display:grid;place-items:center;font:800 1.05rem Bricolage,sans-serif;background:<?= ['2' => '#efe6d8', '4' => '#ede0c8', '8' => '#f2b179', '16' => '#f59563', '32' => '#f67c5f', '64' => '#f65e3b'][(string)$v] ?? '#edc850' ?>;color:#2a241e"><?= $v ?></span><?php endforeach; ?>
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

<?php if (SUPPORT_URL !== ''): ?>
<section class="section"><div class="wrap">
  <div class="supband reveal">
    <div><h2><?= e(t('Support Agints')) ?></h2><p><?= e(t('Agints is made by one developer in Bangladesh. If a tool saved you time, a one-time tip helps pay for hosting and new tools.')) ?></p></div>
    <div class="sup-go"><a class="supbtn big" href="<?= e(SUPPORT_URL) ?>" target="_blank" rel="noopener"><?php include APP . '/views/_cup.php'; ?><span class="ns-t"><b><?= e(t('Buy me a coffee')) ?></b><span><?= e(t('Support Agints')) ?></span></span></a><span class="small muted"><?= e(t('Opens Gumroad. You choose the amount.')) ?></span></div>
  </div>
</div></section>
<?php endif; ?>

<section class="section" style="padding-bottom:80px"><div class="wrap">
  <div class="ctaband reveal">
    <h2>Start with <?= free_limit() ?> free tasks a day.</h2>
    <div class="v3ctas" style="margin:0">
      <a class="btn lg" href="#tools">Pick a tool</a>
      <a class="btn ghost lg" href="/pricing">See plans</a>
      <a href="#" class="btn ghost lg" data-install data-install-btn hidden>Install app</a>
    </div>
  </div>
</div></section>
