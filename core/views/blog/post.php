<?php $tool = $p['tool'] && isset(tools()[$p['tool']]) ? tools()[$p['tool']] : null; ?>
<article class="page"><div class="wrap narrow">
  <nav class="small muted crumbs" aria-label="Breadcrumb"><a href="/">Agints</a> › <a href="/blog">Blog</a></nav>
  <h1><?= e($p['title']) ?></h1>
  <p class="small muted">By <a href="/about">Md Bashir Hasan Saikat</a> · <time datetime="<?= e($p['date']) ?>"><?= e(date('j F Y', strtotime($p['date']))) ?></time> · <?= reading_minutes($p['body']) ?> min read</p>
  <?php if ($tool): ?><div class="card cta-tool"><div><strong><?= $tool[2] ?> <?= e($tool[0]) ?></strong><br><span class="small muted">Free, private, nothing uploaded.</span></div><a class="btn coral sm" href="<?= e(tool_url($p['tool'])) ?>"><?= e($tool[5]) ?></a></div><?php endif; ?>
  <?php if (count($toc) > 2): ?><nav class="toc card" aria-label="On this page"><strong class="small">On this page</strong><ol><?php foreach ($toc as [$id, $h]): ?><li><a href="#<?= e($id) ?>"><?= e($h) ?></a></li><?php endforeach; ?></ol></nav><?php endif; ?>
  <div class="prose"><?= $html ?></div>
  <?php if ($tool): ?><div class="card cta-tool" style="margin-top:28px"><div><strong>Try <?= e($tool[0]) ?></strong><br><span class="small muted"><?= e($tool[4]) ?></span></div><a class="btn coral sm" href="<?= e(tool_url($p['tool'])) ?>"><?= e($tool[5]) ?></a></div><?php endif; ?>
  <?php if ($related): ?><h2 style="margin-top:36px;font-size:1.3rem">More guides</h2>
  <ul class="related"><?php foreach ($related as $r): ?><li><a href="/blog/<?= e($r['slug']) ?>"><?= e($r['title']) ?></a></li><?php endforeach; ?></ul><?php endif; ?>
</div></article>
