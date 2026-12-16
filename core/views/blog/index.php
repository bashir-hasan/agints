<section class="page"><div class="wrap narrow stack">
  <span class="tag tagc">Blog</span>
  <h1>Guides to handling documents and photos privately</h1>
  <p class="muted">Practical, step-by-step help with PDFs, photos, CVs, invoices and more, plus how to do it without uploading your files.</p>
  <?php if (lang() !== 'en'): ?><p class="langnote">The guides are only available in English for now.</p><?php endif; ?>
  <div class="posts">
    <?php foreach ($posts as $p): ?>
    <article class="card post-card">
      <div translate="no"><h2><a href="/blog/<?= e($p['slug']) ?>"><?= e($p['title']) ?></a></h2>
      <p class="muted"><?= e($p['description']) ?></p></div>
      <p class="small muted"><time translate="no" datetime="<?= e($p['date']) ?>"><?= e(date('j F Y', strtotime($p['date']))) ?></time> · <span><?= reading_minutes($p['body']) ?> min read</span> · <span class="pv"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg> <?= number_format(post_views($p['slug'])) ?> <?= e(t('views')) ?></span></p>
    </article>
    <?php endforeach; ?>
  </div>
  <p class="small muted"><a href="/blog/feed.xml">RSS feed</a></p>
</div></section>
