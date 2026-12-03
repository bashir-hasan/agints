<section class="page"><div class="wrap narrow stack">
  <h1 style="font-size:1.6rem;overflow-wrap:anywhere"><?= e(shown_email($u['email'])) ?></h1>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <div class="panel"><table class="tbl">
    <tr><td>Name</td><td><?= e(!empty($me['demo']) && !$u['demo'] ? '' : $u['name']) ?></td></tr>
    <tr><td>Status</td><td><?= $u['blocked'] ? '<span class="pill" style="background:#ffe9e5;color:#8a1c06">blocked</span> ' . e($u['blocked_reason']) : 'Active' ?></td></tr>
    <tr><td>Plan</td><td><span class="pill <?= e($u['plan']) ?>"><?= e($u['plan']) ?></span> <?= e($u['plan_status']) ?><?= $u['plan_renews'] ? ' · renews ' . e($u['plan_renews']) : '' ?></td></tr>
    <tr><td>Role</td><td><?= e($u['role']) ?></td></tr><tr><td>Email confirmed</td><td><?= $u['verified'] ? 'Yes' : 'No' ?></td></tr>
    <tr><td>Joined</td><td><?= e($u['created_at']) ?></td></tr><tr><td>Last login</td><td><?= e((string)$u['last_login']) ?></td></tr>
    <tr><td>Polar customer</td><td class="small"><?= e((string)$u['polar_customer_id']) ?></td></tr><tr><td>Embed websites</td><td><?= e($u['embed_domains']) ?></td></tr>
    <tr><td>Tasks today</td><td><?= user_used_today((int)$u['id']) ?></td></tr>
  </table></div>
  <div class="card stack"><h3>Actions</h3>
    <form method="post" class="sbtns"><?= csrf_field() ?><input type="hidden" name="a" value="plan"><select name="plan" style="max-width:180px"><?php foreach (plans() as $k => $p): ?><option value="<?= e($k) ?>"<?= $u['plan'] === $k ? ' selected' : '' ?>><?= e($p['name']) ?></option><?php endforeach; ?></select><button class="btn sm" type="submit">Set plan (manual)</button></form>
    <?php if ((int)$u['id'] !== (int)$me['id']): ?><form method="post" class="sbtns"><?= csrf_field() ?><input type="hidden" name="a" value="role"><select name="role" style="max-width:180px"><option value="user"<?= $u['role'] === 'user' ? ' selected' : '' ?>>user</option><option value="admin"<?= $u['role'] === 'admin' ? ' selected' : '' ?>>admin</option></select><button class="btn sm ghost" type="submit">Set role</button></form><?php endif; ?>
    <div class="sbtns">
      <?php if (!empty($u['totp_on'])): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="a" value="2fa-off"><button class="btn sm ghost" type="submit">Turn off two-step sign-in</button> <span class="small muted">Only after checking it's really them, for example an email from their account address.</span></form><?php endif; ?>
      <?php if (!$u['verified']): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="a" value="verify"><button class="btn sm ghost" type="submit">Mark email confirmed</button></form><?php endif; ?>
      <form method="post"><?= csrf_field() ?><input type="hidden" name="a" value="reset"><button class="btn sm ghost" type="submit">Send password reset email</button></form>
    </div>
    <?php if ((int)$u['id'] !== (int)$me['id']): ?><?php if ($u['blocked']): ?>
      <form method="post"><?= csrf_field() ?><input type="hidden" name="a" value="unblock"><button class="btn sm" type="submit">Unblock user</button></form>
    <?php else: ?>
      <form method="post" class="sbtns"><?= csrf_field() ?><input type="hidden" name="a" value="block"><input name="reason" placeholder="Reason (only admins see it)" style="max-width:280px"><button class="btn sm ghost" type="submit">Block user</button></form>
    <?php endif; ?><?php endif; ?>
    <?php if ((int)$u['id'] !== (int)$me['id']): ?><form method="post" class="sbtns"><?= csrf_field() ?><input type="hidden" name="a" value="delete"><input name="confirm" placeholder="Type the full email to delete" style="max-width:280px"><button class="btn sm ghost" type="submit">Delete user</button></form><?php endif; ?>
  </div>
  <div class="panel"><h3>Payment events</h3><table class="tbl"><?php foreach ($events as $ev): ?><tr><td class="small"><?= e($ev['type']) ?></td><td class="small num"><?= $ev['amount'] ? '$' . number_format($ev['amount'] / 100, 2) : '' ?></td><td class="small muted"><?= e($ev['created_at']) ?></td></tr><?php endforeach; ?><?php if (!$events): ?><tr><td class="muted">None.</td></tr><?php endif; ?></table></div>
</div>
