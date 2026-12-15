<?php
// Optional accounts, plans, Polar payments, and the admin area.
// The tools never need an account. An account stores: email, hashed password, plan and a daily task count.
// Files are never sent to the server.

/* ---------- Plans ---------- */
function free_limit(): int
{
    static $done = false;
    // One-time move from the old default of 10 to 50 a day (asked for in 3.27). Runs once; later admin changes are kept.
    if (!$done) { $done = true; if ((int)cfg('free_daily_limit', 50) === 10 && !cfg('free_limit_v50') && ($GLOBALS['CONFIG']['db_name'] ?? '') !== '') { try { cfg_save('free_daily_limit', 50); cfg_save('free_limit_v50', 1); } catch (Throwable $e) {} } }
    return max(1, (int)cfg('free_daily_limit', 50));
}
/* Every tool on the site: the main tools plus the tool kit. */
function tool_total(): int { return count(tools()) + (function_exists('kit_tools') ? count(kit_tools()) : 0); }

/* ---------- Invite friends ----------
   Each friend who signs up with your link and confirms their email gives you both extra free tasks every day. */
function invite_bonus_each(): int { return max(0, (int)cfg('invite_bonus', 5)); }
function invite_code(int $uid): string { return base_convert((string)$uid, 10, 36) . '-' . substr(hash_hmac('sha256', 'invite' . $uid, cfg('secret', '')), 0, 6); }
function invite_user(string $code): ?array
{
    if (!preg_match('/^([0-9a-z]{1,10})-([0-9a-f]{6})$/', $code, $m)) return null;
    $uid = (int)base_convert($m[1], 36, 10); if (!$uid || !hash_equals(invite_code($uid), $code)) return null;
    return one('SELECT id, name FROM users WHERE id = ? AND blocked = 0 AND demo = 0', [$uid]) ?: null;
}
function invites_confirmed(int $uid): int { return (int)val('SELECT COUNT(*) FROM users WHERE ref_by = ? AND verified = 1 AND blocked = 0', [$uid]); }
function user_free_limit(?array $u): int
{
    if (!$u || !empty($u['demo'])) return free_limit();
    $b = invite_bonus_each(); $mine = min(10, invites_confirmed((int)$u['id'])) * $b;
    $given = (!empty($u['ref_by']) && !empty($u['verified'])) ? $b : 0;
    return free_limit() + $mine + $given;
}
function page_invite(string $code): void
{
    $who = invite_user($code);
    if ($who && !current_user()) {
        setcookie('agref', $code, ['expires' => time() + 30 * 86400, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Lax']);
        flash(($who['name'] ? explode(' ', trim($who['name']))[0] : 'A friend') . ' invited you to Agints. Create a free account and confirm your email: you both get ' . invite_bonus_each() . ' extra free tasks every day.');
        redirect('/signup');
    }
    redirect('/');
}
function plans(): array
{
    $p = [
        'free' => ['name' => 'Free', 'price' => '$0', 'per' => 'forever', 'blurb' => 'Try every tool, no account needed.', 'features' => [
            'All ' . tool_total() . ' tools',
            free_limit() . ' free tasks a day',
            'Up to 3 files at a time',
            'No account needed',
            'Files never leave your device',
        ]],
        'pro' => ['name' => 'Pro', 'price' => (string)cfg('price_pro', '$4'), 'per' => 'per month', 'blurb' => 'For people who use it every day.', 'features' => [
            'All ' . tool_total() . ' tools',
            'Unlimited tasks',
            'Batch mode: any number of files at once',
            'Files never leave your device',
        ]],
        'business' => ['name' => 'Business', 'price' => (string)cfg('price_business', '$19'), 'per' => 'per month', 'blurb' => 'For organisations that collect documents.', 'features' => [
            'All ' . tool_total() . ' tools',
            'Everything in Pro',
            'Put Agints tools inside your own website (embed)',
            'Up to 5 websites, controlled by you',
            'Your visitors use the tools without limits',
            'Your colours and name on embedded tools',
            'Embed analytics: opens, tasks, websites',
            team_seats() . ' team seats with unlimited use',
            'WordPress plugin',
        ]],
    ];
    // Names, descriptions and feature lists edited in Admin → Settings → Plans.
    foreach (plans_text() as $k => $t) if (isset($p[$k])) foreach (['name', 'blurb', 'features'] as $f) if (!empty($t[$f])) $p[$k][$f] = $t[$f];
    return $p;
}
function plan_prices(): array
{
    return ['pro' => ['month' => (string)cfg('price_pro', '$4'), 'year' => (string)cfg('price_pro_yearly', '$44'), 'save' => '1 month free'],
            'business' => ['month' => (string)cfg('price_business', '$19'), 'year' => (string)cfg('price_business_yearly', '$190'), 'save' => '2 months free']];
}
function plan_rank(string $p): int { return ['free' => 0, 'pro' => 1, 'business' => 2][$p] ?? 0; }

/* ---------- Users and sessions ---------- */
function accounts_on(): bool { return db_on(); }
function current_user(): ?array
{
    static $u = false;
    if ($u !== false) return $u;
    if (!accounts_on() || empty($_COOKIE['agints'])) return $u = null;
    start_session();
    $id = (int)($_SESSION['uid'] ?? 0);
    if (!$id) return $u = null;
    $row = one('SELECT * FROM users WHERE id = ?', [$id]);
    // Sessions end after 30 days idle (2 hours for admins and demo accounts), or at once if the account is blocked.
    $idle = $row && ($row['role'] === 'admin' || $row['demo']) ? 7200 : 2592000;
    if (!$row || $row['blocked'] || time() - (int)($_SESSION['seen'] ?? 0) > $idle || (int)($_SESSION['sv'] ?? 1) !== (int)($row['session_ver'] ?? 1)) { unset($_SESSION['uid']); return $u = null; }
    $_SESSION['seen'] = time();
    return $u = team_apply($row);
}
function require_login(): array
{
    if (!accounts_on()) abort(404);
    $u = current_user();
    if (!$u) { start_session(); $_SESSION['after_login'] = $_SERVER['REQUEST_URI'] ?? '/account'; flash('Please log in first.'); redirect('/login'); }
    return $u;
}
function require_admin(): array { $u = require_login(); if ($u['role'] !== 'admin') abort(404); return $u; }
function is_admin_email(string $email): bool { return in_array(strtolower($email), array_map('strtolower', (array)cfg('admin_emails', [])), true); }
function log_in(array $u): void
{
    start_session(); session_regenerate_id(true); $_SESSION['uid'] = (int)$u['id']; $_SESSION['seen'] = time(); $_SESSION['sv'] = (int)($u['session_ver'] ?? 1); unset($_SESSION['csrf']);
    $role = is_admin_email($u['email']) ? 'admin' : $u['role'];
    q('UPDATE users SET last_login = ?, role = ? WHERE id = ?', [now(), $role, $u['id']]);
}
function user_plan(?array $u): string { return $u ? $u['plan'] : 'free'; }

// Rate limit by hashed IP (we never store the address itself).
function too_many(string $what, int $max, int $minutes): bool
{
    $k = hash('sha256', $what . '|' . ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . cfg('secret', ''));
    q('DELETE FROM attempts WHERE at < UTC_TIMESTAMP() - INTERVAL 1 DAY');
    $n = (int)val('SELECT COUNT(*) FROM attempts WHERE k = ? AND at > UTC_TIMESTAMP() - INTERVAL ' . (int)$minutes . ' MINUTE', [$k]);
    q('INSERT INTO attempts (k, at) VALUES (?, UTC_TIMESTAMP())', [$k]);
    return $n >= $max;
}

function send_mail(string $to, string $subject, string $body): bool
{
    if (cfg('mail_off', false)) { @file_put_contents(sys_get_temp_dir() . '/agints-last-mail.txt', "To: $to\nSubject: $subject\n\n$body"); return true; }
    $from = (string)cfg('mail_from', 'hello@agints.tech');
    $subj = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    if (cfg('smtp_host', '') !== '' && cfg('smtp_pass', '') !== '') {
        [$ok, $log] = smtp_send($to, $subj, $body, $from);
        if (!$ok) { error_log('agints mail failed to ' . $to . ': ' . $log); q("REPLACE INTO settings (k, v) VALUES ('mail_last_error', ?)", [json_encode(gmdate('Y-m-d H:i') . ' UTC: ' . $log)]); }
        return $ok;
    }
    $headers = "From: Agints <$from>\r\nReply-To: $from\r\nContent-Type: text/plain; charset=utf-8\r\nX-Mailer: Agints";
    return @mail($to, $subj, $body, $headers, '-f' . $from);
}

/* Minimal SMTP client with login (SSL on 465 or STARTTLS on 587). Returns [ok, last server reply]. */
function smtp_send(string $to, string $subj, string $body, string $from): array
{
    $host = (string)cfg('smtp_host', ''); $port = (int)cfg('smtp_port', 465);
    $user = (string)cfg('smtp_user', '') ?: $from; $pass = (string)cfg('smtp_pass', '');
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $host]]);
    $s = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $port, $en, $es, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$s) return [false, "Could not connect to $host:$port ($es)"];
    stream_set_timeout($s, 15);
    $read = function () use ($s) { $r = ''; while (($l = fgets($s, 1024)) !== false) { $r .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; } return $r; };
    $cmd = function (string $c, string $want) use ($s, $read) { if ($c !== '') fwrite($s, $c . "\r\n"); $r = $read(); return [str_starts_with($r, $want), trim($r)]; };
    $ehlo = 'EHLO ' . (parse_url(base_url(), PHP_URL_HOST) ?: 'localhost');
    $steps = [['', '220'], [$ehlo, '250']];
    foreach ($steps as [$c, $w]) { [$ok, $r] = $cmd($c, $w); if (!$ok) { fclose($s); return [false, $r]; } }
    if ($port !== 465) {
        [$ok, $r] = $cmd('STARTTLS', '220'); if (!$ok) { fclose($s); return [false, $r]; }
        if (!stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) { fclose($s); return [false, 'TLS failed']; }
        [$ok, $r] = $cmd($ehlo, '250'); if (!$ok) { fclose($s); return [false, $r]; }
    }
    $date = date('r'); $mid = '<' . bin2hex(random_bytes(12)) . '@' . substr(strrchr($from, '@'), 1) . '>';
    $data = "Date: $date\r\nFrom: Agints <$from>\r\nTo: <$to>\r\nReply-To: $from\r\nSubject: $subj\r\nMessage-ID: $mid\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\nX-Mailer: Agints\r\n\r\n"
        . chunk_split(base64_encode($body), 76, "\r\n");
    foreach ([['AUTH LOGIN', '334'], [base64_encode($user), '334'], [base64_encode($pass), '235'], ["MAIL FROM:<$from>", '250'], ["RCPT TO:<$to>", '25'], ['DATA', '354'], [$data . '.', '250'], ['QUIT', '221']] as $i => [$c, $w]) {
        [$ok, $r] = $cmd($c, $w);
        if (!$ok && $i < 7) { fclose($s); return [false, $i === 2 ? 'Login refused: check the mailbox and password (' . $r . ')' : $r]; }
    }
    fclose($s);
    return [true, 'sent'];
}

