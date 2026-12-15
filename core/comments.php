<?php
/* Comments under tools and blog posts.
   Stored on our server and shown publicly: a display name, the comment, the page, the time, and a one-way daily code
   (ip_key) used only for rate limits, likes and reports. The code changes every day and can't be turned back into an IP.
   Checks: a hidden bot field and a signed form token (too fast or missing = bot), links and spam words, unkind words,
   ALL-CAPS shouting, repeated text and duplicates, and a rate limit. Anything unsure is held for review in Admin → Comments. */

const CMT_MAX = 600;
const CMT_RULES = ['bot' => true, 'links' => true, 'words' => true, 'caps' => true, 'newUsers' => false, 'rate' => true];
// Extra words admins start with; the big multi-language list lives in core/data/badwords.txt (server only).
const CMT_WORDS = "idiot, stupid, moron, dumb, loser, shut up, kill yourself, kys";
const CMT_SPAM = ['click here', 'free money', 'casino', 'bet now', 'betting', 'crypto signal', 'whatsapp me', 'dm me', 'telegram me', 'earn $', 'make money', 'work from home', 'loan offer', 'viagra', 'porn', 'xxx', 'onlyfans', 'promo code', 'buy followers', 'seo service'];

function cmt_on(): bool { return db_on() && (bool)cfg('cmt_on', true); }
function cmt_rules(): array { return array_merge(CMT_RULES, array_intersect_key((array)cfg('cmt_rules', []), CMT_RULES)); }
function cmt_words(): array
{
    $w = array_map(fn($x) => mb_strtolower(trim($x)), explode(',', (string)cfg('cmt_words', CMT_WORDS)));
    return array_values(array_filter($w, fn($x) => mb_strlen($x) >= 2));
}
// The full list: the bundled file plus the admin's words, minus words the admin allowed. Built once per request.
function cmt_wordlist(): array
{
    static $L = null; if ($L !== null) return $L;
    $words = [];
    $f = APP . '/data/badwords.txt';
    if (is_file($f)) foreach (file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) if ($line[0] !== '#') $words[] = mb_strtolower(trim($line));
    $words = array_merge($words, cmt_words());
    $allow = array_filter(array_map(fn($x) => mb_strtolower(trim($x)), explode(',', (string)cfg('cmt_allow', ''))));
    $words = array_values(array_diff(array_unique(array_filter($words)), $allow));
    $latin = []; $other = [];
    foreach ($words as $w) { if (preg_match('/^[\p{Latin}\d\s\'$&.-]+$/u', $w)) $latin[] = preg_quote($w, '/'); else $other[] = $w; }
    $re = [];
    foreach (array_chunk($latin, 400) as $ch) $re[] = '/(?<![\p{L}\d])(?:' . implode('|', $ch) . ')(?![\p{L}\d])/u';
    return $L = ['re' => $re, 'other' => $other];
}
function cmt_unkind(string $t): bool
{
    $L = cmt_wordlist(); $low = mb_strtolower($t); $norm = cmt_norm($t);
    $one = preg_replace('/(\p{L})\1+/u', '$1', $norm) ?? $norm; // "fuuuck" → "fuck"
    foreach ($L['re'] as $r) if (preg_match($r, $low) || preg_match($r, $norm) || preg_match($r, $one)) return true;
    foreach ($L['other'] as $w) if (str_contains($low, $w)) return true; // Bangla, Hindi, Arabic, Chinese… have no reliable word edges here
    return false;
}
// Undo common tricks before matching words: l33t letters, dots between letters, stretched letters.
function cmt_norm(string $s): string
{
    $s = mb_strtolower($s);
    $s = strtr($s, ['0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '5' => 's', '7' => 't', '@' => 'a', '$' => 's', '!' => 'i']);
    $s = preg_replace('/(\p{L})[.\-_*]+(?=\p{L}\b|\p{L}[.\-_*])/u', '$1', $s) ?? $s;
    return preg_replace('/(\p{L})\1{2,}/u', '$1$1', $s) ?? $s;
}
// Returns the problems found in a text: spam (links, emails, spam phrases), bad (unkind words), caps, repeat.
function cmt_check(string $t): array
{
    $f = []; $low = mb_strtolower($t); $norm = cmt_norm($t);
    if (preg_match('~https?://|www\.|\b[\w-]{2,}\.(com|net|org|xyz|io|ru|top|info|biz|site|online|shop|click|link|live|me|co|tk|ml|cn|in|bd|pk|win|vip|app|store|club)\b|t\.me/|wa\.me/|[\w.+-]+@[\w-]+\.\w{2,}~iu', $t)) $f[] = 'spam';
    else foreach (CMT_SPAM as $s) if (str_contains($low, $s)) { $f[] = 'spam'; break; }
    if (cmt_unkind($t)) $f[] = 'bad';
    $letters = preg_replace('/[^\p{Lu}\p{Ll}]/u', '', $t) ?? '';
    $upper = preg_replace('/[^\p{Lu}]/u', '', $t) ?? '';
    if (mb_strlen($letters) > 12 && mb_strlen($upper) / max(1, mb_strlen($letters)) > .6) $f[] = 'caps';
    if (preg_match('/(.)\1{5,}/u', $t) || preg_match('/(\b\w+\b)(?:\W+\1\b){2,}/iu', $t)) $f[] = 'repeat';
    return $f;
}

function cmt_page_ok(string $page): bool
{
    if (!preg_match('/^(tool|blog):([a-z0-9-]{1,80})$/', $page, $m)) return false;
    if ($m[1] === 'blog') return isset(blog_posts()[$m[2]]);
    return isset(tools()[$m[2]]) || isset(kit_tools()[$m[2]]);
}
function cmt_page_label(string $page): array
{
    [$kind, $slug] = explode(':', $page, 2) + ['', ''];
    if ($kind === 'blog') { $p = blog_posts()[$slug] ?? null; return ['Blog: ' . ($p['title'] ?? $slug), '/blog/' . $slug]; }
    if (isset(tools()[$slug])) return [tools()[$slug][0] ?? $slug, tool_url($slug)];
    return [kit_tools()[$slug][0] ?? $slug, '/tools/' . $slug];
}

/* ---------- signed form token: proves the form was loaded here, and how long ago ---------- */
function cmt_token(string $page): string
{
    $raw = $page . '|' . time() . '|' . token(6);
    return rtrim(strtr(base64_encode($raw), '+/', '-_'), '=') . '.' . substr(hash_hmac('sha256', $raw, (string)cfg('secret', '') . '|cmt'), 0, 32);
}
function cmt_token_age(string $tok, string $page): ?int
{
    [$b, $sig] = explode('.', $tok, 2) + ['', ''];
    $raw = (string)base64_decode(strtr($b, '-_', '+/'));
    if ($sig === '' || !hash_equals(substr(hash_hmac('sha256', $raw, (string)cfg('secret', '') . '|cmt'), 0, 32), $sig)) return null;
    [$p, $ts] = explode('|', $raw) + ['', '0'];
    return $p === $page ? time() - (int)$ts : null;
}

function cmt_badge(array $r): string { return ($r['role'] ?? '') === 'admin' ? 'team' : ''; }
function cmt_public(array $r, array $mine): array
{
    return ['id' => (int)$r['id'], 'parent' => $r['parent_id'] ? (int)$r['parent_id'] : null, 'name' => $r['name'], 'badge' => cmt_badge($r),
        'at' => gmdate('c', strtotime($r['created_at'] . ' UTC')), 'text' => $r['body'], 'likes' => (int)$r['likes'], 'liked' => isset($mine[(int)$r['id']]), 'pinned' => !empty($r['pinned']),
        'to' => $r['reply_to'] ?? null];
}

/* ---------- public API ---------- */
function api_comments(): void
{
    header('Cache-Control: no-store');
    $page = (string)($_GET['page'] ?? '');
    if (!cmt_on() || !cmt_page_ok($page)) json_out(['error' => 'off'], 404);
    $rows = all("SELECT c.*, u.role FROM comments c LEFT JOIN users u ON u.id = c.user_id WHERE c.page = ? AND c.status = 'live' ORDER BY c.pinned DESC, c.id DESC LIMIT 500", [$page]);
    $ids = array_map(fn($r) => (int)$r['id'], $rows); $mine = [];
    if ($ids) foreach (all('SELECT comment_id FROM comment_votes WHERE k = ? AND kind = \'l\' AND comment_id IN (' . implode(',', $ids) . ')', [ip_key()]) as $v) $mine[(int)$v['comment_id']] = 1;
    $u = current_user();
    json_out(['count' => count($rows), 'comments' => array_map(fn($r) => cmt_public($r, $mine), $rows), 'token' => cmt_token($page),
        'me' => $u ? ['name' => trim((string)$u['name']) ?: explode('@', (string)$u['email'])[0], 'signedIn' => true, 'demo' => !empty($u['demo'])] : null, 'max' => CMT_MAX, 'admin' => $u && ($u['role'] ?? '') === 'admin' && empty($u['demo']) ? csrf() : null]);
}
function cmt_same_origin(): bool
{
    $o = (string)($_SERVER['HTTP_ORIGIN'] ?? ''); if ($o === '') return true;
    return parse_url($o, PHP_URL_HOST) === parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
}
function cmt_input(): array { $j = json_decode((string)file_get_contents('php://input'), true); return is_array($j) ? $j : $_POST; }

function api_comment_post(): void
{
    header('Cache-Control: no-store');
    if (!cmt_on() || !cmt_same_origin()) json_out(['error' => 'off'], 403);
    $in = cmt_input(); $page = (string)($in['page'] ?? '');
    if (!cmt_page_ok($page)) json_out(['error' => 'page'], 404);
    $rules = cmt_rules(); $k = ip_key(); $u = current_user();
    if ($u && !empty($u['demo'])) json_out(['error' => 'demo', 'msg' => 'Comments are turned off in demo accounts.'], 403);
    // Bots: the hidden field is filled in. Pretend it worked and keep nothing.
    if (trim((string)($in['website'] ?? '')) !== '') json_out(['ok' => true, 'status' => 'held']);
    $text = trim(preg_replace("/\r\n?/", "\n", (string)($in['text'] ?? '')) ?? '');
    $text = preg_replace("/\n{3,}/", "\n\n", $text) ?? $text;
    $name = $u ? (trim((string)$u['name']) ?: explode('@', (string)$u['email'])[0]) : trim(preg_replace('/\s+/u', ' ', (string)($in['name'] ?? '')) ?? '');
    if (mb_strlen($text) < 3) json_out(['error' => 'short', 'msg' => 'Write a little more first.'], 422);
    if (mb_strlen($text) > CMT_MAX) json_out(['error' => 'long', 'msg' => 'Please keep it under 600 characters.'], 422);
    if (mb_strlen($name) < 2 || mb_strlen($name) > 40) json_out(['error' => 'name', 'msg' => 'Please add a name (2 to 40 characters).'], 422);
    if (!$u && cmt_check($name)) json_out(['error' => 'name', 'msg' => 'Please choose a different name.'], 422);
    $found = cmt_check($text);
    if ($rules['words'] && in_array('bad', $found, true)) json_out(['error' => 'bad', 'msg' => 'Please keep it kind: remove the unkind word, then try again.'], 422);
    if ($rules['rate']) {
        $min = (int)val("SELECT COUNT(*) FROM comments WHERE k = ? AND created_at > UTC_TIMESTAMP() - INTERVAL 1 MINUTE", [$k]);
        $day = (int)val("SELECT COUNT(*) FROM comments WHERE k = ? AND created_at > UTC_TIMESTAMP() - INTERVAL 1 DAY", [$k]);
        if ($min >= 3 || $day >= 20) json_out(['error' => 'rate', 'msg' => 'You are commenting very fast. Please wait a minute and try again.'], 429);
    }
    if (val('SELECT id FROM comments WHERE k = ? AND body = ? AND created_at > UTC_TIMESTAMP() - INTERVAL 1 DAY', [$k, $text])) json_out(['error' => 'dup', 'msg' => 'You already posted this comment.'], 422);
    $flags = [];
    foreach ($found as $f) if (($f === 'spam' && $rules['links']) || ($f === 'bad' && $rules['words']) || ($f === 'caps' && $rules['caps']) || $f === 'repeat') $flags[] = $f;
    $age = cmt_token_age((string)($in['token'] ?? ''), $page);
    if ($rules['bot'] && ($age === null || $age < 3 || $age > 172800)) $flags[] = 'bot';
    if (val('SELECT k FROM comment_blocks WHERE k = ? AND until > UTC_TIMESTAMP()', [$k]) || ($u && !empty($u['blocked']))) $flags[] = 'blocked';
    if ($rules['newUsers'] && !val("SELECT id FROM comments WHERE (k = ? OR (user_id IS NOT NULL AND user_id = ?)) AND status = 'live' LIMIT 1", [$k, $u['id'] ?? 0])) $flags[] = 'new';
    $parent = (int)($in['parent'] ?? 0);
    $replyTo = null; // replies to a reply sit under the same thread, addressed to that person
    if ($parent) { $pr = one("SELECT id, parent_id, name FROM comments WHERE id = ? AND page = ? AND status = 'live'", [$parent, $page]); if ($pr && $pr['parent_id']) $replyTo = $pr['name']; $parent = $pr ? (int)($pr['parent_id'] ?: $pr['id']) : 0; }
    $status = $flags ? 'held' : 'live';
    q('INSERT INTO comments (page, parent_id, reply_to, user_id, name, body, status, flags, k, lang, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())',
        [$page, $parent ?: null, $replyTo, $u['id'] ?? null, mb_substr($name, 0, 40), $text, $status, implode(',', array_unique($flags)), $k, lang()]);
    $id = (int)db()->lastInsertId();
    if ($status === 'held') json_out(['ok' => true, 'status' => 'held']);
    $r = one('SELECT c.*, u.role FROM comments c LEFT JOIN users u ON u.id = c.user_id WHERE c.id = ?', [$id]);
    json_out(['ok' => true, 'status' => 'live', 'comment' => cmt_public($r, [])]);
}
function api_comment_vote(string $kind): void
{
    header('Cache-Control: no-store');
    if (!cmt_on() || !cmt_same_origin()) json_out(['error' => 'off'], 403);
    $in = cmt_input(); $id = (int)($in['id'] ?? 0); $k = ip_key();
    $c = one("SELECT id, reports FROM comments WHERE id = ? AND status = 'live'", [$id]);
    if (!$c) json_out(['error' => 'gone'], 404);
    $t = $kind === 'like' ? 'l' : 'r';
    $had = (bool)val('SELECT 1 FROM comment_votes WHERE comment_id = ? AND k = ? AND kind = ?', [$id, $k, $t]);
    if ($t === 'l') {
        if ($had) { q("DELETE FROM comment_votes WHERE comment_id = ? AND k = ? AND kind = 'l'", [$id, $k]); q('UPDATE comments SET likes = GREATEST(likes - 1, 0) WHERE id = ?', [$id]); }
        else { q("INSERT IGNORE INTO comment_votes (comment_id, k, kind) VALUES (?, ?, 'l')", [$id, $k]); q('UPDATE comments SET likes = likes + 1 WHERE id = ?', [$id]); }
        json_out(['ok' => true, 'liked' => !$had, 'likes' => (int)val('SELECT likes FROM comments WHERE id = ?', [$id])]);
    }
    if (!$had) {
        q("INSERT IGNORE INTO comment_votes (comment_id, k, kind) VALUES (?, ?, 'r')", [$id, $k]);
        q('UPDATE comments SET reports = reports + 1 WHERE id = ?', [$id]);
        // Three reports from different visitors take a comment down until someone reviews it.
        if ((int)$c['reports'] + 1 >= 3) q("UPDATE comments SET status = 'held', flags = TRIM(BOTH ',' FROM CONCAT(flags, ',reported')) WHERE id = ?", [$id]);
    }
    json_out(['ok' => true]);
}

// Pin or unpin from the comment itself (admins only). Only top-level comments can be pinned.
function api_comment_pin(): void
{
    header('Cache-Control: no-store');
    $u = current_user(); $in = cmt_input();
    if (!$u || ($u['role'] ?? '') !== 'admin' || !empty($u['demo']) || !cmt_same_origin() || !hash_equals(csrf(), (string)($in['csrf'] ?? ''))) json_out(['error' => 'no'], 403);
    $id = (int)($in['id'] ?? 0); $on = !empty($in['on']) ? 1 : 0;
    q("UPDATE comments SET pinned = ? WHERE id = ? AND parent_id IS NULL AND status = 'live'", [$on, $id]);
    json_out(['ok' => true, 'pinned' => (bool)$on]);
}

/* ---------- admin ---------- */
function cmt_held_count(): int { try { return cmt_on() ? (int)val("SELECT COUNT(*) FROM comments WHERE status = 'held'") : 0; } catch (Throwable $e) { return 0; } }
function page_admin_comments(): void
{
    $me = require_admin();
    $tab = in_array($_GET['tab'] ?? '', ['held', 'live', 'deleted'], true) ? $_GET['tab'] : 'held';
    $flag = preg_match('/^(spam|bad|bot|caps|repeat|reported|new|blocked)$/', (string)($_GET['f'] ?? '')) ? $_GET['f'] : '';
    $where = 'c.status = ?' . ($flag ? " AND FIND_IN_SET(?, c.flags)" : '');
    $args = $flag ? [$tab, $flag] : [$tab];
    $rows = db_on() ? all("SELECT c.*, u.email FROM comments c LEFT JOIN users u ON u.id = c.user_id WHERE $where ORDER BY c.pinned DESC, c.id DESC LIMIT 200", $args) : [];
    $stats = db_on() ? one("SELECT SUM(status = 'held') held, SUM(status = 'live') live, SUM(status = 'deleted') removed, SUM(created_at > UTC_TIMESTAMP() - INTERVAL 1 DAY) today FROM comments") : [];
    $flagCounts = [];
    if (db_on()) foreach (all("SELECT flags FROM comments WHERE status = ?", [$tab]) as $r) foreach (array_filter(explode(',', (string)$r['flags'])) as $f) $flagCounts[$f] = ($flagCounts[$f] ?? 0) + 1;
    render('admin/comments', ['title' => 'Comments · Admin', 'rows' => $rows, 'tab' => $tab, 'flag' => $flag, 'stats' => $stats ?: [], 'flagCounts' => $flagCounts, 'rules' => cmt_rules(), 'words' => (string)cfg('cmt_words', CMT_WORDS), 'allow' => (string)cfg('cmt_allow', ''), 'listSize' => count(cmt_wordlist()['re']) ? (function () { $n = 0; foreach (file(APP . '/data/badwords.txt') as $l) if ($l !== '' && $l[0] !== '#') $n++; return $n; })() : 0, 'on' => (bool)cfg('cmt_on', true), 'me' => $me]);
}
function admin_comments_action(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $id = (int)($_POST['id'] ?? 0); $do = (string)($_POST['do'] ?? '');
    $c = one('SELECT * FROM comments WHERE id = ?', [$id]);
    if ($c) {
        if ($do === 'approve') { q("UPDATE comments SET status = 'live', reports = 0 WHERE id = ?", [$id]); q("DELETE FROM comment_votes WHERE comment_id = ? AND kind = 'r'", [$id]); flash('Comment approved and shown.'); }
        elseif ($do === 'delete') { q("UPDATE comments SET status = 'deleted' WHERE id = ?", [$id]); flash('Comment removed.'); }
        elseif ($do === 'block') {
            q("UPDATE comments SET status = 'deleted' WHERE k = ? OR (user_id IS NOT NULL AND user_id = ?)", [$c['k'], $c['user_id'] ?? 0]);
            q('REPLACE INTO comment_blocks (k, until) VALUES (?, UTC_TIMESTAMP() + INTERVAL 1 DAY)', [$c['k']]);
            if ($c['user_id']) { $t = one('SELECT role FROM users WHERE id = ?', [$c['user_id']]); if ($t && $t['role'] !== 'admin') q('UPDATE users SET blocked = 1 WHERE id = ?', [$c['user_id']]); }
            flash($c['user_id'] ? 'Removed their comments and blocked the account.' : 'Removed their comments. New comments from this visitor are held for review for the next day.');
        } elseif ($do === 'pin' || $do === 'unpin') { q('UPDATE comments SET pinned = ? WHERE id = ? AND parent_id IS NULL', [$do === 'pin' ? 1 : 0, $id]); flash($do === 'pin' ? 'Pinned to the top of the page.' : 'Unpinned.');
        } elseif ($do === 'restore') { q("UPDATE comments SET status = 'held' WHERE id = ?", [$id]); flash('Moved back to the review queue.'); }
    }
    redirect('/admin/comments?' . http_build_query(['tab' => $_POST['tab'] ?? 'held', 'f' => $_POST['f'] ?? '']));
}
function admin_comments_rules(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $r = []; foreach (CMT_RULES as $k => $_) $r[$k] = !empty($_POST['r_' . $k]);
    cfg_save('cmt_rules', $r);
    cfg_save('cmt_on', !empty($_POST['cmt_on']));
    $w = implode(', ', array_filter(array_map('trim', explode(',', str_replace("\n", ',', (string)($_POST['words'] ?? ''))))));
    cfg_save('cmt_words', mb_substr($w, 0, 4000));
    $a = implode(', ', array_filter(array_map('trim', explode(',', str_replace("\n", ',', (string)($_POST['allow'] ?? ''))))));
    cfg_save('cmt_allow', mb_substr($a, 0, 2000));
    flash('Comment settings saved.');
    redirect('/admin/comments?tab=held#rules');
}
