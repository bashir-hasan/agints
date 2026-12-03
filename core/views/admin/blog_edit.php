<div class="stack">
  <div class="rise"><span class="eyebrow2"><a href="/admin/blog">Blog</a></span><h1 style="font-size:clamp(2rem,4vw,3rem);margin:6px 0 0"><?= $isNew ? 'New post' : 'Edit post' ?></h1></div>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <form method="post" action="/admin/blog/save" class="panel stack"><?= csrf_field() ?><input type="hidden" name="orig" value="<?= e($p['slug']) ?>">
    <div class="field"><label for="bp-t">Title</label><input id="bp-t" name="title" maxlength="160" required value="<?= e($p['title']) ?>" data-title></div>
    <div class="row">
      <div class="field"><label for="bp-s">Address</label><input id="bp-s" name="slug" maxlength="90" pattern="[a-z0-9-]{3,90}" value="<?= e($p['slug']) ?>" data-slug<?= $isFile ? ' readonly' : '' ?>><p class="hint">agints.tech/blog/<span data-slug-show><?= e($p['slug'] ?: '…') ?></span><?= $isFile ? ' (fixed for posts that came with the site)' : '' ?></p></div>
      <div class="field"><label for="bp-d">Date</label><input id="bp-d" type="date" name="date" value="<?= e($p['date']) ?>"><p class="hint">A future date schedules the post.</p></div>
    </div>
    <div class="field"><label for="bp-x">Description (shown in Google and link previews)</label><input id="bp-x" name="description" maxlength="320" value="<?= e($p['description']) ?>"></div>
    <div class="row">
      <div class="field"><label for="bp-tool">Related tool</label><select id="bp-tool" name="tool"><option value="">None</option><?php foreach (tools() as $s => $t): ?><option value="<?= e($s) ?>"<?= $p['tool'] === $s ? ' selected' : '' ?>><?= e($t[0]) ?></option><?php endforeach; ?></select></div>
      <div class="field"><label for="bp-st">Status</label><select id="bp-st" name="status"><?php foreach (['published' => 'Published', 'draft' => 'Draft (not on the site)', 'hidden' => 'Hidden'] as $k => $l): ?><option value="<?= $k ?>"<?= $p['status'] === $k ? ' selected' : '' ?>><?= $l ?></option><?php endforeach; ?></select></div>
    </div>
    <div class="field"><label for="bp-b">Text (Markdown)</label><textarea id="bp-b" name="body" rows="22" required style="font-family:ui-monospace,monospace;font-size:.92rem"><?= e($p['body']) ?></textarea>
      <p class="hint">## Heading · **bold** · *italic* · [link text](/sign-pdf) · lines starting with "- " make a list · "1. " a numbered list · "> " a quote.</p></div>
    <div class="sbtns"><button class="btn coral" type="submit"<?= $demo ? ' disabled' : '' ?>>Save</button><a class="btn ghost" href="/admin/blog">Back to all posts</a><?php if (!$isNew && $p['status'] === 'published'): ?><a class="btn ghost" href="/blog/<?= e($p['slug']) ?>" target="_blank" rel="noopener">View on the site</a><?php endif; ?></div>
  </form>
</div>
