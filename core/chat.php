<?php
/* Chat: talk to a random stranger (stage 1). Public rooms and private groups reuse the same tables later.
   Messages go straight from one browser to the other (WebRTC data channel, encrypted). Our server only matches
   two people and passes the short hand-shake notes between their browsers, deleting each note once it is read.
   Messages never pass through our server: if two browsers can't connect directly, the pair is ended and both are matched again. (Older
   one is deleted the moment the other browser receives it. Nothing is kept unless someone sends a report (then the
   reporter's browser sends its own copy of the last 50 messages). We keep a random device id the browser makes and
   the one-way daily code from ip_key() for matching, blocks, limits and bans. */

const CHAT_MAX = 1000;
const CHAT_STICKERS = ['wave', 'love', 'laugh', 'wow', 'sad', 'cool', 'party', 'sleep', 'thanks', 'dance', 'hug', 'think'];
const CHAT_REASONS = ['sexual' => 'Sexual content', 'harass' => 'Bullying or hate', 'minor' => 'Seems under 18', 'spam' => 'Spam or scam', 'other' => 'Something else'];

function chat_on(): bool { return db_on() && (bool)cfg('chat_on', true); }
function chat_now(): string { return 'UTC_TIMESTAMP(3)'; }

/* ---------- message checks ---------- */
// Hide ways to contact someone off the site: links, emails, phone numbers and social handles become ***.
function chat_mask(string $t): array
{
    $n = 0; $pats = [
        '~(?:https?://|www\.)\S+~iu',
        '~\b[\w-]{2,}\.(?:com|net|org|xyz|io|ru|top|info|biz|site|online|shop|click|link|live|me|co|tk|ml|cn|in|bd|pk|win|vip|app|store|club|gg|ly|to)\b(?:/\S*)?~iu',
        '~[\w.+-]+@[\w-]+\.\w{2,}~u',
        '~\+?\d(?:[\s().-]*\d){6,}~u',
        '~(?<![\w@])@[a-z0-9_.]{3,30}~iu',
        '~\b(?:insta(?:gram)?|ig|snap(?:chat)?|sc|telegram|tg|whats\s?app|wa|imo|viber|fb|facebook|discord|tiktok|kik|line|wechat|skype)\s*(?:id|:|-|=|is|me)\s*\S+~iu',
        '~\b(?:t\.me|wa\.me|fb\.com|m\.me|discord\.gg)/\S+~iu',
    ];
    foreach ($pats as $p) $t = preg_replace_callback($p, function () use (&$n) { $n++; return '***'; }, $t) ?? $t;
    return [$t, $n];
}
// A person saying they are under 18 ("I'm 15", "16 years old", "im 14 f"). Adults only.
function chat_minor(string $t): bool
{
    $low = mb_strtolower($t);
    if (preg_match('~\b(?:1[0-7]|[89])\s*(?:yo|y/o|yrs?\s*old|years?\s*old|year-old|yr-old)\b~u', $low)) return true;
    if (preg_match('~\b(?:i\s*\'?\s*m|i\s+am|im|my\s+age\s+is|age\s*[:=]?)\s*(?:only\s+|just\s+)?(?:1[0-7]|[89])(?:\s*(?:f|m|male|female|boy|girl|yo)\b|\s*[,.!?]|\s*$)~u', $low)) return true;
    if (preg_match('~\b(?:in|at)\s+(?:class|grade)\s+(?:[5-9]|10)\b|\bclass\s+(?:[5-9]|10)\s+(?:student|e\s+pori)~u', $low)) return true; // "in class 8", "class 9 student"
    return false;
}

/* ---------- country and bot check ---------- */
// The two-letter country Cloudflare adds to each request. '' when it is unknown (or Tor). We never look up the IP ourselves.
function chat_cc(): string
{
    $c = strtoupper((string)($_SERVER['HTTP_CF_IPCOUNTRY'] ?? ''));
    return preg_match('/^[A-Z]{2}$/', $c) && $c !== 'XX' ? $c : '';
}
function chat_scope($v): string { return $v === 'BD' ? 'BD' : ''; }
// Cloudflare Turnstile ("are you human?") before a chat starts. Off until an admin adds both keys.
function human_on(): bool { return cfg('cf_ts_site', '') !== '' && cfg('cf_ts_secret', '') !== ''; }
// Asks Cloudflare if a Turnstile answer is real. Returns [passed, error codes]; 'unreachable' when Cloudflare didn't answer.
function human_check(string $answer): array
{
    if (!function_exists('curl_init')) return [false, ['no-curl']];
    $c = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_POST => true, CURLOPT_POSTFIELDS => http_build_query(['secret' => (string)cfg('cf_ts_secret'), 'response' => $answer])]);
    $j = json_decode((string)curl_exec($c), true); curl_close($c);
    if (!is_array($j)) return [false, ['unreachable']];
    return [!empty($j['success']), (array)($j['error-codes'] ?? [])];
}

