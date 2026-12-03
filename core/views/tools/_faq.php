<?php [$tname, , , , $tblurb] = tools()[$slug]; $guides = array_filter(blog_posts(), fn($p) => $p['tool'] === $slug); ?>
<section class="wrap narrow tool-faq">
  <h2>Questions about <?= e($tname) ?></h2>
  <?php foreach (tool_faq($slug) as [$q, $a]): ?><details><summary><?= e($q) ?></summary><p><?= e($a) ?></p></details><?php endforeach; ?>
  <?php if ($guides): ?><h3>Guides</h3><ul class="related"><?php foreach ($guides as $g): ?><li><a href="/blog/<?= e($g['slug']) ?>"><?= e($g['title']) ?></a></li><?php endforeach; ?></ul><?php endif; ?>
</section>
