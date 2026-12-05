<?php
// Google Analytics 4 and Search Console data in the admin area.
// Reading data needs API access: a Google Cloud service account (its JSON key is saved in Admin → Settings → Google data),
// added as a Viewer on the GA4 property and as a user in Search Console. The G- measurement ID alone can only send data.
// No Google library: the access token is made with openssl (RS256 JWT) and cached for about 55 minutes.

function google_sa(): ?array
{
    $j = json_decode((string)cfg('google_sa_json', ''), true);
    return (is_array($j) && !empty($j['client_email']) && !empty($j['private_key'])) ? $j : null;
}
function google_ready(): array
{
    return ['key' => (bool)google_sa(), 'ga' => (string)cfg('ga4_property_id', '') !== '', 'gsc' => (string)cfg('gsc_site', '') !== ''];
}

function google_cache_get(string $k)
{
    if (!db_on()) return null;
    try { $r = json_decode((string)val('SELECT v FROM settings WHERE k = ?', ['gcache:' . $k]), true); } catch (Throwable $e) { return null; }
    return (is_array($r) && ($r['exp'] ?? 0) > time()) ? $r['data'] : null;
}
function google_cache_put(string $k, $data, int $ttl): void
{
    if (db_on()) try { q('REPLACE INTO settings (k, v) VALUES (?, ?)', ['gcache:' . $k, json_encode(['exp' => time() + $ttl, 'data' => $data])]); } catch (Throwable $e) {}
}
function google_cache_clear(): void { if (db_on()) try { q("DELETE FROM settings WHERE k LIKE 'gcache:%'"); } catch (Throwable $e) {} }

function google_b64(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }

/** Returns [token, error]. */
function google_token(): array
{
    $sa = google_sa(); if (!$sa) return [null, 'Add the service account key in Settings → Google data.'];
    if (!function_exists('curl_init') || !function_exists('openssl_sign')) return [null, 'This server needs the PHP curl and openssl extensions.'];
    $ck = 'token:' . substr(hash('sha256', $sa['client_email'] . $sa['private_key']), 0, 16);
    if ($t = google_cache_get($ck)) return [$t, null];
    $now = time();
    $head = google_b64(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
    $claim = google_b64(json_encode(['iss' => $sa['client_email'], 'scope' => 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly',
        'aud' => 'https://oauth2.googleapis.com/token', 'iat' => $now, 'exp' => $now + 3600]));
    $key = openssl_pkey_get_private($sa['private_key']); if (!$key) return [null, 'The saved key could not be read. Paste the whole JSON file again.'];
    if (!openssl_sign($head . '.' . $claim, $sig, $key, OPENSSL_ALGO_SHA256)) return [null, 'Could not sign the request with the key.'];
    $c = curl_init('https://oauth2.googleapis.com/token');
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15, CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query(['grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer', 'assertion' => $head . '.' . $claim . '.' . google_b64($sig)])]);
    $res = json_decode((string)curl_exec($c), true) ?: []; curl_close($c);
    if (empty($res['access_token'])) return [null, 'Google did not accept the key: ' . ($res['error_description'] ?? $res['error'] ?? 'no answer') . '.'];
    google_cache_put($ck, $res['access_token'], max(60, (int)($res['expires_in'] ?? 3600) - 300));
    return [$res['access_token'], null];
}

/** Returns [data, error]. */
function google_api(string $url, array $body): array
{
    [$tok, $err] = google_token(); if (!$tok) return [null, $err];
    $c = curl_init($url);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($body),
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $tok, 'Content-Type: application/json']]);
    $raw = curl_exec($c); $code = curl_getinfo($c, CURLINFO_RESPONSE_CODE); curl_close($c);
    $j = json_decode((string)$raw, true) ?: [];
    if ($code >= 300) {
        $msg = $j['error']['message'] ?? ('HTTP ' . $code);
        if ($code === 403) $msg .= ' Make sure ' . (google_sa()['client_email'] ?? 'the service account') . ' has access.';
        error_log('agints google ' . $code . ' ' . substr((string)$raw, 0, 300));
        return [null, $msg];
    }
    return [$j, null];
}

