<?php
/* Languages. Pages can be served under /es/, /fr/, … ; English has no prefix.
   Strings are keyed by their English text in lang/<code>.json; a missing string falls back to English. */

function langs(): array
{
    return ['en' => ['English', 'ltr'], 'es' => ['Español', 'ltr'], 'fr' => ['Français', 'ltr'], 'de' => ['Deutsch', 'ltr'],
        'hi' => ['हिन्दी', 'ltr'], 'bn' => ['বাংলা', 'ltr'], 'ar' => ['العربية', 'rtl'], 'zh' => ['中文', 'ltr'], 'ja' => ['日本語', 'ltr']];
}
function lang(): string { return $GLOBALS['__lang'] ?? 'en'; }
function lang_dir(): string { return langs()[lang()][1] ?? 'ltr'; }
function set_lang(string $l): void { $GLOBALS['__lang'] = isset(langs()[$l]) ? $l : 'en'; }
function lang_strings(string $l): array
{
    static $cache = [];
    if (!isset($cache[$l])) { $f = ROOT . '/lang/' . $l . '.json'; $cache[$l] = is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : []; }
    return $cache[$l];
}
/* Translate. {name} style placeholders are filled from $vars. */
function t(string $en, array $vars = []): string
{
    $s = lang() === 'en' ? $en : (lang_strings(lang())[$en] ?? $en);
    foreach ($vars as $k => $v) $s = str_replace('{' . $k . '}', (string)$v, $s);
    return $s;
}
/* A link in the current language. */
function lurl(string $path): string { return lang() === 'en' ? $path : '/' . lang() . ($path === '/' ? '/' : $path); }
/* The same page in another language. */
function lang_url(string $l, ?string $path = null): string
{
    $path ??= $GLOBALS['__path'] ?? '/';
    return $l === 'en' ? $path : '/' . $l . ($path === '/' ? '/' : $path);
}
/* Pages that exist in every language (hreflang alternates are printed only for these). */
function page_translated(): bool { return !empty($GLOBALS['__translated']) || !preg_match('#^/(admin|account|setup|checkout|embed|login|signup|forgot|reset|verify|demo)#', $GLOBALS['__path'] ?? '/'); }
