<?php
// Telegram bot: scam checks on forwarded messages, linking chats, "Taken" buttons.

function tg_on(): bool { return (bool)cfg('tg_token'); }
function tg_bot_link(string $payload = ''): string
{
    return 'https://t.me/' . cfg('tg_bot', 'AgintsBot') . ($payload !== '' ? '?start=' . $payload : '');
}

function tg_api(string $method, array $params): ?array
{
    if (!tg_on()) return null;
    $base = getenv('AGINTS_TG_BASE') ?: 'https://api.telegram.org';
    return http_post_json($base . '/bot' . cfg('tg_token') . '/' . $method, json_encode($params, JSON_UNESCAPED_UNICODE), [], 8);
}
function tg_send($chat, string $text, array $extra = []): ?array
{
    return tg_api('sendMessage', ['chat_id' => $chat, 'text' => $text, 'parse_mode' => 'HTML', 'disable_web_page_preview' => true] + $extra);
}
function tg_sign(string $data): string { return substr(hash_hmac('sha256', $data, (string)cfg('secret')), 0, 16); }

function tg_scam_reply(array $r): string
{
    $icon = ['scam' => '🚫', 'careful' => '⚠️', 'unclear' => '✅'][$r['verdict']];
    $t = "$icon <b>" . e($r['title']) . "</b>\n";
    foreach (array_slice($r['reasons'], 0, 5) as $x) $t .= "\n• " . e($x);
    if ($r['ai']) $t .= "\n\n<i>" . e($r['ai']) . '</i>';
    $t .= "\n\n" . e($r['advice'][0] ?? '');
    return $t;
}

function telegram_webhook(): void
{
    if (!tg_on() || !hash_equals((string)cfg('tg_secret'), (string)($_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'] ?? ''))) {
        http_response_code(403); exit;
    }
    $u = json_decode((string)file_get_contents('php://input'), true) ?: [];
    if (isset($u['callback_query'])) { tg_callback($u['callback_query']); json_out(['ok' => true]); }
    $m = $u['message'] ?? null;
    if (!$m || ($m['chat']['type'] ?? '') !== 'private') json_out(['ok' => true]);
    $chat = (int)$m['chat']['id'];
    $text = (string)($m['text'] ?? $m['caption'] ?? '');

    if (preg_match('/^\/start(?:\s+([cpw])_([a-f0-9]{16}))?$/', $text, $mm)) {
        if (!empty($mm[1])) tg_link($chat, $mm[1], $mm[2]);
        else tg_send($chat, "👋 <b>Hi, I'm Agints.</b>\n\nForward me any message, email text or link you are not sure about, and I'll tell you if it looks like a scam.\n\nMore agents: " . url('/'));
        json_out(['ok' => true]);
    }
    if ($text === '/help') {
        tg_send($chat, "Forward or paste a suspicious message or link and I'll check it.\n\nFamily reminders and warranty alerts are set up on " . url('/') . '.');
        json_out(['ok' => true]);
    }
    if (trim($text) === '') { tg_send($chat, 'Send me the text of the message or the link, and I will check it.'); json_out(['ok' => true]); }
    if (!rate_ok('tg' . $chat, 40, 3600)) { tg_send($chat, 'You have checked a lot of messages this hour. Please try again a little later.'); json_out(['ok' => true]); }
    tg_send($chat, tg_scam_reply(scam_check($text)));
    json_out(['ok' => true]);
}

function tg_link(int $chat, string $kind, string $code): void
{
    if ($kind === 'c' && ($c = one('SELECT * FROM care WHERE caregiver_code = ?', [$code]))) {
        update('care', ['caregiver_chat' => $chat], 'id = ?', [$c['id']]);
        tg_send($chat, '✅ You will get an alert here if ' . e($c['person_name']) . " does not confirm a reminder.\n\nManage: " . url('/care/' . $c['token']));
    } elseif ($kind === 'p' && ($c = one('SELECT * FROM care WHERE person_code = ?', [$code]))) {
        update('care', ['person_chat' => $chat], 'id = ?', [$c['id']]);
        tg_send($chat, '✅ Hello ' . e($c['person_name']) . "! I will remind you here. When you see a reminder, just tap <b>Done</b>.");
    } elseif ($kind === 'w' && ($b = one('SELECT * FROM boxes WHERE code = ?', [$code]))) {
        update('boxes', ['chat_id' => $chat], 'id = ?', [$b['id']]);
        tg_send($chat, "✅ I will tell you here before a return window or warranty ends.\n\nYour list: " . url('/warranty/' . $b['token']));
    } else {
        tg_send($chat, 'That link has expired or is not valid. Please open it again from the Agints page.');
    }
}

function tg_callback(array $cb): void
{
    $data = (string)($cb['data'] ?? '');
    $chat = (int)($cb['message']['chat']['id'] ?? 0);
    $reply = 'This button is no longer valid.';
    if (preg_match('/^tk:(\d+):([a-f0-9]{16})$/', $data, $m) && hash_equals(tg_sign('tk:' . $m[1]), $m[2])) {
        $ev = one('SELECT e.*, i.label, c.person_chat, c.caregiver_chat, c.person_name, c.tz FROM care_events e JOIN care_items i ON i.id = e.item_id
            JOIN care c ON c.id = i.care_id WHERE e.id = ?', [(int)$m[1]]);
        if ($ev && (int)$ev['person_chat'] === $chat) {
            if (!$ev['taken_at']) {
                update('care_events', ['taken_at' => now()], 'id = ?', [$ev['id']]);
                $time = (new DateTime('now', new DateTimeZone($ev['tz'])))->format('H:i');
                tg_api('editMessageText', ['chat_id' => $chat, 'message_id' => $cb['message']['message_id'], 'parse_mode' => 'HTML',
                    'text' => '✅ <b>' . e($ev['label']) . "</b> done at $time. Thank you!"]);
                if ($ev['caregiver_chat'] && $ev['alerted_at']) tg_send($ev['caregiver_chat'], '✅ ' . e($ev['person_name']) . ' has now confirmed: ' . e($ev['label']) . " ($time).");
                stat_hit('care_done');
            }
            $reply = 'Thank you!';
        }
    }
    tg_api('answerCallbackQuery', ['callback_query_id' => $cb['id'] ?? '', 'text' => $reply]);
}

/* Register the webhook with Telegram (run once from /setup). */
function tg_set_webhook(): ?array
{
    return tg_api('setWebhook', ['url' => url('/tg/hook'), 'secret_token' => cfg('tg_secret'), 'allowed_updates' => ['message', 'callback_query'], 'drop_pending_updates' => true]);
}
