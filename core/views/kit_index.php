<section class="page kitindex"><div class="wrap">
  <div class="page-head narrow">
    <h1><?= e($title) ?></h1>
    <p class="muted"><?= $cat ? e(t($cats[$cat][2])) : e(t('{n} free tools that run in your browser. Nothing is uploaded.', ['n' => $count])) ?></p>
  </div>
  <div class="ksearch">
    <label for="ksq" class="sr-only"><?= e(t('Search tools')) ?></label>
    <input id="ksq" type="search" data-ksearch placeholder="<?= e(t('Search {n} tools…', ['n' => $count])) ?>" autocomplete="off" data-index="/tools/index.json?l=<?= e(lang()) ?>&amp;v=<?= e(APP_VERSION) ?>">
    <div class="kresults" data-kresults aria-live="polite" hidden></div>
  </div>
  <div class="kfav" data-kfav hidden><h2 class="small"><?= e(t('Your favourites')) ?></h2><div class="kchips" data-kfav-list></div></div>
  <div class="kfav" data-krecent hidden><h2 class="small"><?= e(t('Recently used')) ?></h2><div class="kchips" data-krecent-list></div></div>
  <nav class="kcats" aria-label="<?= e(t('Categories')) ?>">
    <a href="<?= e(lurl('/tools')) ?>"<?= !$cat ? ' aria-current="page"' : '' ?>><?= e(t('All')) ?></a>
    <?php foreach ($cats as $ck => [$cn, $ci]): if (empty($byCat[$ck])) continue; ?><a href="<?= e(lurl('/tools/c/' . $ck)) ?>"<?= $cat === $ck ? ' aria-current="page"' : '' ?>><span aria-hidden="true"><?= e($ci) ?></span> <?= e(t($cn)) ?> <small><?= count($byCat[$ck]) ?></small></a><?php endforeach; ?>
  </nav>
  <?php if (!$cat): ?>
  <h2 class="kh"><?= e(t('Main tools')) ?></h2>
  <div class="kgrid">
    <?php foreach (tools() as $ms => $mt): if ($ms === 'subscriptions') continue; ?><a class="kcard main" href="<?= e(tool_url($ms)) ?>"><b><?= e(t($mt[0])) ?></b><span><?= e(t($mt[4])) ?></span></a><?php endforeach; ?>
  </div>
  <?php endif; ?>
  <?php foreach ($cats as $ck => [$cn, $ci]): if (empty($byCat[$ck]) || ($cat && $cat !== $ck)) continue; ?>
  <h2 class="kh" id="c-<?= e($ck) ?>"><span aria-hidden="true"><?= e($ci) ?></span> <?= e(t($cn)) ?></h2>
  <div class="kgrid">
    <?php foreach ($byCat[$ck] as $ks => $kt): ?><a class="kcard" href="<?= e(lurl('/tools/' . $ks)) ?>"><b><?= e(t($kt[0])) ?></b><span><?= e(t($kt[1])) ?></span></a><?php endforeach; ?>
  </div>
  <?php endforeach; ?>
</div></section>