/* ---------- Sign up, log in, reset ---------- */
function page_signup(): void
{
    if (!accounts_on()) abort(404);
    if (current_user()) redirect('/account');
    $err = null; $email = ''; $name = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        $email = strtolower(str('email', 190)); $name = str('name', 120); $pass = (string)input('password');
        if (too_many('signup', 5, 60)) $err = 'Too many sign-ups from here. Please try again later.';
        elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || str_ends_with($email, '.demo')) $err = 'Please enter a valid email address.';
        elseif (mb_strlen($pass) < 10) $err = 'Use a password of at least 10 characters.';
        elseif (val('SELECT id FROM users WHERE email = ?', [$email])) $err = 'There is already an account with this email. Log in instead.';
        elseif (!input('agree')) $err = 'Please accept the terms and privacy policy.';
        else {
            $tok = token(24);
            $ref = !empty($_COOKIE['agref']) ? invite_user((string)$_COOKIE['agref']) : null;
            $id = insert('users', ['email' => $email, 'name' => $name, 'pass_hash' => password_hash($pass, PASSWORD_DEFAULT),
                'role' => is_admin_email($email) ? 'admin' : 'user', 'verify_token' => $tok, 'created_at' => now(), 'ref_by' => $ref ? (int)$ref['id'] : null]);
            if ($ref) setcookie('agref', '', ['expires' => time() - 3600, 'path' => '/']);
            send_mail($email, 'Confirm your Agints account', "Hi" . ($name ? " $name" : '') . ",\n\nConfirm your email address for Agints:\n" . url('/verify/' . $tok) . "\n\nIf you didn't sign up, you can ignore this email.\n\nAgints · Everyday tools that never upload your files");
            log_in(one('SELECT * FROM users WHERE id = ?', [$id]));
            flash('Welcome to Agints! We sent you an email to confirm your address.');
            $after = (string)($_SESSION['after_login'] ?? ''); unset($_SESSION['after_login']);
            if (str_starts_with($after, '/chat/')) redirect($after);
            redirect(input('plan') && isset(plans()[input('plan')]) && input('plan') !== 'free' ? '/pricing#' . input('plan') : '/account');
        }
    }
    render('auth/signup', ['title' => 'Create an account', 'err' => $err, 'email' => $email, 'name' => $name, 'robots' => 'noindex']);
}
function page_login(): void
{
    if (!accounts_on()) abort(404);
    if (current_user()) redirect('/account');
    $err = null; $email = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        $email = strtolower(str('email', 190)); $pass = (string)input('password');
        if (too_many('login', 10, 15) || too_many('login:' . $email, 8, 15)) $err = 'Too many attempts. Please wait 15 minutes and try again.';
        else {
            $u = one('SELECT * FROM users WHERE email = ? AND demo = 0', [$email]);
            $ok = password_verify($pass, $u['pass_hash'] ?? '$2y$10$X60MjzR5ooRvHONXBg6vGu9MX13tAVZWuDy7EMszKrkCZ7cDo.Msu'); // same work either way
            if (!$u || !$ok) $err = 'That email and password don\'t match.';
            elseif ($u['blocked']) $err = 'This account has been suspended. If you think this is a mistake, email hello@agints.tech.';
            else {
                if (password_needs_rehash($u['pass_hash'], PASSWORD_DEFAULT)) q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
                $to = $_SESSION['after_login'] ?? '/account'; unset($_SESSION['after_login']);
                finish_login($u, str_starts_with($to, '/') && !str_starts_with($to, '//') ? $to : '/account');
            }
        }
    }
    render('auth/login', ['title' => 'Log in', 'err' => $err, 'email' => $email, 'robots' => 'noindex']);
}
function page_logout(): void { check_csrf(); start_session(); $_SESSION = []; session_destroy(); setcookie('agints', '', time() - 3600, '/'); redirect('/'); }
function page_verify(string $tok): void
{
    if (!accounts_on()) abort(404);
    $u = one('SELECT * FROM users WHERE verify_token = ?', [$tok]);
    if ($u) { q('UPDATE users SET verified = 1, verify_token = NULL WHERE id = ?', [$u['id']]); flash('Thanks, your email address is confirmed.'); }
    else flash('That confirmation link has already been used or is not valid.');
    redirect(current_user() ? '/account' : '/login');
}
function page_forgot(): void
{
    if (!accounts_on()) abort(404);
    $sent = false;
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        $email = strtolower(str('email', 190));
        if (!too_many('forgot', 5, 60) && ($u = one('SELECT * FROM users WHERE email = ?', [$email]))) {
            $tok = token(24);
            q('UPDATE users SET reset_token = ?, reset_expires = UTC_TIMESTAMP() + INTERVAL 1 HOUR WHERE id = ?', [hash('sha256', $tok), $u['id']]);
            send_mail($email, 'Reset your Agints password', "Someone (hopefully you) asked to reset the password for this Agints account.\n\nChoose a new password here (the link works for 1 hour):\n" . url('/reset/' . $tok) . "\n\nIf it wasn't you, ignore this email; nothing changes.\n\nAgints");
        }
        $sent = true; // Same answer either way, so nobody can test which emails have accounts.
    }
    render('auth/forgot', ['title' => 'Reset password', 'sent' => $sent, 'robots' => 'noindex']);
}
function page_reset(string $tok): void
{
    if (!accounts_on()) abort(404);
    $u = one('SELECT * FROM users WHERE reset_token = ? AND reset_expires > UTC_TIMESTAMP()', [hash('sha256', $tok)]);
    if (!$u) { flash('That reset link has expired or was already used. Ask for a new one.'); redirect('/forgot'); }
    $err = null;
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        $pass = (string)input('password');
        if (mb_strlen($pass) < 10) $err = 'Use a password of at least 10 characters.';
        else {
            q('UPDATE users SET pass_hash = ?, reset_token = NULL, reset_expires = NULL, verified = 1 WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
            finish_login($u, '/account', 'Your password has been changed.');
        }
    }
    render('auth/reset', ['title' => 'Choose a new password', 'err' => $err, 'tok' => $tok, 'robots' => 'noindex']);
}

