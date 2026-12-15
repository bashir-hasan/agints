<?php
$FL = ['spam' => 'Link or spam', 'bad' => 'Unkind words', 'bot' => 'Likely bot', 'caps' => 'Shouting', 'repeat' => 'Repeated text', 'reported' => 'Reported', 'new' => 'First comment', 'blocked' => 'Blocked visitor'];
$RL = ['bot' => ['Bot check', 'Hidden field and a signed form timer. No puzzles.'], 'links' => ['Hold links', 'Links, emails and spam phrases wait for review.'], 'words' => ['Unkind words', 'Block abusive and vulgar words: the built-in list plus yours below.'],
    'caps' => ['Shouting', 'Hold comments written in ALL CAPS.'], 'newUsers' => ['First comments', 'A visitor\'s first comment waits for review.'], 'rate' => ['Slow down', 'At most 3 comments a minute and 20 a day per visitor.']];
$tabs = ['held' => ['Review queue', (int)($stats['held'] ?? 0)], 'live' => ['Live', (int)($stats['live'] ?? 0)], 'deleted' => ['Removed', (int)($stats['removed'] ?? 0)]];
$ago = function (string $t): string { $d = time() - strtotime($t . ' UTC'); return $d < 60 ? 'just now' : ($d < 3600 ? floor($d / 60) . ' min ago' : ($d < 86400 ? floor($d / 3600) . ' h ago' : floor($d / 86400) . ' d ago')); };
$hue = fn(string $s) => hexdec(substr(md5($s), 0, 2)) * 360 / 255;
?>
<div class="stack cmod">
  <div class="rise" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
    <div><span class="eyebrow2">Admin</span><h1 style="font-size:clamp(2rem,4vw,3rem);margin:6px 0 0">Comments</h1></div>
    <?php if (!$on): ?><span class="pill">Comments are turned off</span><?php endif; ?>
  </div>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <div class="kpis">
    <div class="kpi"><span class="eyebrow2">Waiting</span><div class="v"><?= (int)($stats['held'] ?? 0) ?></div><span class="small muted">need a look</span></div>
    <div class="kpi"><span class="eyebrow2">Live</span><div class="v"><?= (int)($stats['live'] ?? 0) ?></div><span class="small muted">shown on the site</span></div>
    <div class="kpi"><span class="eyebrow2">Last 24 hours</span><div class="v"><?= (int)($stats['today'] ?? 0) ?></div><span class="small muted">new comments</span></div>
    <div class="kpi"><span class="eyebrow2">Removed</span><div class="v"><?= (int)($stats['removed'] ?? 0) ?></div><span class="small muted">deleted or blocked</span></div>
  </div>

  <div class="panel cmod-q">
    <div class="cmod-tabs" role="tablist">
      <?php foreach ($tabs as $k => [$label, $n]): ?><a role="tab" href="/admin/comments?tab=<?= $k ?>" aria-selected="<?= $tab === $k ? 'true' : 'false' ?>" class="<?= $tab === $k ? 'on' : '' ?>"><?= e($label) ?> <b><?= $n ?></b></a><?php endforeach; ?>
    </div>
    <?php if ($flagCounts): ?><div class="cmod-chips">
      <a href="/admin/comments?tab=<?= $tab ?>" class="<?= $flag === '' ? 'on' : '' ?>">All</a>
      <?php foreach ($flagCounts as $f => $n): if (!isset($FL[$f])) continue; ?><a href="/admin/comments?tab=<?= $tab ?>&amp;f=<?= e($f) ?>" class="cf-<?= e($f) ?><?= $flag === $f ? ' on' : '' ?>"><?= e($FL[$f]) ?> <b><?= $n ?></b></a><?php endforeach; ?>
    </div><?php endif; ?>
    <?php if (!$rows): ?>
      <div class="cmod-empty"><span aria-hidden="true">🎉</span><b><?= $tab === 'held' ? 'All clear' : 'Nothing here' ?></b><span class="muted"><?= $tab === 'held' ? 'Nothing is waiting for review.' : 'No comments in this list yet.' ?></span></div>
    <?php endif; ?>
    <?php foreach ($rows as $r): [$where, $href] = cmt_page_label($r['page']); ?>
      <div class="cmod-item">
        <span class="cm-av" style="--h:<?= (int)$hue($r['name']) ?>" aria-hidden="true"><?= e(mb_strtoupper(mb_substr($r['name'], 0, 1))) ?></span>
        <div class="cmod-body">
          <div class="cmod-meta"><b><?= e($r['name']) ?></b><?php if ($r['user_id']): ?> <span class="small muted">(<?= e(shown_email((string)$r['email'])) ?>)</span><?php endif; ?> <span class="muted">on <a href="<?= e($href) ?>#comments" target="_blank" rel="noopener"><?= e($where) ?></a> · <?= e($ago($r['created_at'])) ?><?= $r['parent_id'] ? ' · reply' : '' ?></span>
            <?php if ($r['pinned']): ?><span class="cmod-tag cf-pin">📌 Pinned</span><?php endif; ?>
            <?php foreach (array_filter(explode(',', (string)$r['flags'])) as $f): if (isset($FL[$f])): ?><span class="cmod-tag cf-<?= e($f) ?>"><?= e($FL[$f]) ?></span><?php endif; endforeach; ?>
            <?php if ($r['likes']): ?><span class="small muted">♥ <?= (int)$r['likes'] ?></span><?php endif; ?>
          </div>
          <p class="cmod-text"><?= nl2br(e($r['body'])) ?></p>
          <form method="post" action="/admin/comments/action" class="cmod-acts"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int)$r['id'] ?>"><input type="hidden" name="tab" value="<?= e($tab) ?>"><input type="hidden" name="f" value="<?= e($flag) ?>">
            <?php if ($tab !== 'live'): ?><button class="btn sm coral" name="do" value="approve">Approve</button><?php endif; ?>
            <?php if ($tab === 'live' && !$r['parent_id']): ?><button class="btn sm ghost" name="do" value="<?= $r['pinned'] ? 'unpin' : 'pin' ?>"><?= $r['pinned'] ? 'Unpin' : '📌 Pin to top' ?></button><?php endif; ?>
            <?php if ($tab !== 'deleted'): ?><button class="btn sm ghost" name="do" value="delete">Delete</button><button class="btn sm ghost cmod-block" name="do" value="block" data-confirm="Remove all comments from this visitor and hold their new ones?">Block</button><?php else: ?><button class="btn sm ghost" name="do" value="restore">Move to review</button><?php endif; ?>
          </form>
        </div>
      </div>
    <?php endforeach; ?>
  </div>

  <form class="panel stack cmod-rules" id="rules" method="post" action="/admin/comments/rules"><?= csrf_field() ?>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h2 style="margin:0">Filter rules</h2>
      <label class="cmod-sw"><input type="checkbox" name="cmt_on" value="1"<?= $on ? ' checked' : '' ?>><span aria-hidden="true"></span><b>Comments on</b></label></div>
    <div class="cmod-grid">
      <?php foreach ($RL as $k => [$t, $d]): ?>
        <label class="cmod-rule"><span><b><?= e($t) ?></b><span class="small muted"><?= e($d) ?></span></span><span class="cmod-sw"><input type="checkbox" name="r_<?= $k ?>" value="1"<?= !empty($rules[$k]) ? ' checked' : '' ?>><span aria-hidden="true"></span></span></label>
      <?php endforeach; ?>
    </div>
    <p class="small muted" style="margin:0">A built-in list of <?= number_format((int)$listSize) ?> abusive and vulgar words in 27 languages (English, Spanish, French, German, Hindi, Arabic, Chinese, Japanese and more) is always checked. Comments with one of them can't be posted; the writer is asked to rephrase. Source: the LDNOOBW list (CC BY 4.0).</p>
    <label class="field"><b>Extra blocked words</b><textarea name="words" rows="3"><?= e($words) ?></textarea><span class="hint">Separate with commas. Add words in Bangla or any language. Matching ignores case and tricks like "1diot" or "i.d.i.o.t".</span></label>
    <label class="field"><b>Allowed words</b><textarea name="allow" rows="2" placeholder="e.g. nude"><?= e($allow) ?></textarea><span class="hint">Words from the built-in list that should be allowed on this site.</span></label>
    <div><button class="btn coral" type="submit">Save rules</button></div>
  </form>
</div>
