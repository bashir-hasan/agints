<?php
// Scam checker: plain rules first, optional Safe Browsing and AI second opinion.
// The message itself is never stored.

function brand_domains(): array
{
    return [
        'paypal' => ['paypal.com', 'paypal.me'], 'apple' => ['apple.com', 'icloud.com'], 'icloud' => ['icloud.com', 'apple.com'],
        'amazon' => ['amazon.com', 'amazon.co.uk', 'amazon.de', 'amazon.in', 'amazon.ca', 'amazon.com.au', 'amazon.fr', 'amazon.es', 'amazon.it', 'amazon.co.jp', 'amazon.ae', 'amazon.sa'],
        'netflix' => ['netflix.com'], 'microsoft' => ['microsoft.com', 'live.com', 'office.com', 'outlook.com', 'microsoftonline.com'],
        'google' => ['google.com', 'gmail.com', 'youtube.com', 'goo.gl', 'g.co'], 'facebook' => ['facebook.com', 'fb.com', 'meta.com', 'fb.me'],
        'instagram' => ['instagram.com'], 'whatsapp' => ['whatsapp.com', 'wa.me'], 'telegram' => ['telegram.org', 't.me'],
        'dhl' => ['dhl.com', 'dhl.de', 'dhl.co.uk'], 'fedex' => ['fedex.com'], 'ups' => ['ups.com'], 'usps' => ['usps.com'],
        'royalmail' => ['royalmail.com'], 'evri' => ['evri.com'], 'auspost' => ['auspost.com.au'], 'canadapost' => ['canadapost.ca', 'canadapost-postescanada.ca'],
        'chase' => ['chase.com'], 'wellsfargo' => ['wellsfargo.com'], 'bankofamerica' => ['bankofamerica.com'], 'hsbc' => ['hsbc.com', 'hsbc.co.uk'],
        'barclays' => ['barclays.co.uk', 'barclays.com'], 'citi' => ['citi.com', 'citibank.com'], 'irs' => ['irs.gov'], 'hmrc' => ['gov.uk'],
        'coinbase' => ['coinbase.com'], 'binance' => ['binance.com'], 'metamask' => ['metamask.io'], 'steam' => ['steampowered.com', 'steamcommunity.com'],
        'spotify' => ['spotify.com'], 'linkedin' => ['linkedin.com', 'lnkd.in'], 'ebay' => ['ebay.com', 'ebay.co.uk'], 'walmart' => ['walmart.com'],
        'docusign' => ['docusign.com', 'docusign.net'], 'dropbox' => ['dropbox.com'], 'adobe' => ['adobe.com'], 'outlook' => ['outlook.com', 'live.com'],
        'binance' => ['binance.com'], 'tiktok' => ['tiktok.com'], 'roblox' => ['roblox.com'], 'visa' => ['visa.com'], 'mastercard' => ['mastercard.com'],
    ];
}

function brand_name(string $b): string
{
    return ['paypal' => 'PayPal', 'icloud' => 'iCloud', 'ups' => 'UPS', 'dhl' => 'DHL', 'usps' => 'USPS', 'irs' => 'IRS', 'hmrc' => 'HMRC', 'hsbc' => 'HSBC',
        'bankofamerica' => 'Bank of America', 'wellsfargo' => 'Wells Fargo', 'royalmail' => 'Royal Mail', 'linkedin' => 'LinkedIn', 'ebay' => 'eBay',
        'docusign' => 'DocuSign', 'tiktok' => 'TikTok', 'metamask' => 'MetaMask', 'canadapost' => 'Canada Post', 'auspost' => 'Australia Post',
        'fedex' => 'FedEx', 'whatsapp' => 'WhatsApp', 'youtube' => 'YouTube'][$b] ?? ucfirst($b);
}

function registered_domain(string $host): string
{
    $host = strtolower(rtrim($host, '.'));
    $parts = explode('.', $host);
    $n = count($parts);
    if ($n <= 2) return $host;
    $two = $parts[$n - 2] . '.' . $parts[$n - 1];
    $secondLevel = ['co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'com.au', 'net.au', 'org.au', 'co.nz', 'co.jp', 'co.in', 'com.br', 'com.mx', 'co.za', 'com.sg',
        'com.my', 'com.ph', 'com.pk', 'com.bd', 'com.ng', 'com.tr', 'com.sa', 'com.eg', 'co.id', 'co.kr', 'com.cn', 'com.hk', 'com.tw', 'com.ar', 'com.co'];
    return in_array($two, $secondLevel, true) ? $parts[$n - 3] . '.' . $two : $two;
}

