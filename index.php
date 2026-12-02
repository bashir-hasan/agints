<?php
declare(strict_types=1);
require __DIR__ . '/core/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = '/' . trim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/', '/');
security_headers();

$routes = [
    ['GET', '/', fn() => render('home', ['title' => null])],
    ['GET|POST', '/scam', 'page_scam'],
    ['POST|OPTIONS', '/api/check', 'api_check'],
    ['GET', '/subscriptions', fn() => render('subs', ['title' => 'Subscription finder'])],
    ['GET|POST', '/split', 'page_split_new'],
    ['GET', '/split/([a-f0-9]{24})', 'page_split'],
    ['POST', '/split/([a-f0-9]{24})/(person|expense)', 'split_action'],
    ['POST', '/split/([a-f0-9]{24})/(delete)/(\d+)', 'split_action'],
    ['GET', '/files', fn() => render('files', ['title' => 'Private file tools'])],
    ['GET|POST', '/care', 'page_care_new'],
    ['GET', '/care/([a-f0-9]{24})', 'page_care'],
    ['POST', '/care/([a-f0-9]{24})/(item|test|remove)', 'care_action'],
    ['POST', '/care/([a-f0-9]{24})/(delete)/(\d+)', 'care_action'],
    ['GET|POST', '/warranty', 'page_warranty_new'],
    ['GET', '/warranty/([a-f0-9]{24})', 'page_warranty'],
    ['POST', '/warranty/([a-f0-9]{24})/(item|remove)', 'warranty_action'],
    ['POST', '/warranty/([a-f0-9]{24})/(delete)/(\d+)', 'warranty_action'],
    ['GET', '/warranty/([a-f0-9]{24})/letter/(\d+)', 'page_warranty_letter'],
    ['GET', '/extension', fn() => render('extension', ['title' => 'Browser extension'])],
    ['GET', '/privacy', fn() => render('privacy', ['title' => 'Privacy'])],
    ['GET', '/terms', fn() => render('terms', ['title' => 'Terms'])],
    ['GET', '/about', fn() => render('about', ['title' => 'About'])],
    ['POST', '/tg/hook', 'telegram_webhook'],
    ['GET|POST', '/setup', 'page_setup'],
    ['GET', '/robots.txt', function () { header('Content-Type: text/plain'); echo "User-agent: *\nDisallow: /split/\nDisallow: /care/\nDisallow: /warranty/\nDisallow: /setup\nSitemap: " . url('/sitemap.xml') . "\n"; }],
    ['GET', '/sitemap.xml', function () {
        header('Content-Type: application/xml');
        echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach (['/', '/scam', '/subscriptions', '/split', '/files', '/care', '/warranty', '/extension', '/about', '/privacy', '/terms'] as $p) echo '<url><loc>' . e(url($p)) . '</loc></url>';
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
