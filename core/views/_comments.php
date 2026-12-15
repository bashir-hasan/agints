<?php
// Comments under a tool or a blog post. The list is loaded by comments.js from /api/comments, so cached pages stay fast
// and comments are never machine-translated. Needs $cpage, e.g. 'tool:compress-pdf' or 'blog:how-to-calculate-emi'.
if (!cmt_on() || empty($cpage)) return;
?>
<section class="wrap cm" id="comments" data-comments="<?= e($cpage) ?>" aria-labelledby="cm-h">
  <div class="cm-head">
    <div><h2 id="cm-h"><?= e(t('Comments')) ?> <span class="cm-count" data-cm-count></span></h2><p class="muted"><?= e(t('Questions, tips and thanks. Be kind, no links.')) ?></p></div>
    <div class="cm-sort" role="group" aria-label="<?= e(t('Sort comments')) ?>"><button type="button" data-sort="top" aria-pressed="true"><?= e(t('Top')) ?></button><button type="button" data-sort="new" aria-pressed="false"><?= e(t('Latest')) ?></button></div>
  </div>
  <form class="cm-form" data-cm-form novalidate>
    <span class="cm-av" data-cm-me aria-hidden="true">?</span>
    <div class="cm-fbody">
      <div class="cm-replying" data-cm-replying hidden><span data-cm-rtext></span> <button type="button" class="cm-x" data-cm-cancel aria-label="<?= e(t('Cancel reply')) ?>">✕</button></div>
      <label class="cm-name" data-cm-namebox><span class="sr-only"><?= e(t('Your name')) ?></span><input type="text" name="name" maxlength="40" autocomplete="nickname" placeholder="<?= e(t('Your name')) ?>" data-cm-name></label>
      <label class="cm-text"><span class="sr-only"><?= e(t('Write a comment')) ?></span><textarea name="text" rows="3" maxlength="600" placeholder="<?= e(t('Write a comment')) ?>" data-cm-text></textarea></label>
      <label class="cm-hp" aria-hidden="true">Website <input type="text" name="website" tabindex="-1" autocomplete="off" data-cm-hp></label>
      <div class="cm-checks" data-cm-checks aria-live="polite">
        <span class="cm-chk" data-chk="bad"><i aria-hidden="true"></i><span><?= e(t('Kind words')) ?></span></span>
        <span class="cm-chk" data-chk="spam"><i aria-hidden="true"></i><span><?= e(t('No links or spam')) ?></span></span>
        <span class="cm-chk" data-chk="caps"><i aria-hidden="true"></i><span><?= e(t('No shouting')) ?></span></span>
        <span class="cm-chk" data-chk="repeat"><i aria-hidden="true"></i><span><?= e(t('No repeats')) ?></span></span>
      </div>
      <div class="cm-fbar"><span class="cm-len" data-cm-len>0/600</span><span class="cm-note" data-cm-note role="status"></span><button type="submit" class="btn coral sm" data-cm-post><?= e(t('Post')) ?></button></div>
    </div>
  </form>
  <ol class="cm-list" data-cm-list aria-live="polite"></ol>
  <div class="cm-more"><button type="button" class="btn ghost sm" data-cm-more hidden><?= e(t('Show more comments')) ?></button></div>
  <p class="small muted cm-legal">Your name and comment are shown to everyone. Please don't share private details. <a href="<?= e(lurl('/privacy')) ?>#comments-privacy"><?= e(t('How comments are handled')) ?></a></p>
</section>
