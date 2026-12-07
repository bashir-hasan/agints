<?php [$name, $blurb, $icon, $group, $needs, $help] = $item; $priv = ['camera' => 'privCam', 'mic' => 'privMic', 'none' => 'privNone'][$needs]; $S = lab_strings(); ?>
<section class="page lxitem" data-lab="<?= e($slug) ?>" data-needs="<?= e($needs) ?>"><div class="wrap stack">
  <nav class="lx-crumbs small" aria-label="Breadcrumb"><a href="/lab">Lab</a> <span aria-hidden="true">›</span> <span><?= e($name) ?></span></nav>
  <div class="lx-head">
    <span class="lx-ic gt-<?= e($group) ?>" aria-hidden="true"><?= $icon ?></span>
    <div><h1><?= e($name) ?></h1><p class="muted"><?= e($blurb) ?></p></div>
  </div>
  <div class="lx-player" data-lxplayer>
    <div class="lx-stage" data-lxstage>
      <div class="lx-start" data-lxstart hidden>
        <button type="button" class="btn coral lg" data-lxgo><?= e($S[$needs === 'mic' ? 'startMic' : 'startCam']) ?></button>
        <p class="small"><span aria-hidden="true">🔒</span> <?= e($S[$priv]) ?></p>
      </div>
      <div class="lx-msg" data-lxmsg role="status" aria-live="polite" hidden></div>
      <button type="button" class="lx-fs" data-lxfs aria-label="Full screen" title="Full screen"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
    </div>
    <div class="lx-controls" data-lxcontrols></div>
  </div>
  <p class="small muted lx-help"><?= e($help) ?></p>
  <p class="small lx-priv"><span aria-hidden="true">🔒</span> <?= e($S[$priv]) ?></p>
  <div class="lx-shots" data-lxshots hidden></div>
  <div hidden><?php foreach ($S as $k => $v): ?><span data-s="<?= e($k) ?>"><?= e($v) ?></span><?php endforeach; ?></div>
  <p class="small muted center"><a href="/lab">← More experiments</a></p>
</div></section>
