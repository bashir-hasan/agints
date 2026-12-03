<?php
/* Two-step sign-in with an authenticator app (TOTP, RFC 6238): Google Authenticator, Microsoft Authenticator, 1Password, Authy and others.
   The secret is stored encrypted with the site secret. Ten one-time recovery codes are stored as hashes. */

function b32_encode(string $bin): string
{
    $a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; $bits = ''; $out = '';
    foreach (str_split($bin) as $c) $bits .= str_pad(decbin(ord($c)), 8, '0', STR_PAD_LEFT);
    foreach (str_split($bits, 5) as $chunk) $out .= $a[bindec(str_pad($chunk, 5, '0'))];
    return $out;
}
function b32_decode(string $s): string
{
    $a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; $bits = ''; $out = '';
    foreach (str_split(strtoupper(preg_replace('/[^A-Za-z2-7]/', '', $s))) as $c) $bits .= str_pad(decbin(strpos($a, $c)), 5, '0', STR_PAD_LEFT);
    foreach (str_split($bits, 8) as $b) if (strlen($b) === 8) $out .= chr(bindec($b));
    return $out;
}
function totp_at(string $secretB32, int $step): string
{
    $h = hash_hmac('sha1', pack('J', $step), b32_decode($secretB32), true);
    $o = ord($h[19]) & 0xf;
    $n = ((ord($h[$o]) & 0x7f) << 24 | ord($h[$o + 1]) << 16 | ord($h[$o + 2]) << 8 | ord($h[$o + 3])) % 1000000;
    return str_pad((string)$n, 6, '0', STR_PAD_LEFT);
}
/* Returns the time step that matched (one step either side allows for a phone clock that is slightly off), or 0. */
function totp_check(string $secretB32, string $code, int $after = 0): int
{
    $code = preg_replace('/\D/', '', $code); if (strlen($code) !== 6) return 0;
    $now = intdiv(time(), 30);
    foreach ([0, -1, 1] as $d) { $s = $now + $d; if ($s > $after && hash_equals(totp_at($secretB32, $s), $code)) return $s; }
    return 0;
}
function twofa_key(): string { return hash('sha256', 'totp|' . cfg('secret', ''), true); }
function twofa_seal(string $plain): string
{
    $iv = random_bytes(12); $ct = openssl_encrypt($plain, 'aes-256-gcm', twofa_key(), OPENSSL_RAW_DATA, $iv, $tag);
    return base64_encode($iv . $tag . $ct);
}
function twofa_open(?string $sealed): ?string
{
    $raw = base64_decode((string)$sealed, true); if (!$raw || strlen($raw) < 29) return null;
    $p = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', twofa_key(), OPENSSL_RAW_DATA, substr($raw, 0, 12), substr($raw, 12, 16));
    return $p === false ? null : $p;
}
function twofa_on(array $u): bool { return !empty($u['totp_on']) && !empty($u['totp_secret']); }
function recovery_hash(string $c): string { return hash('sha256', strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $c)) . '|' . cfg('secret', '')); }
function recovery_new(): array
{
    $codes = []; $a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for ($i = 0; $i < 10; $i++) { $c = ''; for ($j = 0; $j < 10; $j++) $c .= $a[random_int(0, strlen($a) - 1)]; $codes[] = substr($c, 0, 5) . '-' . substr($c, 5); }
    return $codes;
}
/* Checks an app code or a recovery code for this user and records its use. */
function twofa_verify(array $u, string $code): bool
{
    $secret = twofa_open($u['totp_secret'] ?? null);
    if ($secret && ($step = totp_check($secret, $code, (int)($u['totp_last'] ?? 0)))) { q('UPDATE users SET totp_last = ? WHERE id = ?', [$step, $u['id']]); return true; }
    $left = json_decode((string)($u['totp_recovery'] ?? '[]'), true) ?: [];
    $h = recovery_hash($code);
    foreach ($left as $i => $x) if (hash_equals($x, $h)) {
        unset($left[$i]); q('UPDATE users SET totp_recovery = ? WHERE id = ?', [json_encode(array_values($left)), $u['id']]);
        send_mail($u['email'], 'A recovery code was used on your Agints account', "Someone signed in to your Agints account with one of your recovery codes. " . count($left) . " codes are left.\n\nIf this wasn't you, change your password now: " . url('/forgot') . "\n\nAgints");
        return true;
    }
    return false;
}

