<?php /* How to use the tool, in plain words. English pages only: the text isn't translated yet. The HTML in it is ours (core/tool_guides.php). */
if (lang() === 'en' && ($g = tool_guide($slug))): [, $gh, $gsteps, $gnotes] = $g; ?>
<section class="wrap tool-guide">
  <h2><?= e($gh) ?></h2>
  <ol><?php foreach ($gsteps as $s): ?><li><?= e($s) ?></li><?php endforeach; ?></ol>
  <div class="tool-notes"><?php foreach ($gnotes as [$h, $p]): ?><div><h3><?= e($h) ?></h3><p><?= $p ?></p></div><?php endforeach; ?></div>
</section>
<?php endif; ?>