/* ---------- Account ---------- */
function page_account(): void
{
    $u = require_login();
    $week = [];
    for ($i = 6; $i >= 0; $i--) $week[gmdate('Y-m-d', strtotime("-$i day"))] = 0;
    foreach (all('SELECT day, n FROM user_usage WHERE user_id = ? AND day > UTC_DATE() - INTERVAL 7 DAY', [$u['id']]) as $r) if (isset($week[$r['day']])) $week[$r['day']] = (int)$r['n'];
    $biz = $u['plan'] === 'business' && ($u['plan_status'] ?? '') !== 'team';
    render('account/index', ['title' => 'Your account', 'u' => $u, 'refund' => refund_offer($u), 'used' => user_used_today((int)$u['id']), 'week' => $week, 'robots' => 'noindex',
        'brand' => brand_of($u), 'report' => $biz || !empty($u['demo']) ? embed_report((int)$u['id']) : null, 'team' => $biz ? team_list((int)$u['id']) : [], 'biz' => $biz]);
}
function account_post(string $action): void
{
    $u = require_login(); check_csrf();
    if ($action !== 'resend') demo_guard($u);
    switch ($action) {
        case 'profile':
            $name = str('name', 120);
            q('UPDATE users SET name = ? WHERE id = ?', [$name, $u['id']]);
            if (($new = (string)input('new_password')) !== '') {
                if (!password_verify((string)input('password'), $u['pass_hash'])) { flash('Your current password is not right, so the password was not changed.'); redirect('/account#profile'); }
                if (mb_strlen($new) < 10) { flash('Use a new password of at least 10 characters.'); redirect('/account#profile'); }
                q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['id']]);
            }
            flash('Saved.'); redirect('/account#profile');
        case 'logout-all':
            q('UPDATE users SET session_ver = session_ver + 1 WHERE id = ?', [$u['id']]);
            $_SESSION['sv'] = (int)$u['session_ver'] + 1; $_SESSION['seen'] = time();
            flash('Done. You are logged out on every other device.'); redirect('/account#security');
        case 'resend':
            $tok = $u['verify_token'] ?: token(24);
            q('UPDATE users SET verify_token = ? WHERE id = ?', [$tok, $u['id']]);
            send_mail($u['email'], 'Confirm your Agints account', "Confirm your email address for Agints:\n" . url('/verify/' . $tok) . "\n\nAgints");
            flash('We sent the confirmation email again.'); redirect('/account');
        case 'embed':
            if (plan_rank($u['plan']) < 2) { flash('Embedding is part of the Business plan.'); redirect('/pricing'); }
            $domains = [];
            foreach (preg_split('/[\s,]+/', strtolower(str('domains', 1000))) as $d) {
                $d = preg_replace('#^https?://#', '', rtrim($d, '/'));
                if ($d !== '' && preg_match('/^(\*\.)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?$/', $d)) $domains[] = $d;
            }
            $domains = array_slice(array_values(array_unique($domains)), 0, 5);
            q('UPDATE users SET embed_domains = ?, embed_key = COALESCE(embed_key, ?) WHERE id = ?', [implode(' ', $domains), token(16), $u['id']]);
            flash($domains ? 'Saved. Your tools can now be embedded on: ' . implode(', ', $domains) : 'Saved. No websites are allowed yet.'); redirect('/account#embed');
        case 'embed-key':
            q('UPDATE users SET embed_key = ? WHERE id = ?', [token(16), $u['id']]); flash('New embed key created. Update the code on your websites.'); redirect('/account#embed');
        case 'team-invite': case 'team-remove': case 'team-leave': case 'brand':
            team_post($u, $action);
        case 'refund': account_refund($u); break;
        case '2fa-off': case '2fa-codes': account_2fa_post($u, $action); break;
        case 'billing':
            $r = polar('POST', '/customer-sessions/', ['external_customer_id' => 'u' . $u['id'], 'return_url' => url('/account')]);
            if (!empty($r['customer_portal_url'])) redirect($r['customer_portal_url']);
            flash('The billing page is not available right now. Email hello@agints.tech and we will help.'); redirect('/account');
        case 'delete':
            if (!password_verify((string)input('password'), $u['pass_hash'])) { flash('Your password is not right, so the account was not deleted.'); redirect('/account#danger'); }
            if (in_array($u['plan_status'], ['active', 'trialing'], true)) { flash('Please cancel your subscription first (Manage billing), then delete the account.'); redirect('/account#danger'); }
            pc_forget_user((int)$u['id']); q('DELETE FROM team_members WHERE owner_id = ? OR user_id = ?', [$u['id'], $u['id']]); q('DELETE FROM embed_stats WHERE user_id = ?', [$u['id']]);
            q('DELETE FROM users WHERE id = ?', [$u['id']]); q('UPDATE payments SET user_id = NULL WHERE user_id = ?', [$u['id']]);
            start_session(); $_SESSION = []; session_destroy(); flash('Your account and everything saved in it has been deleted.'); redirect('/');
    }
    abort(404);
}

