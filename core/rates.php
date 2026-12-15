<?php
/* Exchange rates: Bitcoin and the largest stablecoins (CoinGecko, refreshed every 10 minutes) and 160+ world currencies
   (ExchangeRate-API open access, updated once a day). Our server fetches and caches them, so visitors' browsers only talk to
   agints.tech. The optional Live mode on the page connects the visitor's own browser to Binance's public price feed. */

const RATES_FIAT_URL = 'https://open.er-api.com/v6/latest/USD';
const RATES_STABLE_URL = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=stablecoins&order=market_cap_desc&per_page=15&page=1&price_change_percentage=24h';
const RATES_BTC_URL = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin&price_change_percentage=24h';
const RATES_CRYPTO_TTL = 600;
// Currencies shown first in the ticker and the converter (1 USD = …).
const RATES_MAIN = ['EUR', 'GBP', 'BDT', 'INR', 'JPY', 'CNY', 'SAR', 'AED', 'PKR', 'CAD', 'AUD', 'CHF', 'SGD', 'MYR', 'TRY', 'KRW', 'IDR', 'BRL', 'MXN', 'NGN', 'EGP', 'ZAR', 'RUB', 'HKD'];
// Pairs Binance lists against USDT, used by Live mode.
const RATES_LIVE = ['BTC', 'USDC', 'FDUSD', 'TUSD', 'USDP', 'USDE'];

