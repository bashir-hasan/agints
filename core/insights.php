<?php
// Privacy-friendly analytics, per-IP free limits, blocking support and demo accounts.
// No IP address is ever stored: IPs are hashed with a salt that changes every day, so they can't be linked across days.

function client_ip(): string
{
    if (cfg('trust_cloudflare', false) && !empty($_SERVER['HTTP_CF_CONNECTING_IP'])) return (string)$_SERVER['HTTP_CF_CONNECTING_IP'];
    return (string)($_SERVER['REMOTE_ADDR'] ?? '');
}
// IPv6 users often get a whole /64 block, so we count the block, not the single address.
function ip_key(): string
{
    $ip = client_ip();
    if (str_contains($ip, ':') && ($bin = @inet_pton($ip)) !== false) $ip = bin2hex(substr($bin, 0, 8));
    return hash('sha256', $ip . '|' . gmdate('Y-m-d') . '|' . cfg('secret', ''));
}
function ip_used(): int
{
    if (!db_on()) return 0;
    try { return (int)val('SELECT n FROM ip_usage WHERE k = ? AND day = UTC_DATE()', [ip_key()]); } catch (Throwable $e) { return 0; }
}
function ip_count_task(): void
{
    if (!db_on()) return;
    try { q('INSERT INTO ip_usage (k, day, n) VALUES (?, UTC_DATE(), 1) ON DUPLICATE KEY UPDATE n = n + 1', [ip_key()]); } catch (Throwable $e) {}
}
function free_ip_limit(): int { return max(free_limit(), (int)cfg('free_ip_daily_limit', 30)); }
function demo_limit(): int { return max(1, (int)cfg('demo_daily_limit', 20)); }

/* ---------- Aggregate analytics: counts only ---------- */
function metric(string $k, int $by = 1): void
{
    try { q('INSERT INTO metrics (day, k, n) VALUES (UTC_DATE(), ?, ?) ON DUPLICATE KEY UPDATE n = n + VALUES(n)', [mb_substr($k, 0, 120), $by]); } catch (Throwable $e) {}
}
function track_view(string $path): void
{
    if (!db_on()) return;
    $ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
    if ($ua === '' || preg_match('/bot|crawl|spider|slurp|facebookexternalhit|preview|headless|monitor|curl|wget|python|httpclient/i', $ua)) {
        $name = preg_match('/(GPTBot|ClaudeBot|PerplexityBot|Google-Extended|Googlebot|bingbot|Applebot|DuckDuckBot|YandexBot|Baiduspider|facebookexternalhit)/i', $ua, $m) ? strtolower($m[1]) : 'other';
        metric('bot:' . $name); return;
    }
    metric('pv:' . $path);
    metric('dev:' . (preg_match('/Mobi|Android|iPhone|iPad/i', $ua) ? 'mobile' : 'desktop'));
    $ref = (string)($_SERVER['HTTP_REFERER'] ?? '');
    $host = strtolower((string)parse_url($ref, PHP_URL_HOST));
    $self = strtolower((string)parse_url(base_url(), PHP_URL_HOST));
    if ($host !== '' && $host !== $self) metric('ref:' . preg_replace('/^www\./', '', $host));
    elseif ($host === '') metric('ref:(direct)');
    $cc = strtoupper((string)($_SERVER['HTTP_CF_IPCOUNTRY'] ?? ''));
    if (preg_match('/^[A-Z]{2}$/', $cc)) metric('cc:' . $cc);
    if (preg_match('/[?&]utm_source=([\w.-]{1,40})/', (string)($_SERVER['QUERY_STRING'] ? '?' . $_SERVER['QUERY_STRING'] : ''), $m)) metric('utm:' . strtolower($m[1]));
}

function daily_series(int $days): array
{
    $since = "UTC_DATE() - INTERVAL " . ($days - 1) . " DAY";
    $daily = [];
    for ($i = $days - 1; $i >= 0; $i--) $daily[gmdate('Y-m-d', strtotime("-$i day"))] = ['views' => 0, 'tasks' => 0, 'opens' => 0, 'signups' => 0, 'paid' => 0];
    foreach (all("SELECT day, SUM(n) n FROM metrics WHERE day >= $since AND k LIKE 'pv:%' GROUP BY day") as $r) $daily[$r['day']]['views'] = (int)$r['n'];
    foreach (all("SELECT day, SUM(CASE WHEN agent LIKE 'd:%' THEN n ELSE 0 END) t, SUM(CASE WHEN agent NOT LIKE 'd:%' AND agent NOT LIKE 'e:%' THEN n ELSE 0 END) o FROM stats WHERE day >= $since GROUP BY day") as $r) { $daily[$r['day']]['tasks'] = (int)$r['t']; $daily[$r['day']]['opens'] = (int)$r['o']; }
    foreach (all("SELECT DATE(created_at) day, COUNT(*) n FROM users WHERE created_at >= $since AND demo = 0 GROUP BY DATE(created_at)") as $r) if (isset($daily[$r['day']])) $daily[$r['day']]['signups'] = (int)$r['n'];
    foreach (all("SELECT DATE(created_at) day, SUM(amount) n FROM payments WHERE created_at >= $since AND type LIKE 'order.%' GROUP BY DATE(created_at)") as $r) if (isset($daily[$r['day']])) $daily[$r['day']]['paid'] = (int)$r['n'];
    return $daily;
}

