<?php [$tname, , , , $tblurb] = tools()[$slug]; $guides = array_filter(blog_posts(), fn($p) => $p['tool'] === $slug); ?>
<section class="wrap tool-faq section">
  <div>
    <h2>Questions about <?= e($tname) ?></h2>
    <?php foreach (tool_faq($slug) as [$q, $a]): ?><details><summary><?= e($q) ?></summary><p><?= e($a) ?></p></details><?php endforeach; ?>
    <?php if ($guides): ?><h3>Guides</h3><ul class="related"><?php foreach ($guides as $g): ?><li><a href="/blog/<?= e($g['slug']) ?>"><?= e($g['title']) ?></a></li><?php endforeach; ?></ul><?php endif; ?>
  </div>
  <aside class="privacy-card" aria-label="Privacy">
    <h3 style="margin-top:0">What happens to your file</h3>
    <?php if ($slug === 'beam'): ?>
    <ul><li>Goes directly between the two devices</li><li>Encrypted on the way</li><li>Never stored on any server</li><li>Only the tool name is counted</li></ul>
    <?php else: ?>
    <ul><li>Read on this device only</li><li>Never uploaded or stored</li><li>Works offline once loaded</li><li>Only the tool name is counted</li></ul>
    <p class="small muted" style="margin:14px 0 0">Try it: load this page, turn on airplane mode, and it still works.</p>
    <?php endif; ?>
  </aside>
</section>
<section class="wrap" style="padding-bottom:60px">
  <h2 style="font-size:1.4rem">More tools</h2>
  <div class="tgrid">
    <?php $more = array_slice(array_filter(tools(), fn($k) => $k !== $slug, ARRAY_FILTER_USE_KEY), 0, 4, true); foreach ($more as $ms => $mt): ?>
    <a class="tcard lift" href="<?= e(tool_url($ms)) ?>"><span class="ti t6"><?= tool_icon($ms) ?></span><span class="tn" style="font-size:1.1rem"><?= e($mt[0]) ?></span><span class="tg"><?= e($mt[5]) ?> →</span></a>
    <?php endforeach; ?>
  </div>
</section>