function extract_urls(string $text): array
{
    preg_match_all('~\b((?:https?://|www\.)[^\s<>"\'()]+|(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|net|org|info|xyz|top|shop|live|site|online|click|link|icu|buzz|cyou|sbs|cfd|rest|monster|zip|mov|ly|me|io|co|app|gq|tk|ml|cf|ga|vip|club|store|support|help|services|tech|uk|us|in|de|ru|cn)(?:/[^\s<>"\'()]*)?)~i', $text, $m);
    $out = [];
    foreach ($m[1] as $u) {
        $u = rtrim($u, '.,;:!?)]}');
        if (!preg_match('~^https?://~i', $u)) $u = 'https://' . $u;
        $out[$u] = true;
        if (count($out) >= 10) break;
    }
    return array_keys($out);
}

function check_url(string $u): array
{
    $flags = [];
    $p = parse_url($u);
    $host = strtolower($p['host'] ?? '');
    if ($host === '') return ['url' => $u, 'host' => '', 'flags' => ['This does not look like a normal web address.'], 'score' => 2];
    $score = 0;
    $reg = registered_domain($host);
    $label = explode('.', $reg)[0];

    if (filter_var($host, FILTER_VALIDATE_IP)) { $score += 3; $flags[] = 'The link goes to a bare number address instead of a company name.'; }
    if (str_contains($host, 'xn--')) { $score += 3; $flags[] = 'The address uses look-alike letters from other alphabets.'; }
    if (isset($p['user'])) { $score += 3; $flags[] = 'The address hides its real destination after an @ sign.'; }
    $shorteners = ['bit.ly', 'tinyurl.com', 'cutt.ly', 'is.gd', 'rb.gy', 'shorturl.at', 's.id', 'ow.ly', 't.ly', 'tiny.cc', 'rebrand.ly', 'shorte.st', 'goo.su', 'v.gd', 'qrco.de'];
    if (in_array($reg, $shorteners, true) || in_array($host, $shorteners, true)) { $score += 2; $flags[] = 'It is a shortened link, so you cannot see where it really goes.'; }
    $tld = substr($reg, strrpos($reg, '.') + 1);
    $risky = ['top', 'xyz', 'icu', 'cyou', 'click', 'buzz', 'rest', 'monster', 'sbs', 'cfd', 'zip', 'mov', 'gq', 'tk', 'ml', 'cf', 'ga', 'live', 'vip', 'support', 'help', 'services'];
    if (in_array($tld, $risky, true)) { $score += 1; $flags[] = "Addresses ending in .$tld are often used by scammers."; }
    if (substr_count($host, '.') >= 4) { $score += 1; $flags[] = 'The address has an unusually long chain of parts.'; }
    if (preg_match('/\d{4,}|[a-z0-9]{20,}/', $label)) { $score += 1; $flags[] = 'The site name looks random.'; }

    foreach (brand_domains() as $brand => $official) {
        $isOfficial = in_array($reg, $official, true);
        if ($isOfficial) return ['url' => $u, 'host' => $host, 'reg' => $reg, 'flags' => [], 'score' => 0, 'official' => brand_name($brand)];
        $short = in_array($brand, ['ups', 'visa', 'citi', 'irs', 'dhl', 'evri', 'hmrc'], true);
        $uses = $short ? preg_match('/(^|[.-])' . preg_quote($brand, '/') . '([.-]|$)/', $host) : str_contains($host, $brand);
        if ($uses) {
            $score += 4; $flags[] = 'It uses the name ' . brand_name($brand) . ' but is not an official ' . brand_name($brand) . ' website (' . $reg . ').';
            break;
        }
        $bl = explode('.', $official[0])[0];
        $near = false;
        foreach (array_merge([$label], preg_split('/[-_]+/', $label)) as $tok) if (strlen($tok) >= 5 && $tok !== $bl && levenshtein($tok, $bl) === 1) $near = true;
        if ($near) {
            $score += 4; $flags[] = "The name \"$reg\" is one letter away from " . brand_name($brand) . ' (' . $official[0] . ').';
            break;
        }
    }
    if (($p['scheme'] ?? '') === 'http' && $score > 0) $flags[] = 'The link is not encrypted (no https).';
    return ['url' => $u, 'host' => $host, 'reg' => $reg, 'flags' => $flags, 'score' => $score];
}

