<?php [$rTitle, $rEmoji, $rDesc] = $room; ?>
<section class="page chx crm" data-room="<?= e($slug) ?>">
<div class="wrap">
  <div class="chx-app crm-app">
    <div class="chx-start crm-join" data-join>
      <span class="crm-bigemoji" aria-hidden="true"><?= $rEmoji ?></span>
      <span class="chx-online"><span class="rt-dot on" aria-hidden="true"></span> <span><?= e(t('Public chatroom')) ?></span></span>
      <h1><?= e(t($rTitle)) ?></h1>
      <p class="muted chx-sub"><?= e(t($rDesc)) ?> <?= e(t('Messages disappear after 10 minutes.')) ?></p>
      <label class="crm-nick"><span class="chx-lab"><?= e(t('Your nickname')) ?></span><input type="text" maxlength="20" autocomplete="nickname" placeholder="<?= e(t('e.g. MoonRider')) ?>" data-nick></label>
      <label class="chx-adult"><input type="checkbox" data-adult><span class="chx-box" aria-hidden="true"></span><span><?= e(t('I’m 18 or older and I agree to the chat rules.')) ?> <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Read the rules')) ?></a></span></label>
      <label class="cm-hp" aria-hidden="true">Website <input type="text" tabindex="-1" autocomplete="off" data-hp></label>
      <button type="button" class="btn coral chx-go" data-go disabled><span><?= e(t('Join the room')) ?></span> <span aria-hidden="true">→</span></button>
      <p class="chx-note" data-note role="status"></p>
      <a class="crm-back" href="<?= e(lurl('/chat/rooms')) ?>">← <?= e(t('All rooms')) ?></a>
    </div>

    <div class="chx-chat crm-chat" data-roomui hidden>
      <header class="chx-bar">
        <a class="chx-ic" href="<?= e(lurl('/chat/rooms')) ?>" aria-label="<?= e(t('All rooms')) ?>">←</a>
        <span class="crm-emoji sm" aria-hidden="true"><?= $rEmoji ?></span>
        <div class="chx-who"><b><?= e(t($rTitle)) ?></b><span class="small muted"><span data-count>0</span> <?= e(t('here now')) ?> · <?= e(t('you are')) ?> <b data-myname></b></span></div>
        <button type="button" class="chx-ic" data-peoplebtn aria-expanded="false" aria-label="<?= e(t('People in this room')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></svg></button>
        <button type="button" class="chx-ic" data-leave aria-label="<?= e(t('Leave the room')) ?>">✕</button>
      </header>
      <div class="crm-body">
        <ol class="chx-log" data-log aria-live="polite" aria-label="<?= e(t('Messages')) ?>"></ol>
        <aside class="crm-people" data-people hidden><h2><?= e(t('Here now')) ?></h2><ul data-plist></ul></aside>
      </div>
      <div class="chx-typing" data-typing hidden><span></span><span></span><span></span> <em data-typingtext></em></div>
      <ul class="crm-mention" data-mlist hidden role="listbox"></ul>
      <div class="chx-panel" data-emoji hidden></div>
      <div class="chx-panel chx-stk" data-stickers hidden></div>
      <div class="chx-comp">
        <div class="chx-field">
          <button type="button" class="chx-ic" data-emojibtn aria-label="<?= e(t('Emoji')) ?>" aria-expanded="false">😊</button>
          <button type="button" class="chx-ic" data-stkbtn aria-label="<?= e(t('Aggie stickers')) ?>" aria-expanded="false"><svg width="22" height="22" viewBox="-140 -140 280 280" aria-hidden="true"><circle r="125" fill="#FF6A3D"/><ellipse cx="-46" cy="-28" rx="28" ry="33" fill="#fff"/><ellipse cx="46" cy="-28" rx="28" ry="33" fill="#fff"/><circle cx="-40" cy="-22" r="14" fill="#16151d"/><circle cx="52" cy="-22" r="14" fill="#16151d"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/></svg></button>
          <label class="sr-only" for="crm-in"><?= e(t('Message')) ?></label>
          <textarea id="crm-in" rows="1" maxlength="500" placeholder="<?= e(t('Message everyone · type @ to mention')) ?>" data-input></textarea>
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
    </div>
  </div>
  <p class="small muted chx-legal"><?= e(t('Room messages pass through our server and each one is deleted 10 minutes after it was sent. Contact details are hidden with ***, rude words are blocked, and anyone can report a message.')) ?> <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Chat rules')) ?></a></p>
</div>
</section>
