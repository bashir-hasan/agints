<?php
/* Whole-page translation.
   Pages are written in English. When a page is served under a language prefix (/es/…), the finished HTML
   is passed through translate_html(): each run of text (text plus inline tags such as <b>, <a>, <code>)
   is looked up in lang/<code>.json and replaced, and the same is done for user-facing attributes.
   Numbers inside a run are matched as # so "98 tools" and "120 tools" share one entry.
   Links to our own pages get the language prefix so visitors stay in their language. */

const TR_INLINE = ['a', 'b', 'strong', 'em', 'i', 'span', 'code', 'small', 'br', 'abbr', 'kbd', 'sup', 'sub', 'mark', 'u', 's', 'time', 'bdi', 'q', 'cite', 'wbr'];
const TR_SKIP = ['script', 'style', 'pre', 'textarea', 'svg', 'code', 'noscript-x'];
const TR_ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'data-confirm', 'data-tip', 'data-label', 'data-name', 'data-help'];
// Paths that are never served with a language prefix.
const TR_NOPREFIX = '#^/(assets|api|admin|webhooks|sw\.js|sitemap|robots|llms|downloads|blog/feed|favicon|manifest|checkout|setup|embed|r/|tools/index\.json|i18n/)#';

/* Normalise a run: collapse whitespace, swap numbers for #. Returns [key, numbers]. */
function tr_key(string $s): array
{
    $s = trim(preg_replace('/\s+/u', ' ', $s));
    $nums = [];
    // Numbers outside tags only (attribute values such as href stay exact).
    $key = preg_replace_callback('/(<[^>]*>)|(?<![\p{L}\d#])\d(?:[\d,.]*\d)?(?![\p{L}\d])/u', function ($m) use (&$nums) {
        if (!empty($m[1])) return $m[1];
        $nums[] = $m[0]; return '#';
    }, $s);
    return [$key, $nums];
}
function tr_fill(string $v, array $nums): string
{
    $i = 0;
    return preg_replace_callback('/(<[^>]*>|&#x?[0-9a-fA-F]+;)|#/u', function ($m) use (&$i, $nums) { if (!empty($m[1])) return $m[1]; return $nums[$i++] ?? '#'; }, $v);
}
function tr_dict(string $l): array { return lang_strings($l); }

/* Translate one run (text mixed with inline tags). The run is first split into separate pieces where
   elements sit side by side with only spaces between them (a row of links, a card's title and blurb),
   and an element that wraps a whole piece is peeled off so only its words are looked up. */
