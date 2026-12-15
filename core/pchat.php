<?php
/* =====================================================================================================
   Stage 3: private groups and direct messages for people with an Agints account.
   - Each person picks a chat nickname; their real name and email are never shown.
   - Groups: the creator gets an invite link, can reset it, remove people and delete the group.
   - Direct messages: everyone has a personal "message me" link; nobody can be found by searching.
   - Messages pass through our server so people who are offline still get them, and each one is
     deleted 24 hours after it was sent.
   ===================================================================================================== */

const PC_TTL_H = 24;
const PC_MAX_GROUPS = 20;      // groups one person can own
const PC_MAX_MEMBERS = 100;
const PC_EMOJI = ['💬', '👋', '🎉', '🔥', '💻', '🎮', '🎵', '📚', '⚽', '🏏', '🍕', '✈️', '❤️', '😂', '🌙', '🚀', '🐱', '🌸'];

function pc_on(): bool { return chat_on() && accounts_on(); }
function pc_profile(int $uid): ?array { return one('SELECT * FROM chat_profiles WHERE user_id = ?', [$uid]) ?: null; }
function pc_token(int $n = 9): string { return rtrim(strtr(base64_encode(random_bytes($n)), '+/', '-_'), '='); }
function pc_nick_ok(string $n): bool { return room_name_ok($n) && !chat_minor($n); }
function pc_banned(int $uid): bool { return (bool)chat_banned('u' . $uid, '-'); }
function pc_blocked(int $a, int $b): bool { return (bool)val('SELECT 1 FROM chat_ublocks WHERE (user_id = ? AND other = ?) OR (user_id = ? AND other = ?)', [$a, $b, $b, $a]); }
function pc_cleanup(): void
{
    q("DELETE m FROM chat_msgs m JOIN chat_rooms r ON r.id = m.room WHERE r.kind IN ('group', 'dm') AND m.at < UTC_TIMESTAMP() - INTERVAL " . PC_TTL_H . " HOUR");
}
// Everything about a person's private chats, called when their account is deleted.
function pc_forget_user(int $uid): void
{
    try {
        foreach (all("SELECT id FROM chat_rooms WHERE kind = 'group' AND owner_user = ?", [$uid]) as $r) pc_delete_room((int)$r['id']);
        foreach (all("SELECT r.id FROM chat_rooms r JOIN chat_members m ON m.room = r.id WHERE r.kind = 'dm' AND m.user_id = ?", [$uid]) as $r) pc_delete_room((int)$r['id']);
        q('DELETE FROM chat_members WHERE user_id = ?', [$uid]);
        q('UPDATE chat_msgs SET user_id = NULL WHERE user_id = ?', [$uid]);
        q('DELETE FROM chat_ublocks WHERE user_id = ? OR other = ?', [$uid, $uid]);
        q('DELETE FROM chat_profiles WHERE user_id = ?', [$uid]);
    } catch (Throwable $e) { /* chat tables not created yet */ }
}
function pc_delete_room(int $id): void { q('DELETE FROM chat_msgs WHERE room = ?', [$id]); q('DELETE FROM chat_members WHERE room = ?', [$id]); q('DELETE FROM chat_rooms WHERE id = ?', [$id]); }
function pc_sys(int $room, string $text): void { chat_sys($room, $text); q('UPDATE chat_rooms SET last_at = UTC_TIMESTAMP(3) WHERE id = ?', [$room]); }
function pc_member(int $room, int $uid): ?array
{
    return one("SELECT r.*, m.role, m.last_read FROM chat_rooms r JOIN chat_members m ON m.room = r.id AND m.user_id = ? AND m.role <> 'removed' WHERE r.id = ? AND r.kind IN ('group', 'dm')", [$uid, $room]) ?: null;
}
function pc_other(int $room, int $uid): ?array
{
    return one("SELECT m.user_id, p.nick, m.role FROM chat_members m LEFT JOIN chat_profiles p ON p.user_id = m.user_id WHERE m.room = ? AND m.user_id <> ? LIMIT 1", [$room, $uid]) ?: null;
}
function pc_title(array $room, int $uid): string
{
    if ($room['kind'] === 'group') return (string)$room['title'];
    $o = pc_other((int)$room['id'], $uid);
    return $o ? (string)($o['nick'] ?: t('Someone')) : t('Someone');
}