/* ---------- people (sessions) ---------- */
function chat_peer(string $sid): ?array
{
    if (!preg_match('/^[A-Za-z0-9_-]{40,48}$/', $sid)) return null;
    return one('SELECT * FROM chat_peers WHERE sid = ?', [$sid]) ?: null;
}
function chat_banned(string $did, string $k): ?string
{
    $r = one("SELECT until, reason FROM chat_bans WHERE (who = ? OR who = ?) AND until > UTC_TIMESTAMP() ORDER BY until DESC LIMIT 1", ['d:' . $did, 'k:' . $k]);
    return $r ? (string)$r['until'] : null;
}
function chat_ban(string $did, string $k, int $minutes, string $reason): void
{
    q('REPLACE INTO chat_bans (who, until, reason) VALUES (?, UTC_TIMESTAMP() + INTERVAL ? MINUTE, ?)', ['d:' . $did, $minutes, $reason]);
    // The network code is shared by many people on mobile data, so it only blocks for a short time.
    q('REPLACE INTO chat_bans (who, until, reason) VALUES (?, UTC_TIMESTAMP() + INTERVAL ? MINUTE, ?)', ['k:' . $k, min($minutes, 30), $reason]);
}
function chat_sys(int $room, string $text): void { q("INSERT INTO chat_msgs (room, side, name, body, kind, at) VALUES (?, 's', '', ?, 'sys', UTC_TIMESTAMP(3))", [$room, $text]); }
function chat_end(int $room, string $by, string $why = 'left'): void
{
    q("UPDATE chat_rooms SET ended = UTC_TIMESTAMP(), ended_by = ?, end_reason = ? WHERE id = ? AND ended IS NULL", [$by, $why, $room]);
    q('DELETE FROM chat_signals WHERE room = ?', [$room]);
    q("UPDATE chat_peers SET state = IF(state = 'chat', 'idle', state), room = IF(state = 'chat', NULL, room) WHERE room = ? AND state = 'chat'", [$room]);
}
// Pair two people who are waiting. Shared interests first; after 8 seconds anyone.
function chat_match(array $me): void
{
    if (!val("SELECT GET_LOCK('agints_chat_match', 3)")) return;
    try {
        $me = one("SELECT * FROM chat_peers WHERE sid = ?", [$me['sid']]);
        if (!$me || $me['state'] !== 'wait') return;
        $mine = array_filter(explode(',', (string)$me['interests']));
        $meWait = time() - strtotime($me['wait_since'] . ' UTC');
        // "recent": these two were paired in the last 90 seconds (2 = that chat failed to connect directly).
        $cands = all("SELECT p.*, TIMESTAMPDIFF(SECOND, p.wait_since, UTC_TIMESTAMP()) waited,
              (SELECT MAX(IF(r.end_reason = 'nodirect', 2, 1)) FROM chat_rooms r WHERE r.kind = 'pair' AND r.started > UTC_TIMESTAMP() - INTERVAL 90 SECOND AND ((r.da = ? AND r.db = p.did) OR (r.da = p.did AND r.db = ?))) recent
            FROM chat_peers p
            WHERE p.state = 'wait' AND p.sid <> ? AND p.did <> ? AND (? <> 'BD' OR p.cc = 'BD') AND (p.scope <> 'BD' OR ? = 'BD') AND p.seen > UTC_TIMESTAMP() - INTERVAL 12 SECOND
              AND NOT EXISTS (SELECT 1 FROM chat_blocks b WHERE b.until > UTC_TIMESTAMP() AND ((b.d1 = ? AND b.d2 = p.did) OR (b.d1 = p.did AND b.d2 = ?)))
            ORDER BY p.wait_since LIMIT 40", [$me['did'], $me['did'], $me['sid'], $me['did'], $me['scope'], $me['cc'], $me['did'], $me['did']]);
        // With only the two of you online, you can meet again straight away (you'd otherwise wait forever).
        // With more people online, someone you just talked to is skipped for 90 seconds, so Next brings someone new.
        // Only people this person could be matched with count (someone who chose Bangladesh only meets people there).
        $others = (int)val("SELECT COUNT(DISTINCT did) FROM chat_peers WHERE state IN ('wait','chat') AND did <> ? AND (? <> 'BD' OR cc = 'BD') AND (scope <> 'BD' OR ? = 'BD') AND seen > UTC_TIMESTAMP() - INTERVAL 20 SECOND", [$me['did'], $me['scope'], $me['cc']]);
        $cands = array_values(array_filter($cands, fn($c) => !$c['recent'] || ((int)$c['recent'] === 1 && $others <= 1) || ((int)$c['recent'] === 2 && $others <= 1 && turn_on())));
        // Score: shared interests count most, then the same site language. Anyone in the world after a few seconds.
        $best = null; $bestCommon = []; $bestScore = -1;
        foreach ($cands as $c) {
            $theirs = array_filter(explode(',', (string)$c['interests']));
            $common = array_values(array_intersect($mine, $theirs));
            $picky = ($mine && $meWait < 8) || ($theirs && (int)$c['waited'] < 8);
            if ($picky && !$common) continue;
            $sameLang = $c['lang'] === $me['lang'];
            if (!$common && !$sameLang && $meWait < 4 && (int)$c['waited'] < 4) continue; // a few seconds to find someone who speaks the same language
            $score = count($common) * 10 + ($sameLang ? 3 : 0);
            if ($score > $bestScore) { $best = $c; $bestCommon = $common; $bestScore = $score; }
        }
        if (!$best) return;
        q("INSERT INTO chat_rooms (kind, sa, sb, da, db, ka, kb, common, started) VALUES ('pair', ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())",
            [$best['sid'], $me['sid'], $best['did'], $me['did'], $best['k'], $me['k'], implode(',', $bestCommon)]);
        $room = (int)db()->lastInsertId();
        q("UPDATE chat_peers SET state = 'chat', room = ?, side = 'a' WHERE sid = ?", [$room, $best['sid']]);
        q("UPDATE chat_peers SET state = 'chat', room = ?, side = 'b' WHERE sid = ?", [$room, $me['sid']]);
    } finally { val("SELECT RELEASE_LOCK('agints_chat_match')"); }
}
// Leftovers are removed on a schedule: undelivered messages and notes after 2 minutes, finished chats 2 minutes after they end.
function chat_cleanup(): void
{
    q("UPDATE chat_peers SET state = 'gone' WHERE state IN ('wait','chat','idle') AND seen < UTC_TIMESTAMP() - INTERVAL 30 SECOND");
    foreach (all("SELECT r.id FROM chat_rooms r WHERE r.kind = 'pair' AND r.ended IS NULL AND NOT EXISTS (SELECT 1 FROM chat_peers p WHERE p.room = r.id AND p.state = 'chat' AND p.seen > UTC_TIMESTAMP() - INTERVAL 25 SECOND)") as $r) chat_end((int)$r['id'], 's', 'lost');
    q("DELETE FROM chat_msgs WHERE at < UTC_TIMESTAMP() - INTERVAL 2 MINUTE");
    q("DELETE FROM chat_signals WHERE at < UTC_TIMESTAMP() - INTERVAL 2 MINUTE");
    q("DELETE FROM chat_rooms WHERE kind = 'pair' AND ended IS NOT NULL AND ended < UTC_TIMESTAMP() - INTERVAL 2 MINUTE");
    q("DELETE FROM chat_peers WHERE seen < UTC_TIMESTAMP() - INTERVAL 1 DAY");
    q("DELETE FROM chat_bans WHERE until < UTC_TIMESTAMP()");
    q("DELETE FROM chat_blocks WHERE until < UTC_TIMESTAMP()");
}

/* ---------- API ---------- */
function chat_in(): array { $j = json_decode((string)file_get_contents('php://input'), true); return is_array($j) ? $j : $_POST; }
function chat_guard(): array
{
    header('Cache-Control: no-store');
    if (!chat_on() || !cmt_same_origin()) json_out(['error' => 'off'], 403);
    return chat_in();
}
function chat_me(array $in): array
{
    $p = chat_peer((string)($in['sid'] ?? ''));
    if (!$p || $p['state'] === 'gone') json_out(['error' => 'session', 'msg' => 'Your chat timed out. Start again.'], 410);
    return $p;
}
function chat_token(): string
{
    $raw = 'chat|' . time() . '|' . token(6);
    return rtrim(strtr(base64_encode($raw), '+/', '-_'), '=') . '.' . substr(hash_hmac('sha256', $raw, (string)cfg('secret', '') . '|chat'), 0, 32);
}
function chat_token_age(string $tok): ?int
{
    [$b, $sig] = explode('.', $tok, 2) + ['', ''];
    $raw = (string)base64_decode(strtr($b, '-_', '+/'));
    if ($sig === '' || !hash_equals(substr(hash_hmac('sha256', $raw, (string)cfg('secret', '') . '|chat'), 0, 32), $sig)) return null;
    [$p, $ts] = explode('|', $raw) + ['', '0'];
    return $p === 'chat' ? time() - (int)$ts : null;
}
function api_chat_hello(): void
{
    header('Cache-Control: no-store');
    if (!chat_on()) json_out(['error' => 'off'], 404);
    $online = (int)val("SELECT COUNT(*) FROM chat_peers WHERE state IN ('wait','chat') AND seen > UTC_TIMESTAMP() - INTERVAL 20 SECOND");
    json_out(['token' => chat_token(), 'online' => $online, 'stickers' => CHAT_STICKERS, 'reasons' => CHAT_REASONS, 'max' => CHAT_MAX, 'ice' => chat_ice(), 'cc' => chat_cc(), 'human' => human_on() ? (string)cfg('cf_ts_site') : '']);
}
// STUN servers let two browsers find a direct path. An admin can add a TURN relay later (cfg 'chat_ice', JSON).
function chat_ice(): array
{
    $c = json_decode((string)cfg('chat_ice', ''), true);
    $ice = is_array($c) && $c ? $c : [['urls' => ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302']]];
    // Cloudflare TURN (optional): when two browsers can't reach each other directly (common on mobile data), the
    // still end-to-end encrypted connection is passed along by Cloudflare. It can't read it and keeps nothing.
    $turn = turn_ice();
    return $turn ?: $ice;
}
function turn_on(): bool { return cfg('cf_turn_id', '') !== '' && cfg('cf_turn_token', '') !== ''; }
// Short-lived relay passwords from Cloudflare, shared for a few hours and renewed before they run out.
// The API token itself never leaves the server.
function turn_ice(bool $fresh = false): array
{
    if (!turn_on()) return [];
    $cache = json_decode((string)val("SELECT v FROM settings WHERE k = 'cf_turn_cache'"), true);
    if (!$fresh && is_array($cache) && ($cache['exp'] ?? 0) - time() > 12 * 3600 && !empty($cache['ice'])) return $cache['ice'];
    [$ice, $err] = turn_mint();
    if ($ice) {
        q('REPLACE INTO settings (k, v) VALUES (?, ?)', ['cf_turn_cache', json_encode(['exp' => time() + 86400, 'at' => time(), 'ice' => $ice])]);
        return $ice;
    }
    error_log('agints turn: ' . $err);
    return is_array($cache) && ($cache['exp'] ?? 0) > time() + 600 ? ($cache['ice'] ?? []) : [];
}
function turn_mint(): array
{
    if (!function_exists('curl_init')) return [[], 'This server needs the PHP curl extension.'];
    $c = curl_init('https://rtc.live.cloudflare.com/v1/turn/keys/' . rawurlencode((string)cfg('cf_turn_id')) . '/credentials/generate-ice-servers');
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode(['ttl' => 86400]),
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . cfg('cf_turn_token'), 'Content-Type: application/json']]);
    $res = curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_RESPONSE_CODE); $cerr = curl_error($c); curl_close($c);
    $j = json_decode((string)$res, true);
    $list = $j['iceServers'] ?? null;
    if ($code >= 300 || !is_array($list)) return [[], $cerr !== '' ? $cerr : 'Cloudflare answered ' . $code . ': ' . substr((string)$res, 0, 200)];
    if (isset($list['urls'])) $list = [$list]; // older single-object shape
    // Browsers can't use port 53, so drop those addresses to avoid slow timeouts.
    foreach ($list as &$srv) { $u = array_values(array_filter((array)($srv['urls'] ?? []), fn($x) => !preg_match('/:53(\?|$)/', (string)$x))); $srv['urls'] = $u; }
    unset($srv);
    $list = array_values(array_filter($list, fn($x) => !empty($x['urls'])));
    return [$list, ''];
}
// The word list, for the browser to check messages that travel directly (the server can't see those).
function api_chat_words(): void
{
    header('Cache-Control: private, max-age=3600');
    $L = []; $f = APP . '/data/badwords.txt';
    if (is_file($f)) foreach (file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) if ($line[0] !== '#') $L[] = mb_strtolower(trim($line));
    $L = array_merge($L, cmt_words());
    $allow = array_filter(array_map(fn($x) => mb_strtolower(trim($x)), explode(',', (string)cfg('cmt_allow', ''))));
    json_out(['words' => array_values(array_diff(array_unique(array_filter($L)), $allow))]);
}
function api_chat_start(): void
{
    $in = chat_guard(); $k = ip_key();
    $did = (string)($in['did'] ?? '');
    if (!preg_match('/^[A-Za-z0-9_-]{16,32}$/', $did)) json_out(['error' => 'device'], 422);
    if (empty($in['adult'])) json_out(['error' => 'adult', 'msg' => 'Please confirm you are 18 or older.'], 422);
    $age = chat_token_age((string)($in['token'] ?? ''));
    if (trim((string)($in['website'] ?? '')) !== '' || $age === null || $age < 2 || $age > 86400) json_out(['error' => 'bot', 'msg' => 'Please reload the page and try again.'], 403);
    if ($until = chat_banned($did, $k)) json_out(['error' => 'banned', 'msg' => 'You can’t use the chat right now because of reports or blocked messages. Try again later.', 'until' => gmdate('c', strtotime($until . ' UTC'))], 403);
    if ((int)val("SELECT COUNT(*) FROM chat_peers WHERE did = ? AND created > UTC_TIMESTAMP() - INTERVAL 1 HOUR", [$did]) > 60) json_out(['error' => 'rate', 'msg' => 'Too many new chats. Take a short break and try again.'], 429);
    if (human_on()) {
        $ans = (string)($in['human'] ?? '');
        [$ok, $errs] = $ans === '' || strlen($ans) > 2048 ? [false, ['missing']] : human_check($ans);
        if (!$ok) {
            if (array_intersect($errs, ['unreachable', 'no-curl', 'invalid-input-secret'])) error_log('agints turnstile: ' . implode(', ', $errs));
            json_out(['error' => 'human', 'msg' => 'The security check didn’t pass. Please try it again.'], 403);
        }
    }
    $tags = [];
    foreach ((array)($in['interests'] ?? []) as $t) { $t = mb_strtolower(trim(preg_replace('/[^\p{L}\p{N} +#-]/u', '', (string)$t) ?? '')); if ($t !== '' && mb_strlen($t) <= 24 && !cmt_unkind($t)) $tags[] = $t; }
    $tags = array_slice(array_values(array_unique($tags)), 0, 5);
    // End any chat this device still had open in another tab.
    foreach (all("SELECT sid, room FROM chat_peers WHERE did = ? AND state IN ('wait','chat')", [$did]) as $o) { if ($o['room']) chat_end((int)$o['room'], 'x', 'left'); q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$o['sid']]); }
    $sid = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    q("INSERT INTO chat_peers (sid, did, k, state, interests, lang, hide_ip, cc, scope, seen, wait_since, created) VALUES (?, ?, ?, 'wait', ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(), UTC_TIMESTAMP())",
        [$sid, $did, $k, implode(',', $tags), lang(), 0, chat_cc(), chat_scope($in['scope'] ?? '')]);
    chat_match(['sid' => $sid]);
    json_out(['ok' => true, 'sid' => $sid, 'interests' => $tags]);
}
function chat_state(array $me, int $after): array
{
    $out = ['state' => $me['state'] === 'chat' ? 'chat' : ($me['state'] === 'wait' ? 'wait' : 'ended')];
    if ($me['room']) {
        $r = one('SELECT * FROM chat_rooms WHERE id = ?', [$me['room']]);
        if ($r) {
            $mySide = $r['sa'] === $me['sid'] ? 'a' : 'b';
            $other = $mySide === 'a' ? $r['sb'] : $r['sa'];
            $o = one('SELECT typing_at, hide_ip, cc FROM chat_peers WHERE sid = ?', [$other]);
            $out['room'] = (int)$r['id']; $out['side'] = $mySide; $out['common'] = array_values(array_filter(explode(',', (string)$r['common'])));
            $out['cc'] = (string)($o['cc'] ?? '');
            $out['relay'] = false; // browser to browser only
            $out['peerTyping'] = $o && $o['typing_at'] && strtotime($o['typing_at'] . ' UTC') > time() - 4;
            // Messages that came through our server: hand them over, then delete them straight away.
            $rows = all("SELECT * FROM chat_msgs WHERE room = ? AND (side IS NULL OR side <> ?) ORDER BY id LIMIT 200", [$r['id'], $mySide]);
            if ($rows) q('DELETE FROM chat_msgs WHERE id IN (' . implode(',', array_map(fn($m) => (int)$m['id'], $rows)) . ')');
            $out['msgs'] = array_map(fn($m) => ['id' => (int)$m['id'], 'seen' => $m['kind'] === 'seen' ? (int)$m['body'] : null, 'react' => $m['kind'] === 'react' ? json_decode($m['body'], true) : null, 're' => preg_match('/^re:(me|you):(\d+)$/', (string)$m['name'], $rm) ? ['to' => $rm[1], 'n' => (int)$rm[2]] : null, 'sys' => $m['kind'] === 'sys', 'sticker' => $m['kind'] === 'sticker' ? $m['body'] : null,
                'text' => $m['kind'] === 'sticker' ? '' : $m['body'], 'at' => gmdate('c', strtotime($m['at'] . ' UTC'))], $rows);
            // Hand-shake notes for the direct connection, also deleted once read.
            $sig = all('SELECT id, body FROM chat_signals WHERE room = ? AND to_side = ? ORDER BY id LIMIT 50', [$r['id'], $mySide]);
            if ($sig) q('DELETE FROM chat_signals WHERE id IN (' . implode(',', array_map(fn($x) => (int)$x['id'], $sig)) . ')');
            $out['signals'] = array_map(fn($x) => json_decode((string)$x['body'], true), $sig);
            if ($r['ended']) { $out['state'] = 'ended'; $out['endedBy'] = $r['ended_by'] === $mySide ? 'me' : 'them'; $out['why'] = $r['end_reason']; }
        }
    }
    return $out;
}
function api_chat_signal(): void
{
    $in = chat_guard(); $me = chat_me($in);
    if ($me['state'] !== 'chat' || !$me['room']) json_out(['error' => 'nochat'], 409);
    $data = $in['data'] ?? null; $body = json_encode($data);
    if (!is_array($data) || strlen((string)$body) > 20000) json_out(['error' => 'bad'], 422);
    if ((int)val('SELECT COUNT(*) FROM chat_signals WHERE room = ?', [$me['room']]) > 80) json_out(['error' => 'rate'], 429);
    q('INSERT INTO chat_signals (room, to_side, body, at) VALUES (?, ?, ?, UTC_TIMESTAMP())', [$me['room'], $me['side'] === 'a' ? 'b' : 'a', $body]);
    q('UPDATE chat_peers SET seen = UTC_TIMESTAMP(3) WHERE sid = ?', [$me['sid']]);
    json_out(['ok' => true]);
}
function api_chat_poll(): void
{
    $in = chat_guard(); $me = chat_me($in);
    $typing = !empty($in['typing']);
    q('UPDATE chat_peers SET seen = UTC_TIMESTAMP(3)' . ($typing ? ', typing_at = UTC_TIMESTAMP(3)' : '') . ' WHERE sid = ?', [$me['sid']]);
    if (mt_rand(1, 40) === 1) chat_cleanup();
    if ($me['state'] === 'wait') { chat_match($me); $me = chat_peer($me['sid']); }
    elseif ($me['state'] === 'idle' && $me['room'] === null) {
        // The other person ended the chat: show what happened in the last room they shared.
        $last = one("SELECT id FROM chat_rooms WHERE (sa = ? OR sb = ?) ORDER BY id DESC LIMIT 1", [$me['sid'], $me['sid']]);
        if ($last) $me['room'] = $last['id'];
    }
    $st = chat_state($me, (int)($in['after'] ?? 0));
    $st['online'] = (int)val("SELECT COUNT(*) FROM chat_peers WHERE state IN ('wait','chat') AND seen > UTC_TIMESTAMP() - INTERVAL 20 SECOND");
    json_out($st);
}
function chat_strike(array $me, string $why): void
{
    q('UPDATE chat_peers SET strikes = strikes + 1 WHERE sid = ?', [$me['sid']]);
    if ((int)$me['strikes'] + 1 >= 4) { chat_ban($me['did'], $me['k'], 30, 'Blocked messages: ' . $why); if ($me['room'] && $me['state'] === 'chat') chat_end((int)$me['room'], $me['side'], 'banned'); q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$me['sid']]); json_out(['error' => 'banned', 'msg' => 'Too many blocked messages. You can chat again in 30 minutes.'], 403); }
}
function api_chat_send(): void
{
    $in = chat_guard(); $me = chat_me($in);
    if ($me['state'] !== 'chat' || !$me['room']) json_out(['error' => 'nochat'], 409);
    $room = one('SELECT * FROM chat_rooms WHERE id = ? AND ended IS NULL', [$me['room']]);
    if (!$room) json_out(['error' => 'ended'], 409);
    // Browser to browser only: the server no longer carries messages. It only hears about a message when the
    // page spots someone saying they're under 18, so it can close the chat and keep them out.
    if (!chat_minor(trim((string)($in['text'] ?? '')))) json_out(['error' => 'direct', 'msg' => 'Messages only go browser to browser.'], 409);
    // "Seen" receipt when the chat goes through our server: only the newest one is kept, and it is deleted when delivered.
    if (isset($in['seen'])) {
        q("DELETE FROM chat_msgs WHERE room = ? AND side = ? AND kind = 'seen'", [$me['room'], $me['side']]);
        q("INSERT INTO chat_msgs (room, side, name, body, kind, at) VALUES (?, ?, '', ?, 'seen', UTC_TIMESTAMP(3))", [$me['room'], $me['side'], (string)max(0, min(100000, (int)$in['seen']))]);
        json_out(['ok' => true]);
    }
    // Slow down floods: at most about 6 messages a second and 40 a minute.
    $r = one("SELECT TIMESTAMPDIFF(MICROSECOND, last_msg, UTC_TIMESTAMP(3)) gap, IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n, 0) n FROM chat_peers WHERE sid = ?", [$me['sid']]);
    if (($r['gap'] !== null && (int)$r['gap'] < 150000) || (int)$r['n'] >= 40) json_out(['error' => 'rate', 'msg' => 'Slow down a little.'], 429);
    if (isset($in['react']) && is_array($in['react'])) {
        $rx = $in['react']; $e = (string)($rx['e'] ?? '');
        if (!in_array($e, ['', '👍', '❤️', '😂', '😮', '😢', '😡'], true) || !in_array($rx['to'] ?? '', ['you', 'me'], true)) json_out(['error' => 'react'], 422);
        q("INSERT INTO chat_msgs (room, side, name, body, kind, at) VALUES (?, ?, '', ?, 'react', UTC_TIMESTAMP(3))", [$me['room'], $me['side'], json_encode(['to' => $rx['to'], 'n' => max(0, min(100000, (int)($rx['n'] ?? 0))), 'e' => $e], JSON_UNESCAPED_UNICODE)]);
        q("UPDATE chat_peers SET last_msg = UTC_TIMESTAMP(3), win_n = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n + 1, 1), win_start = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_start, UTC_TIMESTAMP()) WHERE sid = ?", [$me['sid']]);
        json_out(['ok' => true]);
    }
    $sticker = (string)($in['sticker'] ?? '');
    if ($sticker !== '') {
        if (!in_array($sticker, CHAT_STICKERS, true)) json_out(['error' => 'sticker'], 422);
        $body = $sticker; $kind = 'sticker';
    } else {
        $text = trim(preg_replace("/\r\n?/", "\n", (string)($in['text'] ?? '')) ?? '');
        $text = preg_replace("/\n{3,}/", "\n\n", $text) ?? $text;
        if ($text === '') json_out(['error' => 'empty'], 422);
        if (mb_strlen($text) > CHAT_MAX) json_out(['error' => 'long', 'msg' => 'Please keep messages under 1000 characters.'], 422);
        if (chat_minor($text)) {
            chat_ban($me['did'], $me['k'], 1440, 'Said they are under 18');
            chat_end((int)$me['room'], $me['side'], 'minor');
            q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$me['sid']]);
            json_out(['error' => 'minor', 'msg' => 'This chat is only for adults (18+). For your safety, the chat has ended.'], 403);
        }
        if (cmt_unkind($text)) { chat_strike($me, 'unkind words'); json_out(['error' => 'bad', 'msg' => 'That message wasn’t sent. Please keep it kind and not sexual.'], 422); }
        [$text, $masked] = chat_mask($text);
        $body = $text; $kind = 'msg';
    }
    // A reply points at an earlier message by its number in this chat ("re:me:4" or "re:you:2"), kept in the unused name field.
    $re = is_array($in['re'] ?? null) && in_array($in['re']['to'] ?? '', ['me', 'you'], true) ? 're:' . $in['re']['to'] . ':' . max(0, min(100000, (int)($in['re']['n'] ?? 0))) : '';
    q("INSERT INTO chat_msgs (room, side, name, body, kind, at) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(3))", [$me['room'], $me['side'], $re, $body, $kind]);
    q("UPDATE chat_peers SET last_msg = UTC_TIMESTAMP(3), typing_at = NULL, seen = UTC_TIMESTAMP(3), win_n = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n + 1, 1), win_start = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_start, UTC_TIMESTAMP()) WHERE sid = ?", [$me['sid']]);
    json_out(['ok' => true, 'id' => (int)db()->lastInsertId(), 'masked' => !empty($masked)]);
}
function api_chat_next(): void
{
    $in = chat_guard(); $me = chat_me($in);
    if ($me['room']) chat_end((int)$me['room'], (string)$me['side'], ($in['why'] ?? '') === 'nodirect' ? 'nodirect' : 'left');
    if (isset($in['scope'])) q('UPDATE chat_peers SET scope = ? WHERE sid = ?', [chat_scope($in['scope']), $me['sid']]);
    q("UPDATE chat_peers SET state = 'wait', room = NULL, side = NULL, wait_since = UTC_TIMESTAMP(), seen = UTC_TIMESTAMP(3) WHERE sid = ?", [$me['sid']]);
    chat_match($me);
    json_out(['ok' => true]);
}
function api_chat_leave(): void
{
    $in = chat_in(); $p = chat_peer((string)($in['sid'] ?? ''));
    if ($p) { if ($p['room'] && $p['state'] === 'chat') chat_end((int)$p['room'], (string)$p['side'], 'left'); q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$p['sid']]); }
    header('Cache-Control: no-store'); json_out(['ok' => true]);
}
// Report saves the last 50 messages for review, ends the chat and blocks that person for you for a day.
function api_chat_report(): void
{
    $in = chat_guard(); $me = chat_me($in);
    $roomId = (int)($me['room'] ?: val("SELECT id FROM chat_rooms WHERE sa = ? OR sb = ? ORDER BY id DESC LIMIT 1", [$me['sid'], $me['sid']]));
    $room = $roomId ? one('SELECT * FROM chat_rooms WHERE id = ?', [$roomId]) : null;
    if (!$room) json_out(['error' => 'nochat'], 409);
    $reason = array_key_exists((string)($in['reason'] ?? ''), CHAT_REASONS) ? (string)$in['reason'] : 'other';
    $mySide = $room['sa'] === $me['sid'] ? 'a' : 'b';
    $theirDid = $mySide === 'a' ? $room['db'] : $room['da']; $theirK = $mySide === 'a' ? $room['kb'] : $room['ka'];
    // Nothing is kept on our server, so the report carries the reporter's own copy of the last 50 messages.
    $tx = [];
    foreach (array_slice((array)($in['transcript'] ?? []), -50) as $m) {
        if (!is_array($m)) continue;
        $who = ($m['who'] ?? '') === 'me' ? 'reporter' : (($m['who'] ?? '') === 'them' ? 'reported' : 'system');
        $tx[] = ['who' => $who, 'kind' => ($m['kind'] ?? '') === 'sticker' ? 'sticker' : 'msg', 'text' => mb_substr((string)($m['text'] ?? ''), 0, CHAT_MAX), 'at' => mb_substr((string)($m['at'] ?? ''), 0, 30)];
    }
    $note = mb_substr(trim((string)($in['note'] ?? '')), 0, 500);
    q("INSERT INTO chat_reports (room, reason, note, d_reported, k_reported, d_reporter, transcript, created, status) VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), 'open')",
        [$roomId, $reason, $note, $theirDid, $theirK, $me['did'], json_encode($tx, JSON_UNESCAPED_UNICODE)]);
    q('UPDATE chat_rooms SET reported = 1 WHERE id = ?', [$roomId]);
    q('REPLACE INTO chat_blocks (d1, d2, until) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 1 DAY)', [$me['did'], $theirDid]);
    if (!$room['ended']) chat_end($roomId, $mySide, 'reported');
    // Two people reporting the same device within a day, or one "under 18" report, pauses them until a person checks.
    $n = (int)val("SELECT COUNT(DISTINCT d_reporter) FROM chat_reports WHERE d_reported = ? AND created > UTC_TIMESTAMP() - INTERVAL 1 DAY", [$theirDid]);
    if ($n >= 2 || $reason === 'minor') chat_ban($theirDid, $theirK, 1440, 'Reported: ' . CHAT_REASONS[$reason]);
    json_out(['ok' => true]);
}
function api_chat_block(): void
{
    $in = chat_guard(); $me = chat_me($in);
    $room = $me['room'] ? one('SELECT * FROM chat_rooms WHERE id = ?', [$me['room']]) : null;
    $endOnly = !empty($in['endOnly']); // "End chat" uses this too, without blocking
    if ($room) { $theirDid = $room['sa'] === $me['sid'] ? $room['db'] : $room['da']; if (!$endOnly) q('REPLACE INTO chat_blocks (d1, d2, until) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 1 DAY)', [$me['did'], $theirDid]); if (!$room['ended']) chat_end((int)$room['id'], (string)$me['side'], $endOnly ? 'left' : 'blocked'); }
    json_out(['ok' => true]);
}