function scam_signals(): array
{
    return [
        'otp' => [4, '/\b(otp|one[- ]time (pass(word|code)|code)|verification code|security code|share (the|this) code|pin (number|code)|cvv)\b/i',
            'Asks for a code, PIN or password.', 'No real bank, shop or delivery company will ever ask you to share a code or PIN.'],
        'pay' => [4, '/\b(gift ?cards?|itunes card|google play card|steam card|apple card|western union|moneygram|wire (the )?(money|funds)|send (bitcoin|btc|usdt|crypto)|bitcoin atm|pay (a|the) (small )?(fee|customs))\b/i',
            'Asks for payment in gift cards, crypto or a wire transfer.', 'Gift cards and crypto cannot be refunded. Real companies do not ask for them.'],
        'urgent' => [2, '/\b(urgent(ly)?|immediately|within (24|48) hours|final (notice|warning)|act now|last chance|account (will be |has been |is )?(suspended|blocked|locked|closed|disabled|restricted)|unusual (sign[- ]in|activity))\b/i',
            'Puts you under time pressure or threatens your account.', 'Scammers rush you so you do not stop to think. Slow down.'],
        'verify' => [2, '/\b(verify|confirm|update|validate) (your )?(account|identity|details|information|payment|card|billing)\b/i',
            'Asks you to "verify" your account or card details.', 'Open the company\'s app or type its address yourself instead of using the link.'],
        'parcel' => [2, '/\b(parcel|package|shipment|delivery) .{0,40}(held|on hold|failed|pending|could not|unable|suspended|address)|redeliver|customs (fee|charge|duty)|shipping fee\b/i',
            'Looks like a fake delivery message.', 'Check deliveries only in the courier\'s official app or website.'],
        'prize' => [4, '/\b(you (have )?won|lottery|jackpot|claim your (prize|reward|gift)|selected (to|for) (receive|win)|free (iphone|gift card|gift))\b/i',
            'Says you won something you did not enter.', 'If you did not enter, you did not win.'],
        'job' => [5, '/\b(work from home|earn \$?\d+.{0,20}(per|a|\/) ?(day|hour)|part[- ]time job|daily (salary|income)|like (videos|posts) (and|to) earn|task(s)? (and|to) earn|recruit(er|ment) .{0,20}(telegram|whatsapp)|commission per task)\b/i',
            'Looks like a fake job or "easy money" offer.', 'Real jobs never ask you to pay first or to do paid "tasks".'],
        'family' => [4, '/\b(hi (mum|mom|dad)|this is my new number|i (lost|broke) my phone|new phone number)\b/i',
            'Pretends to be a family member with a new number.', 'Call the person on the number you already have before sending anything.'],
        'invest' => [6, '/\b(guaranteed (return|profit)s?|double your (money|investment)|\d{2,3}% (daily|weekly|monthly) (return|profit)|risk[- ]free (investment|profit)|trading signals?)\b/i',
            'Promises guaranteed profits.', 'Guaranteed high returns do not exist. This is the most common investment scam.'],
        'money' => [2, '/\b(send (me )?(some )?money|transfer (me|the money)|need (the )?money (urgently|today|now)|lend me)\b/i',
            'Asks you to send money.', 'Never send money because of a message alone. Check with the person by phone first.'],
        'contact' => [1, '/\bcontact (us|me|our \w+) (on|via) (telegram|whatsapp|signal)\b/i',
            'Moves the conversation to a private chat app.', 'Scammers move you to private chats where they cannot be reported.'],
        'tax' => [2, '/\b(tax refund|irs|hmrc|refund (is )?(pending|available)|unpaid (toll|tax|fine)|toll (charge|payment)|penalty notice)\b/i',
            'Mentions a refund, tax or unpaid fine.', 'Tax offices and toll agencies send letters, not text links. Check on the official site.'],
        'remote' => [6, '/\b(anydesk|teamviewer|rustdesk|quick ?support|remote access|install (this|the) app to)\b/i',
            'Asks you to install remote-access software.', 'Never let a stranger control your phone or computer.'],
    ];
}

