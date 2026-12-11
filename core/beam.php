<?php
// Beam: send files straight from one device to another with WebRTC. This server only relays the connection
// offer and answer (network addresses and encryption fingerprints) for a few minutes. File contents never reach it.

const BEAM_TTL_MIN = 15;
const BEAM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L

function beam_ice(): array
{
    $ice = cfg('beam_ice', null);
    if (is_array($ice) && $ice) return $ice;
    return [['urls' => ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302']]];
}

function api_beam(): void
{
    header('Cache-Control: no-store');
    if (!db_on()) json_out(['error' => 'off'], 503);
    // Same-origin JSON only.
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && rtrim($origin, '/') !== rtrim(base_url(), '/')) json_out(['error' => 'origin'], 403);
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) json_out(['error' => 'type'], 415);
    $d = json_decode((string)file_get_contents('php://input', false, null, 0, 40000), true);
    if (!is_array($d)) json_out(['error' => 'bad'], 400);
    $a = (string)($d['a'] ?? '');
    $code = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string)($d['code'] ?? '')));
    $token = (string)($d['token'] ?? '');
    $sdp = (string)($d['sdp'] ?? '');
    if (strlen($sdp) > 30000) json_out(['error' => 'big'], 413);

    if ($a === 'new') {
        if (too_many('beam-new', 30, 60)) json_out(['error' => 'slow'], 429);
        q('DELETE FROM beam_rooms WHERE created_at < UTC_TIMESTAMP() - INTERVAL ' . BEAM_TTL_MIN . ' MINUTE');
        for ($i = 0; $i < 8; $i++) {
            $c = sprintf('%06d', random_int(0, 999999)); // 6 digits: easy to read out and type on a number pad
            $t = bin2hex(random_bytes(16));
            try { q('INSERT INTO beam_rooms (code, token_a, created_at) VALUES (?, ?, UTC_TIMESTAMP())', [$c, $t]); json_out(['code' => $c, 'token' => $t, 'ice' => beam_ice(), 'ttl' => BEAM_TTL_MIN]); }
            catch (PDOException $e) { /* rare clash: try another code */ }
        }
        json_out(['error' => 'busy'], 503);
    }
    if (!preg_match('/^(\d{6}|[A-Z2-9]{8})$/', $code)) json_out(['error' => 'code'], 400);
    $room = one('SELECT * FROM beam_rooms WHERE code = ? AND created_at > UTC_TIMESTAMP() - INTERVAL ' . BEAM_TTL_MIN . ' MINUTE', [$code]);
    if ($a === 'join') {
        if (too_many('beam-join', 40, 10)) json_out(['error' => 'slow'], 429); // slows down anyone trying random codes
        if (!$room) json_out(['error' => 'none'], 404);
        if ($room['token_b']) json_out(['error' => 'taken'], 409);
        $t = bin2hex(random_bytes(16));
        q('UPDATE beam_rooms SET token_b = ? WHERE code = ? AND token_b IS NULL', [$t, $code]);
        json_out(['token' => $t, 'ice' => beam_ice()]);
    }
    if (!$room) json_out(['error' => 'none'], 404);
    $isA = $token !== '' && hash_equals($room['token_a'], $token);
    $isB = $token !== '' && $room['token_b'] && hash_equals($room['token_b'], $token);
    switch ($a) {
        case 'offer': if (!$isA || $sdp === '') json_out(['error' => 'auth'], 403); q('UPDATE beam_rooms SET offer = ? WHERE code = ?', [$sdp, $code]); json_out(['ok' => true]);
        case 'answer': if (!$isB || $sdp === '') json_out(['error' => 'auth'], 403); q('UPDATE beam_rooms SET answer = ? WHERE code = ?', [$sdp, $code]); json_out(['ok' => true]);
        case 'get-offer': if (!$isB) json_out(['error' => 'auth'], 403); json_out(['sdp' => $room['offer']]);
        case 'get-answer': if (!$isA) json_out(['error' => 'auth'], 403); json_out(['sdp' => $room['answer'], 'joined' => (bool)$room['token_b']]);
        case 'close': if (!$isA && !$isB) json_out(['error' => 'auth'], 403); q('DELETE FROM beam_rooms WHERE code = ?', [$code]); json_out(['ok' => true]);
    }
    json_out(['error' => 'bad'], 400);
}
