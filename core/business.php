<?php
// Business plan extras: custom embed branding, embed analytics and team seats.

/* ---------- Branding ---------- */
function brand_of(array $u): array
{
    $b = json_decode((string)($u['brand'] ?? ''), true);
    $b = is_array($b) ? $b : [];
    $color = preg_match('/^#[0-9a-f]{6}$/i', (string)($b['color'] ?? '')) ? strtolower($b['color']) : '#ff5b2e';
    return ['color' => $color, 'name' => mb_substr((string)($b['name'] ?? ''), 0, 60), 'hide' => !empty($b['hide'])];
}
// Black or white text, whichever reads better on the brand colour (WCAG contrast).
function brand_ink(string $hex): string
{
    $c = array_map(fn($x) => ($v = hexdec($x) / 255) <= 0.03928 ? $v / 12.92 : (($v + 0.055) / 1.055) ** 2.4, str_split(substr($hex, 1), 2));
    $l = 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
    return ($l + 0.05) / 0.05 >= 1.05 / ($l + 0.05) ? '#16151d' : '#ffffff';
}

/* ---------- Embed analytics (counts only) ---------- */
function embed_stat(int $uid, string $k): void
{
    try { q('INSERT INTO embed_stats (user_id, day, k, n) VALUES (?, UTC_DATE(), ?, 1) ON DUPLICATE KEY UPDATE n = n + 1', [$uid, mb_substr($k, 0, 120)]); } catch (Throwable $e) {}
}
function embed_owner(string $key): ?array
{
    $key = preg_replace('/[^a-f0-9]/', '', $key);
    if ($key === '') return null;
    $u = one('SELECT * FROM users WHERE embed_key = ?', [$key]);
    return $u && plan_rank($u['plan']) >= 2 && !$u['blocked'] ? $u : null;
}
function embed_report(int $uid): array
{
    $r = ['opens' => 0, 'tasks' => 0, 'tools' => [], 'sites' => [], 'daily' => []];
    for ($i = 29; $i >= 0; $i--) $r['daily'][gmdate('Y-m-d', strtotime("-$i day"))] = [0, 0];
    foreach (all('SELECT day, k, n FROM embed_stats WHERE user_id = ? AND day > UTC_DATE() - INTERVAL 30 DAY', [$uid]) as $row) {
        [$kind, $what] = array_pad(explode(':', $row['k'], 2), 2, '');
        $n = (int)$row['n'];
        if ($kind === 'open') { $r['opens'] += $n; $r['tools'][$what][0] = ($r['tools'][$what][0] ?? 0) + $n; if (isset($r['daily'][$row['day']])) $r['daily'][$row['day']][0] += $n; }
        if ($kind === 'task') { $r['tasks'] += $n; $r['tools'][$what][1] = ($r['tools'][$what][1] ?? 0) + $n; if (isset($r['daily'][$row['day']])) $r['daily'][$row['day']][1] += $n; }
        if ($kind === 'site') $r['sites'][$what] = ($r['sites'][$what] ?? 0) + $n;
    }
    uasort($r['tools'], fn($a, $b) => ($b[0] ?? 0) <=> ($a[0] ?? 0)); arsort($r['sites']);
    return $r;
}

