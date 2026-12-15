<?php
$cats = kit_cats(); $tools = kit_tools();
$howto = [
    'text' => [t('Type or paste your text in the box.'), t('Pick the options you want; the result updates as you type.'), t('Copy the result or download it as a file.')],
    'diff' => [t('Paste the original text on the left.'), t('Paste the changed text on the right.'), t('Additions show in green and removals in red.')],
];
$howto['form'] = [t('Fill in the boxes above.'), t('The answer updates as you type.'), t('Copy the result if you need it somewhere else.')];
$isForm = !empty($cfg['noinput']);
$howto['img'] = [t('Choose a picture, or drop or paste it onto the tool.'), t('Pick the options; the preview updates straight away.'), t('Press Download to save the new picture.')];
$howto['pdf'] = [t('Choose a PDF, or drop it onto the tool.'), t('Pick the pages or options you want.'), t('Press the button, then Download to save the new file.')];
$kind0 = $kind; $kind = ['img2' => 'img', 'pdf2' => 'pdf'][$kind] ?? $kind;
$steps = in_array($kind, ['img', 'pdf'], true) ? $howto[$kind] : ($isForm ? $howto['form'] : ($howto[$kind] ?? $howto['text']));
$faq = [
    [t('Is {name} free?', ['name' => t($name)]), t('Yes. It is free with no sign-up, no watermark and no ads.')],
    [$isForm ? t('Is what I enter uploaded?') : t('Is my text uploaded?', []), t('No. Everything happens in your browser. Nothing you type or open is sent to our server; we only count that the tool was used.')],
    [t('Does it work offline?'), t('Yes, once the page has loaded it keeps working without internet.')],
    [t('Does it work on my phone?'), t('Yes. It works in any modern browser on Android, iPhone, Windows, Mac and Linux.')],
];
$ld = [['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array_map(fn($qa) => ['@type' => 'Question', 'name' => $qa[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $qa[1]]], $faq)]];
?>
<?php foreach ($ld as $block): ?><script type="application/ld+json"><?= json_encode($block, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script><?php endforeach; ?>
<section class="page kitpage"><div class="wrap">
  <nav class="crumbs small" aria-label="<?= e(t('Breadcrumb')) ?>"><a href="<?= e(lurl('/tools')) ?>"><?= e(t('All tools')) ?></a> › <a href="<?= e(lurl('/tools/c/' . $cat)) ?>"><?= e(t($cats[$cat][0])) ?></a></nav>
  <div class="kit-head">
    <span class="kx-glyph k-<?= e($cat) ?> kt-ic" aria-hidden="true"><?= e($cats[$cat][1]) ?></span>
    <h1><?= e(t($name)) ?></h1>
    <button type="button" class="favbtn" data-fav="<?= e($kslug) ?>" aria-pressed="false" aria-label="<?= e(t('Add to favourites')) ?>" title="<?= e(t('Add to favourites')) ?>">☆</button>
  </div>
  <p class="muted kit-blurb"><?= e(t($blurb)) ?></p>
  <p class="kit-trust small"><span class="kt-ok"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><?= e(t('Runs on your device')) ?></span><span><?= e(t('No upload')) ?></span><span><?= e(t('Free, no sign-up')) ?></span></p>
  <div class="card kit" data-kit data-slug="<?= e($kslug) ?>" data-kind="<?= e($kind0) ?>"
    data-cfg="<?= e(json_encode((isset($cfg['two']) ? ['two' => array_map('t', $cfg['two'])] : []) + $cfg + ['labels' => array_map(fn($op) => t($op['label']), $cfg['opts'] ?? []), 'optlabels' => array_map(fn($op) => array_map('t', $op['opts'] ?? []), $cfg['opts'] ?? [])], JSON_UNESCAPED_UNICODE)) ?>"
    data-ui="<?= e(json_encode(kit_ui_strings(), JSON_UNESCAPED_UNICODE)) ?>">
    <noscript><p><?= e(t('This tool needs JavaScript, because it works inside your browser.')) ?></p></noscript>
  </div>
<?php $tipK = in_array($kind, ['img', 'pdf'], true) ? $kind : ($isForm ? 'form' : 'text');
$tip = ['img' => t('Big photos take a moment longer. They still never leave this device.'), 'pdf' => t('Your PDF is read right here. Turn on airplane mode and it still works.'),
  'form' => t('Change any number and the answer updates straight away.'), 'text' => t('The result updates as you type. Press Copy to grab it.')][$tipK]; ?>
<?php $next = array_map(fn($r) => [lurl('/tools/' . $r), t($tools[$r][0])], array_slice($related ?? [], 0, 2)); include APP . '/views/tools/_aggie.php'; ?>
<?php $shareUrl = url(lurl('/tools/' . $kslug)); $shareTitle = t($name) . ' · Agints'; include APP . '/views/_share.php'; ?>
</div></section>
<section class="wrap section kit-info">
  <div>
    <h2><?= e(t('How to use {name}', ['name' => t($name)])) ?></h2>
    <ol class="steps"><?php foreach ($steps as $s): ?><li><?= e($s) ?></li><?php endforeach; ?></ol>
    <h2><?= e(t('Questions')) ?></h2>
    <?php foreach ($faq as [$q, $a]): ?><details><summary><?= e($q) ?></summary><p><?= e($a) ?></p></details><?php endforeach; ?>
  </div>
  <aside class="privacy-card" aria-label="<?= e(t('Privacy')) ?>">
    <h3 style="margin-top:0"><?= e($kind === 'img' ? t('What happens to your pictures') : ($kind === 'pdf' ? t('What happens to your files') : ($isForm ? t('What happens to what you enter') : t('What happens to your text')))) ?></h3>
    <ul><li><?= e(t('Processed on this device only')) ?></li><li><?= e(t('Never uploaded or stored')) ?></li><li><?= e(t('Works offline once loaded')) ?></li><li><?= e(t('Only the tool name is counted')) ?></li></ul>
  </aside>
</section>
<?php $cpage = 'tool:' . $kslug; include APP . '/views/_comments.php'; ?>
<?php if ($related): ?>
<section class="wrap kx kx-rel" style="padding-bottom:60px">
  <h2 class="kh"><?= e(t('Related tools')) ?></h2>
  <div class="kgrid">
    <?php foreach ($related as $r): $rc = $tools[$r][4] ?? $cat; ?><a class="kcard" href="<?= e(lurl('/tools/' . $r)) ?>"><span class="kic k-<?= e($rc) ?>" aria-hidden="true"><?= e($cats[$rc][1] ?? '★') ?></span><b><?= e(t($tools[$r][0])) ?></b><span class="kd"><?= e(t($tools[$r][1])) ?></span><span class="kgo"><?= e(t('Open')) ?> →</span></a><?php endforeach; ?>
  </div>
  <p style="margin-top:16px"><a class="btn sm ghost" href="<?= e(lurl('/tools/c/' . $cat)) ?>"><?= e(t('All {cat} tools', ['cat' => t($cats[$cat][0])])) ?> →</a></p>
</section>
<?php endif; ?>
