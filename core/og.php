<?php
/* =====================================================================================================
   Social sharing pictures (Open Graph / X cards): every page gets its own 1200×630 picture with its
   title, a short line about it and Aggie, drawn on the server with GD and kept in a cache.
   The picture URL carries the text and a signature, so nobody can make the site draw other words.
   Pages in other languages use the English text, because the picture fonts only cover Latin letters.
   ===================================================================================================== */

const OG_V = 2; // bump to redraw every picture after a design change

function og_ok(): bool { return function_exists('imagettftext') && function_exists('imagecreatetruecolor'); }
function og_sig(string $payload): string { return substr(hash_hmac('sha256', $payload, (string)cfg('secret', 'agints') . '|og'), 0, 16); }
function og_b64(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
// Only letters the picture fonts can draw; anything else means "use the default words".
function og_latin(string $s): bool { return !preg_match('/[^\x{0009}-\x{024F}\x{2010}-\x{2027}\x{2030}-\x{203A}\x{20AC}\x{2122}\x{2190}-\x{2193}]/u', $s); }

/* What the picture for the current page says: [title, line, kicker, accent, footer]. */
function og_for_page(?string $title, string $desc, ?string $tool, string $path): array
{
    $accent = 'coral'; $kicker = 'Free online tools'; $foot = 'Runs in your browser · nothing uploaded';
    $t = $title ?: 'Everyday tools that never upload your files';
    $path = preg_replace('#^/(es|fr|de|hi|bn|ar|zh|ja)(?=/|$)#', '', $path) ?: '/';
    if ($tool && ($row = tools()[$tool] ?? null)) {
        $t = $row[0]; $desc = $row[4]; $kicker = 'Free tool · ' . $row[1];
        $accent = ['coral', 'violet', 'green', 'sun', 'blue', 'pink'][max(0, min(5, (int)$row[3] - 1))];
    } elseif (preg_match('#^/tools/([a-z0-9-]+)$#', $path, $m) && function_exists('kit_tools') && ($k = kit_tools()[$m[1]] ?? null)) {
        $t = $k[0]; $desc = $k[1] . ' Free, private, nothing uploaded.'; $cats = kit_cats(); $kicker = 'Free tool · ' . ($cats[$k[4]][0] ?? 'Everyday');
        $accent = ['text' => 'violet', 'utilities' => 'blue', 'security' => 'green', 'developer' => 'violet', 'data' => 'blue', 'images' => 'pink', 'pdf' => 'coral', 'design' => 'pink', 'business' => 'sun', 'social' => 'blue', 'media' => 'coral', 'files' => 'green'][$k[4]] ?? 'coral';
    } elseif ($path === '/') { $t = (count(tools()) + (function_exists('kit_tools') ? count(kit_tools()) : 0)) . ' free tools. Nothing uploaded.'; $desc = 'PDF, photo, text, money and developer tools that run right in your browser. No sign-up, no installs.'; $kicker = 'agints.tech'; }
    elseif (str_starts_with($path, '/chat/r/')) { $kicker = 'Public chatroom'; $accent = 'green'; $foot = 'Free · no signup · adults only'; }
    elseif (str_starts_with($path, '/chat/rooms')) { $kicker = 'Public chatrooms'; $accent = 'green'; $foot = 'Free · no signup · adults only'; }
    elseif (str_starts_with($path, '/chat/')) { $t = 'Private chats and groups'; $desc = 'Make a group with an invite link or message people you know. Messages disappear after 24 hours.'; $kicker = 'Talk on Agints'; $accent = 'violet'; $foot = 'Only your nickname is shown'; }
    elseif ($path === '/chat') { $t = 'Two Strangers'; $desc = 'Talk to a stranger: one random person, anywhere in the world. Voice calls with a voice changer, topic rooms and interest matching.'; $kicker = 'Free anonymous chat'; $accent = 'green'; $foot = 'Browser to browser · never saved · 18+'; }
    elseif ($path === '/lab/aggie') { $t = 'Talk to Aggie'; $kicker = 'Agints Lab'; $accent = 'sun'; $foot = 'Your voice never leaves your device'; }
    elseif (str_starts_with($path, '/lab')) { $kicker = 'Agints Lab'; $accent = 'violet'; }
    elseif (str_starts_with($path, '/blog/')) { $kicker = 'Guide'; $accent = 'blue'; }
    elseif ($path === '/blog') { $kicker = 'Blog'; $accent = 'blue'; }
    elseif (str_starts_with($path, '/games')) { $kicker = 'Free browser games'; $accent = 'violet'; $foot = 'No ads · no downloads'; }
    elseif ($path === '/rates') { $kicker = 'Live exchange rates'; $accent = 'green'; }
    elseif ($path === '/pricing') { $kicker = 'Pricing'; }
    $t = preg_replace('/\s*·\s*Agints$/', '', trim(html_entity_decode($t, ENT_QUOTES))) ?? $t;
    $desc = trim(html_entity_decode($desc, ENT_QUOTES));
    if (!og_latin($t)) $t = 'Everyday tools that never upload your files';
    if (!og_latin($desc)) $desc = '';
    return [mb_substr($t, 0, 110), mb_substr($desc, 0, 140), mb_substr($kicker, 0, 60), $accent, $foot];
}
function og_url(array $o): string
{
    if (!og_ok()) return url('/assets/img/og.png?v=2');
    $payload = og_b64(json_encode([OG_V, $o[0], $o[1], $o[2], $o[3], $o[4]], JSON_UNESCAPED_UNICODE));
    return url('/og/' . og_sig($payload) . '/' . $payload . '.png');
}

/* GET /og/{sig}/{payload}.png */
function page_og(string $sig, string $payload): void
{
    $fallback = function () { header('Location: /assets/img/og.png?v=2', true, 302); exit; };
    if (!og_ok() || !hash_equals(og_sig($payload), $sig)) $fallback();
    $j = json_decode((string)base64_decode(strtr($payload, '-_', '+/')), true);
    if (!is_array($j) || count($j) !== 6) $fallback();
    $dir = sys_get_temp_dir() . '/agints-og'; @mkdir($dir, 0755, true);
    $file = $dir . '/' . sha1($payload) . '.png';
    if (!is_file($file)) {
        try { $png = og_draw((string)$j[1], (string)$j[2], (string)$j[3], (string)$j[4], (string)$j[5]); }
        catch (Throwable $e) { error_log('agints og: ' . $e->getMessage()); $fallback(); }
        @file_put_contents($file . '.tmp', $png, LOCK_EX); @rename($file . '.tmp', $file);
        if (!is_file($file)) { header('Content-Type: image/png'); header('Cache-Control: public, max-age=86400'); echo $png; exit; }
    }
    header('Content-Type: image/png');
    header('Cache-Control: public, max-age=31536000, immutable');
    header('Content-Length: ' . filesize($file));
    readfile($file); exit;
}

/* ---------- drawing (at twice the size, then scaled down for smooth edges) ---------- */
function og_draw(string $title, string $desc, string $kicker, string $accent, string $foot): string
{
    $S = 2; $W = 1200 * $S; $H = 630 * $S;
    $F = APP . '/data/fonts/'; $bold = $F . 'Bricolage-800.ttf'; $med = $F . 'Inter-500.ttf'; $semi = $F . 'Inter-600.ttf';
    $ACC = ['coral' => [255, 91, 46], 'violet' => [124, 92, 255], 'green' => [31, 157, 106], 'sun' => [242, 178, 26], 'blue' => [38, 132, 230], 'pink' => [230, 73, 140]][$accent] ?? [255, 91, 46];
    $im = imagecreatetruecolor($W, $H); imagealphablending($im, true);
    $c = fn($r, $g, $b, $a = 0) => imagecolorallocatealpha($im, $r, $g, $b, $a);
    imagefilledrectangle($im, 0, 0, $W, $H, $c(247, 244, 238));
    // soft glows: many see-through circles stacked into a smooth gradient
    $glow = function ($cx, $cy, $r, $rgb, $a) use ($im, $c) {
        for ($i = 40; $i >= 1; $i--) { $rr = (int)($r * $i / 40); imagefilledellipse($im, $cx, $cy, $rr * 2, $rr * 2, $c($rgb[0], $rgb[1], $rgb[2], 127 - $a)); }
    };
    $glow(1150 * $S, 40 * $S, 560 * $S, [255, 91, 46], 2);
    $glow(40 * $S, 660 * $S, 520 * $S, $ACC, 2);
    // faint dot grid
    $dot = $c(22, 21, 29, 118);
    for ($y = 30; $y < 630; $y += 30) for ($x = 30; $x < 1200; $x += 30) imagefilledellipse($im, $x * $S, $y * $S, 3 * $S, 3 * $S, $dot);

    $mix = fn($rgb, $p) => $c((int)(247 + ($rgb[0] - 247) * $p), (int)(244 + ($rgb[1] - 244) * $p), (int)(238 + ($rgb[2] - 238) * $p));
    $ink = $c(22, 21, 29); $muted = $c(91, 88, 102); $white = $c(255, 255, 255);
    $rrect = function ($x1, $y1, $x2, $y2, $r, $col) use ($im) {
        imagefilledrectangle($im, $x1 + $r, $y1, $x2 - $r, $y2, $col); imagefilledrectangle($im, $x1, $y1 + $r, $x2, $y2 - $r, $col);
        foreach ([[$x1 + $r, $y1 + $r], [$x2 - $r, $y1 + $r], [$x1 + $r, $y2 - $r], [$x2 - $r, $y2 - $r]] as [$x, $y]) imagefilledellipse($im, $x, $y, $r * 2, $r * 2, $col);
    };
    $text = function ($size, $x, $y, $col, $font, $s) use ($im, $S) { return imagettftext($im, $size * $S, 0, (int)($x * $S), (int)($y * $S), $col, $font, $s); };
    $width = function ($size, $font, $s) use ($S) { $b = imagettfbbox($size * $S, 0, $font, $s); return ($b[2] - $b[0]) / $S; };
    $wrap = function ($s, $size, $font, $max, $lines) use ($width) {
        $words = preg_split('/\s+/u', trim($s)) ?: []; $out = []; $cur = '';
        foreach ($words as $w) {
            $try = $cur === '' ? $w : "$cur $w";
            if ($width($size, $font, $try) <= $max) { $cur = $try; continue; }
            if ($cur !== '') $out[] = $cur; $cur = $w;
            if (count($out) === $lines) break;
        }
        if ($cur !== '' && count($out) < $lines) $out[] = $cur;
        $used = implode(' ', $out);
        if (mb_strlen($used) < mb_strlen(trim($s))) { $last = array_pop($out); while ($last !== '' && $width($size, $font, $last . '…') > $max) $last = preg_replace('/\s*\S+$/u', '', $last) ?? ''; $out[] = rtrim($last, ' ,.:;·-') . '…'; }
        return $out;
    };

    // logo
    $rrect(80 * $S, 64 * $S, 136 * $S, 120 * $S, 16 * $S, $ink);
    imagefilledellipse($im, 104 * $S, 96 * $S, 24 * $S, 24 * $S, $c(255, 91, 46));
    imagefilledellipse($im, 117 * $S, 83 * $S, 13 * $S, 13 * $S, $c(255, 201, 60));
    $text(34, 152, 105, $ink, $bold, 'agints');

    // Aggie on the right
    $ax = 1010; $ay = 310; $ar = 128;
    imagefilledellipse($im, ($ax + 8) * $S, ($ay + 18) * $S, ($ar * 2 + 10) * $S, ($ar * 2 + 10) * $S, $c(150, 40, 10, 105));
    imagefilledellipse($im, $ax * $S, $ay * $S, ($ar * 2 + 22) * $S, ($ar * 2 + 22) * $S, $c(255, 243, 236));
    imagefilledellipse($im, $ax * $S, $ay * $S, $ar * 2 * $S, $ar * 2 * $S, $c(255, 106, 61));
    foreach ([-1, 1] as $sd) {
        imagefilledellipse($im, (int)(($ax + $sd * 47) * $S), ($ay - 34) * $S, 58 * $S, 68 * $S, $white);
        imagefilledellipse($im, (int)(($ax + $sd * 47 + 7) * $S), ($ay - 26) * $S, 29 * $S, 29 * $S, $ink);
        imagefilledellipse($im, (int)(($ax + $sd * 47 + 12) * $S), ($ay - 34) * $S, 10 * $S, 10 * $S, $white);
        imagefilledellipse($im, (int)(($ax + $sd * 88) * $S), ($ay + 26) * $S, 46 * $S, 26 * $S, $c(255, 179, 190, 50));
    }
    imagefilledarc($im, $ax * $S, ($ay + 20) * $S, 80 * $S, 80 * $S, 0, 180, $c(90, 13, 20), IMG_ARC_PIE);
    imagefilledellipse($im, $ax * $S, ($ay + 50) * $S, 34 * $S, 14 * $S, $c(255, 120, 140));
    // speech bubble with the accent colour
    $rrect(1030 * $S, 110 * $S, 1160 * $S, 174 * $S, 28 * $S, $white);
    imagefilledpolygon($im, [1056 * $S, 168 * $S, 1040 * $S, 200 * $S, 1086 * $S, 172 * $S], $white);
    foreach ([1069, 1095, 1121] as $i => $dx) imagefilledellipse($im, $dx * $S, 142 * $S, 16 * $S, 16 * $S, $c($ACC[0], $ACC[1], $ACC[2], $i * 25));

    // kicker pill
    $kw = $width(22, $semi, $kicker);
    $rrect(80 * $S, 168 * $S, (int)((80 + $kw + 58) * $S), 214 * $S, 23 * $S, $mix($ACC, .2));
    imagefilledellipse($im, 104 * $S, 191 * $S, 12 * $S, 12 * $S, $c($ACC[0], $ACC[1], $ACC[2]));
    $text(22, 120, 199, $c((int)($ACC[0] * .62), (int)($ACC[1] * .62), (int)($ACC[2] * .62)), $semi, $kicker);

    // title: as big as fits in three lines
    $max = 760; $size = 76;
    do { $lines = $wrap($title, $size, $bold, $max, 3); $long = false; foreach ($lines as $l) if ($width($size, $bold, $l) > $max) $long = true; if (!$long && (count($lines) < 3 || !str_ends_with(end($lines), '…'))) break; $size -= 4; } while ($size > 44);
    $lh = $size * 1.08; $y = 252 + $size * .9;
    foreach ($lines as $l) { $text($size, 80, $y, $ink, $bold, $l); $y += $lh; }
    // short line about the page
    // short line about the page, only as many lines as fit above the footer
    if ($desc !== '') { $y += 6; $room = (int)floor((522 - $y) / 37) + 1; if ($room > 0) foreach ($wrap($desc, 25, $med, $max, min(2, $room)) as $l) { $text(25, 80, $y, $muted, $med, $l); $y += 37; } }

    // footer
    $rrect(80 * $S, 540 * $S, (int)((80 + $width(21, $semi, $foot) + 64) * $S), 586 * $S, 23 * $S, $mix([31, 157, 106], .17));
    $lx = 103; $ly = 563;
    $rrect(($lx - 8) * $S, ($ly - 3) * $S, ($lx + 8) * $S, ($ly + 10) * $S, 3 * $S, $c(20, 120, 80));
    imagesetthickness($im, 3 * $S); imagearc($im, $lx * $S, ($ly - 3) * $S, 12 * $S, 14 * $S, 180, 360, $c(20, 120, 80));
    $text(21, 124, 571, $c(20, 110, 74), $semi, $foot);
    $dw = $width(28, $bold, 'agints.tech');
    $text(28, 1120 - $dw, 574, $c(224, 69, 29), $bold, 'agints.tech');

    $out = imagecreatetruecolor(1200, 630);
    imagecopyresampled($out, $im, 0, 0, 0, 0, 1200, 630, $W, $H);
    imagedestroy($im);
    ob_start(); imagepng($out, null, 7); imagedestroy($out);
    return (string)ob_get_clean();
}