/* ---------- Daily free-task quota ---------- */
// A task = one finished job (a saved file, a read-aloud, text recognised). Pro and Business are unlimited.
// Signed-in users are counted per account; visitors without an account are counted in their own browser.
function user_used_today(int $uid): int { return (int)val('SELECT n FROM user_usage WHERE user_id = ? AND day = UTC_DATE()', [$uid]); }
function api_quota(): void
{
    $u = current_user();
    if ($u && !empty($u['demo'])) json_out(['unlimited' => false, 'plan' => 'demo', 'batch' => plan_rank($u['plan']) >= 1, 'limit' => demo_limit(), 'used' => ip_used(), 'ipLeft' => null]);
    if ($u && plan_rank($u['plan']) >= 1) json_out(['unlimited' => true, 'batch' => true, 'plan' => $u['plan']]);
    // Free: a limit per device or account, and a higher one per network so new accounts or cleared browsers don't reset it.
    json_out(['unlimited' => false, 'batch' => false, 'plan' => $u ? 'free' : 'guest', 'limit' => user_free_limit($u), 'used' => $u ? user_used_today((int)$u['id']) : null, 'ipLeft' => max(0, free_ip_limit() - ip_used())]);
}
function count_user_task(): void
{
    if (!accounts_on()) return;
    $u = current_user();
    if (!$u || plan_rank($u['plan']) < 1 || !empty($u['demo'])) ip_count_task();
    if (!$u) return;
    try { q('INSERT INTO user_usage (user_id, day, n) VALUES (?, UTC_DATE(), 1) ON DUPLICATE KEY UPDATE n = n + 1', [$u['id']]); } catch (Throwable $e) {}
}

