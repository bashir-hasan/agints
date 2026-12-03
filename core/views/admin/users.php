<section class="page"><div class="wrap stack">
  <h1>Users</h1>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <form method="get" action="/admin/users" class="sbtns"><input name="q" value="<?= e($s) ?>" placeholder="Search email or name" style="max-width:280px">
    <select name="plan" style="max-width:160px"><option value="">All plans</option><?php foreach (plans() as $k => $p): ?><option value="<?= e($k) ?>"<?= $plan === $k ? ' selected' : '' ?>><?= e($p['name']) ?></option><?php endforeach; ?></select>
    <label class="small chk"><input type="checkbox" name="blocked" value="1"<?= input('blocked') ? ' checked' : '' ?>> Blocked only</label>
    <label class="small chk"><input type="checkbox" name="demo" value="1"<?= input('demo') ? ' checked' : '' ?>> Include demo accounts</label>
    <button class="btn sm" type="submit">Search</button></form>
  <div class="card tbl-wrap"><table class="tbl">
    <tr><th>Email</th><th>Name</th><th>Plan</th><th>Status</th><th>Joined</th><th>Last login</th></tr>
    <?php foreach ($list as $r): ?><tr><td><a href="/admin/users/<?= (int)$r['id'] ?>"><?= e(shown_email($r['email'])) ?></a><?= $r['role'] === 'admin' ? ' <span class="pill">admin</span>' : '' ?><?= $r['verified'] ? '' : ' <span class="pill warn">unconfirmed</span>' ?><?= $r['blocked'] ? ' <span class="pill" style="background:#ffe9e5;color:#8a1c06">blocked</span>' : '' ?><?= $r['demo'] ? ' <span class="pill">demo</span>' : '' ?></td>
      <td><?= e(!empty(current_user()['demo']) && !$r['demo'] ? '' : $r['name']) ?></td><td><span class="pill <?= e($r['plan']) ?>"><?= e($r['plan']) ?></span></td><td class="small"><?= e($r['plan_status']) ?></td>
      <td class="small muted"><?= e(substr($r['created_at'], 0, 10)) ?></td><td class="small muted"><?= e(substr((string)$r['last_login'], 0, 10)) ?></td></tr><?php endforeach; ?>
    <?php if (!$list): ?><tr><td class="muted">No users found.</td></tr><?php endif; ?>
  </table></div>
</div></section>
