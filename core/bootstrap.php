<?php
// Agints.tech: everyday tools that never upload your files. No sign-up.
declare(strict_types=1);

const APP_NAME = 'Agints';
const APP_VERSION = '3.28.0';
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

function admin_shell(string $content): string
{
    $path = '/' . trim((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
    $blk = isset($_GET['blocked']);
    $links = [['/admin', 'Dashboard', $path === '/admin'], ['/admin/analytics', 'Analytics', $path === '/admin/analytics'],
        ['/admin/users', 'Users', str_starts_with($path, '/admin/users') && !$blk], ['/admin/users?blocked=1', 'Blocked', $blk], ['/admin/blog', 'Blog', str_starts_with($path, '/admin/blog')], ['/admin/settings', 'Settings', $path === '/admin/settings'], ['/stats', 'Public usage', false], ['/', 'Back to site', false], ['/account', 'My account', false]];
    $h = '<div class="admin-shell"><nav class="aside" aria-label="Admin"><a class="brand" href="/admin"><span class="mark" aria-hidden="true"><i></i></span>agints <em>admin</em></a>';
    foreach ($links as [$href, $label, $on]) $h .= '<a href="' . e($href) . '"' . ($on ? ' class="on" aria-current="page"' : '') . '>' . e($label) . '</a>';
    $h .= '<button class="theme-btn" type="button" data-theme-toggle aria-label="Switch between dark and light mode" style="margin:8px 12px 0;color:var(--paper)">◐</button>';
    $h .= '<form method="post" action="/logout" class="asideout">' . csrf_field() . '<button type="submit">Log out</button></form>';
    return $h . '</nav><div class="admin-main">' . $content . '</div></div>';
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
    header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:$ai; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'$as; connect-src 'self' blob: data:$ac; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://polar.sh https://*.polar.sh; object-src 'none'");
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Cross-Origin-Opener-Policy: same-origin');
    header('Cross-Origin-Resource-Policy: same-origin');
    header('X-Permitted-Cross-Domain-Policies: none');
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    header_remove('X-Powered-By');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=(), usb=(), interest-cohort=()');
    cache_headers();
}

require APP . '/migrate.php';
require APP . '/i18n.php';
require APP . '/translate.php';
require APP . '/tools.php';
require APP . '/kit.php';
require APP . '/accounts.php';
require APP . '/twofa.php';
require APP . '/insights.php';
require APP . '/blog.php';
require APP . '/beam.php';
require APP . '/business.php';
require APP . '/admin_settings.php';
require APP . '/admin_blog.php';
if (db_on()) { try { migrate(); } catch (Throwable $e) { error_log('agints migrate: ' . $e->getMessage()); } }