/* ---------- Pricing and Polar checkout ---------- */
function page_pricing(): void { render('pricing', ['title' => 'Pricing', 'desc' => 'Try every Agints tool free, 10 tasks a day. Pro is unlimited; Business adds website embedding.', 'u' => current_user()]); }

function polar(string $method, string $path, ?array $body = null): array
{
    $tok = (string)cfg('polar_token', '');
    if ($tok === '' || !function_exists('curl_init')) return [];
    $base = cfg('polar_sandbox', false) ? 'https://sandbox-api.polar.sh/v1' : 'https://api.polar.sh/v1';
    $c = curl_init($base . $path);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $tok, 'Content-Type: application/json', 'Accept: application/json']]);
    if ($body !== null) curl_setopt($c, CURLOPT_POSTFIELDS, json_encode($body));
    $res = curl_exec($c); $code = curl_getinfo($c, CURLINFO_RESPONSE_CODE); curl_close($c);
    if ($code >= 300) error_log("agints polar $method $path $code " . substr((string)$res, 0, 300));
    return $code < 300 ? (json_decode((string)$res, true) ?: []) : [];
}
function plan_for_product(?string $pid): ?string
{
    foreach (['pro', 'business'] as $p) foreach (['', '_yearly'] as $sfx) if ($pid && $pid === cfg('polar_product_' . $p . $sfx)) return $p;
    return null;
}
function period_for_product(?string $pid): string
{
    foreach (['pro', 'business'] as $p) if ($pid && $pid === cfg('polar_product_' . $p . '_yearly')) return 'year';
    return 'month';
}
function page_checkout(string $plan): void
{
    $u = require_login(); check_csrf(); demo_guard($u);
    if (empty($u['verified'])) {
        $tok = $u['verify_token'] ?: token(24);
        if (!too_many('resend:' . $u['id'], 3, 60)) {
            q('UPDATE users SET verify_token = ? WHERE id = ?', [$tok, $u['id']]);
            send_mail($u['email'], 'Confirm your Agints account', "Confirm your email address for Agints:\n" . url('/verify/' . $tok) . "\n\nThen you can upgrade your plan.\n\nAgints");
        }
        flash('Please confirm your email address before upgrading. We have sent you a link: check your inbox (and spam folder), click it, then come back and upgrade.');
        redirect('/account');
    }
    $yearly = input('period') === 'year';
    $pid = (string)cfg('polar_product_' . $plan . ($yearly ? '_yearly' : ''), '');
    if ($pid === '' || !cfg('polar_token')) { flash('Paid plans open very soon. We have noted your interest: thank you!'); q('INSERT INTO payments (event_id, user_id, type, created_at) VALUES (?, ?, ?, ?)', ['interest-' . token(8), $u['id'], 'interest.' . $plan, now()]); redirect('/pricing'); }
    if (plan_rank($u['plan']) >= plan_rank($plan) && in_array($u['plan_status'], ['active', 'trialing'], true)) { flash('You already have this plan.'); redirect('/account'); }
    $r = polar('POST', '/checkouts/', ['products' => [$pid], 'external_customer_id' => 'u' . $u['id'], 'customer_email' => $u['email'], 'customer_name' => $u['name'] ?: null,
        'success_url' => url('/checkout/done?checkout_id={CHECKOUT_ID}'), 'metadata' => ['user_id' => (string)$u['id'], 'plan' => $plan, 'period' => $yearly ? 'year' : 'month']]);
    if (!empty($r['url'])) redirect($r['url']);
    flash('Checkout could not start. Please try again in a minute, or email hello@agints.tech.'); redirect('/pricing');
}
function page_checkout_done(): void
{
    $u = require_login();
    $id = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)input('checkout_id'));
    // Confirm with Polar straight away; the webhook also does this and is the source of truth.
    if ($id && ($c = polar('GET', '/checkouts/' . $id)) && in_array($c['status'] ?? '', ['succeeded', 'confirmed'], true)) {
        $plan = plan_for_product($c['product_id'] ?? ($c['product']['id'] ?? null));
        if ($plan && (($c['external_customer_id'] ?? ($c['metadata']['user_id'] ?? null)) == 'u' . $u['id'] || ($c['metadata']['user_id'] ?? '') == (string)$u['id']))
            q('UPDATE users SET plan = ?, plan_status = ? WHERE id = ?', [$plan, 'active', $u['id']]);
    }
    flash('Thank you! Your payment went through. Your plan is shown below (it can take a minute to update).');
    redirect('/account');
}

