<?php $SUG = ['music', 'movies', 'football', 'cricket', 'gaming', 'tech', 'study', 'books', 'travel', 'anime', 'coding', 'food']; ?>
<section class="page chx" data-chat>
<div class="wrap">
  <div class="chx-app" data-app>
    <!-- start screen -->
    <div class="chx-start" data-start>
      <svg class="chx-aggie" viewBox="-180 -180 360 340" aria-hidden="true"><g class="ca-wave"><path d="M110 20 L165 -40" stroke="#E0451D" stroke-width="22" stroke-linecap="round"/><circle cx="165" cy="-40" r="19" fill="#FFD3C2"/></g><circle r="135" fill="#FFF3EC"/><circle r="125" fill="#FF6A3D"/><g class="ca-blink"><ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/><circle cx="-40" cy="-22" r="15" fill="#16151d"/><circle cx="52" cy="-22" r="15" fill="#16151d"/></g><ellipse cx="-86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".6"/><ellipse cx="86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".6"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/><g class="ca-bub"><rect x="70" y="-175" width="120" height="70" rx="26" fill="#fff" stroke="#16151d" stroke-width="6"/><circle cx="105" cy="-140" r="8" fill="#16151d"/><circle cx="130" cy="-140" r="8" fill="#16151d"/><circle cx="155" cy="-140" r="8" fill="#16151d"/></g></svg>
      <span class="chx-online"><span class="rt-dot on" aria-hidden="true"></span> <b data-online data-chat-online>–</b> <span>people chatting now</span></span>
      <h1>Two <em>Strangers.</em></h1>
      <p class="small muted" style="margin:-6px 0 0">Talk to a stranger</p>
      <p class="muted chx-sub"><?= e(t('Text, voice calls, voice messages and photos with one random person anywhere in the world. No signup, any language. Everything goes straight between your browsers and is never saved.')) ?></p>

      <label class="cm-hp" aria-hidden="true">Website <input type="text" tabindex="-1" autocomplete="off" data-hp></label>
      <fieldset class="chx-scope">
        <legend><?= e(t('Who do you want to meet?')) ?></legend>
        <label><input type="radio" name="chx-scope" value="" data-scope checked><span><span class="chx-globe" aria-hidden="true">🌍</span><span><b><?= e(t('Worldwide')) ?></b><span class="small muted"><?= e(t('Anyone, any country')) ?></span></span></span></label>
        <label><input type="radio" name="chx-scope" value="BD" data-scope><span><img src="/assets/vendor/flags/bd.svg" width="30" height="30" alt=""><span><b><?= e(t('Bangladesh')) ?></b><span class="small muted"><?= e(t('Only people in Bangladesh')) ?></span></span></span></label>
      </fieldset>
      <p class="small muted chx-mycc" data-mycc hidden><img width="18" height="18" alt=""> <span><?= e(t('Strangers see your country’s flag, and you see theirs.')) ?></span></p>
      <label class="chx-hide chx-callsw"><input type="checkbox" data-callsok checked><span class="rx-sw" aria-hidden="true"><i></i></span><span><b><?= e(t('Allow voice calls')) ?></b> <span class="small muted"><?= e(t('Turn off so nobody can call you. You can change it during a chat.')) ?></span></span></label>
      <div class="chx-human" data-human hidden></div>
      <button type="button" class="btn coral chx-go" data-go disabled><span>Start chatting</span> <span aria-hidden="true">→</span></button>
      <label class="chx-adult"><input type="checkbox" data-adult><span class="chx-box" aria-hidden="true"></span><span><?= e(t('I’m 18 or older and I agree to the chat rules.')) ?> <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Read the rules')) ?></a></span></label>
      <p class="chx-note" data-note role="status"></p>
      <details class="chx-more" data-tagsbox>
        <summary><span aria-hidden="true">🎯</span> <span><?= e(t('Match by interests')) ?> <span class="muted small"><?= e(t('(optional)')) ?></span></span></summary>
      <div class="chx-tags">
        <label for="chx-tag" class="chx-lab"><?= e(t('Your interests')) ?> <span class="muted"><?= e(t('(optional, up to 5)')) ?></span></label>
        <div class="chx-tagbox" data-tagbox><span data-tags></span><input id="chx-tag" type="text" maxlength="24" placeholder="Type and press Enter" autocomplete="off" data-taginput></div>
        <div class="chx-sug" data-sug><?php foreach ($SUG as $s): ?><button type="button" data-addtag="<?= e($s) ?>">+ <?= e(t(ucfirst($s))) ?></button><?php endforeach; ?></div>
        <p class="small muted">We match you with someone who shares an interest first, then someone who uses the site in your language, then anyone.</p>
      </div>

      </details>
      <section class="chx-feats" aria-labelledby="chx-feats-h">
        <h2 id="chx-feats-h"><?= e(t('Everything you can do')) ?></h2>
        <ul>
          <li><span class="cf-ic" aria-hidden="true">💬</span><span><b><?= e(t('Text chat')) ?></b><span class="small muted"><?= e(t('Emoji, Aggie stickers, typing dots and “Seen”.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">📞</span><span><b><?= e(t('Voice calls')) ?></b><span class="small muted"><?= e(t('Talk out loud, with a voice changer: deeper, higher or robot.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">🎤</span><span><b><?= e(t('Voice messages')) ?></b><span class="small muted"><?= e(t('Record up to 3 minutes and send.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">📷</span><span><b><?= e(t('Photos')) ?></b><span class="small muted"><?= e(t('Up to 10 MB. Arrive blurred, can be view-once and protected from saving.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">↩️</span><span><b><?= e(t('Replies and reactions')) ?></b><span class="small muted"><?= e(t('Quote any message or react with 👍 ❤️ 😂 😮 😢 😡.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">🗑️</span><span><b><?= e(t('Unsend')) ?></b><span class="small muted"><?= e(t('Take a message back within 10 minutes, or delete it just for you.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">🎯</span><span><b><?= e(t('Smart matching')) ?></b><span class="small muted"><?= e(t('Shared interests first, then your language, then anyone.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">🔒</span><span><b><?= e(t('Private by design')) ?></b><span class="small muted"><?= e(t('Browser to browser, nothing saved, no signup.')) ?></span></span></li>
          <li><span class="cf-ic" aria-hidden="true">🛡️</span><span><b><?= e(t('Safety tools')) ?></b><span class="small muted"><?= e(t('Report, block, call block and photo controls.')) ?></span></span></li>
        </ul>
      </section>
      <h2 class="chx-rules-h"><?= e(t('Chat rules')) ?></h2>
      <ul class="chx-rules">
        <li><span aria-hidden="true">💬</span> <span>Be kind. No sexual messages, hate or bullying.</span></li>
        <li><span aria-hidden="true">🔒</span> <span>Phone numbers, links, emails and social media are hidden with ***.</span></li>
        <li><span aria-hidden="true">🚫</span> <span><?= e(t('Never send money, think twice before sharing a photo, and never meet a stranger alone. Photos from strangers arrive blurred until you tap them.')) ?></span></li>
        <li><span aria-hidden="true">🌐</span> <span><?= e(t('Chats go straight between your two browsers, so the stranger can see your network address (a rough location), like on any video or voice call.')) ?></span></li>
        <li><span aria-hidden="true">🔞</span> <span>Adults only. If someone says they are under 18, the chat ends.</span></li>
      </ul>
      <a class="chx-rooms" href="<?= e(lurl('/chat/rooms')) ?>"><span aria-hidden="true">🏠</span><span><b><?= e(t('Or join a public chatroom')) ?></b><span class="small muted"><?= e(t('Talk with everyone by topic: General, Bangladesh, Tech, Music and more.')) ?></span></span><em aria-hidden="true">→</em></a>
      <a class="chx-rooms pc" href="<?= e(lurl('/chat/me')) ?>"><span aria-hidden="true">🔒</span><span><b><?= e(t('Private chats and groups')) ?></b><span class="small muted"><?= e(t('Make a group with an invite link or message people you know. Free account needed.')) ?></span></span><em aria-hidden="true">→</em></a>
      <div class="chx-badges"><span>✓ <?= e(t('No signup')) ?></span><span>✓ <?= e(t('Browser to browser')) ?></span><span>✓ <?= e(t('Nothing saved')) ?></span></div>
    </div>

    <!-- chat screen -->
    <div class="chx-chat" data-chatui hidden>
      <header class="chx-bar">
        <button type="button" class="chx-ic chx-back" data-back aria-label="<?= e(t('Leave the chat')) ?>">←</button>
        <span class="chx-st" data-dot aria-hidden="true"></span>
        <img class="chx-flag" data-flag width="34" height="34" alt="" hidden>
        <div class="chx-who"><b data-status>Looking for someone…</b><span class="small muted"><span class="chx-mode" data-mode></span> <span data-common></span></span></div>
        <span class="chx-onl" title="<?= e(t('People in Two Strangers right now')) ?>"><span class="lv-dot" aria-hidden="true"></span><b data-chat-online>–</b> <span class="chx-onl-l"><?= e(t('online')) ?></span></span>
        <button type="button" class="chx-ic chx-callbtn" data-callbtn hidden aria-label="<?= e(t('Start a voice call')) ?>" title="<?= e(t('Start a voice call')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></button>
        <div class="chx-menu">
          <button type="button" class="chx-ic" data-menubtn aria-haspopup="true" aria-expanded="false" aria-label="Chat menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>
          <div class="chx-pop" data-menu hidden role="menu">
            <button type="button" role="menuitem" data-act="report"><span aria-hidden="true">🚩</span> <?= e(t('Report stranger')) ?></button>
            <button type="button" role="menuitem" data-act="block"><span aria-hidden="true">⛔</span> <?= e(t('Block')) ?></button>
            <button type="button" role="menuitem" data-act="photos"><span aria-hidden="true">📷</span> <span data-photolabel><?= e(t('Photos: on')) ?></span></button>
            <button type="button" role="menuitem" data-act="callblock"><span aria-hidden="true">📵</span> <span data-callblocklabel><?= e(t('Block calls from this stranger')) ?></span></button>
            <button type="button" role="menuitem" data-act="calls"><span aria-hidden="true">📞</span> <span data-callslabel><?= e(t('Voice calls: on')) ?></span></button>
            <button type="button" role="menuitem" data-act="end"><span aria-hidden="true">✕</span> <?= e(t('End chat')) ?></button>
            <button type="button" role="menuitem" data-act="sound"><span aria-hidden="true">🔔</span> <span data-soundlabel><?= e(t('Sound off')) ?></span></button>
          </div>
        </div>
      </header>
      <div class="chx-call" data-callbar hidden role="region" aria-label="<?= e(t('Voice call')) ?>">
        <span class="chx-callav" data-callav aria-hidden="true"><svg viewBox="-140 -140 280 280"><circle r="125" fill="#FF6A3D"/><ellipse cx="-46" cy="-28" rx="28" ry="33" fill="#fff"/><ellipse cx="46" cy="-28" rx="28" ry="33" fill="#fff"/><circle cx="-40" cy="-22" r="14" fill="#16151d"/><circle cx="52" cy="-22" r="14" fill="#16151d"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/></svg></span>
        <div class="chx-callinfo"><b data-calltitle></b><span class="small" data-callsub></span></div>
        <div class="chx-callbtns" data-callask hidden>
          <button type="button" class="chx-cb no" data-calldecline aria-label="<?= e(t('Decline')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span><?= e(t('Decline')) ?></span></button>
          <button type="button" class="chx-cb yes" data-callaccept aria-label="<?= e(t('Accept')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6a1 1 0 0 0-1 .2l-2.2 2.2a15 15 0 0 1-6.6-6.6l2.2-2.2a1 1 0 0 0 .3-1A11 11 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z"/></svg><span><?= e(t('Accept')) ?></span></button>
        </div>
        <div class="chx-callbtns" data-callon hidden>
          <select class="chx-voice" data-voice aria-label="<?= e(t('Disguise my voice')) ?>">
            <option value="off"><?= e(t('My voice')) ?></option><option value="deep">🎭 <?= e(t('Deeper')) ?></option><option value="high">🎭 <?= e(t('Higher')) ?></option><option value="robot">🤖 <?= e(t('Robot')) ?></option>
          </select>
          <button type="button" class="chx-cb mute" data-callmute aria-pressed="false" aria-label="<?= e(t('Mute')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path class="cb-slash" d="M4 4l16 16"/></svg></button>
          <button type="button" class="chx-cb no" data-callend aria-label="<?= e(t('Hang up')) ?>"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="transform:rotate(135deg)"><path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6a1 1 0 0 0-1 .2l-2.2 2.2a15 15 0 0 1-6.6-6.6l2.2-2.2a1 1 0 0 0 .3-1A11 11 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z"/></svg></button>
        </div>
        <button type="button" class="chx-cb no" data-callcancel hidden aria-label="<?= e(t('Cancel call')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <audio data-remote autoplay playsinline></audio>
      </div>
      <ol class="chx-log" data-log aria-live="polite" aria-label="Messages"></ol>
      <div class="chx-typing" data-typing hidden><span></span><span></span><span></span> <em>Stranger is typing…</em></div>
      <div class="chx-panel" data-emoji hidden></div>
      <div class="chx-panel chx-stk" data-stickers hidden></div>
      <div class="chx-comp">
        <button type="button" class="chx-next" data-next><span data-nextlabel>Next</span><kbd>Esc</kbd></button>
        <div class="chx-field">
          <button type="button" class="chx-ic" data-emojibtn aria-label="Emoji" aria-expanded="false">😊</button>
          <button type="button" class="chx-ic" data-stkbtn aria-label="Aggie stickers" aria-expanded="false"><svg width="22" height="22" viewBox="-140 -140 280 280" aria-hidden="true"><circle r="125" fill="#FF6A3D"/><ellipse cx="-46" cy="-28" rx="28" ry="33" fill="#fff"/><ellipse cx="46" cy="-28" rx="28" ry="33" fill="#fff"/><circle cx="-40" cy="-22" r="14" fill="#16151d"/><circle cx="52" cy="-22" r="14" fill="#16151d"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/></svg></button>
          <button type="button" class="chx-ic chx-photo" data-photobtn aria-label="<?= e(t('Send a photo')) ?>" title="<?= e(t('Send a photo (up to 10 MB)')) ?>"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 8"/></svg></button>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-photoin hidden>
          <label class="sr-only" for="chx-in">Message</label>
          <textarea id="chx-in" rows="1" maxlength="1000" placeholder="Type a message" data-input disabled></textarea>
          <div class="chx-rec" data-recbar hidden><span class="chx-recdot" aria-hidden="true"></span><span data-rectime>0:00</span><span class="small muted"><?= e(t('Recording… up to 3 min')) ?></span><button type="button" class="chx-ic" data-reccancel aria-label="<?= e(t('Cancel recording')) ?>">✕</button><button type="button" class="chx-send chx-recsend" data-recsend aria-label="<?= e(t('Send voice message')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
          <button type="button" class="chx-send chx-mic" data-micbtn aria-label="<?= e(t('Record a voice message')) ?>" title="<?= e(t('Record a voice message (up to 3 min)')) ?>"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
          <button type="button" class="chx-send" data-send aria-label="Send" disabled><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </div>
      </div>
      <dialog class="chx-dlg chx-photodlg" data-photodlg>
        <form method="dialog">
          <h2><?= e(t('Send this photo?')) ?></h2>
          <img alt="<?= e(t('Photo to send')) ?>">
          <p class="small muted"><span data-photosize></span> · <?= e(t('Hidden details like the place it was taken are removed.')) ?></p>
          <label class="chx-hide"><input type="checkbox" data-once><span class="rx-sw" aria-hidden="true"><i></i></span><span><b><?= e(t('View once')) ?></b> <span class="small muted"><?= e(t('The stranger can open it one time, then it’s gone. They could still take a screenshot.')) ?></span></span></label>
          <label class="chx-hide"><input type="checkbox" data-protect checked><span class="rx-sw" aria-hidden="true"><i></i></span><span><b><?= e(t('Protect from saving')) ?></b> <span class="small muted"><?= e(t('Blocks saving and copying, adds a faint watermark, hides it when they switch apps and tells you if they press a screenshot key. No website can fully stop screenshots or a second camera.')) ?></span></span></label>
          <div class="chx-dlgbar"><button type="button" class="btn ghost" data-photocancel><?= e(t('Cancel')) ?></button><button type="submit" class="btn coral" value="send"><?= e(t('Send')) ?></button></div>
        </form>
      </dialog>
      <dialog class="chx-dlg" data-report>
        <form method="dialog" data-repform>
          <h2>Report this stranger</h2>
          <p class="small muted">Your browser sends us its copy of the last 50 messages so a person can review them. The chat ends and you won’t be matched with them again today.</p>
          <div class="chx-reasons" data-reasons></div>
          <label class="field"><span><?= e(t('Anything else?')) ?> <span class="muted"><?= e(t('(optional)')) ?></span></span><textarea rows="2" maxlength="500" data-repnote></textarea></label>
          <div class="chx-dlgbar"><button type="button" class="btn ghost" data-repcancel>Cancel</button><button type="submit" class="btn coral" value="send">Send report</button></div>
        </form>
      </dialog>
    </div>
  </div>
  <p class="small muted chx-legal"><?= e(t('Messages only travel directly between the two browsers, encrypted, and never pass through our server or get saved. If you report someone, your browser sends us its copy of the last 50 messages for a person to review.')) ?> <?= e(t('Voice calls start only when both of you accept, go straight between the two browsers and are never recorded.')) ?> <?= e(t('Photos and voice messages also go straight to the other browser and disappear when the chat ends.')) ?> <a href="<?= e(lurl('/privacy')) ?>#chat-privacy"><?= e(t('Privacy')) ?></a> · <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Chat rules')) ?></a>. <?= e(t('If someone is in danger, call your local emergency number.')) ?> <a href="https://findahelpline.com" rel="noopener"><?= e(t('Find a free helpline')) ?></a>.</p>
</div>
</section>
