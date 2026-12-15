<div class="kt-aggie">
  <svg class="kt-mascot" width="48" height="48" viewBox="-150 -160 300 300" aria-hidden="true"><circle r="125" fill="#FF6A3D"/><circle cx="105" cy="-118" r="28" fill="#FFC83D"/><g class="m-blink"><ellipse cx="-44" cy="-24" rx="28" ry="33" fill="#fff"/><ellipse cx="44" cy="-24" rx="28" ry="33" fill="#fff"/><circle cx="-40" cy="-20" r="14" fill="#16151d"/><circle cx="48" cy="-20" r="14" fill="#16151d"/></g><path d="M-28 24 Q0 60 28 24Z" fill="#5A0D14"/></svg>
  <p><b><?= e(t('Aggie’s tip:')) ?></b> <?= e($tip) ?></p>
  <?php if (!empty($next)): ?><span class="kt-next"><span class="muted"><?= e(t('Next:')) ?></span><?php foreach ($next as [$nh, $nn]): ?><a href="<?= e($nh) ?>"><?= e($nn) ?> →</a><?php endforeach; ?></span><?php endif; ?>
</div>
