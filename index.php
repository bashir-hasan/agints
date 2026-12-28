<?php
declare(strict_types=1);
require __DIR__ . '/core/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'HEAD') $method = 'GET'; // link previews (LinkedIn, Slack) check pages with HEAD first; PHP sends headers only
$rawPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = '/' . trim($rawPath, '/');
// Language prefix: /es/pricing is the Spanish page of /pricing. The page is built in English and translated on the way out.
if (preg_match('#^/(' . implode('|', array_keys(array_diff_key(langs(), ['en' => 1]))) . ')(/.*)?$#', $path, $lm)) {
    $rest = ($lm[2] ?? '') === '' ? '/' : $lm[2];
    // Machine files and payment/admin addresses exist only once, without a prefix.
    if (preg_match(TR_NOPREFIX, $rest)) { header('Location: ' . $rest, true, 302); exit; }
    // One address per page: /es/ is /es (the canonical, the language links and the sitemap all use /es).
    if ($method === 'GET' && $rawPath === '/' . $lm[1] . '/') { $qs = (string)($_SERVER['QUERY_STRING'] ?? ''); header('Location: /' . $lm[1] . ($qs !== '' ? '?' . $qs : ''), true, 301); exit; }
    set_lang($lm[1]);
    $path = $rest;
}
$GLOBALS['__path'] = $path;
tr_start();
if ($path !== '/sw.js') security_headers();