/* ---------- GA4 ---------- */
function ga_rows(array $r): array
{
    $out = [];
    foreach ($r['rows'] ?? [] as $row) {
        $out[] = ['d' => array_map(fn($x) => $x['value'] ?? '', $row['dimensionValues'] ?? []), 'm' => array_map(fn($x) => (float)($x['value'] ?? 0), $row['metricValues'] ?? [])];
    }
    return $out;
}
function ga_prop(): string { return 'https://analyticsdata.googleapis.com/v1beta/properties/' . preg_replace('/\D/', '', (string)cfg('ga4_property_id', '')); }

function ga_realtime(): array
{
    if ($c = google_cache_get('rt')) return [$c, null];
    $u = ga_prop() . ':runRealtimeReport';
    [$tot, $err] = google_api($u, ['metrics' => [['name' => 'activeUsers']], 'minuteRanges' => [['name' => 'last5', 'startMinutesAgo' => 4, 'endMinutesAgo' => 0], ['name' => 'last30', 'startMinutesAgo' => 29, 'endMinutesAgo' => 0]]]);
    if ($err) return [null, $err];
    $n5 = 0; $n30 = 0;
    foreach ($tot['rows'] ?? [] as $row) { $nm = $row['dimensionValues'][0]['value'] ?? ''; $v = (int)($row['metricValues'][0]['value'] ?? 0); if ($nm === 'last5') $n5 = $v; else $n30 = $v; }
    $by = fn($dim, $lim = 8) => ga_rows(google_api($u, ['dimensions' => [['name' => $dim]], 'metrics' => [['name' => 'activeUsers']], 'limit' => $lim])[0] ?? []);
    $mins = array_fill(0, 30, 0);
    foreach ($by('minutesAgo', 30) as $r) { $i = (int)$r['d'][0]; if ($i >= 0 && $i < 30) $mins[$i] = (int)$r['m'][0]; }
    $data = ['now5' => $n5, 'now30' => $n30, 'minutes' => array_reverse($mins), 'pages' => $by('unifiedScreenName'), 'countries' => $by('country'),
        'devices' => $by('deviceCategory', 4), 'at' => gmdate('H:i:s')];
    google_cache_put('rt', $data, 25);
    return [$data, null];
}