/* ---------- pages ---------- */
function pc_gate(string $title, array $vars = []): bool
{
    if (!pc_on()) { http_response_code(404); render('error', ['title' => 'Not found', 'code' => 404]); return false; }
    $u = current_user();
    if (!$u) {
        start_session(); $_SESSION['after_login'] = $_SERVER['REQUEST_URI'] ?? '/chat/me';
        render('pchat_gate', $vars + ['title' => $title, 'mode' => 'login', 'bodyClass' => 'chatpage', 'robots' => 'noindex']);
        return false;
    }
    if (!empty($u['demo'])) { render('pchat_gate', $vars + ['title' => $title, 'mode' => 'demo', 'bodyClass' => 'chatpage', 'robots' => 'noindex']); return false; }
    return true;
}
function pc_scripts(): array { return [['/assets/js/chatfit.js', false], ['/assets/js/stickers.js', false], ['/assets/js/pchat.js', false]]; }
function page_pc_home(): void
{
    if (!pc_gate('Private chats and groups')) return;
    $u = current_user();
    render('pchat_home', ['title' => 'Private chats and groups', 'robots' => 'noindex', 'bodyClass' => 'chatpage', 'profile' => pc_profile((int)$u['id']), 'emojis' => PC_EMOJI, 'scripts' => pc_scripts()]);
}
function page_pc_conv(string $id): void
{
    if (!pc_gate('Private chat')) return;
    $u = current_user(); $p = pc_profile((int)$u['id']);
    $room = $p ? pc_member((int)$id, (int)$u['id']) : null;
    if (!$room) { http_response_code(404); render('error', ['title' => 'Not found', 'code' => 404]); return; }
    render('pchat_conv', ['title' => pc_title($room, (int)$u['id']), 'robots' => 'noindex', 'bodyClass' => 'chatpage', 'room' => $room, 'me' => $p, 'scripts' => pc_scripts()]);
}
function page_pc_join(string $token): void
{
    $g = one("SELECT id, title, emoji, (SELECT COUNT(*) FROM chat_members m WHERE m.room = r.id AND m.role <> 'removed') n FROM chat_rooms r WHERE kind = 'group' AND invite = ?", [$token]);
    if (!$g) { http_response_code(404); render('error', ['title' => 'This invite link has expired', 'code' => 404]); return; }
    $vars = ['group' => $g, 'token' => $token];
    if (!pc_gate('Join ' . $g['title'], $vars)) return;
    $u = current_user();
    if (pc_member((int)$g['id'], (int)$u['id'])) redirect('/chat/c/' . $g['id']);
    render('pchat_gate', $vars + ['title' => 'Join ' . $g['title'], 'mode' => 'join', 'profile' => pc_profile((int)$u['id']), 'bodyClass' => 'chatpage', 'robots' => 'noindex', 'scripts' => pc_scripts()]);
}
function page_pc_dm(string $token): void
{
    $p = one('SELECT user_id, nick FROM chat_profiles WHERE link = ?', [$token]);
    if (!$p) { http_response_code(404); render('error', ['title' => 'This link has expired', 'code' => 404]); return; }
    $vars = ['person' => $p, 'token' => $token];
    if (!pc_gate('Message ' . $p['nick'], $vars)) return;
    $u = current_user();
    render('pchat_gate', $vars + ['title' => 'Message ' . $p['nick'], 'mode' => (int)$p['user_id'] === (int)$u['id'] ? 'self' : 'dm', 'profile' => pc_profile((int)$u['id']), 'bodyClass' => 'chatpage', 'robots' => 'noindex', 'scripts' => pc_scripts()]);
}

