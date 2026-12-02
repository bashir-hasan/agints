<?php
// Controllers for the six agents, plus the reminder and warranty jobs run by cron.

/* ===================== 1. Scam checker ===================== */
function page_scam(): void
{
    $result = null; $text = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        $text = str('text', 5000);
        if (!rate_ok('scam', 60, 3600)) $result = ['error' => 'You have checked a lot of messages this hour. Please try again later.'];
        elseif ($text !== '') $result = scam_check($text);
    } elseif (isset($_GET['text']) || isset($_GET['url'])) {
        // Shared from another app (installed app share target) or from the extension
        $text = mb_substr(trim((string)($_GET['text'] ?? '') . ' ' . (string)($_GET['url'] ?? '')), 0, 5000);
        if ($text !== '' && rate_ok('scam', 60, 3600)) $result = scam_check($text);
    }
    render('scam', ['title' => 'Scam checker', 'result' => $result, 'text' => $text]);
}

function api_check(): void
{
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
    $b = json_decode((string)file_get_contents('php://input'), true);
    $text = mb_substr(trim((string)($b['text'] ?? '')), 0, 5000);
    if ($text === '') json_out(['error' => 'Send {"text": "..."}'], 422);
    if (!rate_ok('api', 120, 3600)) json_out(['error' => 'Too many checks. Try again later.'], 429);
    json_out(scam_check($text));
}

/* ===================== 3. Bill split ===================== */
function split_load(string $token): array
{
    $s = one('SELECT * FROM splits WHERE token = ?', [$token]);
    if (!$s) abort(404);
    return $s;
}
function money_fmt(int $cents, string $cur): string
{
    $sym = ['USD' => '$', 'EUR' => '€', 'GBP' => '£', 'INR' => '₹', 'BDT' => 'Tk ', 'CAD' => 'C$', 'AUD' => 'A$', 'JPY' => '¥', 'PKR' => 'Rs ', 'NGN' => '₦', 'BRL' => 'R$', 'MXN' => 'MX$', 'AED' => 'AED '][$cur] ?? $cur . ' ';
    return ($cents < 0 ? '-' : '') . $sym . number_format(abs($cents) / 100, 2);
}
function currencies(): array { return ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR', 'BDT', 'PKR', 'NGN', 'BRL', 'MXN', 'AED', 'JPY']; }

function page_split_new(): void
{
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        if (!rate_ok('mk', 30, 3600)) abort(429);
        $title = str('title', 120) ?: 'Shared expenses';
        $cur = in_array(input('currency'), currencies(), true) ? (string)input('currency') : 'USD';
        $names = array_values(array_unique(array_filter(array_map(fn($n) => mb_substr(trim($n), 0, 60), preg_split('/[\n,]+/', (string)input('people')) ?: []))));
        if (count($names) < 2) { flash('Add at least two names.'); redirect('/split'); }
        $tok = token(12);
        $id = insert('splits', ['token' => $tok, 'title' => $title, 'currency' => $cur, 'created_at' => now(), 'updated_at' => now()]);
        foreach (array_slice($names, 0, 30) as $n) insert('split_people', ['split_id' => $id, 'name' => $n]);
        stat_hit('split');
        redirect('/split/' . $tok . '?new=1');
    }
    render('split_new', ['title' => 'Split bills']);
}

function split_balances(array $s): array
{
    $people = all('SELECT * FROM split_people WHERE split_id = ? ORDER BY id', [$s['id']]);
    $exp = all('SELECT * FROM split_expenses WHERE split_id = ? ORDER BY created_at DESC, id DESC', [$s['id']]);
    $bal = array_fill_keys(array_column($people, 'id'), 0);
    $total = 0;
    foreach ($exp as $x) {
        $ids = array_values(array_filter(json_decode($x['shares'], true) ?: [], fn($i) => isset($bal[$i])));
        if (!$ids || !isset($bal[$x['payer_id']])) continue;
        $amt = (int)$x['amount_cents']; $total += $amt;
        $each = intdiv($amt, count($ids)); $rem = $amt - $each * count($ids);
        $bal[$x['payer_id']] += $amt;
        foreach ($ids as $k => $i) $bal[$i] -= $each + ($k < $rem ? 1 : 0);
    }
    // Fewest payments: biggest debtor pays biggest creditor
    $d = []; $c = [];
    foreach ($bal as $i => $v) { if ($v < 0) $d[$i] = -$v; elseif ($v > 0) $c[$i] = $v; }
    $pay = [];
    while ($d && $c) {
        arsort($d); arsort($c);
        $di = array_key_first($d); $ci = array_key_first($c);
        $x = min($d[$di], $c[$ci]);
        $pay[] = [$di, $ci, $x];
        $d[$di] -= $x; $c[$ci] -= $x;
        if ($d[$di] === 0) unset($d[$di]);
        if ($c[$ci] === 0) unset($c[$ci]);
    }
    return [$people, $exp, $bal, $pay, $total];
}