function ga_report(int $days): array
{
    $ck = 'ga' . $days; if ($c = google_cache_get($ck)) return [$c, null];
    $u = ga_prop() . ':runReport'; $range = [['startDate' => $days . 'daysAgo', 'endDate' => 'today']];
    [$t, $err] = google_api($u, ['dateRanges' => $range, 'metrics' => array_map(fn($m) => ['name' => $m], ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration'])]);
    if ($err) return [null, $err];
    $m = ga_rows($t)[0]['m'] ?? [0, 0, 0, 0, 0, 0];
    $rep = fn(string $dim, string $metric, int $lim, array $order = []) => ga_rows(google_api($u, ['dateRanges' => $range, 'dimensions' => [['name' => $dim]], 'metrics' => [['name' => $metric]], 'limit' => $lim,
        'orderBys' => $order ?: [['metric' => ['metricName' => $metric], 'desc' => true]]])[0] ?? []);
    $daily = []; foreach ($rep('date', 'activeUsers', 400, [['dimension' => ['dimensionName' => 'date']]]) as $r) $daily[$r['d'][0]] = (int)$r['m'][0];
    $data = ['users' => (int)$m[0], 'new' => (int)$m[1], 'sessions' => (int)$m[2], 'views' => (int)$m[3], 'engagement' => (float)$m[4], 'duration' => (float)$m[5],
        'daily' => $daily, 'pages' => $rep('pagePath', 'screenPageViews', 10), 'channels' => $rep('sessionDefaultChannelGroup', 'sessions', 8),
        'sources' => $rep('sessionSource', 'sessions', 8), 'countries' => $rep('country', 'activeUsers', 10), 'devices' => $rep('deviceCategory', 'activeUsers', 4),
        'languages' => $rep('language', 'activeUsers', 8), 'events' => $rep('eventName', 'eventCount', 10)];
    google_cache_put($ck, $data, 900);
    return [$data, null];
}

/* ---------- Search Console ---------- */
function gsc_report(int $days): array
{
    $ck = 'gsc' . $days; if ($c = google_cache_get($ck)) return [$c, null];
    $site = (string)cfg('gsc_site', '');
    $u = 'https://searchconsole.googleapis.com/webmasters/v3/sites/' . rawurlencode($site) . '/searchAnalytics/query';
    $end = gmdate('Y-m-d'); $start = gmdate('Y-m-d', time() - $days * 86400);
    $q = fn(array $dims, int $lim) => google_api($u, ['startDate' => $start, 'endDate' => $end, 'dimensions' => $dims, 'rowLimit' => $lim, 'dataState' => 'all']);
    [$t, $err] = $q([], 1); if ($err) return [null, $err];
    $tot = $t['rows'][0] ?? ['clicks' => 0, 'impressions' => 0, 'ctr' => 0, 'position' => 0];
    $daily = []; foreach (($q(['date'], 500)[0]['rows'] ?? []) as $r) $daily[$r['keys'][0]] = ['c' => (int)$r['clicks'], 'i' => (int)$r['impressions']];
    $rows = fn($dim, $lim) => array_map(fn($r) => ['k' => $r['keys'][0], 'c' => (int)$r['clicks'], 'i' => (int)$r['impressions'], 'ctr' => (float)$r['ctr'], 'p' => (float)$r['position']], $q([$dim], $lim)[0]['rows'] ?? []);
    $data = ['clicks' => (int)$tot['clicks'], 'impressions' => (int)$tot['impressions'], 'ctr' => (float)$tot['ctr'], 'position' => (float)$tot['position'],
        'daily' => $daily, 'queries' => $rows('query', 15), 'pages' => $rows('page', 10), 'countries' => $rows('country', 8), 'devices' => $rows('device', 3)];
    google_cache_put($ck, $data, 1800);
    return [$data, null];
}

/* ---------- Pages ---------- */
function page_admin_google(): void
{
    $u = require_admin();
    $days = (int)input('days'); if (!in_array($days, [7, 28, 90], true)) $days = 28;
    if (input('refresh') && empty($u['demo'])) google_cache_clear();
    $ready = google_ready(); $ga = $gsc = null; $gaErr = $gscErr = null;
    if ($ready['key'] && $ready['ga']) [$ga, $gaErr] = ga_report($days);
    if ($ready['key'] && $ready['gsc']) [$gsc, $gscErr] = gsc_report($days);
    render('admin/google', ['title' => 'Google data · Admin', 'robots' => 'noindex', 'days' => $days, 'ready' => $ready, 'ga' => $ga, 'gaErr' => $gaErr, 'gsc' => $gsc, 'gscErr' => $gscErr,
        'scripts' => [['/assets/js/admin-google.js', false]]]);
}

function api_admin_google_live(): void
{
    require_admin(); header('Cache-Control: no-store');
    $r = google_ready(); if (!$r['key'] || !$r['ga']) json_out(['error' => 'Not set up'], 400);
    [$d, $err] = ga_realtime();
    json_out($d ? $d : ['error' => $err], $d ? 200 : 502);
}

function admin_google_test(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u); header('Cache-Control: no-store');
    google_cache_clear(); $r = google_ready(); $out = [];
    if (!$r['key']) json_out(['error' => 'Save the service account key first.'], 400);
    [$tok, $err] = google_token(); if (!$tok) json_out(['error' => $err], 400);
    $out[] = 'Key works (' . google_sa()['client_email'] . ').';
    if ($r['ga']) { [, $e] = ga_realtime(); $out[] = $e ? 'Analytics: ' . $e : 'Analytics: connected.'; } else $out[] = 'Analytics: add the property ID.';
    if ($r['gsc']) { [, $e] = gsc_report(7); $out[] = $e ? 'Search Console: ' . $e : 'Search Console: connected.'; } else $out[] = 'Search Console: add the property.';
    json_out(['ok' => true, 'message' => implode(' ', $out)]);
}
