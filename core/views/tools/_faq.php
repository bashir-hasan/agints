<?php [$tname, , , , $tblurb] = tools()[$slug]; $guides = array_filter(blog_posts(), fn($p) => $p['tool'] === $slug);
$TIPS = ['compress-pdf' => 'Job and government portals often cap files at 2 MB. Pick “Under 2 MB” and you’re safe.', 'remove-background' => 'Photos with a plain wall behind you give the cleanest edges.',
  'passport-photo' => 'Face the camera in even light, with no shadow behind you.', 'sign-pdf' => 'Draw your signature once and it’s saved in this browser for next time.',
  'beam' => 'Keep both screens open until the transfer finishes.', 'resume' => 'Your CV saves in this browser as you type, so you can come back later.'];
$tip = t($TIPS[$slug] ?? 'Your file never leaves this device. Turn on airplane mode and it still works.');
$NEXT = ['compress-pdf' => ['sign-pdf', 'organize-pdf'], 'sign-pdf' => ['compress-pdf', 'protect-pdf'], 'remove-background' => ['passport-photo', 'compress-image'], 'passport-photo' => ['remove-background', 'compress-image'], 'pdf-to-word' => ['compress-pdf', 'ocr'], 'jpg-to-pdf' => ['compress-pdf', 'sign-pdf']];
$next = array_map(fn($n) => [tool_url($n), t(tools()[$n][0])], array_filter($NEXT[$slug] ?? [], fn($n) => isset(tools()[$n]))); ?>
<div class="wrap"><?php include APP . '/views/tools/_aggie.php'; $shareUrl = url(lurl(tool_url($slug))); $shareTitle = t($tname) . ' · Agints'; include APP . '/views/_share.php'; ?></div>
<?php include APP . '/views/tools/_guide.php'; ?>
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
<?php $cpage = 'tool:' . $slug; include APP . '/views/_comments.php'; ?>
<section class="wrap" style="padding-bottom:60px">
  <h2 style="font-size:1.4rem">More tools</h2>
  <div class="tgrid">
    <?php // Related first: the next tools in the same group, going round, so every tool is linked from its neighbours.
    $grp = array_values(array_filter(array_keys(tools()), fn($k) => tool_meta($k)[0] === tool_meta($slug)[0])); $at = (int)array_search($slug, $grp, true);
    $order = array_diff(array_unique(array_merge(array_slice($grp, $at + 1), array_slice($grp, 0, $at), array_keys(tools()))), [$slug]);
    $more = []; foreach (array_slice($order, 0, 4) as $k) $more[$k] = tools()[$k]; foreach ($more as $ms => $mt): ?>
    <a class="tcard lift" href="<?= e(tool_url($ms)) ?>"><span class="ti t6"><?= tool_icon($ms) ?></span><span class="tn" style="font-size:1.1rem"><?= e($mt[0]) ?></span><span class="tg"><?= e($mt[5]) ?> →</span></a>
    <?php endforeach; ?>
  </div>
</section>