function page_split(string $token): void
{
    $s = split_load($token);
    [$people, $exp, $bal, $pay, $total] = split_balances($s);
    render('split', ['title' => $s['title'], 's' => $s, 'people' => $people, 'exp' => $exp, 'bal' => $bal, 'pay' => $pay, 'total' => $total,
        'names' => array_column($people, 'name', 'id'), 'robots' => 'noindex']);
}

function split_action(string $token, string $act, string $id = ''): void
{
    check_csrf();
    $s = split_load($token);
    if (!rate_ok('sp' . $s['id'], 300, 3600)) abort(429);
    $pids = array_map('intval', array_column(all('SELECT id FROM split_people WHERE split_id = ?', [$s['id']]), 'id'));
    if ($act === 'person') {
        $n = str('name', 60);
        if ($n !== '' && count($pids) < 30) insert('split_people', ['split_id' => $s['id'], 'name' => $n]);
    } elseif ($act === 'expense') {
        $amount = (float)str_replace(',', '', str('amount', 20));
        $payer = (int)input('payer');
        $among = array_values(array_intersect(array_map('intval', (array)($_POST['among'] ?? [])), $pids));
        if ($amount <= 0 || $amount > 10000000 || !in_array($payer, $pids, true) || !$among) { flash('Enter an amount, who paid, and who it was for.'); redirect('/split/' . $token); }
        insert('split_expenses', ['split_id' => $s['id'], 'payer_id' => $payer, 'title' => str('what', 120) ?: 'Expense',
            'amount_cents' => (int)round($amount * 100), 'shares' => json_encode($among), 'created_at' => now()]);
        flash('Added.');
    } elseif ($act === 'delete') {
        q('DELETE FROM split_expenses WHERE id = ? AND split_id = ?', [(int)$id, $s['id']]);
        flash('Removed.');
    }
    update('splits', ['updated_at' => now()], 'id = ?', [$s['id']]);
    redirect('/split/' . $token);
}

/* ===================== 5. Family reminders ===================== */
function timezones(): array { return DateTimeZone::listIdentifiers(); }

function page_care_new(): void
{
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        if (!rate_ok('mk', 30, 3600)) abort(429);
        $name = str('person_name', 60);
        $tz = in_array(input('tz'), timezones(), true) ? (string)input('tz') : 'UTC';
        if ($name === '') { flash('Add the name of the person to remind.'); redirect('/care'); }
        $tok = token(12);
        $id = insert('care', ['token' => $tok, 'person_name' => $name, 'tz' => $tz, 'follow_up_min' => max(10, min(240, (int)input('follow_up', 30))),
            'caregiver_code' => token(8), 'person_code' => token(8), 'created_at' => now()]);
        $label = str('label', 120); $at = str('at', 5);
        if ($label !== '' && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $at)) insert('care_items', ['care_id' => $id, 'label' => $label, 'at_time' => $at]);
        stat_hit('care');
        redirect('/care/' . $tok . '?new=1');
    }
    render('care_new', ['title' => 'Family reminders']);
}

function page_care(string $token): void
{
    $c = one('SELECT * FROM care WHERE token = ?', [$token]) ?? abort(404);
    $items = all('SELECT * FROM care_items WHERE care_id = ? ORDER BY at_time', [$c['id']]);
    $recent = all('SELECT e.*, i.label FROM care_events e JOIN care_items i ON i.id = e.item_id WHERE i.care_id = ? ORDER BY e.due_at DESC LIMIT 14', [$c['id']]);
    render('care', ['title' => 'Reminders for ' . $c['person_name'], 'c' => $c, 'items' => $items, 'recent' => $recent, 'robots' => 'noindex']);
}

function care_action(string $token, string $act, string $id = ''): void
{
    check_csrf();
    $c = one('SELECT * FROM care WHERE token = ?', [$token]) ?? abort(404);
    if ($act === 'item') {
        $label = str('label', 120); $at = str('at', 5);
        if ($label === '' || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $at)) { flash('Add what to remind and a time.'); redirect('/care/' . $token); }
        if ((int)val('SELECT COUNT(*) FROM care_items WHERE care_id = ?', [$c['id']]) < 12) insert('care_items', ['care_id' => $c['id'], 'label' => $label, 'at_time' => $at]);
        flash('Reminder added.');
    } elseif ($act === 'delete') {
        q('DELETE FROM care_items WHERE id = ? AND care_id = ?', [(int)$id, $c['id']]);
        flash('Reminder removed.');
    } elseif ($act === 'test' && $c['person_chat']) {
        tg_send($c['person_chat'], '👋 This is a test from Agints. Your reminders will look like this.');
        flash('Test message sent.');
    } elseif ($act === 'remove') {
        $ids = array_column(all('SELECT id FROM care_items WHERE care_id = ?', [$c['id']]), 'id');
        if ($ids) q('DELETE FROM care_events WHERE item_id IN (' . implode(',', array_map('intval', $ids)) . ')');
        q('DELETE FROM care_items WHERE care_id = ?', [$c['id']]);
        q('DELETE FROM care WHERE id = ?', [$c['id']]);
        flash('Deleted. Nothing about these reminders is kept.');
        redirect('/care');
    }
    redirect('/care/' . $token);
}

