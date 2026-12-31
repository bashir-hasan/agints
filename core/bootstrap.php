<?php
// Agints.tech: everyday tools that never upload your files. No sign-up.
declare(strict_types=1);

const APP_NAME = 'Agints';
const APP_VERSION = '3.71.2';
const SUPPORT_URL = 'https://bashir.gumroad.com/coffee'; // one-time tips (Gumroad). '' hides every Support button.
const GA4_DEFAULT = 'G-Q71LXWR4Y3'; // Agints.tech Google Analytics 4 property
define('ROOT', dirname(__DIR__));
define('APP', __DIR__);

$cfgFile = ROOT . '/config.php';
if (!is_file($cfgFile)) {
    http_response_code(503);
    exit('Agints is not configured yet. Copy config.sample.php to config.php and fill it in.');
}
$CONFIG = require $cfgFile;
date_default_timezone_set('UTC');
ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED);

// Settings: config.php first, then any value an admin saved in Admin → Settings (stored as settings.k = 'cfg:<key>').
// Database login and the admin key always come from config.php, so a bad setting can never lock you out.
const CFG_FILE_ONLY = ['db_host', 'db_name', 'db_user', 'db_pass', 'db_port', 'admin_key', 'base_url', 'force_https', 'trust_cloudflare'];
$GLOBALS['CFG_DB'] = null;
function cfg(string $k, $default = null)
{
    global $CONFIG;
    if (!in_array($k, CFG_FILE_ONLY, true)) {
        if ($GLOBALS['CFG_DB'] === null) {
            $GLOBALS['CFG_DB'] = [];
            if (($CONFIG['db_name'] ?? '') !== '') {
                try { foreach (db()->query("SELECT k, v FROM settings WHERE k LIKE 'cfg:%'") as $r) $GLOBALS['CFG_DB'][substr($r['k'], 4)] = json_decode((string)$r['v'], true); } catch (Throwable $e) {}
            }
        }
        if (array_key_exists($k, $GLOBALS['CFG_DB'])) return $GLOBALS['CFG_DB'][$k];
    }
    return $CONFIG[$k] ?? $default;
}
function cfg_save(string $k, $v): void
{
    if (in_array($k, CFG_FILE_ONLY, true)) return;
    if ($v === null) q('DELETE FROM settings WHERE k = ?', ['cfg:' . $k]);
    else q('REPLACE INTO settings (k, v) VALUES (?, ?)', ['cfg:' . $k, json_encode($v)]);
    $GLOBALS['CFG_DB'] = null;
}
function cfg_source(string $k): string { global $CONFIG; cfg($k); return array_key_exists($k, $GLOBALS['CFG_DB'] ?? []) ? 'admin' : (array_key_exists($k, $CONFIG) ? 'config.php' : 'default'); }