function page_admin_analytics(): void
{
    require_admin();
    $days = in_array((int)input('days'), [7, 30, 90], true) ? (int)input('days') : 30;
    $since = "UTC_DATE() - INTERVAL " . ($days - 1) . " DAY";
    $top = fn(string $prefix, int $limit = 12) => all("SELECT SUBSTRING(k, " . (strlen($prefix) + 1) . ") name, SUM(n) n FROM metrics WHERE day >= $since AND k LIKE ? GROUP BY k ORDER BY n DESC LIMIT $limit", [$prefix . '%']);
    $daily = daily_series($days);
    render('admin/analytics', ['title' => 'Analytics · Admin', 'robots' => 'noindex', 'days' => $days, 'daily' => $daily,
        'pages' => $top('pv:', 15), 'refs' => $top('ref:'), 'countries' => $top('cc:'), 'devices' => $top('dev:', 3), 'bots' => $top('bot:'), 'utm' => $top('utm:'),
        'tools' => all("SELECT REPLACE(agent, 'd:', '') name, SUM(n) n FROM stats WHERE day >= $since AND agent LIKE 'd:%' GROUP BY agent ORDER BY n DESC"),
        'embeds' => all("SELECT REPLACE(agent, 'e:', '') name, SUM(n) n FROM stats WHERE day >= $since AND agent LIKE 'e:%' GROUP BY agent ORDER BY n DESC")]);
}

/* ---------- Demo accounts for reviewers ---------- */
function demo_on(): bool { return accounts_on() && (bool)cfg('demo_on', true); }
function page_demo(): void
{
    if (!demo_on()) abort(404);
    render('demo', ['title' => 'Try the demo', 'desc' => 'Try Agints Pro, Business and the admin dashboard with demo accounts. No sign-up.', 'robots' => 'noindex']);
}
function demo_login(string $kind): void
{
    if (!demo_on()) abort(404);
    check_csrf();
    if (too_many('demo', 30, 60)) abort(429);
    $email = "demo-$kind@agints.demo";
    $u = one('SELECT * FROM users WHERE email = ?', [$email]);
    $host = (string)parse_url(base_url(), PHP_URL_HOST);
    $set = ['plan' => $kind === 'business' || $kind === 'admin' ? 'business' : 'pro', 'plan_status' => 'manual', 'demo' => 1, 'verified' => 1, 'blocked' => 0,
        'role' => $kind === 'admin' ? 'admin' : 'user', 'name' => 'Demo ' . ucfirst($kind)];
    if ($kind !== 'pro') { $set['embed_domains'] = $host; $set['embed_key'] = $u['embed_key'] ?? token(16); }
    if (!$u) { $id = insert('users', $set + ['email' => $email, 'pass_hash' => password_hash(token(32), PASSWORD_DEFAULT), 'created_at' => now()]); }
    else { update('users', $set, 'id = ?', [$u['id']]); $id = (int)$u['id']; }
    start_session(); session_regenerate_id(true); $_SESSION['uid'] = $id; $_SESSION['seen'] = time(); unset($_SESSION['csrf']);
    flash('You are using a demo ' . ($kind === 'admin' ? 'admin (read-only, emails hidden)' : ucfirst($kind)) . ' account. Changes are disabled; tool use is limited to ' . demo_limit() . ' tasks a day.');
    redirect($kind === 'admin' ? '/admin' : '/account');
}
function demo_guard(array $u): void { if (!empty($u['demo'])) { flash('This is disabled in the demo account.'); redirect($_SERVER['HTTP_REFERER'] ?? '/account'); } }
// In the demo admin view, real customers' emails are masked.
function shown_email(string $email): string
{
    $me = current_user();
    if (!$me || empty($me['demo']) || str_ends_with($email, '@agints.demo')) return $email;
    [$a, $d] = array_pad(explode('@', $email, 2), 2, '');
    return mb_substr($a, 0, 1) . '•••@' . (str_contains($d, '.') ? mb_substr($d, 0, 1) . '•••' . substr($d, strrpos($d, '.')) : '•••');
}
