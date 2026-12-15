<?php
/* Chat: talk to a random stranger (stage 1). Public rooms and private groups reuse the same tables later.
   Messages go straight from one browser to the other (WebRTC data channel, encrypted). Our server only matches
   two people and passes the short hand-shake notes between their browsers, deleting each note once it is read.
   If a direct connection can't be made, or someone turns on "Hide my IP", messages pass through our server and each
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
        $cands = all("SELECT p.*, TIMESTAMPDIFF(SECOND, p.wait_since, UTC_TIMESTAMP()) waited FROM chat_peers p
            WHERE p.state = 'wait' AND p.sid <> ? AND p.did <> ? AND p.seen > UTC_TIMESTAMP() - INTERVAL 12 SECOND
              AND NOT EXISTS (SELECT 1 FROM chat_blocks b WHERE b.until > UTC_TIMESTAMP() AND ((b.d1 = ? AND b.d2 = p.did) OR (b.d1 = p.did AND b.d2 = ?)))
              AND NOT EXISTS (SELECT 1 FROM chat_rooms r WHERE r.kind = 'pair' AND r.started > UTC_TIMESTAMP() - INTERVAL 90 SECOND AND ((r.da = ? AND r.db = p.did) OR (r.da = p.did AND r.db = ?)))
            ORDER BY p.wait_since LIMIT 40", [$me['sid'], $me['did'], $me['did'], $me['did'], $me['did'], $me['did']]);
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
    json_out(['token' => chat_token(), 'online' => $online, 'stickers' => CHAT_STICKERS, 'reasons' => CHAT_REASONS, 'max' => CHAT_MAX, 'ice' => chat_ice()]);
}
// STUN servers let two browsers find a direct path. An admin can add a TURN relay later (cfg 'chat_ice', JSON).
function chat_ice(): array
{
    $c = json_decode((string)cfg('chat_ice', ''), true);
    return is_array($c) && $c ? $c : [['urls' => ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302']]];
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
    $tags = [];
    foreach ((array)($in['interests'] ?? []) as $t) { $t = mb_strtolower(trim(preg_replace('/[^\p{L}\p{N} +#-]/u', '', (string)$t) ?? '')); if ($t !== '' && mb_strlen($t) <= 24 && !cmt_unkind($t)) $tags[] = $t; }
    $tags = array_slice(array_values(array_unique($tags)), 0, 5);
    // End any chat this device still had open in another tab.
    foreach (all("SELECT sid, room FROM chat_peers WHERE did = ? AND state IN ('wait','chat')", [$did]) as $o) { if ($o['room']) chat_end((int)$o['room'], 'x', 'left'); q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$o['sid']]); }
    $sid = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    q("INSERT INTO chat_peers (sid, did, k, state, interests, lang, hide_ip, seen, wait_since, created) VALUES (?, ?, ?, 'wait', ?, ?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(), UTC_TIMESTAMP())",
        [$sid, $did, $k, implode(',', $tags), lang(), empty($in['hideIp']) ? 0 : 1]);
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
            $o = one('SELECT typing_at, hide_ip FROM chat_peers WHERE sid = ?', [$other]);
            $out['room'] = (int)$r['id']; $out['side'] = $mySide; $out['common'] = array_values(array_filter(explode(',', (string)$r['common'])));
            $out['relay'] = !empty($me['hide_ip']) || !empty($o['hide_ip']);
            $out['peerTyping'] = $o && $o['typing_at'] && strtotime($o['typing_at'] . ' UTC') > time() - 4;
            // Messages that came through our server: hand them over, then delete them straight away.
            $rows = all("SELECT * FROM chat_msgs WHERE room = ? AND (side IS NULL OR side <> ?) ORDER BY id LIMIT 200", [$r['id'], $mySide]);
            if ($rows) q('DELETE FROM chat_msgs WHERE id IN (' . implode(',', array_map(fn($m) => (int)$m['id'], $rows)) . ')');
            $out['msgs'] = array_map(fn($m) => ['id' => (int)$m['id'], 'sys' => $m['kind'] === 'sys', 'sticker' => $m['kind'] === 'sticker' ? $m['body'] : null,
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
    if ((int)$me['strikes'] + 1 >= 4) { chat_ban($me['did'], $me['k'], 30, 'Blocked messages: ' . $why); if ($me['room']) chat_end((int)$me['room'], $me['side'], 'banned'); q("UPDATE chat_peers SET state = 'gone' WHERE sid = ?", [$me['sid']]); json_out(['error' => 'banned', 'msg' => 'Too many blocked messages. You can chat again in 30 minutes.'], 403); }
}
function api_chat_send(): void
{
    $in = chat_guard(); $me = chat_me($in);
    if ($me['state'] !== 'chat' || !$me['room']) json_out(['error' => 'nochat'], 409);
    $room = one('SELECT * FROM chat_rooms WHERE id = ? AND ended IS NULL', [$me['room']]);
    if (!$room) json_out(['error' => 'ended'], 409);
    // Slow down floods: at most about 6 messages a second and 40 a minute.
    $r = one("SELECT TIMESTAMPDIFF(MICROSECOND, last_msg, UTC_TIMESTAMP(3)) gap, IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n, 0) n FROM chat_peers WHERE sid = ?", [$me['sid']]);
    if (($r['gap'] !== null && (int)$r['gap'] < 150000) || (int)$r['n'] >= 40) json_out(['error' => 'rate', 'msg' => 'Slow down a little.'], 429);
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
    q("INSERT INTO chat_msgs (room, side, name, body, kind, at) VALUES (?, ?, '', ?, ?, UTC_TIMESTAMP(3))", [$me['room'], $me['side'], $body, $kind]);
    q("UPDATE chat_peers SET last_msg = UTC_TIMESTAMP(3), typing_at = NULL, seen = UTC_TIMESTAMP(3), win_n = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n + 1, 1), win_start = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_start, UTC_TIMESTAMP()) WHERE sid = ?", [$me['sid']]);
    json_out(['ok' => true, 'id' => (int)db()->lastInsertId(), 'masked' => !empty($masked)]);
}
function api_chat_next(): void
{
    $in = chat_guard(); $me = chat_me($in);
    if ($me['room']) chat_end((int)$me['room'], (string)$me['side'], 'left');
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
    render('chat', ['title' => 'Talk to a stranger: free anonymous text chat', 'desc' => 'Chat with one random stranger. Text only, no signup, any language. Messages go browser to browser and are never saved. 18+ only.', 'bodyClass' => 'chatpage', 'scripts' => [['/assets/js/chat.js', false]]]);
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
    render('admin/chat', ['title' => 'Chat · Admin', 'reports' => $reports, 'tab' => $tab, 'stats' => $stats, 'on' => (bool)cfg('chat_on', true), 'me' => $me]);
}
function admin_chat_action(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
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