$routes = [
    ['GET', '/', fn() => render('home', ['title' => null, 'scripts' => [['/assets/js/home.js', true], ['/assets/js/home-fx.js', false], ['/assets/js/rates.js', false]]])],
    ['GET', '/(' . implode('|', array_map('preg_quote', array_keys(tools()))) . ')', 'page_tool'],
    ['GET', '/tools', fn() => page_kit_index()],
    ['GET', '/i18n/(es|fr|de|hi|bn|ar|zh|ja)\.json', 'i18n_json'],
    ['GET', '/tools/index\.json', function () { set_lang((string)($_GET['l'] ?? 'en')); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: public, max-age=3600'); echo kit_index_json(); }],
    ['GET', '/tools/c/([a-z]+)', 'page_kit_index'],
    ['GET', '/tools/([a-z0-9-]+)', 'page_kit_tool'],
    ['GET', '/games', fn() => render('games', ['title' => 'Games: 15 free games with hundreds of levels', 'desc' => 'Brick breaker, Star defender, Dash runner, Box pusher, Unblock, Pipe flow, Gem swap, Stacker, Snake, Minesweeper, Maze chase, Word search, Sudoku, Pixel logic and Echo. Keyboard, mouse and touch. No sign-up, no ads.', 'scripts' => [['/assets/js/games/main.js', true]]])],
    ['GET', '/accessibility', fn() => render('accessibility', ['title' => 'Accessibility', 'desc' => 'How Agints works with keyboards, screen readers, high contrast, bigger text and reduced motion.'])],
    ['GET', '/r/([0-9a-z]{1,10}-[0-9a-f]{6})', 'page_invite'],
    ['GET', '/changelog', 'page_changelog'],
    ['GET', '/refund', fn() => render('refund', ['title' => 'Refund policy', 'desc' => 'Full refund within 24 hours of any Agints payment, from your account page or by email.'])],
    ['GET', '/rates', 'page_rates'],
    ['GET', '/lab', 'page_lab'],
    ['GET', '/lab/([a-z0-9-]+)', 'page_lab_item'],
    ['GET', '/privacy', fn() => render('privacy', ['title' => 'Privacy'])],
    ['GET', '/terms', fn() => render('terms', ['title' => 'Terms'])],
    ['GET', '/about', fn() => render('about', ['title' => 'About'])],
    ['GET', '/setup', 'page_setup'],
    ['GET', '/stats', 'page_stats'],
    ['GET', '/pricing', 'page_pricing'],
    ['GET|POST', '/signup', 'page_signup'],
    ['GET|POST', '/login', 'page_login'],
    ['GET|POST', '/login/code', 'page_login_code'],
    ['GET|POST', '/account/2fa', 'page_account_2fa'],
    ['POST', '/logout', 'page_logout'],
    ['GET|POST', '/forgot', 'page_forgot'],
    ['GET|POST', '/reset/([a-f0-9]{48})', 'page_reset'],
    ['GET', '/verify/([a-f0-9]{48})', 'page_verify'],
    ['GET', '/team/join/([a-f0-9]{48})', 'page_team_join'],
    ['GET', '/account', 'page_account'],
    ['POST', '/account/(profile|resend|embed|embed-key|billing|refund|2fa-off|2fa-codes|delete|logout-all|team-invite|team-remove|team-leave|brand)', 'account_post'],
    ['GET', '/api/quota', 'api_quota'],
    ['POST', '/checkout/(pro|business)', 'page_checkout'],
    ['GET', '/checkout/done', 'page_checkout_done'],
    ['POST', '/webhooks/polar', 'webhook_polar'],
    ['GET', '/embed/([a-z0-9-]+)', 'page_embed'],
    ['GET', '/admin', 'page_admin'],
    ['GET', '/admin/analytics', 'page_admin_analytics'],
    ['GET', '/admin/google', 'page_admin_google'],
    ['GET', '/admin/google/live', 'api_admin_google_live'],
    ['POST', '/admin/google/test', 'admin_google_test'],
    ['GET', '/demo', 'page_demo'],
    ['POST', '/demo/(pro|business|admin)', 'demo_login'],
    ['GET', '/blog/compress-video-for-email', 'page_moved_home'],
    ['GET', '/blog', 'page_blog'],
    ['GET', '/blog/feed.xml', 'blog_feed'],
    ['GET', '/blog/([a-z0-9-]+)', 'page_blog_post'],
    ['GET', '/llms.txt', 'llms_txt'],
    ['GET', '/llms-full.txt', 'llms_full_txt'],
    ['GET', '/chat', 'page_chat'],
    ['GET', '/chat/rooms', 'page_chat_rooms'],
    ['GET', '/chat/r/([a-z0-9-]+)', 'page_chat_room'],
    ['GET', '/og/([a-f0-9]{16})/([A-Za-z0-9_-]{10,900})\\.png', 'page_og'],
    ['GET', '/chat/me', 'page_pc_home'],
    ['GET', '/chat/c/(\\d+)', 'page_pc_conv'],
    ['GET', '/chat/join/([A-Za-z0-9_-]{8,24})', 'page_pc_join'],
    ['GET', '/chat/u/([A-Za-z0-9_-]{8,24})', 'page_pc_dm'],
    ['POST', '/api/pc/([a-z]+)', 'api_pc'],
    ['POST', '/api/live', 'api_live'],
    ['POST', '/api/view', 'api_post_view'],
    ['POST', '/api/room/join', 'api_room_join'],
    ['POST', '/api/room/poll', 'api_room_poll'],
    ['POST', '/api/room/send', 'api_room_send'],
    ['POST', '/api/room/leave', 'api_room_leave'],
    ['POST', '/api/room/report', 'api_room_report'],
    ['POST', '/api/room/remove', 'api_room_remove'],
    ['GET', '/api/chat/hello', 'api_chat_hello'],
    ['POST', '/api/chat/start', 'api_chat_start'],
    ['POST', '/api/chat/poll', 'api_chat_poll'],
    ['POST', '/api/chat/send', 'api_chat_send'],
    ['POST', '/api/chat/next', 'api_chat_next'],
    ['POST', '/api/chat/leave', 'api_chat_leave'],
    ['POST', '/api/chat/report', 'api_chat_report'],
    ['POST', '/api/chat/block', 'api_chat_block'],
    ['POST', '/api/chat/signal', 'api_chat_signal'],
    ['GET', '/api/chat/words', 'api_chat_words'],
    ['GET', '/admin/chat', 'page_admin_chat'],
    ['POST', '/admin/chat/action', 'admin_chat_action'],
    ['GET', '/api/comments', 'api_comments'],
    ['POST', '/api/comments', 'api_comment_post'],
    ['POST', '/api/comments/like', fn() => api_comment_vote('like')],
    ['POST', '/api/comments/report', fn() => api_comment_vote('report')],
    ['POST', '/api/comments/pin', 'api_comment_pin'],
    ['GET', '/admin/comments', 'page_admin_comments'],
    ['POST', '/admin/comments/action', 'admin_comments_action'],
    ['POST', '/admin/comments/rules', 'admin_comments_rules'],
    ['GET', '/admin/blog', 'page_admin_blog'],
    ['GET', '/admin/blog/edit', 'page_admin_blog_edit'],
    ['POST', '/admin/blog/save', 'admin_blog_save'],
    ['POST', '/admin/blog/action', 'admin_blog_action'],
    ['GET', '/admin/settings', 'page_admin_settings'],
    ['POST', '/admin/settings', 'admin_settings_save'],
    ['POST', '/admin/polar', 'admin_polar'],
    ['POST', '/admin/cache-clear', 'admin_cache_clear'],
    ['POST', '/admin/mail-test', 'admin_mail_test'],
    ['GET', '/admin/users', 'page_admin_users'],
    ['GET|POST', '/admin/users/(\\d+)', 'page_admin_user'],
    ['POST', '/api/used', 'api_used'],
    ['POST', '/api/beam', 'api_beam'],
    ['GET', '/(translate|transcribe|ask-pdf|video-compressor)', 'page_moved_home'],
    ['GET', '/downloads/agints-tools.zip', 'page_wp_plugin'],
    ['GET', '/downloads/agints-extension.zip', 'page_extension_zip'],
    ['GET', '/extension', fn() => render('extension', ['title' => 'Browser extension: right-click to use Agints', 'desc' => 'Right-click any image, PDF or page to compress, convert, remove a background, sign or make a QR code. Files stay on your device. For Chrome, Edge, Brave and Opera.'])],
    ['GET', '/sw.js', 'service_worker'],
    ['GET', '/robots.txt', 'robots_txt'],
    ['GET', '/sitemap.xml', 'sitemap_xml'],
];

foreach ($routes as [$m, $pattern, $handler]) {
    if (!in_array($method, explode('|', $m), true)) continue;
    if (preg_match('#^' . $pattern . '$#', $path, $args)) {
        array_shift($args);
        // Count public page views (aggregate only), not admin, API or machine files.
        if ($method === 'GET' && !preg_match('#^/(admin|api|account|setup|sw\.js|webhooks|embed|checkout|robots|sitemap|llms|blog/feed)#', $path)) {
            try { track_view($path); } catch (Throwable $e) {}
        }
        try { $handler(...$args); }
        catch (Throwable $e) { error_log('agints: ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine()); abort(500); }
        exit;
    }
}
abort(404);
