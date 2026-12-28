<?php
/* =====================================================================================================
   Live visitor counter: "N online now" and "N visitors so far".
   - Counted only from a real browser: the page's script pings after the page has been visible for a few
     seconds, and again every minute while it stays open. Crawlers, link previews and headless browsers
     are left out (by user agent on the server and by navigator.webdriver in the page).
   - Each browser keeps a random ID in its own storage. We store only a salted hash of it, never an IP address.
   - "Online now" = browsers that pinged in the last 2 minutes. "In 24 hours" = different browsers seen in the last 24 hours. "Visitors" = different browsers since the counter started.
   ===================================================================================================== */

const LIVE_WINDOW = 120;

function live_on(): bool { return (bool)cfg('live_counter', true); }
function live_is_bot(): bool
{
    $ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
    if ($ua === '' || strlen($ua) < 25) return true;
    return (bool)preg_match('/bot|crawl|spider|slurp|scrap|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|skype|curl|wget|python|httpclient|java\/|go-http|okhttp|axios|node-fetch|phantom|selenium|puppeteer|playwright|monitor|uptime|pingdom|gtmetrix|feedfetcher|mediapartners|bingpreview|yandex|baidu|semrush|ahrefs|mj12|dotbot|petal/i', $ua);
}
function live_counts(): array
{
    static $c = null; if ($c !== null) return $c;
    try {
        $online = (int)val('SELECT COUNT(*) FROM site_visitors WHERE last_seen > UTC_TIMESTAMP() - INTERVAL ' . LIVE_WINDOW . ' SECOND');
        $day = (int)val('SELECT COUNT(*) FROM site_visitors WHERE last_seen > UTC_TIMESTAMP() - INTERVAL 24 HOUR');
        $total = (int)val("SELECT v FROM settings WHERE k = 'visitors_total'");
    } catch (Throwable $e) { $online = 0; $day = 0; $total = 0; }
    $online = max(1, $online); return $c = ['online' => $online, 'day' => max($day, $online), 'total' => max($total, $online)];
}

/* POST /api/live  {id, count}  → {online, total} */
function api_live(): void
{
    header('Cache-Control: no-store');
    if (!live_on()) json_out(['off' => true]);
    $in = json_decode((string)file_get_contents('php://input'), true) ?: [];
    $id = (string)($in['id'] ?? '');
    $count = !empty($in['count']) && preg_match('/^[a-f0-9]{32}$/', $id) && !live_is_bot()
        && cmt_same_origin();
    if ($count) {
        $vid = sha1($id . '|' . cfg('secret', 'agints') . '|live');
        $known = (bool)q('UPDATE site_visitors SET last_seen = UTC_TIMESTAMP() WHERE vid = ?', [$vid])->rowCount();
        if (!$known && !val('SELECT 1 FROM site_visitors WHERE vid = ?', [$vid])) {
            // Clearing browser storage over and over should not pump the total: at most 30 new browsers per network per day.
            $ipk = ip_key(); $day = gmdate('Y-m-d');
            q('INSERT INTO site_newvis (ipk, day, n) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE n = n + 1', [$ipk, $day]);
            if ((int)val('SELECT n FROM site_newvis WHERE ipk = ? AND day = ?', [$ipk, $day]) <= 30) {
                $added = q('INSERT IGNORE INTO site_visitors (vid, first_day, last_seen) VALUES (?, ?, UTC_TIMESTAMP())', [$vid, $day])->rowCount();
                if ($added) q("INSERT INTO settings (k, v) VALUES ('visitors_total', '1') ON DUPLICATE KEY UPDATE v = CAST(v AS UNSIGNED) + 1");
            }
        }
        if (mt_rand(1, 200) === 1) q('DELETE FROM site_newvis WHERE day < UTC_DATE() - INTERVAL 2 DAY');
    }
    $out = live_counts();
    // People in Talk to a stranger right now (waiting or chatting), for the chat page and the home card.
    if (function_exists('chat_on') && chat_on()) { try { $out['chat'] = (int)val("SELECT COUNT(*) FROM chat_peers WHERE state IN ('wait','chat') AND seen > UTC_TIMESTAMP() - INTERVAL 20 SECOND"); } catch (Throwable $e) {} }
    json_out($out);
}

/* ---------- Blog post views ----------
   A view counts when a real browser has had the post open on screen for 5 seconds: once per browser per post per day.
   Crawlers, link previews and automated browsers are left out, as for the visitor counter. */
function post_views(?string $slug = null)
{
    static $all = null;
    if ($all === null) { $all = []; try { foreach (all('SELECT slug, views FROM post_views') as $r) $all[$r['slug']] = (int)$r['views']; } catch (Throwable $e) {} }
    return $slug === null ? $all : ($all[$slug] ?? 0);
}
/* POST /api/view  {slug, id}  → {views} */
function api_post_view(): void
{
    header('Cache-Control: no-store');
    $in = json_decode((string)file_get_contents('php://input'), true) ?: [];
    $slug = (string)($in['slug'] ?? ''); $id = (string)($in['id'] ?? '');
    if (!isset(blog_posts()[$slug])) json_out(['error' => 'post'], 404);
    if (preg_match('/^[a-f0-9]{32}$/', $id) && !live_is_bot() && cmt_same_origin()) {
        $vid = sha1($id . '|' . cfg('secret', 'agints') . '|view');
        $new = q('INSERT IGNORE INTO post_view_seen (slug, vid, day) VALUES (?, ?, UTC_DATE())', [$slug, $vid])->rowCount();
        if ($new) q('INSERT INTO post_views (slug, views, last_at) VALUES (?, 1, UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE views = views + 1, last_at = UTC_TIMESTAMP()', [$slug]);
        if (mt_rand(1, 100) === 1) q('DELETE FROM post_view_seen WHERE day < UTC_DATE() - INTERVAL 2 DAY');
    }
    json_out(['views' => (int)val('SELECT views FROM post_views WHERE slug = ?', [$slug])]);
}
