<?php $u = current_user(); ?>
<section class="page chx pch" data-pchome data-csrf="<?= e(csrf()) ?>" data-hasprofile="<?= $profile ? '1' : '0' ?>">
<div class="wrap">
  <header class="crm-head">
    <a class="crm-back" href="<?= e(lurl('/chat')) ?>">← <?= e(t('Talk to a stranger')) ?></a>
    <h1><?= e(t('Your chats')) ?></h1>
    <p class="muted"><?= e(t('Private groups and messages with people you choose. Only your chat nickname is shown, and messages disappear after 24 hours.')) ?></p>
  </header>

  <div class="chx-app pch-setup" data-setup<?= $profile ? ' hidden' : '' ?>>
    <h2><?= e(t('Choose a chat nickname')) ?></h2>
    <p class="muted small"><?= e(t('This is the only name people see. You can change it later.')) ?></p>
    <label class="crm-nick"><span class="chx-lab"><?= e(t('Your chat nickname')) ?></span><input type="text" maxlength="20" autocomplete="nickname" placeholder="<?= e(t('e.g. MoonRider')) ?>" data-nick></label>
    <label class="chx-adult"><input type="checkbox" data-adult><span class="chx-box" aria-hidden="true"></span><span><?= e(t('I’m 18 or older and I agree to the chat rules.')) ?> <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Read the rules')) ?></a></span></label>
    <button type="button" class="btn coral chx-go" data-savenick><span><?= e(t('Continue')) ?></span> <span aria-hidden="true">→</span></button>
    <p class="chx-note" data-note role="status"></p>
  </div>

  <div class="pch-grid" data-main<?= $profile ? '' : ' hidden' ?>>
    <aside class="pch-side">
      <div class="chx-app pch-me">
        <span class="cm-av lg" data-myav aria-hidden="true"></span>
        <div class="pch-meinfo"><span class="small muted"><?= e(t('Your chat nickname')) ?></span><b data-mynick><?= e($profile['nick'] ?? '') ?></b></div>
        <button type="button" class="cm-a" data-editnick><?= e(t('Change')) ?></button>
        <form class="pch-nickform" data-nickform hidden><input type="text" maxlength="20" data-nick2 aria-label="<?= e(t('Your chat nickname')) ?>"><button class="btn coral sm" type="submit"><?= e(t('Save')) ?></button></form>
        <div class="pch-link">
          <span class="chx-lab"><?= e(t('Your message link')) ?></span>
          <p class="small muted"><?= e(t('Anyone with this link can send you a private message. Make a new one to stop the old link working.')) ?></p>
          <div class="pch-copy"><input type="text" readonly data-mylink value="<?= $profile ? e(url('/chat/u/' . $profile['link'])) : '' ?>" aria-label="<?= e(t('Your message link')) ?>"><button type="button" class="btn sm" data-copy="[data-mylink]"><?= e(t('Copy')) ?></button></div>
          <button type="button" class="cm-a" data-relink><?= e(t('Make a new link')) ?></button>
        </div>
      </div>
      <div class="chx-app pch-new">
        <h2><?= e(t('New group')) ?></h2>
        <form data-newgroup>
          <label class="crm-nick"><span class="chx-lab"><?= e(t('Group name')) ?></span><input type="text" maxlength="40" placeholder="<?= e(t('e.g. Family, Team Alpha')) ?>" data-gname required></label>
          <div class="pch-emoji" role="radiogroup" aria-label="<?= e(t('Group icon')) ?>"><?php foreach ($emojis as $i => $em): ?><label><input type="radio" name="gemoji" value="<?= e($em) ?>"<?= $i ? '' : ' checked' ?>><span><?= $em ?></span></label><?php endforeach; ?></div>
          <button type="submit" class="btn coral"><?= e(t('Create group')) ?></button>
          <p class="chx-note" data-gnote role="status"></p>
        </form>
      </div>
    </aside>
    <div class="chx-app pch-list">
      <h2><?= e(t('Chats')) ?></h2>
      <ul data-pclist aria-live="polite"></ul>
      <div class="pch-empty" data-empty hidden>
        <span aria-hidden="true">💬</span>
        <p><b><?= e(t('No chats yet')) ?></b><br><span class="muted small"><?= e(t('Create a group and share its invite link, or share your message link so people can write to you.')) ?></span></p>
      </div>
    </div>
  </div>
  <p class="small muted chx-legal"><?= e(t('Private messages pass through our server so people get them even when they are offline, and each one is deleted 24 hours after it was sent. If you report a message, it and a few around it are kept until the report is reviewed.')) ?> <a href="<?= e(lurl('/privacy')) ?>#chat-privacy"><?= e(t('Privacy')) ?></a> · <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Chat rules')) ?></a></p>
</div>
</section>
