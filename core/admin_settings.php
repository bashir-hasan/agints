<?php
// Admin → Settings: everything an owner can change without editing config.php.
// Values are validated, saved in the database and override config.php. Secrets are never shown back.

function admin_mail_test(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $ok = send_mail($u['email'], 'Agints test email', "This is a test email from your Agints admin area. If you can read it, sign-up confirmations and password resets will arrive too.\n\nSent " . gmdate('j M Y, H:i') . " UTC.\n\nAgints");
    if ($ok) q("DELETE FROM settings WHERE k = 'mail_last_error'");
    flash($ok ? 'Test email sent to ' . $u['email'] . '. Check your inbox (and spam folder).' : 'The test email could not be sent. See "Last failure" below.');
    redirect('/admin/settings?tab=email');
}

function settings_schema(): array
{
    $id = '/^[a-zA-Z0-9_-]{6,80}$/';
    return [
        'general' => ['General', [
            'free_daily_limit' => ['int', 'Free tasks a day per device or account', 1, 1000, 50],
            'invite_bonus' => ['int', 'Extra free tasks a day for each friend invited (both people get them; up to 10 friends count)', 0, 100, 5],
            'free_ip_daily_limit' => ['int', 'Free tasks a day per network (shared Wi-Fi)', 1, 5000, 30],
            'business_seats' => ['int', 'Team seats on Business', 1, 100, 5],
            'demo_on' => ['bool', 'Show the demo accounts (/demo) for reviewers', true],
            'demo_daily_limit' => ['int', 'Tasks a day for demo visitors', 1, 1000, 20],
            'mail_from' => ['email', 'Emails are sent from', 'hello@agints.tech'],
            'admin_emails' => ['emails', 'Admin email addresses (one per line); these accounts become admins', ''],
        ]],
        'analytics' => ['Analytics', [
            'ga4_id' => ['pattern', 'Google Analytics 4 measurement ID (G-XXXXXXX); leave empty to turn it off', '/^G-[A-Z0-9]{4,15}$/', GA4_DEFAULT],
            'ga_consent' => ['bool', 'Show a short cookie notice with an Accept button. Analytics starts on page load either way.', true],
            'gsc_verify' => ['pattern', 'Google Search Console verification code (the content="…" part of the HTML tag)', '/^[A-Za-z0-9_-]{20,80}$/', ''],
            'plausible_domain' => ['pattern', 'Plausible Analytics domain (cookie-free, no banner needed)', '/^([a-z0-9-]+\.)+[a-z]{2,}$/', ''],
        ]],
        'google' => ['Google data', [
            'ga4_property_id' => ['pattern', 'Google Analytics 4 property ID (numbers only, from Admin → Property details; not the G- ID)', '/^\d{6,14}$/', ''],
            'gsc_site' => ['pattern', 'Search Console property, exactly as Search Console shows it: sc-domain:agints.tech or https://agints.tech/', '/^(sc-domain:[a-z0-9.-]+\.[a-z]{2,}|https?:\/\/[^\s"<>]+\/)$/i', ''],
            'google_sa_json' => ['gkey', 'Service account key (paste the whole JSON file)', ''],
        ]],
        'email' => ['Email', [
            'smtp_host' => ['pattern', 'SMTP server (cPanel: Email Accounts → Connect Devices → Outgoing server, often mail.yourdomain)', '/^[a-z0-9.-]+\.[a-z]{2,}$/i', ''],
            'smtp_port' => ['int', 'SMTP port (465 = SSL, recommended; 587 = STARTTLS)', 1, 65535, 465],
            'smtp_user' => ['email', 'SMTP username (the full mailbox address; leave empty to use "Emails are sent from")', ''],
            'smtp_pass' => ['secret', 'Mailbox password', ''],
        ]],
        'speed' => ['Speed and cache', [
            'page_cache' => ['int', 'Browser cache for public pages (home, tools, blog, pricing), in seconds. 0 = always fresh. Account, admin, checkout, login and payment pages are never cached.', 0, 3600, 300],
            'ls_cache' => ['bool', 'Server cache for public pages (LiteSpeed). Faster first visits. Only pages for signed-out visitors are cached; signed-in visitors always get fresh pages.', false],
            'ls_cache_ttl' => ['int', 'Server cache time, in seconds', 60, 86400, 600],
        ]],
        'payments' => ['Payments (Polar)', [
            'polar_sandbox' => ['bool', 'Use Polar sandbox (test payments)', false],
            'polar_token' => ['secret', 'Polar organization access token', ''],
            'polar_webhook_secret' => ['secret', 'Polar webhook secret (filled in automatically by "Create webhook")', ''],
            'refund_revokes' => ['bool', 'A full refund in Polar ends the plan straight away', true],
            'refund_hours' => ['int', 'Customers can refund themselves from their account for this many hours after a payment (0 = off)', 0, 720, 24],
            'polar_product_pro' => ['pattern', 'Pro monthly product ID', $id, ''],
            'polar_product_pro_yearly' => ['pattern', 'Pro yearly product ID', $id, ''],
            'polar_product_business' => ['pattern', 'Business monthly product ID', $id, ''],
            'polar_product_business_yearly' => ['pattern', 'Business yearly product ID', $id, ''],
            'price_pro' => ['price', 'Pro monthly price shown', '$4'],
            'price_pro_yearly' => ['price', 'Pro yearly price shown', '$44'],
            'price_business' => ['price', 'Business monthly price shown', '$19'],
            'price_business_yearly' => ['price', 'Business yearly price shown', '$190'],
        ]],
        'beam' => ['Beam', [
            'beam_ice' => ['json', 'Connection servers (STUN/TURN) as JSON. Leave empty for the free defaults.', ''],
        ]],
    ];
}