/* ---------- Team seats ---------- */
function team_seats(): int { return max(1, (int)cfg('business_seats', 5)); }
// A team member gets unlimited tasks while the owner's Business plan is active.
function team_apply(array $row): array
{
    if (plan_rank($row['plan']) >= 1) return $row;
    try {
        $t = one("SELECT u.id, u.name, u.email FROM team_members m JOIN users u ON u.id = m.owner_id
                  WHERE m.user_id = ? AND m.accepted_at IS NOT NULL AND u.blocked = 0 AND u.plan = 'business'
                  AND u.plan_status IN ('active','trialing','canceling','manual') LIMIT 1", [$row['id']]);
    } catch (Throwable $e) { $t = null; }
    if ($t) { $row['plan'] = 'pro'; $row['plan_status'] = 'team'; $row['team_owner'] = $t; }
    return $row;
}
function team_list(int $owner): array { return all('SELECT m.*, u.name AS member_name FROM team_members m LEFT JOIN users u ON u.id = m.user_id WHERE m.owner_id = ? ORDER BY m.id', [$owner]); }

function team_post(array $u, string $action): void
{
    switch ($action) {
        case 'team-invite':
            if ($u['plan'] !== 'business' || ($u['plan_status'] ?? '') === 'team') { flash('Team seats are part of the Business plan.'); redirect('/pricing#business'); }
            $email = strtolower(str('email', 190));
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { flash('Please enter a valid email address.'); redirect('/account#team'); }
            if ($email === strtolower($u['email'])) { flash('You are already the owner of this team.'); redirect('/account#team'); }
            if ((int)val('SELECT COUNT(*) FROM team_members WHERE owner_id = ?', [$u['id']]) >= team_seats()) { flash('All ' . team_seats() . ' seats are in use. Remove someone first, or email hello@agints.tech for more.'); redirect('/account#team'); }
            if (too_many('team-invite', 20, 60)) { flash('Too many invitations. Try again later.'); redirect('/account#team'); }
            $tok = token(24);
            try { q('INSERT INTO team_members (owner_id, email, token, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP())', [$u['id'], $email, $tok]); }
            catch (PDOException $e) { flash('That person is already invited.'); redirect('/account#team'); }
            $who = trim($u['name']) !== '' ? $u['name'] : $u['email'];
            send_mail($email, $who . ' invited you to their Agints team', "Hi,\n\n$who added you to their Agints Business team. You get unlimited use of every Agints tool.\n\nAccept the invitation (sign up or log in with this email address):\n" . url('/team/join/' . $tok) . "\n\nAgints runs in your browser: your files are never uploaded.\n\nIf you weren't expecting this, you can ignore this email.");
            flash('Invitation sent to ' . $email . '.'); redirect('/account#team');
        case 'team-remove':
            q('DELETE FROM team_members WHERE id = ? AND owner_id = ?', [(int)input('id'), $u['id']]);
            flash('Removed from your team.'); redirect('/account#team');
        case 'team-leave':
            q('DELETE FROM team_members WHERE user_id = ?', [$u['id']]);
            flash('You left the team.'); redirect('/account');
        case 'brand':
            if (plan_rank($u['plan']) < 2 || ($u['plan_status'] ?? '') === 'team') { flash('Custom branding is part of the Business plan.'); redirect('/pricing#business'); }
            $color = strtolower(str('color', 7));
            $b = ['color' => preg_match('/^#[0-9a-f]{6}$/', $color) ? $color : '#ff5b2e', 'name' => str('brand_name', 60), 'hide' => (bool)input('hide')];
            q('UPDATE users SET brand = ? WHERE id = ?', [json_encode($b), $u['id']]);
            flash('Branding saved. Your embedded tools now use it.'); redirect('/account#embed');
    }
}

function page_team_join(string $tok): void
{
    $u = require_login();
    $m = one('SELECT m.*, o.name AS owner_name, o.email AS owner_email FROM team_members m JOIN users o ON o.id = m.owner_id WHERE m.token = ?', [$tok]);
    if (!$m) { flash('This invitation is not valid any more. Ask for a new one.'); redirect('/account'); }
    if (strtolower($u['email']) !== strtolower($m['email'])) { flash('This invitation is for ' . $m['email'] . '. Log in with that email address to accept it.'); redirect('/account'); }
    q('DELETE FROM team_members WHERE user_id = ? AND id <> ?', [$u['id'], $m['id']]); // one team at a time
    q('UPDATE team_members SET user_id = ?, accepted_at = UTC_TIMESTAMP(), token = NULL WHERE id = ?', [$u['id'], $m['id']]);
    flash('Welcome to ' . (trim($m['owner_name']) ?: $m['owner_email']) . '\'s team. You now have unlimited use of every tool.');
    redirect('/account');
}

/* ---------- WordPress plugin download (built from the current tool list) ---------- */
/* The browser extension (Chrome, Edge, Brave, Opera), zipped with the current tool list. */
function extension_files(): array
{
    $dir = ROOT . '/extension'; $out = [];
    $tools = []; foreach (tools() as $slug => $t) { $b = preg_split('/(?<=[.!?])\s/', $t[4])[0]; $tools[] = ['slug' => $slug, 'name' => $t[0], 'icon' => $t[2], 'blurb' => $b]; }
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS)) as $f) {
        $rel = substr($f->getPathname(), strlen($dir) + 1); $s = (string)file_get_contents($f->getPathname());
        if ($rel === 'tools.js') { $s = str_replace("'https://agints.tech'", var_export(rtrim(base_url(), '/'), true), $s); $s = preg_replace('~/\*TOOLS\*/.*?/\*END\*/~s', json_encode($tools, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $s, 1); }
        $out['agints-extension/' . str_replace('\\', '/', $rel)] = $s;
    }
    ksort($out); return $out;
}
function page_extension_zip(): void
{
    if (!class_exists('ZipArchive')) abort(404);
    $tmp = tempnam(sys_get_temp_dir(), 'agext'); $z = new ZipArchive(); $z->open($tmp, ZipArchive::OVERWRITE);
    foreach (extension_files() as $name => $s) $z->addFromString($name, $s);
    $z->close(); stat_hit('dl:extension');
    header('Content-Type: application/zip'); header('Content-Disposition: attachment; filename="agints-extension.zip"');
    header('Content-Length: ' . filesize($tmp)); header('Cache-Control: no-store'); readfile($tmp); @unlink($tmp); exit;
}

function page_wp_plugin(): void
{
    if (!class_exists('ZipArchive')) abort(404);
    $dir = ROOT . '/wordpress-plugin/agints-tools';
    $list = []; foreach (tools() as $slug => $t) $list[$slug] = $t[0];
    $tmp = tempnam(sys_get_temp_dir(), 'agwp');
    $z = new ZipArchive(); $z->open($tmp, ZipArchive::OVERWRITE);
    foreach (['agints-tools.php', 'block.js', 'readme.txt', 'uninstall.php'] as $f) {
        $s = (string)file_get_contents($dir . '/' . $f);
        if ($f === 'agints-tools.php') {
            $s = preg_replace('~/\*TOOLS\*/.*?/\*END\*/~s', var_export($list, true), $s, 1);
            $s = preg_replace('~/\*BASE\*/.*?/\*END\*/~s', var_export(rtrim(base_url(), '/'), true), $s, 1);
        }
        $z->addFromString('agints-tools/' . $f, $s);
    }
    $z->close();
    header('Content-Type: application/zip');
    header('Content-Disposition: attachment; filename="agints-tools.zip"');
    header('Content-Length: ' . filesize($tmp));
    header('Cache-Control: no-store');
    readfile($tmp); @unlink($tmp); exit;
}
