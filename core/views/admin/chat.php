<?php
$ago = function (string $t): string { $d = time() - strtotime($t . ' UTC'); return $d < 60 ? 'just now' : ($d < 3600 ? floor($d / 60) . ' min ago' : ($d < 86400 ? floor($d / 3600) . ' h ago' : floor($d / 86400) . ' d ago')); };
?>
<div class="stack cmod">
  <div class="rise" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
    <div><span class="eyebrow2">Admin</span><h1 style="font-size:clamp(2rem,4vw,3rem);margin:6px 0 0">Stranger chat</h1></div>
    <form method="post" action="/admin/chat/action"><?= csrf_field() ?><input type="hidden" name="chat_on" value="<?= $on ? '0' : '1' ?>"><button class="btn sm <?= $on ? 'ghost' : 'coral' ?>"><?= $on ? 'Turn chat off' : 'Turn chat on' ?></button> <a class="btn sm ghost" href="/chat" target="_blank" rel="noopener">Open chat ↗</a></form>
  </div>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <div class="kpis">
    <div class="kpi"><span class="eyebrow2">Online now <span class="rt-dot on" aria-hidden="true"></span></span><div class="v"><?= (int)($stats['online'] ?? 0) ?></div><span class="small muted"><?= (int)($stats['waiting'] ?? 0) ?> waiting for a match</span></div>
    <div class="kpi"><span class="eyebrow2">Chats, 24 hours</span><div class="v"><?= (int)($stats['chats'] ?? 0) ?></div><span class="small muted">pairs matched</span></div>
    <div class="kpi"><span class="eyebrow2">Open reports</span><div class="v"><?= chat_report_count() ?></div><span class="small muted">need a look</span></div>
    <div class="kpi"><span class="eyebrow2">Active bans</span><div class="v"><?= (int)($stats['bans'] ?? 0) ?></div><span class="small muted">devices paused</span></div>
  </div>
  <div class="panel cmod-q">
    <div class="cmod-tabs"><a href="/admin/chat" class="<?= $tab === 'open' ? 'on' : '' ?>">Open reports</a><a href="/admin/chat?tab=done" class="<?= $tab === 'done' ? 'on' : '' ?>">Handled</a></div>
    <?php if (!$reports): ?><div class="cmod-empty"><span aria-hidden="true">🎉</span><b><?= $tab === 'open' ? 'No reports' : 'Nothing here' ?></b><span class="muted">Reported chats show up here with their last 50 messages.</span></div><?php endif; ?>
    <?php foreach ($reports as $r): $tx = json_decode((string)$r['transcript'], true) ?: []; ?>
      <div class="cmod-item chr-item">
        <div class="cmod-body">
          <div class="cmod-meta"><span class="cmod-tag cf-<?= $r['reason'] === 'minor' ? 'bad' : ($r['reason'] === 'sexual' ? 'bad' : 'spam') ?>"><?= e(CHAT_REASONS[$r['reason']] ?? $r['reason']) ?></span><span class="muted">Chat #<?= (int)$r['room'] ?> · <?= e($ago($r['created'])) ?><?= $r['status'] !== 'open' ? ' · ' . e($r['status']) : '' ?></span></div>
          <?php if ($r['note'] !== ''): ?><p class="cmod-text"><b>Reporter’s note:</b> <?= e($r['note']) ?></p><?php endif; ?>
          <details class="chr-tx"<?= $tab === 'open' ? ' open' : '' ?>><summary><?= count($tx) ?> saved messages</summary>
            <ol><?php foreach ($tx as $m): ?><li class="chr-<?= e($m['who']) ?>"><b><?= $m['who'] === 'reported' ? 'Reported person' : ($m['who'] === 'reporter' ? 'Reporter' : 'System') ?></b> <?= $m['kind'] === 'sticker' ? '<span class="muted">[sticker: ' . e($m['text']) . ']</span>' : nl2br(e($m['text'])) ?></li><?php endforeach; ?></ol>
          </details>
          <form method="post" action="/admin/chat/action" class="cmod-acts"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int)$r['id'] ?>"><input type="hidden" name="tab" value="<?= e($tab) ?>">
            <?php if ($r['status'] === 'open'): ?><button class="btn sm coral" name="do" value="ban1">Ban 1 day</button><button class="btn sm ghost" name="do" value="ban7">Ban 7 days</button><button class="btn sm ghost" name="do" value="ban30">Ban 30 days</button><button class="btn sm ghost" name="do" value="dismiss">Dismiss</button><?php endif; ?>
            <button class="btn sm ghost cmod-block" name="do" value="delete">Delete report</button>
          </form>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
  <p class="small muted">Bans apply to the person’s browser for the chosen time, and to their network for at most 30 minutes (many people share one network on mobile data). Saved messages are deleted when you delete a report.</p>
  <section class="card cturn" id="human">
    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">
      <div><span class="eyebrow2">Bot check before Start chatting (Cloudflare Turnstile)</span><h2 style="margin:4px 0 0;font-size:1.3rem"><?= $human['on'] ? '<span class="rt-dot on" aria-hidden="true"></span> On' : 'Off' ?></h2></div>
      <?php if ($human['on']): ?><form method="post" action="/admin/chat/action"><?= csrf_field() ?><button class="btn sm ghost" name="human" value="remove">Remove</button></form><?php endif; ?>
    </div>
    <p class="small muted">Visitors pass a Cloudflare check before a chat starts in Two Strangers. Most people only see a short tick. It is free.</p>
    <ol class="small muted" style="margin:0 0 12px;padding-left:20px"><li>Sign in at dash.cloudflare.com and open <b>Turnstile</b>, then <b>Add widget</b>.</li><li>Add the hostname <b><?= e((string)parse_url(base_url(), PHP_URL_HOST)) ?></b> and choose <b>Managed</b>.</li><li>Paste the <b>Site Key</b> and <b>Secret Key</b> here and press Save. We check the secret with Cloudflare first.</li></ol>
    <form method="post" action="/admin/chat/action" class="cturn-f"><?= csrf_field() ?>
      <label><span class="small">Site Key</span><input type="text" name="cf_ts_site" value="<?= e($human['site']) ?>" autocomplete="off" spellcheck="false" required></label>
      <label><span class="small">Secret Key</span><input type="password" name="cf_ts_secret" autocomplete="new-password" placeholder="<?= $human['on'] ? 'Saved (leave empty to keep it)' : 'Paste the Secret Key' ?>"<?= $human['on'] ? '' : ' required' ?>></label>
      <button class="btn sm coral" name="human" value="save">Save</button>
    </form>
  </section>
  <section class="card cturn" id="relay">
    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">
      <div><span class="eyebrow2">Relay for blocked networks (TURN)</span><h2 style="margin:4px 0 0;font-size:1.3rem"><?= $turn['on'] ? '<span class="rt-dot on" aria-hidden="true"></span> On' : 'Off' ?></h2></div>
      <?php if ($turn['on']): ?><form method="post" action="/admin/chat/action" style="display:flex;gap:8px"><?= csrf_field() ?><button class="btn sm ghost" name="turn" value="test">Test</button><button class="btn sm ghost" name="turn" value="remove">Remove</button></form><?php endif; ?>
    </div>
    <p class="small muted">Many mobile networks can't connect two browsers directly, so those people can't chat. With a Cloudflare TURN key, such chats are passed along by Cloudflare. They stay end-to-end encrypted: Cloudflare can't read messages or hear calls and keeps nothing. The first 1,000 GB each month is free, then $0.05 per GB. <?= $turn['at'] ? 'Last fresh relay passwords: ' . e(gmdate('j M, H:i', $turn['at'])) . ' UTC.' : '' ?></p>
    <ol class="small muted" style="margin:0 0 12px;padding-left:20px"><li>Sign in at dash.cloudflare.com and open <b>Realtime → TURN Server</b>.</li><li>Create a TURN key and copy its <b>Key ID</b> and <b>API token</b>.</li><li>Paste them here and press Save. We check them with Cloudflare straight away.</li></ol>
    <form method="post" action="/admin/chat/action" class="cturn-f"><?= csrf_field() ?>
      <label><span class="small">Key ID</span><input type="text" name="cf_turn_id" value="<?= e($turn['id']) ?>" autocomplete="off" spellcheck="false" required></label>
      <label><span class="small">API token</span><input type="password" name="cf_turn_token" autocomplete="new-password" placeholder="<?= $turn['on'] ? 'Saved (leave empty to keep it)' : 'Paste the API token' ?>"<?= $turn['on'] ? '' : ' required' ?>></label>
      <button class="btn sm coral" name="turn" value="save">Save</button>
    </form>
    <p class="small muted" style="margin-top:10px">The API token stays on the server. Browsers only get short-lived relay passwords that Cloudflare creates and that expire within a day.</p>
  </section>
</div>
