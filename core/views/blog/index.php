<section class="page"><div class="wrap narrow stack">
  <span class="tag" style="color:var(--coral);font-weight:600">Blog</span>
  <h1>Guides to handling documents and photos privately</h1>
  <p class="muted">Practical, step-by-step help with PDFs, photos, CVs, invoices and more, plus how to do it without uploading your files.</p>
  <div class="posts">
    <?php foreach ($posts as $p): ?>
    <article class="card post-card">
      <h2><a href="/blog/<?= e($p['slug']) ?>"><?= e($p['title']) ?></a></h2>
      <p class="muted"><?= e($p['description']) ?></p>
      <p class="small muted"><time datetime="<?= e($p['date']) ?>"><?= e(date('j F Y', strtotime($p['date']))) ?></time> · <?= reading_minutes($p['body']) ?> min read</p>
    </article>
    <?php endforeach; ?>
  </div>
  <p class="small muted"><a href="/blog/feed.xml">RSS feed</a></p>
</div></section>