function scam_check(string $text): array
{
    $text = mb_substr(trim($text), 0, 5000);
    $score = 0; $reasons = []; $advice = [];
    $realOtp = (bool)preg_match('/\b(never|do not|don\'t) (share|give|tell)\b/i', $text);
    foreach (scam_signals() as $key => [$w, $re, $why, $tip]) {
        if ($key === 'otp' && $realOtp && !extract_urls($text)) continue; // a genuine code text usually warns you not to share it
        if (preg_match($re, $text)) { $score += $w; $reasons[] = $why; $advice[] = $tip; }
    }
    $links = [];
    foreach (extract_urls($text) as $u) {
        $r = check_url($u);
        $links[] = $r;
        $score += min($r['score'], 6);
        foreach ($r['flags'] as $f) $reasons[] = $f;
    }
    if (preg_match('/\b(dear (customer|user|client|valued))\b/i', $text)) { $score += 1; $reasons[] = 'Uses a generic greeting instead of your name.'; }

    $sb = safe_browsing($links);
    foreach ($sb as $hit) { $score += 8; $reasons[] = 'Google Safe Browsing lists ' . $hit . ' as dangerous.'; }

    $ai = null;
    if (cfg('ai_key') && mb_strlen($text) >= 12) $ai = ai_opinion($text);
    if ($ai && $ai['verdict'] === 'scam' && $score < 6) $score = max($score, 6);

    $verdict = $score >= 6 ? 'scam' : ($score >= 3 ? 'careful' : 'unclear');
    $titles = ['scam' => 'Likely a scam. Do not click, reply or pay.', 'careful' => 'Be careful. This has warning signs.', 'unclear' => 'No clear warning signs found.'];
    if ($verdict === 'unclear') $advice[] = 'This check cannot prove a message is safe. If it asks for money, codes or personal details, contact the sender another way.';
    else $advice[] = 'If you already clicked or paid, call your bank now and change your passwords.';
    stat_hit('scam');
    return [
        'verdict' => $verdict, 'score' => $score, 'title' => $titles[$verdict],
        'reasons' => array_values(array_unique($reasons)), 'advice' => array_values(array_unique($advice)),
        'links' => array_map(fn($l) => ['host' => $l['host'], 'official' => $l['official'] ?? null, 'flags' => $l['flags']], $links),
        'ai' => $ai['note'] ?? null,
    ];
}

function safe_browsing(array $links): array
{
    $key = cfg('safe_browsing_key');
    if (!$key || !$links) return [];
    $body = json_encode(['client' => ['clientId' => 'agints', 'clientVersion' => APP_VERSION],
        'threatInfo' => ['threatTypes' => ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE'], 'platformTypes' => ['ANY_PLATFORM'],
            'threatEntryTypes' => ['URL'], 'threatEntries' => array_map(fn($l) => ['url' => $l['url']], $links)]]);
    $r = http_post_json('https://safebrowsing.googleapis.com/v4/threatMatches:find?key=' . urlencode($key), $body, [], 4);
    $hits = [];
    foreach (($r['matches'] ?? []) as $m) $hits[] = parse_url($m['threat']['url'] ?? '', PHP_URL_HOST) ?: 'a link';
    return array_unique($hits);
}

function ai_opinion(string $text): ?array
{
    $prompt = "You check messages for scams for ordinary people. Reply with JSON only: {\"verdict\":\"scam|careful|ok\",\"note\":\"one short plain sentence\"}.\nMessage:\n" . $text;
    $provider = cfg('ai_provider', 'openai');
    if ($provider === 'anthropic') {
        $r = http_post_json('https://api.anthropic.com/v1/messages', json_encode(['model' => cfg('ai_model', 'claude-haiku-5-5'), 'max_tokens' => 120,
            'messages' => [['role' => 'user', 'content' => $prompt]]]), ['x-api-key: ' . cfg('ai_key'), 'anthropic-version: 2023-06-01'], 8);
        $out = $r['content'][0]['text'] ?? '';
    } else {
        $r = http_post_json(cfg('ai_base', 'https://api.openai.com/v1') . '/chat/completions', json_encode(['model' => cfg('ai_model', 'gpt-4o-mini'), 'max_tokens' => 120,
            'messages' => [['role' => 'user', 'content' => $prompt]]]), ['Authorization: Bearer ' . cfg('ai_key')], 8);
        $out = $r['choices'][0]['message']['content'] ?? '';
    }
    if (!preg_match('/\{.*\}/s', $out, $m)) return null;
    $j = json_decode($m[0], true);
    if (!is_array($j) || !isset($j['verdict'])) return null;
    return ['verdict' => (string)$j['verdict'], 'note' => mb_substr((string)($j['note'] ?? ''), 0, 200)];
}

function http_post_json(string $url, string $body, array $headers = [], int $timeout = 6): ?array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => $timeout,
        CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json'], $headers)]);
    $res = curl_exec($ch);
    curl_close($ch);
    $j = is_string($res) ? json_decode($res, true) : null;
    return is_array($j) ? $j : null;
}