function page_admin_settings(): void
{
    $u = require_admin();
    $tab = (string)input('tab'); $schema = settings_schema();
    if (!isset($schema[$tab]) && $tab !== 'plans') $tab = 'general';
    render('admin/settings', ['title' => 'Settings · Admin', 'robots' => 'noindex', 'tab' => $tab, 'u' => $u, 'schema' => $schema, 'demo' => !empty($u['demo']),
        'plansText' => plans_text(), 'scripts' => [['/assets/js/admin-settings.js', false]]]);
}

function admin_settings_save(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $tab = (string)input('tab'); $schema = settings_schema();
    if ($tab === 'plans') { plans_save(); return; }
    if (!isset($schema[$tab])) redirect('/admin/settings');
    $errors = [];
    foreach ($schema[$tab][1] as $k => $f) {
        [$type, $label] = $f; $raw = $_POST[$k] ?? null;
        if (!empty($_POST['reset_' . $k])) { cfg_save($k, null); continue; }
        switch ($type) {
            case 'bool': cfg_save($k, !empty($raw)); break;
            case 'int': $v = filter_var($raw, FILTER_VALIDATE_INT, ['options' => ['min_range' => $f[2], 'max_range' => $f[3]]]); if ($v === false) $errors[] = "$label: enter a whole number from {$f[2]} to {$f[3]}."; else cfg_save($k, $v); break;
            case 'email': $v = trim((string)$raw); if ($v !== '' && !filter_var($v, FILTER_VALIDATE_EMAIL)) $errors[] = "$label: not a valid email."; else cfg_save($k, $v); break;
            case 'emails':
                $list = array_values(array_unique(array_filter(array_map(fn($x) => strtolower(trim($x)), preg_split('/[\s,]+/', (string)$raw)))));
                foreach ($list as $e) if (!filter_var($e, FILTER_VALIDATE_EMAIL)) { $errors[] = "$label: \"$e\" is not a valid email."; continue 3; }
                if (!in_array(strtolower($u['email']), $list, true) && empty($u['demo'])) $list[] = strtolower($u['email']); // never remove yourself
                cfg_save($k, $list); break;
            case 'pattern': $v = trim((string)$raw); if ($v !== '' && !preg_match($f[2], $v)) $errors[] = "$label: that doesn't look right."; else cfg_save($k, $v); break;
            case 'price': $v = trim((string)$raw); if (!preg_match('/^[^\s<>"]{0,3}\d{1,6}([.,]\d{1,2})?$/u', $v)) $errors[] = "$label: use a price like \$4 or \$19.99."; else cfg_save($k, $v); break;
            case 'secret': $v = trim((string)$raw); if ($v !== '') { if (strlen($v) > 300 || preg_match('/\s/', $v)) $errors[] = "$label: that doesn't look like a key."; else cfg_save($k, $v); } break;
            case 'gkey':
                $v = trim((string)$raw); if ($v === '') break;
                $j = json_decode($v, true);
                if (strlen($v) > 6000 || !is_array($j) || ($j['type'] ?? '') !== 'service_account' || empty($j['client_email']) || empty($j['private_key'])) $errors[] = "$label: paste the whole JSON key file of a service account.";
                else { cfg_save($k, json_encode(['type' => 'service_account', 'client_email' => $j['client_email'], 'private_key' => $j['private_key']])); if (function_exists('google_cache_clear')) google_cache_clear(); }
                break;
            case 'json':
                $v = trim((string)$raw); if ($v === '') { cfg_save($k, null); break; }
                $j = json_decode($v, true); if (!is_array($j) || !array_is_list($j) || array_filter($j, fn($s) => !is_array($s) || empty($s['urls']))) $errors[] = "$label: must be a JSON list like [{\"urls\":[\"stun:stun.cloudflare.com:3478\"]}]."; else cfg_save($k, $j); break;
        }
    }
    metric('admin:settings:' . $tab);
    flash($errors ? 'Saved, except: ' . implode(' ', $errors) : 'Saved.');
    redirect('/admin/settings?tab=' . $tab);
}

