<?php $totDone = array_sum($u['done']); $totOpen = array_sum($u['opens']); ?>
<section class="page"><div class="wrap narrow stack">
  <span class="tag" style="color:var(--coral);font-weight:600">Open numbers</span>
  <h1>How Agints is used</h1>
  <p class="muted">Live counts, updated with every use. We count how often each tool page is opened and how often a task is finished (a file saved, text read, a code made). We record only the tool's name and the day: no IP addresses, no files, no content.</p>
  <?php if (!db_on() || !$u['since']): ?>
    <div class="card"><p>Counting has just started. Check back soon.</p></div>
  <?php else: ?>
  <div class="row3">
    <div class="card center"><div class="big"><?= number_format($totDone) ?></div><p class="small muted">tasks finished</p></div>
    <div class="card center"><div class="big"><?= number_format($u['done30']) ?></div><p class="small muted">tasks in the last 30 days</p></div>
    <div class="card center"><div class="big"><?= number_format($totOpen) ?></div><p class="small muted">tool pages opened</p></div>
  </div>
  <div class="card"><table>
    <tr><th>Tool</th><th class="num">Opened</th><th class="num">Tasks finished</th></tr>
    <?php foreach (tools() as $slug => $t): ?>
    <tr><td><a href="<?= e(tool_url($slug)) ?>"><?= e($t[0]) ?></a></td><td class="num"><?= number_format($u['opens'][$slug] ?? 0) ?></td><td class="num"><?= number_format($u['done'][$slug] ?? 0) ?></td></tr>
    <?php endforeach; ?>
  </table>
  <p class="small muted">Counting since <?= e(date('j F Y', strtotime($u['since']))) ?>. Files processed: 0 uploaded, ever.</p></div>
  <?php endif; ?>
</div></section>
