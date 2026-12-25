<?php $tool = $p['tool'] && isset(tools()[$p['tool']]) ? tools()[$p['tool']] : null; $toolHref = $tool ? tool_url($p['tool']) : '';
if (!$tool && $p['tool'] && isset(kit_tools()[$p['tool']])) { $kt = kit_tools()[$p['tool']]; $tool = [$kt[0], '', '', '', $kt[1], 'Open ' . $kt[0]]; $toolHref = '/tools/' . $p['tool']; } ?>
<article class="page"><div class="wrap narrow">
  <nav class="small muted crumbs" aria-label="Breadcrumb"><a href="/">Agints</a> › <a href="/blog">Blog</a></nav>
  <h1 translate="no"><?= e($p['title']) ?></h1>
  <?php if (lang() !== 'en'): ?><p class="langnote">This article is only available in English for now.</p><?php endif; ?>
  <p class="small muted">By <a href="/about">Md Bashir Hasan Saikat</a> · <time translate="no" datetime="<?= e($p['date']) ?>"><?= e(date('j F Y', strtotime($p['date']))) ?></time> · <span><?= reading_minutes($p['body']) ?> min read</span> · <span class="pv" data-post-views="<?= e($p['slug']) ?>"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg> <b data-pv-n><?= number_format(post_views($p['slug'])) ?></b> <?= e(t('views')) ?></span></p>
  <?php if (!empty($img)): ?><img class="post-hero" src="<?= e($img['src']) ?>" alt="<?= e($img['alt']) ?>" width="<?= $img['w'] ?>" height="<?= $img['h'] ?>" fetchpriority="high" decoding="async"><?php endif; ?>
  <?php if ($tool): ?><div class="card cta-tool"><div><strong><?= $tool[2] ?> <?= e($tool[0]) ?></strong><br><span class="small muted">Free, private, nothing uploaded.</span></div><a class="btn coral sm" href="<?= e($toolHref) ?>"><?= e($tool[5]) ?></a></div><?php endif; ?>
  <?php if (count($toc) > 2): ?><nav class="toc card" aria-label="On this page" translate="no"><strong class="small">On this page</strong><ol><?php foreach ($toc as [$id, $h]): ?><li><a href="#<?= e($id) ?>"><?= e($h) ?></a></li><?php endforeach; ?></ol></nav><?php endif; ?>
  <div class="prose" translate="no"><?= $html ?></div>
  <?php $shareUrl = url('/blog/' . $p['slug']); $shareTitle = $p['title']; include APP . '/views/_share.php'; ?>
  <?php if ($tool): ?><div class="card cta-tool" style="margin-top:28px"><div><strong>Try <?= e($tool[0]) ?></strong><br><span class="small muted"><?= e($tool[4]) ?></span></div><a class="btn coral sm" href="<?= e($toolHref) ?>"><?= e($tool[5]) ?></a></div><?php endif; ?>
  <?php if ($related): ?><h2 style="margin-top:36px;font-size:1.3rem">More guides</h2>
  <ul class="related" translate="no"><?php foreach ($related as $r): ?><li><a href="/blog/<?= e($r['slug']) ?>"><?= e($r['title']) ?></a></li><?php endforeach; ?></ul><?php endif; ?>
</div></article>
<?php $cpage = 'blog:' . $p['slug']; include APP . '/views/_comments.php'; ?>