function rates_store_get(string $k): ?array
{
    try { $r = q('SELECT v FROM settings WHERE k = ?', ['rates:' . $k])->fetchColumn(); if ($r !== false) return json_decode((string)$r, true) ?: null; }
    catch (Throwable $e) { $f = sys_get_temp_dir() . '/agints-rates-' . $k . '.json'; if (is_file($f)) return json_decode((string)file_get_contents($f), true) ?: null; }
    return null;
}
function rates_store_put(string $k, array $v): void
{
    try { q('REPLACE INTO settings (k, v) VALUES (?, ?)', ['rates:' . $k, json_encode($v)]); }
    catch (Throwable $e) { @file_put_contents(sys_get_temp_dir() . '/agints-rates-' . $k . '.json', json_encode($v), LOCK_EX); }
}
function rates_http(string $url): ?array
{
    if (!function_exists('curl_init')) return null;
    $c = curl_init($url);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_HTTPHEADER => ['Accept: application/json'], CURLOPT_USERAGENT => 'Agints/' . APP_VERSION . ' (+https://agints.tech/rates)']);
    $body = curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
    if ($body === false || $code !== 200) return null;
    $j = json_decode((string)$body, true);
    return is_array($j) ? $j : null;
}
function rates_coin(array $c): ?array
{
    if (!isset($c['id'], $c['symbol'], $c['current_price']) || !is_numeric($c['current_price']) || (float)$c['current_price'] <= 0) return null;
    return ['id' => (string)$c['id'], 'sym' => strtoupper((string)$c['symbol']), 'name' => (string)($c['name'] ?? $c['symbol']), 'usd' => (float)$c['current_price'],
        'ch' => isset($c['price_change_percentage_24h']) && is_numeric($c['price_change_percentage_24h']) ? round((float)$c['price_change_percentage_24h'], 3) : null,
        'cap' => isset($c['market_cap']) && is_numeric($c['market_cap']) ? (float)$c['market_cap'] : null];
}
// Fetch whatever is due. Failed fetches are retried later (30 minutes for currencies, 4 minutes for crypto).
function rates_refresh(bool $force = false): void
{
    $now = time(); $meta = rates_store_get('meta') ?: [];
    $fx = rates_store_get('fx');
    $fxDue = $force || !$fx || $now >= (int)($fx['next'] ?? 0) + 120;
    if ($fxDue && $now - (int)($meta['fx_try'] ?? 0) > ($fx ? 1800 : 60)) {
        $meta['fx_try'] = $now; rates_store_put('meta', $meta);
        $j = rates_http(RATES_FIAT_URL);
        if ($j && ($j['result'] ?? '') === 'success' && is_array($j['rates'] ?? null)) {
            $rates = [];
            foreach ($j['rates'] as $k => $v) if (preg_match('/^[A-Z]{3}$/', (string)$k) && is_numeric($v) && $v > 0) $rates[$k] = (float)$v;
            $upd = (int)($j['time_last_update_unix'] ?? $now);
            $prev = $fx && (int)($fx['updated'] ?? 0) !== $upd ? ['updated' => (int)$fx['updated'], 'rates' => $fx['rates']] : ($fx['prev'] ?? null);
            rates_store_put('fx', ['updated' => $upd, 'next' => (int)($j['time_next_update_unix'] ?? $now + 86400), 'rates' => $rates, 'prev' => $prev]);
        }
    }
    $cx = rates_store_get('cx');
    $cxDue = $force || !$cx || $now - (int)($cx['updated'] ?? 0) >= RATES_CRYPTO_TTL;
    if ($cxDue && $now - (int)($meta['cx_try'] ?? 0) > 240) {
        $meta['cx_try'] = $now; rates_store_put('meta', $meta);
        $btc = rates_http(RATES_BTC_URL); $st = rates_http(RATES_STABLE_URL);
        $list = [];
        foreach ([$btc, $st] as $arr) if (is_array($arr)) foreach ($arr as $c) if (is_array($c) && ($x = rates_coin($c)) && !isset($list[$x['id']])) $list[$x['id']] = $x;
        if (isset($list['bitcoin']) || count($list) > 3) rates_store_put('cx', ['updated' => $now, 'coins' => array_values($list)]);
    }
}
// Cached data for pages. Stale data is served at once and refreshed after the page has been sent.
function rates_data(): array
{
    $fx = rates_store_get('fx'); $cx = rates_store_get('cx'); $now = time();
    if (!$fx || !$cx) { rates_refresh(); $fx = rates_store_get('fx'); $cx = rates_store_get('cx'); }
    elseif ($now >= (int)($fx['next'] ?? 0) + 120 || $now - (int)($cx['updated'] ?? 0) >= RATES_CRYPTO_TTL) {
        static $queued = false;
        if (!$queued) { $queued = true; register_shutdown_function(function () { if (function_exists('litespeed_finish_request')) litespeed_finish_request(); elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request(); ignore_user_abort(true); try { rates_refresh(); } catch (Throwable $e) {} }); }
    }
    $fiat = $fx['rates'] ?? []; $fiat['USD'] = 1.0;
    $ch = [];
    if (!empty($fx['prev']['rates'])) foreach ($fiat as $k => $v) { $p = $fx['prev']['rates'][$k] ?? null; if ($p) $ch[$k] = round(($v / $p - 1) * 100, 3); } // change of 1 USD in that currency since the previous daily update
    return ['fiat' => $fiat, 'fiatCh' => $ch, 'fiatAt' => (int)($fx['updated'] ?? 0), 'coins' => $cx['coins'] ?? [], 'coinAt' => (int)($cx['updated'] ?? 0)];
}
function rates_names(string $lang): array
{
    $out = [];
    if (class_exists('ResourceBundle')) {
        try { $b = ResourceBundle::create($lang, 'ICUDATA-curr'); $cur = $b ? $b->get('Currencies') : null; if ($cur) foreach ($cur as $code => $v) { $n = $v[1] ?? null; if (is_string($n)) $out[$code] = $n; } } catch (Throwable $e) {}
    }
    return $out;
}
// Number display shared by the page and the ticker.
function rates_fmt(float $v): string
{
    if ($v >= 1000) return number_format($v, 2);
    if ($v >= 1) return number_format($v, 4);
    if ($v <= 0) return '0';
    $d = max(4, min(10, (int)ceil(-log10($v)) + 3));
    return rtrim(rtrim(number_format($v, $d), '0'), '.');
}
function rates_flag(string $code): string
{
    $cc = substr($code, 0, 2);
    if ($code === 'EUR') $cc = 'EU';
    if (!preg_match('/^[A-Z]{2}$/', $cc) || in_array($code, ['XAF', 'XOF', 'XCD', 'XPF', 'XDR', 'XAG', 'XAU', 'ANG', 'XCG'], true)) return '';
    return mb_chr(0x1F1E6 + ord($cc[0]) - 65) . mb_chr(0x1F1E6 + ord($cc[1]) - 65);
}
function page_rates(): void
{
    $d = rates_data();
    render('rates', ['title' => 'Exchange rates: Bitcoin, stablecoins and 160+ currencies', 'desc' => 'Bitcoin and stablecoin prices updated every 10 minutes, with an optional live mode, plus daily exchange rates for 160+ world currencies and a converter. Free, no sign-up.', 'rates' => $d, 'scripts' => [['/assets/js/rates.js', false]]]);
}