/* Runs every minute from cron.php */
function care_tick(): array
{
    $sent = 0; $alerts = 0;
    $rows = all('SELECT i.*, c.tz, c.person_chat, c.person_name FROM care_items i JOIN care c ON c.id = i.care_id WHERE i.active = 1 AND c.person_chat IS NOT NULL');
    $nowUtc = new DateTimeImmutable('now', new DateTimeZone('UTC'));
    foreach ($rows as $r) {
        try { $tz = new DateTimeZone($r['tz']); } catch (Throwable $e) { continue; }
        $local = $nowUtc->setTimezone($tz);
        $due = DateTimeImmutable::createFromFormat('Y-m-d H:i', $local->format('Y-m-d') . ' ' . $r['at_time'], $tz);
        if (!$due) continue;
        $dueUtc = $due->setTimezone(new DateTimeZone('UTC'));
        $diff = $nowUtc->getTimestamp() - $dueUtc->getTimestamp();
        if ($diff < 0 || $diff > 900) continue; // send within 15 minutes of the time, never late at night by surprise
        q('INSERT IGNORE INTO care_events (item_id, due_at) VALUES (?, ?)', [$r['id'], $dueUtc->format('Y-m-d H:i:s')]);
        $ev = one('SELECT * FROM care_events WHERE item_id = ? AND due_at = ?', [$r['id'], $dueUtc->format('Y-m-d H:i:s')]);
        if ($ev && !$ev['sent_at']) {
            update('care_events', ['sent_at' => now()], 'id = ? AND sent_at IS NULL', [$ev['id']]);
            tg_send($r['person_chat'], '⏰ <b>' . e($r['label']) . '</b>' . "\n\nTap the button when it's done.", ['reply_markup' => ['inline_keyboard' => [[
                ['text' => '✅ Done', 'callback_data' => 'tk:' . $ev['id'] . ':' . tg_sign('tk:' . $ev['id'])]]]]]);
            $sent++;
        }
    }
    // No answer in time: tell the caregiver and nudge once more
    $late = all('SELECT e.*, i.label, c.caregiver_chat, c.person_chat, c.person_name, c.follow_up_min, c.tz FROM care_events e JOIN care_items i ON i.id = e.item_id
        JOIN care c ON c.id = i.care_id WHERE e.sent_at IS NOT NULL AND e.taken_at IS NULL AND e.alerted_at IS NULL
        AND e.sent_at <= UTC_TIMESTAMP() - INTERVAL c.follow_up_min MINUTE AND e.sent_at >= UTC_TIMESTAMP() - INTERVAL 1 DAY');
    foreach ($late as $ev) {
        update('care_events', ['alerted_at' => now()], 'id = ? AND alerted_at IS NULL', [$ev['id']]);
        $at = (new DateTime($ev['due_at'], new DateTimeZone('UTC')))->setTimezone(new DateTimeZone($ev['tz']))->format('H:i');
        if ($ev['caregiver_chat']) tg_send($ev['caregiver_chat'], '⚠️ ' . e($ev['person_name']) . ' has not confirmed <b>' . e($ev['label']) . "</b> ($at). You may want to call.");
        tg_send($ev['person_chat'], '🔔 Friendly reminder: <b>' . e($ev['label']) . '</b>', ['reply_markup' => ['inline_keyboard' => [[
            ['text' => '✅ Done', 'callback_data' => 'tk:' . $ev['id'] . ':' . tg_sign('tk:' . $ev['id'])]]]]]);
        $alerts++;
    }
    return [$sent, $alerts];
}

/* ===================== 6. Warranty keeper ===================== */
function page_warranty_new(): void
{
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        if (!rate_ok('mk', 30, 3600)) abort(429);
        $tok = token(12);
        $id = insert('boxes', ['token' => $tok, 'code' => token(8), 'created_at' => now()]);
        warranty_add_item($id);
        stat_hit('warranty');
        redirect('/warranty/' . $tok . '?new=1');
    }
    render('warranty_new', ['title' => 'Warranty keeper']);
}