/* ---------- Plans text (names, descriptions, features) ---------- */
function plans_text(): array
{
    $t = cfg('plan_text', []); return is_array($t) ? $t : [];
}
function plans_save(): void
{
    $out = [];
    foreach (['free', 'pro', 'business'] as $p) {
        $name = mb_substr(trim((string)input($p . '_name')), 0, 30); $blurb = mb_substr(trim((string)input($p . '_blurb')), 0, 160);
        $features = array_values(array_filter(array_map(fn($l) => mb_substr(trim($l), 0, 120), preg_split('/\R/', (string)input($p . '_features'))), fn($l) => $l !== ''));
        if (!empty($_POST['reset_' . $p])) continue;
        $out[$p] = array_filter(['name' => $name, 'blurb' => $blurb, 'features' => array_slice($features, 0, 15)], fn($v) => $v !== '' && $v !== []);
    }
    cfg_save('plan_text', array_filter($out) ?: null);
    flash('Plans saved. The pricing page and accounts now show them.'); redirect('/admin/settings?tab=plans');
}

/* ---------- Polar helpers ---------- */
function admin_polar(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    header('Cache-Control: no-store');
    if ((string)cfg('polar_token', '') === '') json_out(['error' => 'Save your Polar access token first.'], 400);
    switch ((string)input('do')) {
        case 'test':
            $r = polar('GET', '/products/?limit=1');
            json_out($r ? ['ok' => true, 'message' => 'Connected to Polar' . (cfg('polar_sandbox', false) ? ' (sandbox)' : '') . '.'] : ['error' => 'Polar did not accept the token. Check it, and the sandbox setting.'], $r ? 200 : 400);
        case 'products':
            $r = polar('GET', '/products/?is_archived=false&limit=100'); $items = [];
            foreach ($r['items'] ?? [] as $p) {
                $price = $p['prices'][0] ?? [];
                $amt = isset($price['price_amount']) ? '$' . number_format($price['price_amount'] / 100, 2) : ($price['amount_type'] ?? '');
                $items[] = ['id' => $p['id'], 'name' => $p['name'], 'interval' => $p['recurring_interval'] ?? '', 'price' => $amt];
            }
            json_out(['items' => $items]);
        case 'webhooks':
            $r = polar('GET', '/webhooks/endpoints?limit=100'); $mine = url('/webhooks/polar'); $items = [];
            foreach ($r['items'] ?? [] as $w) $items[] = ['id' => $w['id'], 'url' => $w['url'], 'events' => count($w['events'] ?? []), 'enabled' => $w['enabled'] ?? true, 'ours' => rtrim($w['url'], '/') === $mine];
            json_out(['items' => $items, 'url' => $mine]);
        case 'create-webhook':
            $events = ['subscription.created', 'subscription.updated', 'subscription.active', 'subscription.canceled', 'subscription.uncanceled', 'subscription.revoked', 'order.paid', 'order.refunded'];
            $r = polar('POST', '/webhooks/endpoints', ['url' => url('/webhooks/polar'), 'format' => 'raw', 'events' => $events]);
            if (empty($r['id'])) json_out(['error' => 'Polar did not create the webhook. Your token needs the webhooks:write permission.'], 400);
            if (!empty($r['secret'])) cfg_save('polar_webhook_secret', (string)$r['secret']);
            metric('admin:webhook:created');
            json_out(['ok' => true, 'message' => 'Webhook created' . (!empty($r['secret']) ? ' and its secret saved.' : '. Copy its secret from Polar into the webhook secret field.')]);
    }
    json_out(['error' => 'bad'], 400);
}
function secret_hint(string $k): string
{
    $v = (string)cfg($k, ''); if ($v === '') return 'Not set';
    if ($k === 'smtp_pass') return 'Set · from ' . cfg_source($k);
    if ($k === 'google_sa_json') { $j = json_decode($v, true); return 'Set · ' . ($j['client_email'] ?? 'service account') . ' · from ' . cfg_source($k); }
    return 'Set · ends in …' . substr($v, -4) . ' · from ' . cfg_source($k);
}