/* ---------- pages ---------- */
function page_chat(): void
{
    if (!chat_on()) { http_response_code(404); render('error', ['title' => 'Not found', 'code' => 404]); return; }
    render('chat', ['title' => 'Two Strangers: free random chat to talk to a stranger', 'desc' => 'Two Strangers is a free random chat with strangers: text, voice calls and photos. No signup, any language. Browser to browser, never saved. 18+ only.', 'bodyClass' => 'chatpage', 'scripts' => [['/assets/js/chatfit.js', false], ['/assets/js/chat.js', false]]]);
}
function chat_report_count(): int { try { return chat_on() ? (int)val("SELECT COUNT(*) FROM chat_reports WHERE status = 'open'") : 0; } catch (Throwable $e) { return 0; } }
function page_admin_chat(): void
{
    $me = require_admin();
    $tab = ($_GET['tab'] ?? '') === 'done' ? 'done' : 'open';
    $reports = db_on() ? all('SELECT * FROM chat_reports WHERE status ' . ($tab === 'open' ? "= 'open'" : "<> 'open'") . ' ORDER BY id DESC LIMIT 100') : [];
    $stats = db_on() ? [
        'online' => (int)val("SELECT COUNT(*) FROM chat_peers WHERE state IN ('wait','chat') AND seen > UTC_TIMESTAMP() - INTERVAL 20 SECOND"),
        'waiting' => (int)val("SELECT COUNT(*) FROM chat_peers WHERE state = 'wait' AND seen > UTC_TIMESTAMP() - INTERVAL 20 SECOND"),
        'chats' => (int)val("SELECT COUNT(*) FROM chat_rooms WHERE kind = 'pair' AND started > UTC_TIMESTAMP() - INTERVAL 1 DAY"),
        'bans' => (int)val("SELECT COUNT(*) FROM chat_bans WHERE who LIKE 'd:%' AND until > UTC_TIMESTAMP()"),
    ] : [];
    render('admin/chat', ['title' => 'Chat · Admin', 'reports' => $reports, 'tab' => $tab, 'stats' => $stats, 'on' => (bool)cfg('chat_on', true), 'me' => $me, 'turn' => ['on' => turn_on(), 'id' => (string)cfg('cf_turn_id', ''), 'at' => (int)(json_decode((string)val("SELECT v FROM settings WHERE k = 'cf_turn_cache'"), true)['at'] ?? 0)], 'human' => ['on' => human_on(), 'site' => (string)cfg('cf_ts_site', '')]]);
}
function admin_chat_action(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    if (isset($_POST['human'])) {
        if ($_POST['human'] === 'remove') { cfg_save('cf_ts_site', ''); cfg_save('cf_ts_secret', ''); flash('Security check removed.'); redirect('/admin/chat#human'); }
        $site = trim((string)($_POST['cf_ts_site'] ?? '')); $sec = trim((string)($_POST['cf_ts_secret'] ?? ''));
        if (!preg_match('/^[A-Za-z0-9_-]{16,80}$/', $site) || ($sec !== '' && !preg_match('/^[A-Za-z0-9_-]{16,120}$/', $sec))) { flash('Those keys don\'t look right. Copy the Site Key and Secret Key from Cloudflare → Turnstile.'); redirect('/admin/chat#human'); }
        // Try the secret first: a wrong one would stop everybody from chatting. A made-up answer is refused either way, but
        // Cloudflare says "invalid-input-secret" only when the secret itself is wrong.
        $old = (string)cfg('cf_ts_secret', '');
        if ($sec !== '') cfg_save('cf_ts_secret', $sec);
        $errs = cfg('cf_ts_secret', '') === '' ? ['missing-input-secret'] : human_check('admin-key-test')[1];
        if (array_intersect($errs, ['unreachable', 'no-curl', 'invalid-input-secret', 'missing-input-secret'])) {
            cfg_save('cf_ts_secret', $old); flash('Not saved. Cloudflare didn\'t accept the Secret Key (' . implode(', ', $errs) . ').'); redirect('/admin/chat#human');
        }
        cfg_save('cf_ts_site', $site);
        flash('Security check is on. Open Two Strangers now and start a chat once to make sure the Site Key works too.');
        redirect('/admin/chat#human');
    }
    if (isset($_POST['turn'])) {
        $do = (string)$_POST['turn'];
        if ($do === 'save') {
            $id = trim((string)($_POST['cf_turn_id'] ?? '')); $tok = trim((string)($_POST['cf_turn_token'] ?? ''));
            if (!preg_match('/^[A-Za-z0-9_-]{8,80}$/', $id)) { flash('That Key ID doesn\'t look right. Copy it from Cloudflare → Realtime → TURN Server.'); redirect('/admin/chat'); }
            cfg_save('cf_turn_id', $id); if ($tok !== '') cfg_save('cf_turn_token', $tok);
            q("DELETE FROM settings WHERE k = 'cf_turn_cache'");
            [$ice, $err] = turn_on() ? turn_mint() : [[], 'Add the API token too.'];
            if ($ice) { q('REPLACE INTO settings (k, v) VALUES (?, ?)', ['cf_turn_cache', json_encode(['exp' => time() + 86400, 'at' => time(), 'ice' => $ice])]); flash('Relay is on. Cloudflare answered and new chats will use it when a direct link fails.'); }
            else flash('Saved, but Cloudflare said no: ' . $err);
        } elseif ($do === 'test') {
            [$ice, $err] = turn_on() ? turn_mint() : [[], 'No key saved yet.'];
            flash($ice ? 'Cloudflare answered. The relay works.' : 'Test failed: ' . $err);
        } elseif ($do === 'remove') {
            cfg_save('cf_turn_id', ''); cfg_save('cf_turn_token', ''); q("DELETE FROM settings WHERE k = 'cf_turn_cache'");
            flash('Relay removed. Chats are direct only again.');
        }
        redirect('/admin/chat');
    }
    if (isset($_POST['chat_on'])) { cfg_save('chat_on', $_POST['chat_on'] === '1'); flash($_POST['chat_on'] === '1' ? 'Chat is on.' : 'Chat is off. The page shows "not found" until you turn it back on.'); redirect('/admin/chat'); }
    $r = one('SELECT * FROM chat_reports WHERE id = ?', [(int)($_POST['id'] ?? 0)]);
    if ($r) {
        $do = (string)($_POST['do'] ?? '');
        $mins = ['ban1' => 1440, 'ban7' => 10080, 'ban30' => 43200][$do] ?? 0;
        if ($mins) { chat_ban($r['d_reported'], $r['k_reported'], $mins, 'Reviewed: ' . (CHAT_REASONS[$r['reason']] ?? 'report')); q("UPDATE chat_reports SET status = 'banned' WHERE id = ?", [$r['id']]); flash('Banned that person from the chat.'); }
        elseif ($do === 'dismiss') { q("DELETE FROM chat_bans WHERE who = ? AND reason LIKE 'Reported:%'", ['d:' . $r['d_reported']]); q("UPDATE chat_reports SET status = 'dismissed' WHERE id = ?", [$r['id']]); flash('Report dismissed. Any automatic pause from it was lifted.'); }
        elseif ($do === 'delete') { q('DELETE FROM chat_reports WHERE id = ?', [$r['id']]); flash('Report and its saved messages deleted.'); }
    }
    redirect('/admin/chat' . (($_POST['tab'] ?? '') === 'done' ? '?tab=done' : ''));
}