/* ---------- Database (optional: only used for anonymous daily page counts) ---------- */
function db_on(): bool { return (string)cfg('db_name', '') !== ''; }
function db(): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;
    $pdo = new PDO('mysql:host=' . cfg('db_host', 'localhost') . ';dbname=' . cfg('db_name') . ';charset=utf8mb4',
        (string)cfg('db_user'), (string)cfg('db_pass'), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    $pdo->exec("SET time_zone = '+00:00'");
    return $pdo;
}
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function one(string $sql, array $p = []): ?array { $r = q($sql, $p)->fetch(); return $r ?: null; }
function all(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function val(string $sql, array $p = []) { $r = q($sql, $p)->fetchColumn(); return $r === false ? null : $r; }
function insert(string $t, array $d): int
{
    $cols = array_keys($d);
    q("INSERT INTO `$t` (`" . implode('`,`', $cols) . "`) VALUES (" . implode(',', array_fill(0, count($cols), '?')) . ")", array_values($d));
    return (int)db()->lastInsertId();
}
function update(string $t, array $d, string $where, array $p = []): void
{
    $set = implode(',', array_map(fn($c) => "`$c` = ?", array_keys($d)));
    q("UPDATE `$t` SET $set WHERE $where", array_merge(array_values($d), $p));
}
function now(): string { return gmdate('Y-m-d H:i:s'); }

/* ---------- Helpers ---------- */
function e($s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function token(int $bytes = 16): string { return bin2hex(random_bytes($bytes)); }
function base_url(): string { return rtrim((string)cfg('base_url', 'https://agints.tech'), '/'); }
function url(string $path = '/'): string { return base_url() . $path; }
function input(string $k, $d = '') { return $_POST[$k] ?? $_GET[$k] ?? $d; }
function str(string $k, int $max = 500): string { return mb_substr(trim((string)input($k)), 0, $max); }
function redirect(string $to): void { header('Location: ' . tr_link($to, lang()), true, 303); exit; }
function json_out($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
function abort(int $code = 404): void { http_response_code($code); render('error', ['code' => $code, 'title' => $code === 404 ? 'Not found' : 'Something went wrong']); exit; }

function admin_icon(string $k): string
{
    $d = [
        'home' => '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
        'chart' => '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
        'users' => '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.5 14.8c1.7.7 2.7 2.4 3 5.2"/>',
        'block' => '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
        'talk' => '<path d="M17 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v3l-4-3H9a2 2 0 0 1-2-2v-1"/><path d="M3 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8l-4 3v-3a2 2 0 0 1-1-2z"/>',
        'chat' => '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7"/><path d="M8.5 14h4.5"/>',
        'blog' => '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5"/><path d="M8.5 12.5h7"/><path d="M8.5 16.5h5"/>',
        'cog' => '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
        'pulse' => '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
        'site' => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
        'me' => '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5"/>',
        'out' => '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
        'menu' => '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
        'close' => '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
        'side' => '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="m15 10-2 2 2 2"/>',
        'theme' => '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
        'google' => '<path d="M20.5 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.8a4.1 4.1 0 0 1-1.8 2.7"/><path d="M15 16.5A5.9 5.9 0 0 1 6.3 13.4"/><path d="M6.3 10.6A5.9 5.9 0 0 1 15.9 8"/><path d="M18.3 5.6A8.9 8.9 0 1 0 20.5 12.2"/>',
        'more' => '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    ][$k] ?? '';
    return '<svg class="adm-i" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $d . '</svg>';
}

function admin_shell(string $content): string
{
    $path = '/' . trim((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
    $blk = isset($_GET['blocked']);
    $on = [
        'dash' => $path === '/admin', 'an' => $path === '/admin/analytics', 'goo' => str_starts_with($path, '/admin/google'),
        'users' => str_starts_with($path, '/admin/users') && !$blk, 'blk' => $blk,
        'blog' => str_starts_with($path, '/admin/blog'), 'set' => $path === '/admin/settings', 'cmt' => str_starts_with($path, '/admin/comments'), 'chat' => str_starts_with($path, '/admin/chat'),
    ];
    $groups = [
        'Overview' => [['/admin', 'Dashboard', 'home', $on['dash']], ['/admin/analytics', 'Analytics', 'chart', $on['an']], ['/admin/google', 'Google data', 'google', $on['goo']]],
        'People' => [['/admin/users', 'Users', 'users', $on['users']], ['/admin/users?blocked=1', 'Blocked', 'block', $on['blk']]],
        'Manage' => [['/admin/blog', 'Blog', 'blog', $on['blog']], ['/admin/comments', 'Comments', 'chat', $on['cmt']], ['/admin/chat', 'Stranger chat', 'talk', $on['chat']], ['/admin/settings', 'Settings', 'cog', $on['set']]],
        'Shortcuts' => [['/stats', 'Public usage', 'pulse', false], ['/', 'Back to site', 'site', false], ['/account', 'My account', 'me', false]],
    ];
    $held = cmt_held_count(); $chatRep = chat_report_count();
    $link = fn($href, $label, $ic, $active) => '<a href="' . e($href) . '" title="' . e($label) . '"' . ($active ? ' class="on" aria-current="page"' : '') . '>' . admin_icon($ic) . '<span>' . e($label) . '</span>' . ($ic === 'chat' && $held ? '<b class="adm-badge" aria-label="' . $held . ' waiting">' . $held . '</b>' : '') . ($ic === 'talk' && $chatRep ? '<b class="adm-badge" aria-label="' . $chatRep . ' reports">' . $chatRep . '</b>' : '') . '</a>';
    $u = current_user() ?: [];
    $name = trim((string)($u['name'] ?? '')) ?: 'Admin';
    $mail = !empty($u['demo']) ? 'Demo account' : (string)($u['email'] ?? '');
    $brand = '<a class="adm-brand" href="/admin"><span class="mark" aria-hidden="true"><i></i></span><span>agints</span><em>admin</em></a>';

    $h = '<div class="adm">';
    $h .= '<aside class="adm-side" id="adm-side" aria-label="Admin menu"><div class="adm-head">' . $brand
        . '<button type="button" class="adm-ib adm-mini-btn" data-adm-mini aria-label="Collapse or expand the menu" title="Collapse menu">' . admin_icon('side') . '</button>'
        . '<button type="button" class="adm-ib adm-x" data-adm-close aria-label="Close menu">' . admin_icon('close') . '</button></div><nav class="adm-nav" aria-label="Admin">';
    foreach ($groups as $g => $items) {
        $h .= '<p class="adm-sec">' . e($g) . '</p>';
        foreach ($items as [$href, $label, $ic, $active]) $h .= $link($href, $label, $ic, $active);
    }
    $h .= '</nav><div class="adm-foot"><div class="adm-me" title="' . e($mail) . '"><span class="adm-av" aria-hidden="true">' . e(mb_strtoupper(mb_substr($name, 0, 1))) . '</span><span class="adm-who"><b>' . e($name) . '</b><small>' . e($mail) . '</small></span></div>'
        . '<div class="adm-acts"><button class="adm-ib" type="button" data-theme-toggle aria-label="Switch between dark and light mode" title="Dark or light mode">' . admin_icon('theme') . '</button>'
        . '<form method="post" action="/logout" class="adm-out">' . csrf_field() . '<button class="adm-ib" type="submit" aria-label="Log out" title="Log out">' . admin_icon('out') . '</button></form></div></div></aside>';
    $h .= '<div class="adm-scrim" data-adm-close hidden></div>';
    $h .= '<div class="adm-body"><header class="adm-top"><button type="button" class="adm-ib" data-adm-open aria-controls="adm-side" aria-expanded="false" aria-label="Open menu">' . admin_icon('menu') . '</button>' . $brand
        . '<button class="adm-ib" type="button" data-theme-toggle aria-label="Switch between dark and light mode">' . admin_icon('theme') . '</button></header>';
    $h .= '<div class="admin-main">' . $content . '</div></div>';
    $h .= '<nav class="adm-tabs" aria-label="Admin quick links">'
        . $link('/admin', 'Home', 'home', $on['dash']) . $link('/admin/google', 'Google', 'google', $on['goo'])
        . $link('/admin/users', 'Users', 'users', $on['users'] || $on['blk']) . $link('/admin/blog', 'Blog', 'blog', $on['blog'])
        . '<button type="button" data-adm-open aria-controls="adm-side" aria-expanded="false"' . ($on['set'] ? ' class="on"' : '') . '>' . admin_icon('more') . '<span>More</span></button></nav>';
    return $h . '</div>';
}
function render(string $view, array $vars = [], string $layout = 'layout'): void
{
    $__tool = isset($vars['slug']) && isset(tools()[$vars['slug']]) ? $vars['slug'] : null; // views may reuse $slug in loops
    extract($vars, EXTR_SKIP);
    ob_start();
    require APP . "/views/$view.php";
    $content = ob_get_clean();
    if (str_starts_with($view, 'admin/')) { $bare = true; $bodyClass = 'admin'; $content = admin_shell($content); }
    require APP . "/views/$layout.php";
}

/* ---------- Session, CSRF, flash ---------- */
function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('agints');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']) || cfg('force_https', true), 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
}
function csrf(): string { start_session(); return $_SESSION['csrf'] ??= token(); }
function csrf_field(): string { return '<input type="hidden" name="_csrf" value="' . e(csrf()) . '">'; }
function check_csrf(): void
{
    start_session();
    $have = (string)($_SESSION['csrf'] ?? ''); $sent = (string)($_POST['_csrf'] ?? '');
    if ($have === '' || !hash_equals($have, $sent)) abort(419);
}
function flash(?string $msg = null): ?string
{
    if ($msg === null && session_status() !== PHP_SESSION_ACTIVE && empty($_COOKIE['agints'])) return null; // no session yet: nothing to show, and no cookie needed
    start_session();
    if ($msg !== null) { $_SESSION['flash'] = $msg; return null; }
    $m = $_SESSION['flash'] ?? null; unset($_SESSION['flash']); return $m;
}

function analytics_on(): bool
{
    $p = (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    return !preg_match('#^/(admin|account|embed|api|webhooks|checkout|demo/)#', $p);
}
function analytics_hosts(): array
{
    if (!analytics_on()) return ['', '', ''];
    $s = $c = $i = '';
    if (cfg('ga4_id', GA4_DEFAULT)) { $s .= ' https://www.googletagmanager.com'; $c .= ' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com'; $i .= ' https://*.google-analytics.com https://www.googletagmanager.com'; }
    if (cfg('plausible_domain', '')) { $s .= ' https://plausible.io'; $c .= ' https://plausible.io'; }
    return [$s, $c, $i];
}
function asset_v(): string { $r = (int)cfg('cache_rev', 0); return APP_VERSION . ($r ? '.' . $r : ''); }

/* Page caching. Payment, account, admin, login, webhook and API addresses, form posts, and any response for a
   signed-in visitor or one that sets a cookie are never cached. Public pages for signed-out visitors may be cached
   by the browser (and by LiteSpeed, if turned on in Admin → Settings → Speed and cache). */
function cache_headers(): void
{
    header_register_callback(function () {
        $hl = headers_list(); $has = fn($n) => (bool)array_filter($hl, fn($h) => stripos($h, $n . ':') === 0);
        if ($has('Cache-Control') && !$has('Set-Cookie')) { if (!$has('X-LiteSpeed-Cache-Control')) header('X-LiteSpeed-Cache-Control: no-cache'); return; } // the route chose
        $path = (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
        $private = preg_match('#^/(account|admin|checkout|login|logout|signup|forgot|reset|verify|webhooks|api|team|embed|demo|downloads)(/|$)#', $path)
            || !empty($_COOKIE['agints']) || ($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET' || $has('Set-Cookie') || http_response_code() !== 200;
        $sec = (int)cfg('page_cache', 300);
        if ($private || $sec === 0) {
            header('Cache-Control: ' . ($private ? 'no-store, private' : 'no-cache'));
            header('X-LiteSpeed-Cache-Control: no-cache');
            return;
        }
        header("Cache-Control: public, max-age=$sec, stale-while-revalidate=" . ($sec * 2));
        header('Vary: Accept-Encoding, Cookie');
        if (cfg('ls_cache', false)) { header('X-LiteSpeed-Cache-Control: public, max-age=' . (int)cfg('ls_cache_ttl', 600)); header('X-LiteSpeed-Vary: cookie=agints'); }
        else header('X-LiteSpeed-Cache-Control: no-cache');
    });
}
function admin_cache_clear(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    cfg_save('cache_rev', (int)cfg('cache_rev', 0) + 1);
    header('X-LiteSpeed-Purge: *');
    flash('Caches cleared. Visitors get fresh pages, scripts and styles on their next visit, and the offline app updates itself.');
    redirect('/admin/settings?tab=speed');
}

function security_headers(): void
{
    // No inline scripts, no CDNs. 'wasm-unsafe-eval' only allows WebAssembly (used by OCR), not eval().
    // form-action includes Polar: Upgrade and Billing buttons post here and are then sent on to Polar's checkout and portal.
    // Analytics hosts are allowed only when an admin turned Google Analytics or Plausible on, and never on admin pages.
    [$as, $ac, $ai] = analytics_hosts();
    // The Two Strangers page may load Cloudflare's bot check (Turnstile), only there and only when an admin turned it on.
    $fr = '';
    if (preg_match('#^(/(es|fr|de|hi|bn|ar|zh|ja))?/chat/?$#', (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH)) && function_exists('human_on') && human_on()) { $as .= ' https://challenges.cloudflare.com'; $fr = " frame-src 'self' https://challenges.cloudflare.com;"; }
    header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:$ai; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'$as; connect-src 'self' blob: data: wss://data-stream.binance.vision$ac; worker-src 'self' blob:;$fr frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://polar.sh https://*.polar.sh; object-src 'none'");
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Cross-Origin-Opener-Policy: same-origin');
    header('Cross-Origin-Resource-Policy: same-origin');
    header('X-Permitted-Cross-Domain-Policies: none');
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    header_remove('X-Powered-By');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=(), usb=()');
    cache_headers();
}

require APP . '/migrate.php';
require APP . '/i18n.php';
require APP . '/translate.php';
require APP . '/tools.php';
require APP . '/tool_guides.php';
require APP . '/kit.php';
require APP . '/accounts.php';
require APP . '/twofa.php';
require APP . '/insights.php';
require APP . '/blog.php';
require APP . '/beam.php';
require APP . '/business.php';
require APP . '/admin_settings.php';
require APP . '/admin_blog.php';
require APP . '/google.php';
require APP . '/lab.php';
require APP . '/rates.php';
require APP . '/comments.php';
require APP . '/chat.php';
require APP . '/pchat.php';
require APP . '/og.php';
require APP . '/live.php';
if (db_on()) { try { migrate(); } catch (Throwable $e) { error_log('agints migrate: ' . $e->getMessage()); } }
