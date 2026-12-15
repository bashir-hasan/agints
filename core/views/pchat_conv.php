<?php $isGroup = $room['kind'] === 'group'; $owner = $room['role'] === 'owner'; ?>
<section class="page chx crm pcc" data-pcconv="<?= (int)$room['id'] ?>" data-kind="<?= e($room['kind']) ?>" data-csrf="<?= e(csrf()) ?>" data-me="<?= e($me['nick']) ?>">
<div class="wrap">
  <div class="chx-app crm-app">
    <div class="chx-chat crm-chat" data-roomui>
      <header class="chx-bar">
        <a class="chx-ic" href="<?= e(lurl('/chat/me')) ?>" aria-label="<?= e(t('Your chats')) ?>">←</a>
        <?php if ($isGroup): ?><span class="crm-emoji sm" aria-hidden="true" data-gemoji><?= e($room['emoji'] ?: '💬') ?></span><?php else: ?><span class="cm-av" data-dmav aria-hidden="true"></span><?php endif; ?>
        <div class="chx-who"><b data-title><?= e($title) ?></b><span class="small muted" data-sub><?= e($isGroup ? t('Private group') : t('Private chat')) ?></span></div>
        <?php if ($isGroup): ?><button type="button" class="chx-ic" data-peoplebtn aria-expanded="false" aria-label="<?= e(t('People in this group')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></svg></button><?php endif; ?>
        <div class="chx-menu">
          <button type="button" class="chx-ic" data-menubtn aria-haspopup="true" aria-expanded="false" aria-label="<?= e(t('Chat menu')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>
          <div class="chx-pop" data-menu hidden role="menu">
            <?php if ($isGroup): ?>
              <button type="button" role="menuitem" data-act="invite"><span aria-hidden="true">🔗</span> <?= e(t('Invite people')) ?></button>
              <button type="button" role="menuitem" data-act="rename" data-owneronly<?= $owner ? '' : ' hidden' ?>><span aria-hidden="true">✏️</span> <?= e(t('Rename group')) ?></button>
              <button type="button" role="menuitem" data-act="leave"><span aria-hidden="true">🚪</span> <?= e(t('Leave group')) ?></button>
              <button type="button" role="menuitem" data-act="delete" data-owneronly<?= $owner ? '' : ' hidden' ?>><span aria-hidden="true">🗑️</span> <?= e(t('Delete group')) ?></button>
            <?php else: ?>
              <button type="button" role="menuitem" data-act="block"><span aria-hidden="true">⛔</span> <span data-blocklabel><?= e(t('Block')) ?></span></button>
              <button type="button" role="menuitem" data-act="leave"><span aria-hidden="true">🗑️</span> <?= e(t('Delete this chat')) ?></button>
            <?php endif; ?>
          </div>
        </div>
      </header>
      <div class="crm-body">
        <ol class="chx-log" data-log aria-live="polite" aria-label="<?= e(t('Messages')) ?>"></ol>
        <?php if ($isGroup): ?>
        <aside class="crm-people" data-people hidden>
          <div class="pcc-inv" data-invbox hidden>
            <h2><?= e(t('Invite link')) ?></h2>
            <p class="small muted"><?= e(t('Anyone with this link can join. Make a new link to stop the old one working.')) ?></p>
            <div class="pch-copy"><input type="text" readonly data-invite aria-label="<?= e(t('Invite link')) ?>"><button type="button" class="btn sm" data-copy="[data-invite]"><?= e(t('Copy')) ?></button></div>
            <div class="pcc-invbtns"><button type="button" class="cm-a" data-share><?= e(t('Share')) ?></button><button type="button" class="cm-a" data-reinvite data-owneronly<?= $owner ? '' : ' hidden' ?>><?= e(t('Make a new link')) ?></button></div>
            <p class="small muted" data-invnote<?= $owner ? ' hidden' : '' ?>><?= e(t('Only the person who made the group can share the invite link. Ask them for it.')) ?></p>
          </div>
          <h2><?= e(t('People')) ?> <span class="muted" data-count></span></h2>
          <ul data-plist></ul>
        </aside>
        <?php endif; ?>
      </div>
      <p class="pcc-blocked" data-blocked hidden></p>
      <div class="chx-typing" data-typing hidden><span></span><span></span><span></span> <em data-typingtext></em></div>
      <ul class="crm-mention" data-mlist hidden role="listbox"></ul>
      <div class="chx-panel" data-emoji hidden></div>
      <div class="chx-panel chx-stk" data-stickers hidden></div>
      <div class="chx-comp" data-comp>
        <div class="chx-field">
          <button type="button" class="chx-ic" data-emojibtn aria-label="<?= e(t('Emoji')) ?>" aria-expanded="false">😊</button>
          <button type="button" class="chx-ic" data-stkbtn aria-label="<?= e(t('Aggie stickers')) ?>" aria-expanded="false"><svg width="22" height="22" viewBox="-140 -140 280 280" aria-hidden="true"><circle r="125" fill="#FF6A3D"/><ellipse cx="-46" cy="-28" rx="28" ry="33" fill="#fff"/><ellipse cx="46" cy="-28" rx="28" ry="33" fill="#fff"/><circle cx="-40" cy="-22" r="14" fill="#16151d"/><circle cx="52" cy="-22" r="14" fill="#16151d"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/></svg></button>
          <label class="sr-only" for="pcc-in"><?= e(t('Message')) ?></label>
          <textarea id="pcc-in" rows="1" maxlength="2000" placeholder="<?= e($isGroup ? t('Message the group · type @ to mention') : t('Write a message')) ?>" data-input></textarea>
          <button type="button" class="chx-send" data-send aria-label="<?= e(t('Send')) ?>" disabled><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </div>
      </div>
      <dialog class="chx-dlg" data-report>
        <form method="dialog" data-repform>
          <h2><?= e(t('Report this message')) ?></h2>
          <p class="small muted" data-repwho></p>
          <div class="chx-reasons" data-reasons></div>
          <div class="chx-dlgbar"><button type="button" class="btn ghost" data-repcancel><?= e(t('Cancel')) ?></button><button type="submit" class="btn coral" value="send"><?= e(t('Send report')) ?></button></div>
        </form>
      </dialog>
      <dialog class="chx-dlg" data-confirm>
        <form method="dialog">
          <h2 data-ctitle></h2>
          <p class="small muted" data-ctext></p>
          <div data-cextra></div>
          <div class="chx-dlgbar"><button type="button" class="btn ghost" data-cno><?= e(t('Cancel')) ?></button><button type="submit" class="btn coral" data-cyes></button></div>
        </form>
      </dialog>
    </div>
  </div>
  <p class="small muted chx-legal"><?= e(t('Messages disappear 24 hours after they are sent.')) ?> <a href="<?= e(lurl('/privacy')) ?>#chat-privacy"><?= e(t('Privacy')) ?></a> · <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Chat rules')) ?></a></p>
</div>
</section>