function warranty_add_item(int $boxId): bool
{
    $product = str('product', 120); $date = str('bought_on', 10);
    if ($product === '' || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) return false;
    insert('box_items', ['box_id' => $boxId, 'product' => $product, 'store' => str('store', 120) ?: null, 'price' => str('price', 30) ?: null,
        'bought_on' => $date, 'return_days' => max(0, min(365, (int)input('return_days', 0))), 'warranty_months' => max(0, min(120, (int)input('warranty_months', 0))),
        'notes' => str('notes', 500) ?: null, 'created_at' => now()]);
    return true;
}

function item_dates(array $i): array
{
    $b = new DateTimeImmutable($i['bought_on']);
    return [$i['return_days'] ? $b->modify('+' . (int)$i['return_days'] . ' days') : null, $i['warranty_months'] ? $b->modify('+' . (int)$i['warranty_months'] . ' months') : null];
}

function page_warranty(string $token): void
{
    $b = one('SELECT * FROM boxes WHERE token = ?', [$token]) ?? abort(404);
    $items = all('SELECT * FROM box_items WHERE box_id = ? ORDER BY bought_on DESC', [$b['id']]);
    render('warranty', ['title' => 'Your receipts and warranties', 'b' => $b, 'items' => $items, 'robots' => 'noindex']);
}

function warranty_action(string $token, string $act, string $id = ''): void
{
    check_csrf();
    $b = one('SELECT * FROM boxes WHERE token = ?', [$token]) ?? abort(404);
    if ($act === 'item') {
        if ((int)val('SELECT COUNT(*) FROM box_items WHERE box_id = ?', [$b['id']]) >= 200) flash('This list is full.');
        else flash(warranty_add_item((int)$b['id']) ? 'Saved.' : 'Add the product name and purchase date.');
    } elseif ($act === 'delete') {
        q('DELETE FROM box_items WHERE id = ? AND box_id = ?', [(int)$id, $b['id']]);
        flash('Removed.');
    } elseif ($act === 'remove') {
        q('DELETE FROM box_items WHERE box_id = ?', [$b['id']]);
        q('DELETE FROM boxes WHERE id = ?', [$b['id']]);
        flash('Deleted. Nothing is kept.');
        redirect('/warranty');
    }
    redirect('/warranty/' . $token);
}

function page_warranty_letter(string $token, string $id): void
{
    $b = one('SELECT * FROM boxes WHERE token = ?', [$token]) ?? abort(404);
    $i = one('SELECT * FROM box_items WHERE id = ? AND box_id = ?', [(int)$id, $b['id']]) ?? abort(404);
    [$ret, $war] = item_dates($i);
    render('letter', ['title' => 'Warranty claim letter', 'i' => $i, 'war' => $war, 'robots' => 'noindex'], 'layout_print');
}

/* Runs from cron: tell the owner a few days before the return window or warranty ends */
function warranty_tick(): int
{
    $n = 0;
    $today = new DateTimeImmutable('today');
    foreach (all('SELECT i.*, b.chat_id, b.token FROM box_items i JOIN boxes b ON b.id = i.box_id WHERE b.chat_id IS NOT NULL AND (i.told_return = 0 OR i.told_warranty = 0)') as $i) {
        [$ret, $war] = item_dates($i);
        if ($ret && !$i['told_return'] && $today >= $ret->modify('-3 days') && $today <= $ret) {
            tg_send($i['chat_id'], '🧾 The return window for <b>' . e($i['product']) . '</b> ends on ' . $ret->format('j M Y') . ".\n\n" . url('/warranty/' . $i['token']));
            update('box_items', ['told_return' => 1], 'id = ?', [$i['id']]); $n++;
        }
        if ($war && !$i['told_warranty'] && $today >= $war->modify('-30 days') && $today <= $war) {
            tg_send($i['chat_id'], '🛡️ The warranty for <b>' . e($i['product']) . '</b> ends on ' . $war->format('j M Y') . ". If anything is wrong with it, claim now.\n\n" . url('/warranty/' . $i['token']));
            update('box_items', ['told_warranty' => 1], 'id = ?', [$i['id']]); $n++;
        }
    }
    return $n;
}

/* ===================== Admin setup ===================== */
function page_setup(): void
{
    if (!hash_equals((string)cfg('admin_key'), (string)input('key'))) abort(404);
    $msg = null;
    if ($_SERVER['REQUEST_METHOD'] === 'POST') { check_csrf(); $r = tg_set_webhook(); $msg = $r ? json_encode($r) : 'No reply from Telegram. Check tg_token in config.php.'; }
    $stats = all('SELECT agent, SUM(n) n FROM stats WHERE day >= UTC_DATE() - INTERVAL 30 DAY GROUP BY agent ORDER BY n DESC');
    $info = tg_on() ? tg_api('getWebhookInfo', []) : null;
    render('setup', ['title' => 'Setup', 'msg' => $msg, 'stats' => $stats, 'info' => $info, 'robots' => 'noindex']);
}