/* After the password is right: log in, or ask for the code first. */
function finish_login(array $u, string $to = '/account', string $msg = ''): void
{
    if (twofa_on($u)) {
        start_session(); session_regenerate_id(true);
        $_SESSION['p2fa'] = ['uid' => (int)$u['id'], 'at' => time(), 'to' => $to, 'msg' => $msg];
        redirect('/login/code');
    }
    log_in($u); if ($msg) flash($msg); redirect($to);
}
function page_login_code(): void
{
    if (!accounts_on()) abort(404);
    start_session(); $p = $_SESSION['p2fa'] ?? null;
    if (!$p || time() - $p['at'] > 600) { unset($_SESSION['p2fa']); flash('Please log in again.'); redirect('/login'); }
    $u = one('SELECT * FROM users WHERE id = ? AND blocked = 0', [$p['uid']]); if (!$u) { unset($_SESSION['p2fa']); redirect('/login'); }
    $err = null; $rec = (bool)input('recovery');
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        if (too_many('2fa:' . $u['id'], 6, 15)) $err = 'Too many tries. Please wait 15 minutes and log in again.';
        elseif (twofa_verify($u, (string)input('code'))) {
            unset($_SESSION['p2fa']); log_in($u); if ($p['msg']) flash($p['msg']);
            redirect(str_starts_with($p['to'], '/') && !str_starts_with($p['to'], '//') ? $p['to'] : '/account');
        } else $err = $rec ? 'That recovery code isn\'t right or was already used.' : 'That code isn\'t right. Check the time on your phone and try the newest code.';
    }
    render('auth/code', ['title' => 'Two-step sign-in', 'err' => $err, 'rec' => $rec, 'robots' => 'noindex']);
}

/* Account → Security: set up and turn off. */
function page_account_2fa(): void
{
    $u = require_login(); demo_guard($u);
    if (twofa_on($u)) redirect('/account#security');
    start_session();
    if (empty($_SESSION['totp_new'])) $_SESSION['totp_new'] = b32_encode(random_bytes(20));
    $secret = $_SESSION['totp_new']; $err = null; $codes = null;
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        if (too_many('2fa-setup:' . $u['id'], 10, 15)) $err = 'Too many tries. Please wait 15 minutes.';
        elseif (!($step = totp_check($secret, (string)input('code')))) $err = 'That code isn\'t right. Type the 6-digit code your app shows now.';
        else {
            $codes = recovery_new();
            q('UPDATE users SET totp_secret = ?, totp_on = 1, totp_last = ?, totp_recovery = ?, session_ver = session_ver + 1 WHERE id = ?',
                [twofa_seal($secret), $step, json_encode(array_map('recovery_hash', $codes)), $u['id']]);
            unset($_SESSION['totp_new']);
            log_in(one('SELECT * FROM users WHERE id = ?', [$u['id']])); // other devices are signed out; this one stays in
            send_mail($u['email'], 'Two-step sign-in is on for your Agints account', "Two-step sign-in was turned on for your Agints account. From now on you will be asked for a code from your authenticator app when you log in.\n\nIf this wasn't you, reply to this email straight away.\n\nAgints");
        }
    }
    $label = rawurlencode('Agints:' . $u['email']);
    render('account/2fa', ['title' => 'Two-step sign-in', 'robots' => 'noindex', 'err' => $err, 'codes' => $codes, 'secret' => $secret,
        'uri' => "otpauth://totp/$label?secret=$secret&issuer=Agints&algorithm=SHA1&digits=6&period=30",
        'scripts' => [['/assets/vendor/qrcode/qrcode.js', false], ['/assets/js/twofa.js', false]]]);
}
function account_2fa_post(array $u, string $action): void
{
    if (!twofa_on($u)) redirect('/account#security');
    if (!password_verify((string)input('password'), $u['pass_hash'])) { flash('Your password is not right.'); redirect('/account#security'); }
    if (!twofa_verify($u, (string)input('code'))) { flash('That code isn\'t right. Use a code from your app or one of your recovery codes.'); redirect('/account#security'); }
    if ($action === '2fa-off') {
        q('UPDATE users SET totp_secret = NULL, totp_on = 0, totp_last = 0, totp_recovery = NULL WHERE id = ?', [$u['id']]);
        send_mail($u['email'], 'Two-step sign-in is off for your Agints account', "Two-step sign-in was turned off for your Agints account.\n\nIf this wasn't you, change your password now: " . url('/forgot') . "\n\nAgints");
        flash('Two-step sign-in is off.'); redirect('/account#security');
    }
    // New recovery codes
    $codes = recovery_new();
    q('UPDATE users SET totp_recovery = ? WHERE id = ?', [json_encode(array_map('recovery_hash', $codes)), $u['id']]);
    render('account/2fa', ['title' => 'New recovery codes', 'robots' => 'noindex', 'err' => null, 'codes' => $codes, 'secret' => '', 'uri' => '', 'scripts' => [['/assets/js/twofa.js', false]]]);
    exit;
}
