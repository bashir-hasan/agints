<?php
$aggie = '<svg viewBox="-140 -140 280 280" aria-hidden="true"><circle r="125" fill="#FF6A3D"/><ellipse cx="-46" cy="-28" rx="28" ry="33" fill="#fff"/><ellipse cx="46" cy="-28" rx="28" ry="33" fill="#fff"/><circle cx="-40" cy="-22" r="14" fill="#16151d"/><circle cx="52" cy="-22" r="14" fill="#16151d"/><path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/></svg>';
$g = $group ?? null; $p = $person ?? null;
?>
<section class="page chx pcg"<?php if (in_array($mode, ['join', 'dm'], true)): ?> data-pcgate="<?= e($mode) ?>" data-token="<?= e($token) ?>" data-csrf="<?= e(csrf()) ?>" data-hasprofile="<?= !empty($profile) ? '1' : '0' ?>"<?php endif; ?>>
<div class="wrap">
  <div class="chx-app pcg-card">
    <?php if ($g): ?>
      <span class="crm-bigemoji" aria-hidden="true"><?= e($g['emoji'] ?: '💬') ?></span>
      <span class="chx-online"><span aria-hidden="true">🔒</span> <span><?= e(t('Private group')) ?></span></span>
      <h1><?= e($g['title']) ?></h1>
      <p class="muted chx-sub"><?= e(t('You were invited to this group.')) ?> <?= e(t('{n} people', ['n' => (int)$g['n']])) ?></p>
    <?php elseif ($p): ?>
      <span class="pcg-av" style="--h:<?= abs(crc32($p['nick'])) % 360 ?>" aria-hidden="true"><?= e(mb_strtoupper(mb_substr($p['nick'], 0, 1))) ?></span>
      <span class="chx-online"><span aria-hidden="true">🔒</span> <span><?= e(t('Private chat')) ?></span></span>
      <h1><?= e($p['nick']) ?></h1>
      <p class="muted chx-sub"><?= e(t('Send a private message. Only the two of you can see it.')) ?></p>
    <?php else: ?>
      <span class="pcg-aggie"><?= $aggie ?></span>
      <h1><?= e(t('Private chats and groups')) ?></h1>
      <p class="muted chx-sub"><?= e(t('Make a group for friends, family or your team and share the invite link, or send someone a private message. Messages disappear after 24 hours.')) ?></p>
    <?php endif; ?>

    <?php if ($mode === 'login'): ?>
      <p class="pcg-why"><?= e(t('Private chats need a free Agints account, so people can find their chats again and nobody can pretend to be someone else.')) ?></p>
      <div class="pcg-btns"><a class="btn coral" href="<?= e(lurl('/signup')) ?>"><?= e(t('Create a free account')) ?></a><a class="btn ghost" href="<?= e(lurl('/login')) ?>"><?= e(t('Log in')) ?></a></div>
      <p class="small muted"><?= e(t('Only your chat nickname is shown, never your name or email.')) ?></p>
    <?php elseif ($mode === 'demo'): ?>
      <p class="pcg-why"><?= e(t('Private chats are turned off in the demo account. Create a free account to try them.')) ?></p>
    <?php elseif ($mode === 'self'): ?>
      <p class="pcg-why"><?= e(t('This is your own link. Share it with people you want to hear from.')) ?></p>
      <div class="pcg-btns"><a class="btn coral" href="<?= e(lurl('/chat/me')) ?>"><?= e(t('Open my chats')) ?></a></div>
    <?php else: ?>
      <div class="pcg-setup" data-setup<?= !empty($profile) ? ' hidden' : '' ?>>
        <label class="crm-nick"><span class="chx-lab"><?= e(t('Your chat nickname')) ?></span><input type="text" maxlength="20" autocomplete="nickname" placeholder="<?= e(t('e.g. MoonRider')) ?>" data-nick></label>
        <label class="chx-adult"><input type="checkbox" data-adult><span class="chx-box" aria-hidden="true"></span><span><?= e(t('I’m 18 or older and I agree to the chat rules.')) ?> <a href="<?= e(lurl('/terms')) ?>#chat"><?= e(t('Read the rules')) ?></a></span></label>
      </div>
      <button type="button" class="btn coral chx-go" data-gatego><span><?= e($mode === 'join' ? t('Join the group') : t('Send a message')) ?></span> <span aria-hidden="true">→</span></button>
      <p class="chx-note" data-note role="status"></p>
    <?php endif; ?>
    <a class="crm-back" href="<?= e(lurl('/chat')) ?>">← <?= e(t('Talk to a stranger')) ?></a>
  </div>
</div>
</section>