/* =====================================================================================================
   Stage 2: public chatrooms everyone can join. Messages pass through our server (many people at once can't
   connect browser to browser) and each one is deleted 10 minutes after it was sent. Nothing older is kept.
   ===================================================================================================== */
const ROOM_TTL_MIN = 10;
function chat_rooms_list(): array
{
    return [
        'general' => ['General', '💬', 'Say hi to everyone. Any topic, any language.'],
        'bangladesh' => ['Bangladesh', '🇧🇩', 'আড্ডা দিন বাংলায় বা ইংরেজিতে।'],
        'india' => ['India', '🇮🇳', 'Chat with people from India and nearby.'],
        'tech' => ['Tech & coding', '💻', 'Code, gadgets, AI, apps and help with tools.'],
        'music' => ['Music', '🎵', 'Share what you are listening to.'],
        'movies' => ['Movies & series', '🎬', 'Talk films, shows and what to watch next.'],
        'gaming' => ['Gaming', '🎮', 'Find teammates and talk games.'],
        'sports' => ['Cricket & football', '🏏', 'Match talk, scores and predictions.'],
        'study' => ['Study help', '📚', 'Homework, exams and study partners (adults only).'],
        'anime' => ['Anime & manga', '🍥', 'Favourite series, characters and recommendations.'],
        'travel' => ['Travel', '✈️', 'Places, tips and travel stories.'],
        'night' => ['Night owls', '🌙', 'Still awake? Come say hello.'],
    ];
}
function chat_room_id(string $slug): int
{
    $rooms = chat_rooms_list(); if (!isset($rooms[$slug])) return 0;
    $id = (int)val("SELECT id FROM chat_rooms WHERE kind = 'public' AND slug = ?", [$slug]);
    if (!$id) { q("INSERT IGNORE INTO chat_rooms (kind, slug, title, started) VALUES ('public', ?, ?, UTC_TIMESTAMP())", [$slug, $rooms[$slug][0]]); $id = (int)val("SELECT id FROM chat_rooms WHERE kind = 'public' AND slug = ?", [$slug]); }
    return $id;
}
function chat_room_counts(): array
{
    $out = [];
    foreach (all("SELECT r.slug, COUNT(p.sid) n FROM chat_rooms r JOIN chat_peers p ON p.room = r.id AND p.state = 'room' AND p.seen > UTC_TIMESTAMP() - INTERVAL 30 SECOND WHERE r.kind = 'public' GROUP BY r.slug") as $r) $out[$r['slug']] = (int)$r['n'];
    return $out;
}
function chat_room_cleanup(): void
{
    q("DELETE m FROM chat_msgs m JOIN chat_rooms r ON r.id = m.room WHERE r.kind = 'public' AND m.at < UTC_TIMESTAMP() - INTERVAL " . ROOM_TTL_MIN . " MINUTE");
    q("UPDATE chat_peers SET state = 'gone' WHERE state = 'room' AND seen < UTC_TIMESTAMP() - INTERVAL 60 SECOND");
}
function page_chat_rooms(): void
{
    if (!chat_on()) { http_response_code(404); render('error', ['title' => 'Not found', 'code' => 404]); return; }
    render('chat_rooms', ['title' => 'Public chatrooms: talk with everyone', 'bodyClass' => 'chatpage', 'desc' => 'Free public chatrooms by topic: General, Bangladesh, Tech, Music, Movies, Gaming, Cricket and more. No signup, 18+, messages disappear after 10 minutes.', 'rooms' => chat_rooms_list(), 'counts' => chat_room_counts()]);
}
function page_chat_room(string $slug): void
{
    $rooms = chat_rooms_list();
    if (!chat_on() || !isset($rooms[$slug])) { http_response_code(404); render('error', ['title' => 'Not found', 'code' => 404]); return; }
    [$title, $emoji, $desc] = $rooms[$slug];
    render('chat_room', ['title' => t($title) . ' · ' . t('Public chatroom'), 'desc' => t($desc) . ' ' . t('Free public chatroom, no signup, adults only.'), 'slug' => $slug, 'room' => $rooms[$slug], 'bodyClass' => 'chatpage', 'scripts' => [['/assets/js/chatfit.js', false], ['/assets/js/stickers.js', false], ['/assets/js/rooms.js', false]]]);
}
function room_me(array $in): array
{
    $p = chat_peer((string)($in['sid'] ?? ''));
    if (!$p || $p['state'] !== 'room' || !$p['room']) json_out(['error' => 'session', 'msg' => 'You left the room. Join again to keep chatting.'], 410);
    return $p;
}
function room_name_ok(string $n): bool { return (bool)preg_match('/^[\p{L}\p{N}_ .\-]{2,20}$/u', $n) && !cmt_unkind($n) && !cmt_check($n) && !preg_match('/\b(?:admin|moderator|agints|staff|official)\b/i', $n); }
function api_room_join(): void
{
    $in = chat_guard(); $k = ip_key();
    $slug = (string)($in['room'] ?? ''); $roomId = chat_room_id($slug);
    if (!$roomId) json_out(['error' => 'room'], 404);
    $did = (string)($in['did'] ?? '');
    if (!preg_match('/^[A-Za-z0-9_-]{16,32}$/', $did)) json_out(['error' => 'device'], 422);
    if (empty($in['adult'])) json_out(['error' => 'adult', 'msg' => 'Please confirm you are 18 or older.'], 422);
    $age = chat_token_age((string)($in['token'] ?? ''));
    if (trim((string)($in['website'] ?? '')) !== '' || $age === null || $age < 2 || $age > 86400) json_out(['error' => 'bot', 'msg' => 'Please reload the page and try again.'], 403);
    if (chat_banned($did, $k)) json_out(['error' => 'banned', 'msg' => 'You can’t use the chat right now because of reports or blocked messages. Try again later.'], 403);
    $name = trim(preg_replace('/\s+/u', ' ', (string)($in['name'] ?? '')) ?? '');
    if (chat_minor($name) || !room_name_ok($name)) json_out(['error' => 'name', 'msg' => 'Choose a nickname of 2 to 20 letters or numbers, without links or rude words.'], 422);
    if (mt_rand(1, 10) === 1) chat_room_cleanup();
    // One seat per browser per room; a nickname already in use gets a number.
    q("UPDATE chat_peers SET state = 'gone' WHERE did = ? AND room = ? AND state = 'room'", [$did, $roomId]);
    $base = $name; $i = 2;
    while (val("SELECT 1 FROM chat_peers WHERE room = ? AND state = 'room' AND seen > UTC_TIMESTAMP() - INTERVAL 60 SECOND AND LOWER(name) = LOWER(?)", [$roomId, $name])) $name = mb_substr($base, 0, 17) . $i++;
    $sid = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    q("INSERT INTO chat_peers (sid, did, k, name, state, room, lang, seen, wait_since, created) VALUES (?, ?, ?, ?, 'room', ?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(), UTC_TIMESTAMP())", [$sid, $did, $k, $name, $roomId, lang()]);
    json_out(['ok' => true, 'sid' => $sid, 'name' => $name]);
}
function api_room_poll(): void
{
    $in = chat_guard(); $me = room_me($in);
    $typing = !empty($in['typing']);
    q('UPDATE chat_peers SET seen = UTC_TIMESTAMP(3)' . ($typing ? ', typing_at = UTC_TIMESTAMP(3)' : '') . ' WHERE sid = ?', [$me['sid']]);
    if (mt_rand(1, 30) === 1) chat_room_cleanup();
    $after = (int)($in['after'] ?? 0);
    $rows = $after > 0
        ? all('SELECT id, sid, name, body, kind, at FROM chat_msgs WHERE room = ? AND id > ? ORDER BY id LIMIT 100', [$me['room'], $after])
        : array_reverse(all('SELECT id, sid, name, body, kind, at FROM chat_msgs WHERE room = ? ORDER BY id DESC LIMIT 40', [$me['room']]));
    $members = all("SELECT name, sid, typing_at FROM chat_peers WHERE room = ? AND state = 'room' AND seen > UTC_TIMESTAMP() - INTERVAL 30 SECOND ORDER BY name LIMIT 300", [$me['room']]);
    $u = current_user(); $isAdmin = $u && ($u['role'] ?? '') === 'admin' && empty($u['demo']);
    json_out([
        'msgs' => array_map(fn($m) => ['id' => (int)$m['id'], 'me' => $m['sid'] === $me['sid'], 'name' => $m['name'], 'sys' => $m['kind'] === 'sys', 'sticker' => $m['kind'] === 'sticker' ? $m['body'] : null, 'text' => $m['kind'] === 'sticker' ? '' : $m['body'], 'at' => gmdate('c', strtotime($m['at'] . ' UTC'))], $rows),
        'members' => array_map(fn($m) => $m['name'], $members),
        'typing' => array_values(array_map(fn($m) => $m['name'], array_filter($members, fn($m) => $m['sid'] !== $me['sid'] && $m['typing_at'] && strtotime($m['typing_at'] . ' UTC') > time() - 4))),
        'admin' => $isAdmin ? csrf() : null,
    ]);
}
function api_room_send(): void
{
    $in = chat_guard(); $me = room_me($in);
    $r = one("SELECT TIMESTAMPDIFF(MICROSECOND, last_msg, UTC_TIMESTAMP(3)) gap, IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n, 0) n FROM chat_peers WHERE sid = ?", [$me['sid']]);
    if (($r['gap'] !== null && (int)$r['gap'] < 800000) || (int)$r['n'] >= 20) json_out(['error' => 'rate', 'msg' => 'Slow down a little.'], 429);
    $sticker = (string)($in['sticker'] ?? '');
    if ($sticker !== '') { if (!in_array($sticker, CHAT_STICKERS, true)) json_out(['error' => 'sticker'], 422); $body = $sticker; $kind = 'sticker'; }
    else {
        $text = trim(preg_replace("/\r\n?/", "\n", (string)($in['text'] ?? '')) ?? '');
        $text = preg_replace("/\n{3,}/", "\n\n", $text) ?? $text;
        if ($text === '') json_out(['error' => 'empty'], 422);
        if (mb_strlen($text) > 500) json_out(['error' => 'long', 'msg' => 'Please keep room messages under 500 characters.'], 422);
        if (chat_minor($text)) { chat_ban($me['did'], $me['k'], 1440, 'Said they are under 18'); q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$me['sid']]); json_out(['error' => 'minor', 'msg' => 'This chat is only for adults (18+). For your safety, you have left the room.'], 403); }
        if (cmt_unkind($text)) { chat_strike($me, 'unkind words in a room'); json_out(['error' => 'bad', 'msg' => 'That message wasn’t sent. Please keep it kind and not sexual.'], 422); }
        if (preg_match('/(.)\1{9,}/u', $text) || (mb_strlen($text) > 12 && preg_match_all('/\p{Lu}/u', $text) / max(1, preg_match_all('/\p{L}/u', $text)) > .7)) json_out(['error' => 'caps', 'msg' => 'Please don’t shout or repeat letters.'], 422);
        if (val('SELECT 1 FROM chat_msgs WHERE room = ? AND sid = ? AND body = ? AND at > UTC_TIMESTAMP() - INTERVAL 2 MINUTE', [$me['room'], $me['sid'], $text])) json_out(['error' => 'dup', 'msg' => 'You just sent that.'], 422);
        // @mentions of people in this room are kept; other handles are hidden like everywhere else.
        $names = array_map(fn($r) => $r['name'], all("SELECT name FROM chat_peers WHERE room = ? AND state = 'room' AND seen > UTC_TIMESTAMP() - INTERVAL 60 SECOND", [$me['room']]));
        usort($names, fn($a, $b) => mb_strlen($b) - mb_strlen($a)); $keep = [];
        foreach ($names as $i => $n) $text = preg_replace_callback('/@' . preg_quote($n, '/') . '(?![\p{L}\p{N}_])/iu', function ($m) use (&$keep) { $keep[] = $m[0]; return "\u{E000}" . (count($keep) - 1) . "\u{E001}"; }, $text) ?? $text;
        [$body] = chat_mask($text);
        $body = preg_replace_callback('/\x{E000}(\d+)\x{E001}/u', fn($m) => $keep[(int)$m[1]] ?? '', $body) ?? $body;
        $kind = 'msg';
    }
    q("INSERT INTO chat_msgs (room, sid, name, body, kind, at) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(3))", [$me['room'], $me['sid'], $me['name'], $body, $kind]);
    $id = (int)db()->lastInsertId();
    q("UPDATE chat_peers SET last_msg = UTC_TIMESTAMP(3), typing_at = NULL, seen = UTC_TIMESTAMP(3), win_n = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n + 1, 1), win_start = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_start, UTC_TIMESTAMP()) WHERE sid = ?", [$me['sid']]);
    json_out(['ok' => true, 'id' => $id, 'text' => $kind === 'msg' ? $body : '']);
}
function api_room_leave(): void { $in = chat_in(); $p = chat_peer((string)($in['sid'] ?? '')); if ($p && $p['state'] === 'room') q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$p['sid']]); header('Cache-Control: no-store'); json_out(['ok' => true]); }
function api_room_report(): void
{
    $in = chat_guard(); $me = room_me($in);
    $m = one('SELECT m.*, p.did, p.k FROM chat_msgs m LEFT JOIN chat_peers p ON p.sid = m.sid WHERE m.id = ? AND m.room = ?', [(int)($in['id'] ?? 0), $me['room']]);
    if (!$m || !$m['did']) json_out(['error' => 'gone', 'msg' => 'That message is no longer available.'], 404);
    if ($m['did'] === $me['did']) json_out(['error' => 'self'], 422);
    $reason = array_key_exists((string)($in['reason'] ?? ''), CHAT_REASONS) ? (string)$in['reason'] : 'other';
    $ctx = all('SELECT sid, name, body, kind, at FROM chat_msgs WHERE room = ? AND id BETWEEN ? AND ? ORDER BY id', [$me['room'], (int)$m['id'] - 15, (int)$m['id'] + 5]);
    $tx = array_map(fn($x) => ['who' => $x['sid'] === $m['sid'] ? 'reported' : ($x['sid'] === $me['sid'] ? 'reporter' : 'system'), 'kind' => $x['kind'], 'text' => ($x['sid'] === $m['sid'] || $x['sid'] === $me['sid'] ? '' : $x['name'] . ': ') . $x['body'], 'at' => $x['at']], $ctx);
    q("INSERT INTO chat_reports (room, reason, note, d_reported, k_reported, d_reporter, transcript, created, status) VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), 'open')",
        [$me['room'], $reason, mb_substr('Room message by ' . $m['name'] . '. ' . trim((string)($in['note'] ?? '')), 0, 500), $m['did'], $m['k'], $me['did'], json_encode($tx, JSON_UNESCAPED_UNICODE)]);
    $n = (int)val("SELECT COUNT(DISTINCT d_reporter) FROM chat_reports WHERE d_reported = ? AND created > UTC_TIMESTAMP() - INTERVAL 1 DAY", [$m['did']]);
    if ($n >= 3 || $reason === 'minor') { chat_ban($m['did'], $m['k'], 1440, 'Reported in a room: ' . CHAT_REASONS[$reason]); q("UPDATE chat_peers SET state = 'gone' WHERE did = ? AND state = 'room'", [$m['did']]); q('DELETE FROM chat_msgs WHERE sid IN (SELECT sid FROM chat_peers WHERE did = ?) AND room = ?', [$m['did'], $me['room']]); }
    json_out(['ok' => true]);
}
// Moderators remove a message from the room for everyone.
function api_room_remove(): void
{
    header('Cache-Control: no-store');
    $u = current_user(); $in = chat_in();
    if (!$u || ($u['role'] ?? '') !== 'admin' || !empty($u['demo']) || !cmt_same_origin() || !hash_equals(csrf(), (string)($in['csrf'] ?? ''))) json_out(['error' => 'no'], 403);
    $m = one('SELECT m.*, p.did, p.k FROM chat_msgs m LEFT JOIN chat_peers p ON p.sid = m.sid WHERE m.id = ?', [(int)($in['id'] ?? 0)]);
    if ($m) {
        q('DELETE FROM chat_msgs WHERE id = ?', [$m['id']]);
        q("INSERT INTO chat_msgs (room, side, name, body, kind, at) VALUES (?, 's', '', ?, 'sys', UTC_TIMESTAMP(3))", [$m['room'], 'removed:' . $m['id']]);
        if (!empty($in['ban']) && $m['did']) { chat_ban($m['did'], $m['k'], 1440, 'Removed from a room by a moderator'); q("UPDATE chat_peers SET state = 'gone' WHERE did = ? AND state = 'room'", [$m['did']]); }
    }
    json_out(['ok' => true]);
}
