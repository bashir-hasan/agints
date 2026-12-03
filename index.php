<?php
declare(strict_types=1);
require __DIR__ . '/core/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = '/' . trim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/', '/');
if ($path !== '/sw.js') security_headers();

$routes = [
    ['GET', '/', fn() => render('home', ['title' => null])],
    ['GET', '/(' . implode('|', array_map('preg_quote', array_keys(tools()))) . ')', 'page_tool'],
    ['GET', '/privacy', fn() => render('privacy', ['title' => 'Privacy'])],
    ['GET', '/terms', fn() => render('terms', ['title' => 'Terms'])],
    ['GET', '/about', fn() => render('about', ['title' => 'About'])],
    ['GET', '/setup', 'page_setup'],
    ['GET', '/stats', 'page_stats'],
    ['GET', '/pricing', 'page_pricing'],
    ['GET|POST', '/signup', 'page_signup'],
    ['GET|POST', '/login', 'page_login'],
    ['POST', '/logout', 'page_logout'],
    ['GET|POST', '/forgot', 'page_forgot'],
    ['GET|POST', '/reset/([a-f0-9]{48})', 'page_reset'],
    ['GET', '/verify/([a-f0-9]{48})', 'page_verify'],
    ['GET', '/account', 'page_account'],
    ['POST', '/account/(profile|resend|brand-clear|embed|embed-key|billing|delete)', 'account_post'],
    ['GET|POST', '/api/brand', 'api_brand'],
    ['POST', '/checkout/(pro|business)', 'page_checkout'],
    ['GET', '/checkout/done', 'page_checkout_done'],
    ['POST', '/webhooks/polar', 'webhook_polar'],
    ['GET', '/embed/([a-z0-9-]+)', 'page_embed'],
    ['GET', '/admin', 'page_admin'],
    ['GET', '/admin/users', 'page_admin_users'],
    ['GET|POST', '/admin/users/(\\d+)', 'page_admin_user'],
    ['POST', '/api/used', 'api_used'],
    ['GET', '/sw.js', 'service_worker'],
    ['GET', '/robots.txt', function () { header('Content-Type: text/plain'); echo "User-agent: *\nDisallow: /setup\nSitemap: " . url('/sitemap.xml') . "\n"; }],
    ['GET', '/sitemap.xml', function () {
        header('Content-Type: application/xml');
        echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach (array_merge(['/'], array_map('tool_url', array_keys(tools())), ['/about', '/pricing', '/stats', '/privacy', '/terms']) as $p) echo '<url><loc>' . e(url($p)) . '</loc></url>';
        echo '</urlset>';
    }],
];

foreach ($routes as [$m, $pattern, $handler]) {
    if (!in_array($method, explode('|', $m), true)) continue;
    if (preg_match('#^' . $pattern . '$#', $path, $args)) {
        array_shift($args);
        try { $handler(...$args); }
        catch (Throwable $e) { error_log('agints: ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine()); abort(500); }
        exit;
    }
}
abort(404);
