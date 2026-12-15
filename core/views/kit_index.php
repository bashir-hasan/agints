<section class="page kitindex kx" data-kx><div class="wrap">
  <div class="kx-glow" aria-hidden="true"></div>
  <div class="kx-head">
    <div>
      <?php if ($cat): ?><a class="kx-back" href="<?= e(lurl('/tools')) ?>">← <?= e(t('All tools')) ?></a><?php endif; ?>
      <h1><?php if ($cat): ?><span class="kx-glyph k-<?= e($cat) ?>" aria-hidden="true"><?= e($cats[$cat][1]) ?></span><?= e($title) ?><?php else: ?><?= e(t('Every tool,')) ?> <em><?= e(t('one place.')) ?></em><?php endif; ?></h1>
      <p class="muted"><?= $cat ? e(t($cats[$cat][2])) : e(t('{n} free tools that run in your browser. Nothing is uploaded.', ['n' => $count])) ?></p>
    </div>
    <span class="kx-badge"><span class="dot" aria-hidden="true"></span><?= e(t('0 files uploaded, ever')) ?></span>
  </div>

  <div class="kx-bar">
    <div class="ksearch">
      <label for="ksq" class="sr-only"><?= e(t('Search tools')) ?></label>
      <svg class="kx-mag" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
      <input id="ksq" type="search" data-ksearch placeholder="<?= e(t('Search {n} tools…', ['n' => $count])) ?>" autocomplete="off" data-index="/tools/index.json?l=<?= e(lang()) ?>&amp;v=<?= e(APP_VERSION) ?>">
      <kbd aria-hidden="true">/</kbd>
    </div>
    <div class="kx-view" role="group" aria-label="<?= e(t('Layout')) ?>">
      <button type="button" data-view="grid" aria-pressed="true" aria-label="<?= e(t('Grid view')) ?>"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg></button>
      <button type="button" data-view="list" aria-pressed="false" aria-label="<?= e(t('List view')) ?>"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
    </div>
  </div>
  <div class="kresults" data-kresults aria-live="polite" hidden></div>

  <nav class="kcats" aria-label="<?= e(t('Categories')) ?>">
    <a href="<?= e(lurl('/tools')) ?>"<?= !$cat ? ' aria-current="page"' : '' ?>><i class="kdot k-main" aria-hidden="true"></i><?= e(t('All')) ?> <small><?= $count ?></small></a>
    <?php foreach ($cats as $ck => [$cn, $ci]): if (empty($byCat[$ck])) continue; ?><a href="<?= e(lurl('/tools/c/' . $ck)) ?>"<?= $cat === $ck ? ' aria-current="page"' : '' ?>><i class="kdot k-<?= e($ck) ?>" aria-hidden="true"></i><?= e(t($cn)) ?> <small><?= count($byCat[$ck]) ?></small></a><?php endforeach; ?>
  </nav>

  <div class="kx-mine">
    <div class="kfav" data-kfav hidden><h2 class="small">★ <?= e(t('Your favourites')) ?></h2><div class="kchips" data-kfav-list></div></div>
    <div class="kfav" data-krecent hidden><h2 class="small"><?= e(t('Recently used')) ?> <span class="kx-note"><?= e(t('Kept in this browser only')) ?></span></h2><div class="kchips" data-krecent-list></div></div>
  </div>

  <?php $i = 0; if (!$cat): ?>
  <h2 class="kh"><span class="kx-glyph k-main" aria-hidden="true">★</span><?= e(t('Main tools')) ?></h2>
  <div class="kgrid">
    <?php foreach (tools() as $ms => $mt): if ($ms === 'subscriptions') continue; ?><a class="kcard main" style="--d:<?= min($i++, 24) * 30 ?>ms" href="<?= e(tool_url($ms)) ?>"><span class="kic ah-ic g-<?= e(tool_meta($ms)[0]) ?>"><?= tool_icon($ms) ?></span><b><?= e(t($mt[0])) ?></b><span class="kd"><?= e(t($mt[4])) ?></span><span class="kgo"><?= e(t('Open')) ?> →</span></a><?php endforeach; ?>
  </div>
  <?php endif; ?>
  <?php foreach ($cats as $ck => [$cn, $ci]): if (empty($byCat[$ck]) || ($cat && $cat !== $ck)) continue; ?>
  <h2 class="kh" id="c-<?= e($ck) ?>"><span class="kx-glyph k-<?= e($ck) ?>" aria-hidden="true"><?= e($ci) ?></span><?= e(t($cn)) ?> <small><?= count($byCat[$ck]) ?></small></h2>
  <div class="kgrid">
    <?php foreach ($byCat[$ck] as $ks => $kt): ?><a class="kcard" style="--d:<?= min($i++, 24) * 30 ?>ms" href="<?= e(lurl('/tools/' . $ks)) ?>"><span class="kic k-<?= e($ck) ?>" aria-hidden="true"><?= e($ci) ?></span><b><?= e(t($kt[0])) ?></b><span class="kd"><?= e(t($kt[1])) ?></span><span class="kgo"><?= e(t('Open')) ?> →</span></a><?php endforeach; ?>
  </div>
  <?php endforeach; ?>
</div></section>
