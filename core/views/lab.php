<?php $items = lab_items(); $groups = lab_groups(); $used = array_unique(array_column($items, 3)); ?>
<section class="page lxpage"><div class="wrap stack">
  <div class="ghero">
    <span class="chipline"><span class="dot" aria-hidden="true"></span> Agints Lab · just for fun</span>
    <h1>Experiments to play with</h1>
    <p class="muted">Camera effects, sound toys and science playgrounds. <strong>Everything runs on your own phone or computer</strong>: your camera picture and your voice never leave this device.</p>
  </div>
  <div class="gcats" role="group" aria-label="Kind of experiment">
    <button type="button" class="gcat" data-lxcat="all" aria-pressed="true">All</button>
    <?php foreach ($groups as $k => $n): if (!in_array($k, $used, true)) continue; ?><button type="button" class="gcat" data-lxcat="<?= e($k) ?>" aria-pressed="false"><?= e($n) ?></button><?php endforeach; ?>
  </div>
  <div class="gtiles lxtiles">
    <?php foreach ($items as $slug => [$name, $blurb, $icon, $group, $needs]): ?>
    <a class="gt gt-<?= e($group) ?>" href="/lab/<?= e($slug) ?>" data-lxg="<?= e($group) ?>">
      <span class="gt-art" aria-hidden="true"><span><?= $icon ?></span></span>
      <span class="gt-body"><span class="gt-cat"><?= e($groups[$group]) ?><?= $needs === 'camera' ? ' · 📷' : ($needs === 'mic' ? ' · 🎙️' : '') ?></span><strong><?= e($name) ?></strong><span class="gt-blurb"><?= e($blurb) ?></span></span>
    </a>
    <?php endforeach; ?>
  </div>
  <p class="small muted center">The X-ray is a camera effect for fun, not a real or medical X-ray. Body, hand and face tracking use Google's open-source MediaPipe, served from this site and run in your browser.</p>
  <p class="muted center">Looking for games? They have their own page: <a href="/games">15 games with hundreds of levels</a>.</p>
</div></section>