/* ---------- API: POST /api/pc/{action} ---------- */
function api_pc(string $a): void
{
    $in = chat_guard();
    if (!pc_on()) json_out(['error' => 'off'], 404);
    $u = current_user();
    if (!$u || !empty($u['demo'])) json_out(['error' => 'login', 'msg' => 'Please log in again.'], 401);
    if (!hash_equals(csrf(), (string)($in['csrf'] ?? ''))) json_out(['error' => 'csrf', 'msg' => 'Please reload the page and try again.'], 403);
    $uid = (int)$u['id'];
    if (pc_banned($uid)) json_out(['error' => 'banned', 'msg' => 'You can’t use the chat right now because of reports or blocked messages. Try again later.'], 403);
    $me = pc_profile($uid);
    if ($a === 'profile') { pc_api_profile($uid, $me, $in); return; }
    if (!$me) json_out(['error' => 'profile', 'msg' => 'Choose a chat nickname first.'], 409);
    if (mt_rand(1, 25) === 1) pc_cleanup();
    $room = (int)($in['room'] ?? 0);
    switch ($a) {
        case 'relink':
            $l = pc_token(); q('UPDATE chat_profiles SET link = ? WHERE user_id = ?', [$l, $uid]);
            json_out(['ok' => true, 'link' => url('/chat/u/' . $l)]);
        case 'list': pc_api_list($uid);
        case 'create':
            $title = trim(preg_replace('/\s+/u', ' ', (string)($in['title'] ?? '')) ?? '');
            $emoji = in_array($in['emoji'] ?? '', PC_EMOJI, true) ? (string)$in['emoji'] : '💬';
            if (mb_strlen($title) < 2 || mb_strlen($title) > 40 || cmt_unkind($title) || cmt_check($title)) json_out(['error' => 'title', 'msg' => 'Give the group a name of 2 to 40 characters, without links or rude words.'], 422);
            if ((int)val("SELECT COUNT(*) FROM chat_rooms WHERE kind = 'group' AND owner_user = ?", [$uid]) >= PC_MAX_GROUPS) json_out(['error' => 'limit', 'msg' => 'You can own up to 20 groups. Delete one to make a new one.'], 422);
            q("INSERT INTO chat_rooms (kind, title, emoji, owner_user, invite, started, last_at) VALUES ('group', ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP(3))", [$title, $emoji, $uid, pc_token()]);
            $id = (int)db()->lastInsertId();
            q("INSERT INTO chat_members (room, user_id, role, joined, last_read) VALUES (?, ?, 'owner', UTC_TIMESTAMP(), 0)", [$id, $uid]);
            pc_sys($id, 'created:' . $me['nick']);
            json_out(['ok' => true, 'room' => $id]);
        case 'join':
            $g = one("SELECT * FROM chat_rooms WHERE kind = 'group' AND invite = ?", [(string)($in['token'] ?? '')]);
            if (!$g) json_out(['error' => 'gone', 'msg' => 'This invite link has expired. Ask for a new one.'], 404);
            $m = one('SELECT role FROM chat_members WHERE room = ? AND user_id = ?', [$g['id'], $uid]);
            if ($m && $m['role'] === 'removed') json_out(['error' => 'removed', 'msg' => 'You were removed from this group, so you can’t join it again.'], 403);
            if (!$m) {
                if ((int)val("SELECT COUNT(*) FROM chat_members WHERE room = ? AND role <> 'removed'", [$g['id']]) >= PC_MAX_MEMBERS) json_out(['error' => 'full', 'msg' => 'This group is full (100 people).'], 422);
                $last = (int)val('SELECT COALESCE(MAX(id), 0) FROM chat_msgs WHERE room = ?', [$g['id']]);
                q("INSERT INTO chat_members (room, user_id, role, joined, last_read) VALUES (?, ?, 'member', UTC_TIMESTAMP(), ?)", [$g['id'], $uid, $last]);
                pc_sys((int)$g['id'], 'joined:' . $me['nick']);
            }
            json_out(['ok' => true, 'room' => (int)$g['id']]);
        case 'dm':
            $o = one('SELECT user_id, nick FROM chat_profiles WHERE link = ?', [(string)($in['token'] ?? '')]);
            if (!$o) json_out(['error' => 'gone', 'msg' => 'This link has expired. Ask for a new one.'], 404);
            $oid = (int)$o['user_id'];
            if ($oid === $uid) json_out(['error' => 'self', 'msg' => 'This is your own link. Share it with people you want to hear from.'], 422);
            if (pc_blocked($uid, $oid)) json_out(['error' => 'blocked', 'msg' => 'You can’t message this person.'], 403);
            $key = min($uid, $oid) . ':' . max($uid, $oid);
            $id = (int)val("SELECT id FROM chat_rooms WHERE kind = 'dm' AND dmkey = ?", [$key]);
            if (!$id) {
                if ((int)val("SELECT COUNT(*) FROM chat_rooms r JOIN chat_members m ON m.room = r.id WHERE r.kind = 'dm' AND m.user_id = ? AND r.started > UTC_TIMESTAMP() - INTERVAL 1 DAY", [$uid]) >= 30) json_out(['error' => 'rate', 'msg' => 'You started a lot of new chats today. Try again tomorrow.'], 429);
                q("INSERT INTO chat_rooms (kind, dmkey, started, last_at) VALUES ('dm', ?, UTC_TIMESTAMP(), UTC_TIMESTAMP(3))", [$key]);
                $id = (int)db()->lastInsertId();
            }
            q("INSERT IGNORE INTO chat_members (room, user_id, role, joined) VALUES (?, ?, 'member', UTC_TIMESTAMP()), (?, ?, 'member', UTC_TIMESTAMP())", [$id, $uid, $id, $oid]);
            json_out(['ok' => true, 'room' => $id]);
    }
    $r = pc_member($room, $uid);
    if (!$r) json_out(['error' => 'gone', 'msg' => 'This chat is no longer available.'], 410);
    $owner = $r['role'] === 'owner';
    switch ($a) {
        case 'poll': pc_api_poll($r, $uid, $in);
        case 'send': pc_api_send($r, $uid, $me, $in);
        case 'leave':
            if ($r['kind'] === 'dm') {
                q('DELETE FROM chat_members WHERE room = ? AND user_id = ?', [$room, $uid]);
                if (!val('SELECT 1 FROM chat_members WHERE room = ?', [$room])) pc_delete_room($room);
                json_out(['ok' => true]);
            }
            q('DELETE FROM chat_members WHERE room = ? AND user_id = ?', [$room, $uid]);
            $next = one("SELECT user_id FROM chat_members WHERE room = ? AND role = 'member' ORDER BY joined LIMIT 1", [$room]);
            if (!$next && !val("SELECT 1 FROM chat_members WHERE room = ? AND role <> 'removed'", [$room])) { pc_delete_room($room); json_out(['ok' => true]); }
            pc_sys($room, 'left:' . $me['nick']);
            if ($owner && $next) {
                q("UPDATE chat_members SET role = 'owner' WHERE room = ? AND user_id = ?", [$room, $next['user_id']]);
                q('UPDATE chat_rooms SET owner_user = ? WHERE id = ?', [$next['user_id'], $room]);
                pc_sys($room, 'owner:' . (string)val('SELECT nick FROM chat_profiles WHERE user_id = ?', [$next['user_id']]));
            }
            json_out(['ok' => true]);
        case 'block': case 'unblock':
            if ($r['kind'] !== 'dm') json_out(['error' => 'kind'], 422);
            $o = pc_other($room, $uid); if (!$o) json_out(['error' => 'gone'], 404);
            if ($a === 'block') q('INSERT IGNORE INTO chat_ublocks (user_id, other, created) VALUES (?, ?, UTC_TIMESTAMP())', [$uid, $o['user_id']]);
            else q('DELETE FROM chat_ublocks WHERE user_id = ? AND other = ?', [$uid, $o['user_id']]);
            json_out(['ok' => true]);
        case 'report':
            $m = one("SELECT * FROM chat_msgs WHERE id = ? AND room = ? AND kind <> 'sys'", [(int)($in['id'] ?? 0), $room]);
            if (!$m || !$m['user_id']) json_out(['error' => 'gone', 'msg' => 'That message is no longer available.'], 404);
            if ((int)$m['user_id'] === $uid) json_out(['error' => 'self'], 422);
            $reason = array_key_exists((string)($in['reason'] ?? ''), CHAT_REASONS) ? (string)$in['reason'] : 'other';
            $ctx = all('SELECT user_id, name, body, kind, at FROM chat_msgs WHERE room = ? AND id BETWEEN ? AND ? ORDER BY id', [$room, (int)$m['id'] - 15, (int)$m['id'] + 5]);
            $tx = array_map(fn($x) => ['who' => (int)$x['user_id'] === (int)$m['user_id'] ? 'reported' : ((int)$x['user_id'] === $uid ? 'reporter' : 'system'), 'kind' => $x['kind'], 'text' => in_array((int)$x['user_id'], [(int)$m['user_id'], $uid], true) ? $x['body'] : ($x['name'] ? $x['name'] . ': ' : '') . $x['body'], 'at' => $x['at']], $ctx);
            $where = $r['kind'] === 'dm' ? 'Private message' : 'Private group "' . $r['title'] . '"';
            q("INSERT INTO chat_reports (room, reason, note, d_reported, k_reported, d_reporter, transcript, created, status) VALUES (?, ?, ?, ?, '-', ?, ?, UTC_TIMESTAMP(), 'open')",
                [$room, $reason, mb_substr($where . ' message by ' . $m['name'] . ' (account #' . $m['user_id'] . '). ' . trim((string)($in['note'] ?? '')), 0, 500), 'u' . $m['user_id'], 'u' . $uid, json_encode($tx, JSON_UNESCAPED_UNICODE)]);
            if ($reason === 'minor') chat_ban('u' . $m['user_id'], '-', 1440, 'Reported: ' . CHAT_REASONS[$reason]);
            json_out(['ok' => true]);
    }
    if ($r['kind'] !== 'group' || !$owner) json_out(['error' => 'owner', 'msg' => 'Only the person who made the group can do that.'], 403);
    switch ($a) {
        case 'invite':
            $tok = pc_token(); q('UPDATE chat_rooms SET invite = ? WHERE id = ?', [$tok, $room]);
            json_out(['ok' => true, 'invite' => url('/chat/join/' . $tok)]);
        case 'rename':
            $title = trim(preg_replace('/\s+/u', ' ', (string)($in['title'] ?? '')) ?? '');
            $emoji = in_array($in['emoji'] ?? '', PC_EMOJI, true) ? (string)$in['emoji'] : (string)$r['emoji'];
            if (mb_strlen($title) < 2 || mb_strlen($title) > 40 || cmt_unkind($title) || cmt_check($title)) json_out(['error' => 'title', 'msg' => 'Give the group a name of 2 to 40 characters, without links or rude words.'], 422);
            q('UPDATE chat_rooms SET title = ?, emoji = ? WHERE id = ?', [$title, $emoji, $room]);
            pc_sys($room, 'renamed:' . $title);
            json_out(['ok' => true]);
        case 'remove':
            $who = (int)($in['user'] ?? 0);
            $nick = (string)val("SELECT p.nick FROM chat_members m JOIN chat_profiles p ON p.user_id = m.user_id WHERE m.room = ? AND m.user_id = ? AND m.role = 'member'", [$room, $who]);
            if ($nick === '') json_out(['error' => 'gone'], 404);
            q("UPDATE chat_members SET role = 'removed' WHERE room = ? AND user_id = ?", [$room, $who]);
            pc_sys($room, 'removed_user:' . $nick);
            json_out(['ok' => true]);
        case 'delete':
            pc_delete_room($room);
            json_out(['ok' => true]);
    }
    json_out(['error' => 'unknown'], 404);
}
function pc_api_profile(int $uid, ?array $me, array $in): void
{
    $nick = trim(preg_replace('/\s+/u', ' ', (string)($in['nick'] ?? '')) ?? '');
    if (!$me && empty($in['adult'])) json_out(['error' => 'adult', 'msg' => 'Please confirm you are 18 or older.'], 422);
    if (!pc_nick_ok($nick)) json_out(['error' => 'name', 'msg' => 'Choose a nickname of 2 to 20 letters or numbers, without links or rude words.'], 422);
    if (val('SELECT 1 FROM chat_profiles WHERE LOWER(nick) = LOWER(?) AND user_id <> ?', [$nick, $uid])) json_out(['error' => 'taken', 'msg' => 'Someone already uses that nickname. Try another.'], 422);
    if ($me) {
        q('UPDATE chat_profiles SET nick = ? WHERE user_id = ?', [$nick, $uid]);
        q('UPDATE chat_msgs SET name = ? WHERE user_id = ?', [$nick, $uid]);
    } else q('INSERT INTO chat_profiles (user_id, nick, link, created) VALUES (?, ?, ?, UTC_TIMESTAMP())', [$uid, $nick, pc_token()]);
    $p = pc_profile($uid);
    json_out(['ok' => true, 'nick' => $p['nick'], 'link' => url('/chat/u/' . $p['link'])]);
}
function pc_api_list(int $uid): void
{
    header('Cache-Control: no-store');
    $rows = all("SELECT r.id, r.kind, r.title, r.emoji, r.last_at, m.role, m.last_read,
            (SELECT COUNT(*) FROM chat_msgs x WHERE x.room = r.id AND x.id > m.last_read AND x.kind <> 'sys' AND (x.user_id IS NULL OR x.user_id <> ?)) unread,
            (SELECT COUNT(*) FROM chat_members y WHERE y.room = r.id AND y.role <> 'removed') members
        FROM chat_rooms r JOIN chat_members m ON m.room = r.id AND m.user_id = ? AND m.role <> 'removed'
        WHERE r.kind IN ('group', 'dm') ORDER BY r.last_at DESC LIMIT 200", [$uid, $uid]);
    $out = [];
    foreach ($rows as $r) {
        $last = one("SELECT name, body, kind, user_id, at FROM chat_msgs WHERE room = ? ORDER BY id DESC LIMIT 1", [$r['id']]);
        $o = $r['kind'] === 'dm' ? pc_other((int)$r['id'], $uid) : null;
        if ($r['kind'] === 'dm' && !$last) continue; // a direct chat shows up once someone has written in it
        $out[] = ['id' => (int)$r['id'], 'kind' => $r['kind'], 'title' => $r['kind'] === 'group' ? $r['title'] : ($o['nick'] ?? ''), 'emoji' => $r['emoji'], 'owner' => $r['role'] === 'owner',
            'members' => (int)$r['members'], 'unread' => (int)$r['unread'],
            'last' => $last ? ['name' => (int)$last['user_id'] === $uid ? '' : $last['name'], 'mine' => (int)$last['user_id'] === $uid, 'kind' => $last['kind'], 'text' => $last['kind'] === 'msg' ? mb_substr($last['body'], 0, 90) : $last['body'], 'at' => gmdate('c', strtotime($last['at'] . ' UTC'))] : null];
    }
    json_out(['rooms' => $out]);
}
function pc_api_poll(array $r, int $uid, array $in): void
{
    header('Cache-Control: no-store');
    $room = (int)$r['id']; $typing = !empty($in['typing']);
    $after = (int)($in['after'] ?? 0);
    $rows = $after > 0
        ? all('SELECT id, user_id, name, body, kind, at FROM chat_msgs WHERE room = ? AND id > ? ORDER BY id LIMIT 200', [$room, $after])
        : array_reverse(all('SELECT id, user_id, name, body, kind, at FROM chat_msgs WHERE room = ? ORDER BY id DESC LIMIT 80', [$room]));
    $max = $rows ? (int)end($rows)['id'] : 0;
    q('UPDATE chat_members SET seen = UTC_TIMESTAMP(3)' . ($typing ? ', typing_at = UTC_TIMESTAMP(3)' : '') . ($max > (int)$r['last_read'] ? ', last_read = ' . $max : '') . ' WHERE room = ? AND user_id = ?', [$room, $uid]);
    $mem = all("SELECT m.user_id, m.role, m.seen, m.typing_at, m.last_read, p.nick FROM chat_members m JOIN chat_profiles p ON p.user_id = m.user_id WHERE m.room = ? AND m.role <> 'removed' ORDER BY m.role = 'owner' DESC, p.nick LIMIT 200", [$room]);
    $now = time(); $other = null; $blocked = null;
    if ($r['kind'] === 'dm') {
        foreach ($mem as $m) if ((int)$m['user_id'] !== $uid) $other = $m;
        $blocked = $other ? (val('SELECT 1 FROM chat_ublocks WHERE user_id = ? AND other = ?', [$uid, $other['user_id']]) ? 'me' : (val('SELECT 1 FROM chat_ublocks WHERE user_id = ? AND other = ?', [$other['user_id'], $uid]) ? 'them' : null)) : 'gone';
    }
    $info = ['kind' => $r['kind'], 'title' => $r['kind'] === 'group' ? $r['title'] : ($other['nick'] ?? t('Someone')), 'emoji' => $r['emoji'], 'owner' => $r['role'] === 'owner', 'blocked' => $blocked,
        'invite' => $r['role'] === 'owner' && $r['invite'] ? url('/chat/join/' . $r['invite']) : null];
    json_out([
        'info' => $info,
        'msgs' => array_map(fn($m) => ['id' => (int)$m['id'], 'me' => (int)$m['user_id'] === $uid, 'uid' => (int)$m['user_id'], 'name' => $m['name'], 'sys' => $m['kind'] === 'sys', 'sticker' => $m['kind'] === 'sticker' ? $m['body'] : null, 'text' => $m['kind'] === 'sticker' ? '' : $m['body'], 'at' => gmdate('c', strtotime($m['at'] . ' UTC'))], $rows),
        'members' => array_map(fn($m) => ['id' => (int)$m['user_id'], 'name' => $m['nick'], 'owner' => $m['role'] === 'owner', 'me' => (int)$m['user_id'] === $uid, 'online' => $m['seen'] && strtotime($m['seen'] . ' UTC') > $now - 30], $mem),
        'typing' => array_values(array_map(fn($m) => $m['nick'], array_filter($mem, fn($m) => (int)$m['user_id'] !== $uid && $m['typing_at'] && strtotime($m['typing_at'] . ' UTC') > $now - 4))),
        // In a direct chat, the newest of your messages the other person has opened.
        'readUpTo' => $other ? (int)$other['last_read'] : 0,
    ]);
}
function pc_api_send(array $r, int $uid, array $me, array $in): void
{
    $room = (int)$r['id'];
    if ($r['kind'] === 'dm') {
        $o = pc_other($room, $uid);
        if (!$o) json_out(['error' => 'gone', 'msg' => 'This person left the chat.'], 410);
        if (pc_blocked($uid, (int)$o['user_id'])) json_out(['error' => 'blocked', 'msg' => 'You can’t send messages in this chat.'], 403);
    }
    $w = one('SELECT TIMESTAMPDIFF(MICROSECOND, last_msg, UTC_TIMESTAMP(3)) gap, IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n, 0) n FROM chat_profiles WHERE user_id = ?', [$uid]);
    if (($w['gap'] !== null && (int)$w['gap'] < 250000) || (int)$w['n'] >= 40) json_out(['error' => 'rate', 'msg' => 'Slow down a little.'], 429);
    $sticker = (string)($in['sticker'] ?? '');
    if ($sticker !== '') { if (!in_array($sticker, CHAT_STICKERS, true)) json_out(['error' => 'sticker'], 422); $body = $sticker; $kind = 'sticker'; }
    else {
        $body = trim(preg_replace("/\r\n?/", "\n", (string)($in['text'] ?? '')) ?? '');
        $body = preg_replace("/\n{3,}/", "\n\n", $body) ?? $body;
        if ($body === '') json_out(['error' => 'empty'], 422);
        if (mb_strlen($body) > 2000) json_out(['error' => 'long', 'msg' => 'Please keep messages under 2,000 characters.'], 422);
        if (chat_minor($body)) { chat_ban('u' . $uid, '-', 1440, 'Said they are under 18'); json_out(['error' => 'minor', 'msg' => 'This chat is only for adults (18+), so it is closed for you for now.'], 403); }
        $kind = 'msg';
    }
    q("INSERT INTO chat_msgs (room, user_id, name, body, kind, at) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(3))", [$room, $uid, $me['nick'], $body, $kind]);
    $id = (int)db()->lastInsertId();
    q('UPDATE chat_rooms SET last_at = UTC_TIMESTAMP(3) WHERE id = ?', [$room]);
    q('UPDATE chat_members SET typing_at = NULL, last_read = GREATEST(last_read, ?) WHERE room = ? AND user_id = ?', [$id, $room, $uid]);
    q("UPDATE chat_profiles SET last_msg = UTC_TIMESTAMP(3), win_n = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_n + 1, 1), win_start = IF(win_start > UTC_TIMESTAMP() - INTERVAL 1 MINUTE, win_start, UTC_TIMESTAMP()) WHERE user_id = ?", [$uid]);
    json_out(['ok' => true, 'id' => $id]);
}