/* Self-serve refund: the latest payment, within the refund window (24 hours by default). */
function refund_offer(array $u): ?array
{
    if ($u['plan'] === 'free' || in_array($u['plan_status'], ['manual', 'team', ''], true) || !empty($u['demo'])) return null;
    $h = max(0, (int)cfg('refund_hours', 24)); if ($h === 0) return null;
    $o = one("SELECT ref, amount, net, currency, created_at FROM payments WHERE user_id = ? AND type = 'order.paid' AND ref IS NOT NULL AND amount > 0
        AND created_at > UTC_TIMESTAMP() - INTERVAL $h HOUR ORDER BY id DESC LIMIT 1", [$u['id']]);
    if (!$o) return null;
    $o['left'] = (int)$o['net'] + (int)val("SELECT COALESCE(SUM(net),0) FROM payments WHERE ref = ? AND type = 'order.refunded'", [$o['ref']]);
    $o['until'] = gmdate('Y-m-d H:i:s', strtotime($o['created_at'] . ' UTC') + $h * 3600);
    return $o;
}
function account_refund(array $u): void
{
    $o = refund_offer($u);
    if (!$o) { flash('There is no payment from the last ' . (int)cfg('refund_hours', 24) . ' hours to refund. You can still cancel any time under Billing and invoices.'); redirect('/account#overview'); }
    if (!input('agree')) { flash('Please tick the box to confirm that your paid plan ends now.'); redirect('/account#overview'); }
    if ($o['left'] > 0) {
        $r = polar('POST', '/refunds/', ['order_id' => $o['ref'], 'reason' => 'customer_request', 'amount' => $o['left'], 'comment' => 'Self-serve refund from the account page', 'revoke_benefits' => true]);
        if (empty($r['id'])) { flash('The refund could not be made automatically. Please email hello@agints.tech and we will refund you by hand.'); redirect('/account#overview'); }
        q('INSERT INTO payments (event_id, user_id, type, ref, created_at) VALUES (?, ?, ?, ?, ?)', ['refund-request-' . token(8), $u['id'], 'refund.requested', $o['ref'], now()]);
    }
    if (!empty($u['polar_sub_id'])) polar('DELETE', '/subscriptions/' . rawurlencode((string)$u['polar_sub_id']));
    q("UPDATE users SET plan = 'free', plan_status = 'refunded', plan_renews = NULL WHERE id = ?", [$u['id']]);
    flash($o['left'] > 0 ? 'Done. Your payment is being refunded to your card (it usually shows within 5 to 10 days) and your plan is now Free.' : 'Done. Your paid plan has ended and you won\'t be charged again. Your plan is now Free.');
    redirect('/account');
}

/* Polar webhook (Standard Webhooks). Verifies the signature, then updates the user's plan. */
function webhook_polar(): void
{
    $body = (string)file_get_contents('php://input');
    $id = $_SERVER['HTTP_WEBHOOK_ID'] ?? ''; $ts = $_SERVER['HTTP_WEBHOOK_TIMESTAMP'] ?? ''; $sig = $_SERVER['HTTP_WEBHOOK_SIGNATURE'] ?? '';
    $secret = (string)cfg('polar_webhook_secret', '');
    if ($secret === '' || $id === '' || !ctype_digit($ts) || abs(time() - (int)$ts) > 300) { http_response_code(400); exit; }
    $content = "$id.$ts.$body";
    $keys = [(string)base64_decode(preg_replace('/^whsec_/', '', $secret), true), $secret]; // new scheme, then Polar's older scheme
    $ok = false;
    foreach ($keys as $k) {
        if ($k === '') continue;
        $expect = base64_encode(hash_hmac('sha256', $content, $k, true));
        foreach (preg_split('/\s+/', trim($sig)) as $part) { [$v, $s] = array_pad(explode(',', $part, 2), 2, ''); if ($v === 'v1' && hash_equals($expect, $s)) $ok = true; }
    }
    if (!$ok) { http_response_code(401); exit; }
    $evt = json_decode($body, true); $type = (string)($evt['type'] ?? ''); $d = $evt['data'] ?? [];
    try { q('INSERT INTO payments (event_id, type, created_at) VALUES (?, ?, ?)', [$id, $type, now()]); }
    catch (PDOException $e) { http_response_code(202); exit; } // already handled (retry)
    $cust = $d['customer'] ?? [];
    $ext = (string)($cust['external_id'] ?? ($d['metadata']['user_id'] ?? ''));
    $uid = str_starts_with($ext, 'u') ? (int)substr($ext, 1) : (int)$ext;
    $u = $uid ? one('SELECT * FROM users WHERE id = ?', [$uid]) : null;
    if (!$u && !empty($cust['email'])) $u = one('SELECT * FROM users WHERE email = ?', [strtolower($cust['email'])]);
    if ($u) q('UPDATE payments SET user_id = ? WHERE event_id = ?', [$u['id'], $id]);
    if (str_starts_with($type, 'subscription.') && $u) {
        $plan = plan_for_product($d['product_id'] ?? ($d['product']['id'] ?? null));
        $status = (string)($d['status'] ?? '');
        $renews = !empty($d['current_period_end']) ? gmdate('Y-m-d H:i:s', strtotime($d['current_period_end'])) : null;
        if ($type === 'subscription.revoked' || in_array($status, ['revoked', 'incomplete_expired', 'unpaid'], true))
            q("UPDATE users SET plan = 'free', plan_status = ?, plan_renews = NULL WHERE id = ?", [$status ?: 'revoked', $u['id']]);
        elseif ($plan && in_array($status, ['active', 'trialing'], true))
            q('UPDATE users SET plan = ?, plan_status = ?, plan_renews = ?, polar_sub_id = ?, polar_customer_id = ?, plan_period = ? WHERE id = ?',
                [$plan, !empty($d['cancel_at_period_end']) ? 'canceling' : $status, $renews, $d['id'] ?? null, $cust['id'] ?? ($d['customer_id'] ?? null), period_for_product($d['product_id'] ?? ($d['product']['id'] ?? null)), $u['id']]);
        else q('UPDATE users SET plan_status = ? WHERE id = ?', [$status, $u['id']]);
    }
    if ($type === 'order.paid' || $type === 'order.created') {
        $amt = (int)($d['total_amount'] ?? ($d['net_amount'] ?? ($d['amount'] ?? 0)));
        q('UPDATE payments SET amount = ?, net = ?, currency = ?, ref = ? WHERE event_id = ?', [$amt, (int)($d['net_amount'] ?? $amt), strtolower((string)($d['currency'] ?? 'usd')), $d['id'] ?? null, $id]);
    }
    if ($type === 'order.refunded' && !empty($d['id'])) {
        // Polar sends the order's total refunded so far; record only what is new, as a negative amount.
        $total = (int)($d['refunded_amount'] ?? 0) + (int)($d['refunded_tax_amount'] ?? 0);
        $before = -(int)val("SELECT COALESCE(SUM(amount),0) FROM payments WHERE ref = ? AND type = 'order.refunded'", [$d['id']]);
        $netBefore = -(int)val("SELECT COALESCE(SUM(net),0) FROM payments WHERE ref = ? AND type = 'order.refunded'", [$d['id']]);
        q('UPDATE payments SET amount = ?, net = ?, currency = ?, ref = ? WHERE event_id = ?', [-max(0, $total - $before), -max(0, (int)($d['refunded_amount'] ?? 0) - $netBefore), strtolower((string)($d['currency'] ?? 'usd')), $d['id'], $id]);
        // A full refund ends the subscription straight away; Polar then sends subscription.revoked and the account goes to Free.
        if (($d['status'] ?? '') === 'refunded' && !empty($d['subscription_id']) && cfg('refund_revokes', true))
            polar('DELETE', '/subscriptions/' . rawurlencode((string)$d['subscription_id']));
    }
    http_response_code(202);
}

/* ---------- Embed (Business) ---------- */
function page_embed(string $slug): void
{
    $all = tools(); if (!isset($all[$slug]) || !accounts_on()) abort(404);
    $u = embed_owner((string)input('k'));
    if (!$u || trim($u['embed_domains']) === '') abort(404);
    $own = (string)parse_url(base_url(), PHP_URL_HOST);
    $anc = implode(' ', array_map(fn($d) => $d === $own ? rtrim(base_url(), '/') : 'https://' . $d, explode(' ', trim($u['embed_domains']))));
    header_remove('X-Frame-Options'); header_remove('Cross-Origin-Opener-Policy');
    header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' blob: data:; worker-src 'self' blob:; frame-ancestors $anc; base-uri 'self'; form-action 'self'; object-src 'none'");
    [$name, $industry, $icon, , $blurb, , $scripts] = $all[$slug];
    stat_hit('e:' . substr($slug, 0, 18));
    embed_stat((int)$u['id'], 'open:' . $slug);
    $site = strtolower((string)parse_url((string)($_SERVER['HTTP_REFERER'] ?? ''), PHP_URL_HOST));
    if ($site !== '' && $site !== (string)parse_url(base_url(), PHP_URL_HOST)) embed_stat((int)$u['id'], 'site:' . $site);
    render('tools/' . $slug, ['title' => $name, 'desc' => $blurb, 'industry' => $industry, 'icon' => $icon, 'slug' => $slug, 'scripts' => $scripts, 'robots' => 'noindex',
        'brand' => brand_of($u), 'ekey' => $u['embed_key']], 'layout_embed');
}

/* ---------- Admin ---------- */
function page_admin(): void
{
    require_admin();
    $byPlan = []; foreach (all('SELECT plan, COUNT(*) n FROM users WHERE demo = 0 GROUP BY plan') as $r) $byPlan[$r['plan']] = (int)$r['n'];
    $price = fn($p) => (float)preg_replace('/[^\d.]/', '', (string)cfg('price_' . $p, $p === 'pro' ? '4' : '19'));
    $yprice = fn($p) => (float)preg_replace('/[^\d.]/', '', (string)cfg('price_' . $p . '_yearly', $p === 'pro' ? '44' : '190'));
    $paying = all("SELECT plan, plan_period, COUNT(*) n FROM users WHERE demo = 0 AND plan <> 'free' AND plan_status IN ('active','trialing','canceling') GROUP BY plan, plan_period");
    $mrr = 0; foreach ($paying as $r) $mrr += ($r['plan_period'] === 'year' ? $yprice($r['plan']) / 12 : $price($r['plan'])) * (int)$r['n'];
    $gr = google_ready();
    render('admin/index', ['title' => 'Admin', 'robots' => 'noindex', 'gLive' => $gr['key'] && $gr['ga'], 'scripts' => [['/assets/js/admin-google.js', false]],
        'users' => (int)val('SELECT COUNT(*) FROM users WHERE demo = 0'), 'new30' => (int)val('SELECT COUNT(*) FROM users WHERE demo = 0 AND created_at > UTC_TIMESTAMP() - INTERVAL 30 DAY'),
        'blocked' => (int)val('SELECT COUNT(*) FROM users WHERE blocked = 1'), 'views30' => (int)val("SELECT COALESCE(SUM(n),0) FROM metrics WHERE k LIKE 'pv:%' AND day > UTC_DATE() - INTERVAL 30 DAY"),
        'byPlan' => $byPlan, 'mrr' => $mrr, 'rev30' => (int)val("SELECT COALESCE(SUM(amount),0) FROM payments WHERE type LIKE 'order.%' AND created_at > UTC_TIMESTAMP() - INTERVAL 30 DAY"),
        'revAll' => (int)val("SELECT COALESCE(SUM(amount),0) FROM payments WHERE type LIKE 'order.%'"),
        'interest' => all("SELECT type, COUNT(*) n FROM payments WHERE type LIKE 'interest.%' GROUP BY type"),
        'recent' => all('SELECT id, email, plan, created_at FROM users WHERE demo = 0 ORDER BY id DESC LIMIT 8'),
        'events' => all('SELECT p.*, u.email FROM payments p LEFT JOIN users u ON u.id = p.user_id ORDER BY p.id DESC LIMIT 10'),
        'usage' => usage(), 'daily' => daily_series(30)]);
}
function page_admin_users(): void
{
    require_admin();
    $s = str('q', 100); $plan = str('plan', 20);
    $sql = 'SELECT * FROM users WHERE 1'; $p = [];
    if ($s !== '') { $sql .= ' AND (email LIKE ? OR name LIKE ?)'; $p[] = "%$s%"; $p[] = "%$s%"; }
    if (isset(plans()[$plan])) { $sql .= ' AND plan = ?'; $p[] = $plan; }
    if (input('blocked')) $sql .= ' AND blocked = 1';
    if (!input('demo')) $sql .= ' AND demo = 0';
    render('admin/users', ['title' => 'Users · Admin', 'robots' => 'noindex', 'list' => all($sql . ' ORDER BY id DESC LIMIT 200', $p), 's' => $s, 'plan' => $plan]);
}
function page_admin_user(string $id): void
{
    $me = require_admin();
    $u = one('SELECT * FROM users WHERE id = ?', [(int)$id]); if (!$u) abort(404);
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf(); demo_guard($me);
        $a = (string)input('a');
        if ($a === 'block' && (int)$u['id'] !== (int)$me['id']) { q('UPDATE users SET blocked = 1, blocked_reason = ? WHERE id = ?', [str('reason', 255), $u['id']]); flash('User blocked. They are logged out and cannot log in.'); }
        if ($a === 'unblock') { q("UPDATE users SET blocked = 0, blocked_reason = '' WHERE id = ?", [$u['id']]); flash('User unblocked.'); }
        if ($a === 'plan' && isset(plans()[input('plan')])) { q('UPDATE users SET plan = ?, plan_status = ? WHERE id = ?', [input('plan'), input('plan') === 'free' ? '' : 'manual', $u['id']]); flash('Plan changed.'); }
        elseif ($a === 'role' && in_array(input('role'), ['user', 'admin'], true) && (int)$u['id'] !== (int)$me['id']) { q('UPDATE users SET role = ? WHERE id = ?', [input('role'), $u['id']]); flash('Role changed.'); }
        elseif ($a === '2fa-off') { q('UPDATE users SET totp_secret = NULL, totp_on = 0, totp_last = 0, totp_recovery = NULL WHERE id = ?', [$u['id']]); send_mail($u['email'], 'Two-step sign-in is off for your Agints account', "We turned off two-step sign-in for your Agints account, as you asked. You can turn it on again under Account → Security.\n\nIf you didn't ask for this, reply to this email straight away.\n\nAgints"); flash('Two-step sign-in turned off for this user.'); }
        elseif ($a === 'verify') { q('UPDATE users SET verified = 1, verify_token = NULL WHERE id = ?', [$u['id']]); flash('Marked as confirmed.'); }
        elseif ($a === 'reset') { $tok = token(24); q('UPDATE users SET reset_token = ?, reset_expires = UTC_TIMESTAMP() + INTERVAL 1 HOUR WHERE id = ?', [hash('sha256', $tok), $u['id']]); send_mail($u['email'], 'Reset your Agints password', "Choose a new password here (the link works for 1 hour):\n" . url('/reset/' . $tok) . "\n\nAgints"); flash('Password reset email sent.'); }
        elseif ($a === 'delete' && (int)$u['id'] !== (int)$me['id'] && input('confirm') === $u['email']) { pc_forget_user((int)$u['id']); q('DELETE FROM users WHERE id = ?', [$u['id']]); flash('User deleted.'); redirect('/admin/users'); }
        redirect('/admin/users/' . $u['id']);
    }
    render('admin/user', ['title' => $u['email'] . ' · Admin', 'robots' => 'noindex', 'u' => $u, 'me' => $me,
        'events' => all('SELECT * FROM payments WHERE user_id = ? ORDER BY id DESC LIMIT 30', [$u['id']])]);
}
