<div class="stack">
  <div class="rise" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
    <div><span class="eyebrow2">Admin</span><h1 style="font-size:clamp(2rem,4vw,3rem);margin:6px 0 0">Blog</h1></div>
    <a class="btn coral" href="/admin/blog/edit">Write a new post</a>
  </div>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <div class="panel"><div class="tbl-wrap"><table class="tbl">
    <tr><th>Post</th><th>Date</th><th>Views</th><th>Status</th><th>Actions</th></tr>
    <?php foreach ($rows as $r): $live = $r['status'] === 'published' && $r['date'] <= $today; ?>
    <tr>
      <td><a href="/admin/blog/edit?slug=<?= e(rawurlencode($r['slug'])) ?>"><strong><?= e($r['title']) ?></strong></a><br><span class="small muted">/blog/<?= e($r['slug']) ?> · <?= e(['original' => 'came with the site', 'edited' => 'edited', 'new' => 'written in admin'][$r['kind']]) ?></span></td>
      <td class="small"><?= e($r['date']) ?></td>
      <td class="small" style="font-variant-numeric:tabular-nums"><?= number_format(post_views($r['slug'])) ?></td>
      <td><?= $r['status'] === 'published' ? ($live ? '<span class="pill pro">Live</span>' : '<span class="pill">Scheduled</span>') : ($r['status'] === 'draft' ? '<span class="pill">Draft</span>' : '<span class="pill" style="background:#f3d9d2">Hidden</span>') ?></td>
      <td><div class="sbtns" style="gap:6px">
        <a class="btn sm ghost" href="/admin/blog/edit?slug=<?= e(rawurlencode($r['slug'])) ?>">Edit</a>
        <?php if ($live): ?><a class="btn sm ghost" href="/blog/<?= e($r['slug']) ?>" target="_blank" rel="noopener">View</a><?php endif; ?>
        <form method="post" action="/admin/blog/action"><?= csrf_field() ?><input type="hidden" name="slug" value="<?= e($r['slug']) ?>">
          <?php if ($r['status'] === 'hidden'): ?><button class="btn sm ghost" name="do" value="show">Show</button><?php else: ?><button class="btn sm ghost" name="do" value="hide">Hide</button><?php endif; ?>
          <?php if ($r['kind'] === 'edited'): ?><button class="btn sm ghost" name="do" value="revert">Undo edits</button><?php endif; ?>
          <?php if ($r['kind'] === 'new'): ?><button class="btn sm ghost" name="do" value="delete" data-confirm="Delete this post for good?">Delete</button><?php endif; ?>
        </form>
      </div></td>
    </tr>
    <?php endforeach; ?>
  </table></div></div>
  <p class="small muted" style="margin:0">Posts that came with the site can be edited and hidden; "Undo edits" brings back the original. Posts you write here can also be deleted. A future date schedules a post.</p>
</div>