function tr_run(string $run, array $dict, ?array &$seen): string
{
    if (!preg_match('/\p{L}/u', strip_tags($run))) return $run;
    $toks = preg_split('/(<[^>]*>)/', $run, -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY);
    // Split at depth 0 where the text between elements is blank.
    $pieces = []; $cur = []; $depth = 0;
    foreach ($toks as $t) {
        $isTag = $t[0] === '<';
        if (!$isTag && $depth === 0 && trim($t) === '') { if ($cur) $pieces[] = $cur; $pieces[] = [$t]; $cur = []; continue; }
        if ($isTag) {
            $void = preg_match('#^<(br|wbr)\b#i', $t) || str_ends_with($t, '/>');
            $closing = $t[1] === '/';
            if (!$closing && !$void && $depth === 0 && $cur && $cur[count($cur) - 1][0] === '<' && $cur[count($cur) - 1][1] === '/') { $pieces[] = $cur; $cur = []; }
            $cur[] = $t;
            if (!$void) $depth += $closing ? -1 : 1;
            if ($depth < 0) $depth = 0;
        } else $cur[] = $t;
    }
    if ($cur) $pieces[] = $cur;
    $out = '';
    foreach ($pieces as $pc) {
        $html = implode('', $pc);
        if (count($pc) === 1 && trim($html) === '') { $out .= $html; continue; }
        // One element wrapping the whole piece: keep the tags, translate inside.
        if (count($pc) >= 3 && $pc[0][0] === '<' && $pc[0][1] !== '/' && str_starts_with(end($pc), '</') && tr_wraps($pc)) {
            $out .= $pc[0] . (count($pc) > 2 ? tr_run(implode('', array_slice($pc, 1, -1)), $dict, $seen) : '') . end($pc);
            continue;
        }
        $out .= tr_one($html, $dict, $seen);
    }
    return $out;
}
/* Does the first tag's element close only at the very end? */
function tr_wraps(array $pc): bool
{
    $d = 0; $n = count($pc);
    foreach ($pc as $i => $t) {
        if ($t[0] !== '<' || preg_match('#^<(br|wbr)\b#i', $t) || str_ends_with($t, '/>')) continue;
        $d += $t[1] === '/' ? -1 : 1;
        if ($d === 0 && $i < $n - 1) return false;
    }
    return true;
}
function tr_one(string $run, array $dict, ?array &$seen): string
{
    if (!preg_match('/\p{L}/u', strip_tags($run))) return $run;
    preg_match('/^\s*/u', $run, $lead); preg_match('/\s*$/u', $run, $trail);
    if (preg_match('/^(.+) · Agints$/su', trim($run), $tm)) return $lead[0] . tr_one($tm[1], $dict, $seen) . ' · Agints' . $trail[0];
    [$key, $nums] = tr_key($run);
    if ($seen !== null) { $seen[$key] = 1; return $run; }
    if (!isset($dict[$key])) return $run;
    return $lead[0] . tr_fill($dict[$key], $nums) . $trail[0];
}
function tr_attr_text(string $v, array $dict, ?array &$seen): string
{
    $plain = html_entity_decode($v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    if (!preg_match('/\p{L}/u', $plain)) return $v;
    [$key, $nums] = tr_key($plain);
    if ($seen !== null) { $seen[$key] = 1; return $v; }
    return isset($dict[$key]) ? htmlspecialchars(tr_fill($dict[$key], $nums), ENT_QUOTES, 'UTF-8') : $v;
}

function tr_link(string $url, string $l): string
{
    if ($l === 'en' || $url === '' || $url[0] !== '/' || str_starts_with($url, '//')) return $url;
    if (preg_match('#^/(' . implode('|', array_keys(langs())) . ')(/|$)#', $url)) return $url;
    $path = parse_url($url, PHP_URL_PATH) ?? '/';
    if (preg_match(TR_NOPREFIX, $path)) return $url;
    return '/' . $l . ($url === '/' ? '' : $url);
}

/* Rewrite one start tag: translatable attributes and internal links. */
function tr_tag(string $tag, string $l, array $dict, ?array &$seen): string
{
    $name = strtolower(preg_replace('/^<\/?([a-zA-Z0-9-]+).*$/s', '$1', $tag));
    $tag = preg_replace_callback('/\s(' . implode('|', TR_ATTRS) . ')="([^"]*)"/', function ($m) use ($dict, &$seen) { return ' ' . $m[1] . '="' . tr_attr_text($m[2], $dict, $seen) . '"'; }, $tag);
    if ($name === 'meta' && preg_match('/\b(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"/', $tag)) {
        $tag = preg_replace_callback('/\scontent="([^"]*)"/', function ($m) use ($dict, &$seen) { return ' content="' . tr_attr_text($m[1], $dict, $seen) . '"'; }, $tag);
    }
    if ($name === 'input' && preg_match('/type="(submit|button)"/', $tag)) {
        $tag = preg_replace_callback('/\svalue="([^"]*)"/', fn($m) => ' value="' . tr_attr_text($m[1], $dict, $seen) . '"', $tag);
    }
    if ($seen === null && ($name === 'a' || $name === 'form')) {
        $tag = preg_replace_callback('/\s(href|action)="([^"]*)"/', function ($m) use ($l, $name) {
            if ($name === 'a' && str_contains($m[0], 'hreflang')) return $m[0];
            return ' ' . $m[1] . '="' . tr_link($m[2], $l) . '"';
        }, $tag);
    }
    return $tag;
}

/* $seen given: collect keys instead of translating (used to build the dictionary). */
function translate_html(string $html, string $l, ?array &$seen = null): string
{
    $dict = $seen === null ? tr_dict($l) : [];
    $parts = preg_split('/(<!--.*?-->|<[a-zA-Z\/!][^>]*>)/s', $html, -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY);
    $out = ''; $run = ''; $skip = null; $skipDepth = 0; $inTitle = false; $hreflangSkip = false;
    $flush = function () use (&$run, &$out, $dict, &$seen, $l) {
        if ($run === '') return;
        $r = tr_run($run, $dict, $seen);
        // Inline tags are matched in their original form, then their links and attributes are rewritten.
        if ($seen === null) $r = preg_replace_callback('/<[a-zA-Z][^>]*>/', fn($m) => tr_tag($m[0], $l, $dict, $seen), $r);
        $out .= $r; $run = '';
    };
    foreach ($parts as $p) {
        if ($p[0] !== '<' || str_starts_with($p, '<!--') && false) {
            if ($skip) { $out .= $p; continue; }
            $run .= $p; continue;
        }
        if (str_starts_with($p, '<!--') || str_starts_with($p, '<!')) { $flush(); $out .= $p; continue; }
        $close = $p[1] === '/';
        $name = strtolower(preg_replace('/^<\/?([a-zA-Z0-9-]+).*$/s', '$1', $p));
        if ($skip) {
            if ($name === $skip) { $skipDepth += $close ? -1 : (str_ends_with($p, '/>') ? 0 : 1); }
            if ($skipDepth <= 0) $skip = null;
            $out .= $p; continue;
        }
        if (!$close && str_contains($p, 'translate="no"') && !str_ends_with($p, '/>')) { $flush(); $skip = $name; $skipDepth = 1; $out .= tr_tag($p, $l, $dict, $seen); continue; }
        if (in_array($name, TR_SKIP, true) && !$close) {
            // <code> inside a sentence stays part of the run, but its words are left alone.
            if ($name === 'code' && $run !== '' && trim(strip_tags($run)) !== '') { $run .= $p; continue; }
            $flush(); $skip = $name; $skipDepth = 1; $out .= tr_tag($p, $l, $dict, $seen); continue;
        }
        if (in_array($name, TR_INLINE, true)) { $run .= $p; continue; }
        $flush();
        $out .= tr_tag($p, $l, $dict, $seen);
    }
    $flush();
    if ($seen === null) $out = preg_replace('/<html lang="en"( dir="ltr")?>/', '<html lang="' . $l . '" dir="' . (langs()[$l][1] ?? 'ltr') . '">', $out, 1);
    return $out;
}

/* Called from index.php: translate HTML responses for non-English visitors, or record strings in extraction mode. */
function tr_start(): void
{
    $extract = getenv('AGINTS_EXTRACT') ?: ($_SERVER['HTTP_X_AGINTS_EXTRACT'] ?? '');
    $isLocal = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
    if (lang() === 'en' && !($extract && $isLocal)) return;
    ob_start(function (string $buf) use ($extract, $isLocal) {
        foreach (headers_list() as $h) if (stripos($h, 'content-type:') === 0 && stripos($h, 'text/html') === false) return $buf;
        if ($buf === '' || stripos($buf, '<html') === false && stripos($buf, '<section') === false && stripos($buf, '<div') === false) return $buf;
        if ($extract && $isLocal) {
            $seen = []; translate_html($buf, 'en', $seen);
            $f = sys_get_temp_dir() . '/agints-strings.json';
            $all = is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
            foreach (array_keys($seen) as $k) $all[$k] = ($all[$k] ?? '') ?: ($_SERVER['REQUEST_URI'] ?? '');
            file_put_contents($f, json_encode($all, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
            return $buf;
        }
        return translate_html($buf, lang());
    });
}

/* The plain-text part of a dictionary, for i18n.js. */
function i18n_json(string $l): void
{
    $out = [];
    foreach (lang_strings($l) as $k => $v) {
        if (str_contains($k, '<') || str_contains($v, '<')) continue;
        $out[html_entity_decode($k, ENT_QUOTES | ENT_HTML5, 'UTF-8')] = html_entity_decode($v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: public, max-age=86400');
    echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}
