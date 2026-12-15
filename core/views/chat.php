<?php $SUG = ['music', 'movies', 'football', 'cricket', 'gaming', 'tech', 'study', 'books', 'travel', 'anime', 'coding', 'food']; ?>
<section class="page chx" data-chat>
<div class="wrap">
  <div class="chx-app" data-app>
    <!-- start screen -->
    <div class="chx-start" data-start>
      <svg class="chx-aggie" viewBox="-180 -180 360 340" aria-hidden="true"><g class="ca-wave"><path d="M110 20 L165 -40" stroke="#E0451D" stroke-width="22" stroke-linecap="round"/><circle cx="165" cy="-40" r="19" fill="#FFD3C2"/></g><circle r="135" fill="#FFF3EC"/><circle r="125" fill="#FF6A3D"/><g class="ca-blink"><ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/><circle cx="-40" cy="-22" r="15" fill="#16151d"/><circle cx="52" cy="-22" r="15" fill="#16151d"/></g><ellipse cx="-86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".6"/><ellipse cx="86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".6"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/><g class="ca-bub"><rect x="70" y="-175" width="120" height="70" rx="26" fill="#fff" stroke="#16151d" stroke-width="6"/><circle cx="105" cy="-140" r="8" fill="#16151d"/><circle cx="130" cy="-140" r="8" fill="#16151d"/><circle cx="155" cy="-140" r="8" fill="#16151d"/></g></svg>
      <span class="chx-online"><span class="rt-dot on" aria-hidden="true"></span> <b data-online>–</b> <span>people chatting now</span></span>
      <h1>Talk to a <em>stranger.</em></h1>
      <p class="muted chx-sub">One random person, anywhere in the world. Text only, no signup, any language. Messages go straight between your browsers and are never saved.</p>

      <div class="chx-tags">
        <label for="chx-tag" class="chx-lab"><?= e(t('Your interests')) ?> <span class="muted"><?= e(t('(optional, up to 5)')) ?></span></label>
        <div class="chx-tagbox" data-tagbox><span data-tags></span><input id="chx-tag" type="text" maxlength="24" placeholder="Type and press Enter" autocomplete="off" data-taginput></div>
        <div class="chx-sug" data-sug><?php foreach ($SUG as $s): ?><button type="button" data-addtag="<?= e($s) ?>">+ <?= e(t(ucfirst($s))) ?></button><?php endforeach; ?></div>
        <p class="small muted">We match you with someone who shares an interest first, then someone who uses the site in your language, then anyone.</p>
      </div>

      <ul class="chx-rules">
        <li><span aria-hidden="true">💬</span> <span>Be kind. No sexual messages, hate or bullying.</span></li>
        <li><span aria-hidden="true">🔒</span> <span>Phone numbers, links, emails and social media are hidden with ***.</span></li>
        <li><span aria-hidden="true">🚫</span> <span>Never send money or photos, and never meet a stranger alone.</span></li>
        <li><span aria-hidden="true">🔞</span> <span>Adults only. If someone says they are under 18, the chat ends.</span></li>
      </ul>
      <label class="chx-hide"><input type="checkbox" data-hideip><span class="rx-sw" aria-hidden="true"><i></i></span><span><b>Hide my IP</b> <span class="small muted">Messages go straight from your browser to the stranger’s, which shows them your network address (a rough location). Turn this on to send them through our server instead: a bit slower, still never saved.</span></span></label>
      <label class="chx-adult"><input type="checkbox" data-adult><span class="chx-box" aria-hidden="true"></span><span><?= e(t('I’m 18 or older and I agree to the chat rules.')) ?> <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Read the rules')) ?></a></span></label>
      <label class="cm-hp" aria-hidden="true">Website <input type="text" tabindex="-1" autocomplete="off" data-hp></label>
      <button type="button" class="btn coral chx-go" data-go disabled><span>Start chatting</span> <span aria-hidden="true">→</span></button>
      <p class="chx-note" data-note role="status"></p>
      <a class="chx-rooms" href="<?= e(lurl('/chat/rooms')) ?>"><span aria-hidden="true">🏠</span><span><b><?= e(t('Or join a public chatroom')) ?></b><span class="small muted"><?= e(t('Talk with everyone by topic: General, Bangladesh, Tech, Music and more.')) ?></span></span><em aria-hidden="true">→</em></a>
      <div class="chx-badges"><span>✓ <?= e(t('No signup')) ?></span><span>✓ <?= e(t('Browser to browser')) ?></span><span>✓ <?= e(t('Nothing saved')) ?></span></div>
    </div>

    <!-- chat screen -->
    <div class="chx-chat" data-chatui hidden>
      <header class="chx-bar">
        <button type="button" class="chx-ic chx-back" data-back aria-label="<?= e(t('Leave the chat')) ?>">←</button>
        <span class="chx-st" data-dot aria-hidden="true"></span>
        <div class="chx-who"><b data-status>Looking for someone…</b><span class="small muted"><span class="chx-mode" data-mode></span> <span data-common></span></span></div>
        <div class="chx-menu">
          <button type="button" class="chx-ic" data-menubtn aria-haspopup="true" aria-expanded="false" aria-label="Chat menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>
          <div class="chx-pop" data-menu hidden role="menu">
            <button type="button" role="menuitem" data-act="report"><span aria-hidden="true">🚩</span> <?= e(t('Report stranger')) ?></button>
            <button type="button" role="menuitem" data-act="block"><span aria-hidden="true">⛔</span> <?= e(t('Block')) ?></button>
            <button type="button" role="menuitem" data-act="end"><span aria-hidden="true">✕</span> <?= e(t('End chat')) ?></button>
            <button type="button" role="menuitem" data-act="sound"><span aria-hidden="true">🔔</span> <span data-soundlabel><?= e(t('Sound off')) ?></span></button>
          </div>
        </div>
      </header>
      <ol class="chx-log" data-log aria-live="polite" aria-label="Messages"></ol>
      <div class="chx-typing" data-typing hidden><span></span><span></span><span></span> <em>Stranger is typing…</em></div>
      <div class="chx-panel" data-emoji hidden></div>
      <div class="chx-panel chx-stk" data-stickers hidden></div>
      <div class="chx-comp">
        <button type="button" class="chx-next" data-next><span data-nextlabel>Next</span><kbd>Esc</kbd></button>
        <div class="chx-field">
          <button type="button" class="chx-ic" data-emojibtn aria-label="Emoji" aria-expanded="false">😊</button>
          <button type="button" class="chx-ic" data-stkbtn aria-label="Aggie stickers" aria-expanded="false"><svg width="22" height="22" viewBox="-140 -140 280 280" aria-hidden="true"><circle r="125" fill="#FF6A3D"/><ellipse cx="-46" cy="-28" rx="28" ry="33" fill="#fff"/><ellipse cx="46" cy="-28" rx="28" ry="33" fill="#fff"/><circle cx="-40" cy="-22" r="14" fill="#16151d"/><circle cx="52" cy="-22" r="14" fill="#16151d"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/></svg></button>
          <label class="sr-only" for="chx-in">Message</label>
          <textarea id="chx-in" rows="1" maxlength="1000" placeholder="Type a message" data-input disabled></textarea>
          <button type="button" class="chx-send" data-send aria-label="Send" disabled><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </div>
      </div>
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
  <p class="small muted chx-legal">Messages travel directly between the two browsers, encrypted, and are never saved. If a direct path isn’t possible, or you hide your IP, they pass through our server and each one is deleted the moment it is delivered. If you report someone, your browser sends us its copy of the last 50 messages for a person to review. <a href="<?= e(lurl('/privacy')) ?>#chat-privacy"><?= e(t('Privacy')) ?></a> · <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Chat rules')) ?></a>. <?= e(t('If someone is in danger, call your local emergency number.')) ?> <a href="https://findahelpline.com" rel="noopener"><?= e(t('Find a free helpline')) ?></a>.</p>
</div>
</section>
