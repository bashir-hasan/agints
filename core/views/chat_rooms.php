<section class="page chx">
<div class="wrap">
  <header class="crm-head">
    <a class="crm-back" href="<?= e(lurl('/chat')) ?>">← <?= e(t('Talk to one stranger instead')) ?></a>
    <h1>Public <em>chatrooms.</em></h1>
    <p class="muted">Pick a topic and talk with everyone in it. No signup, adults only. Messages disappear after 10 minutes and nothing older is kept.</p>
  </header>
  <div class="crm-grid">
    <?php $i = 0; foreach ($rooms as $slug => [$rTitle, $emoji, $rDesc]): $n = $counts[$slug] ?? 0; ?>
      <a class="crm-card" href="<?= e(lurl('/chat/r/' . $slug)) ?>" style="--i:<?= $i++ ?>">
        <span class="crm-emoji" aria-hidden="true"><?= $emoji ?></span>
        <span class="crm-t"><b><?= e(t($rTitle)) ?></b><span><?= e(t($rDesc)) ?></span></span>
        <span class="crm-n<?= $n ? ' on' : '' ?>"><span class="rt-dot<?= $n ? ' on' : '' ?>" aria-hidden="true"></span> <?= $n ?> <span><?= e(t('here now')) ?></span></span>
      </a>
    <?php endforeach; ?>
  </div>
  <div class="crm-more"><a class="chx-rooms pc" href="<?= e(lurl('/chat/me')) ?>"><span aria-hidden="true">🔒</span><span><b><?= e(t('Private chats and groups')) ?></b><span class="small muted"><?= e(t('Make a group with an invite link or message people you know. Free account needed.')) ?></span></span><em aria-hidden="true">→</em></a></div>
  <p class="small muted chx-legal"><?= e(t('Be kind. Contact details are hidden with ***, rude words are blocked, and anyone can report a message.')) ?> <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Chat rules')) ?></a></p>
</div>
</section>
