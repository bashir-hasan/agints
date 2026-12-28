<?php
/* The tool kit: hundreds of small, single-job tools that share one engine.
   Each lives at /tools/{slug} (and /es/tools/{slug} etc.), runs fully in the browser,
   and is described by data in core/kit/<category>.php. */

function kit_cats(): array
{
    // key => [name, icon, short promise]
    return [
        'text' => ['Text', 'Aa', 'Count, convert, clean and compare text.'],
        'utilities' => ['Calculators & utilities', '±', 'Everyday maths, dates, units and helpers.'],
        'security' => ['Privacy & security', '🔒', 'Passwords, hashes and encryption, kept on your device.'],
        'developer' => ['Developer', '</>', 'Format, encode, decode and test code and data.'],
        'data' => ['Data', '▦', 'CSV, JSON, Excel and lists: convert and clean.'],
        'images' => ['Images', '▣', 'Resize, crop, convert and edit photos.'],
        'pdf' => ['PDF', '¶', 'Merge, split, edit and convert PDFs.'],
        'design' => ['Design', '◐', 'Colours, gradients, shadows and icons.'],
        'business' => ['Business', '₿', 'Invoices, margins, loans and paperwork.'],
        'social' => ['Social media', '#', 'Captions, sizes, bios and post helpers.'],
        'media' => ['Audio & video', '▶', 'Trim, convert and record audio and video.'],
        'files' => ['Files', '⇩', 'Zip, rename, compare and inspect files.'],
    ];
}

/* slug => ['name', 'blurb', 'kind', config, 'cat'] */
function kit_tools(): array
{
    static $all = null;
    if ($all !== null) return $all;
    $all = [];
    foreach (array_keys(kit_cats()) as $cat) {
        $f = APP . '/kit/' . $cat . '.php';
        if (!is_file($f)) continue;
        foreach (require $f as $slug => $t) { $t[4] = $cat; $all[$slug] = $t; }
    }
    return $all;
}

/* Kit slugs that are the same job as one of the main tools go there instead. */
function kit_aliases(): array
{
    return [
        'pdf-compress' => '/compress-pdf', 'compress-pdf' => '/compress-pdf', 'remove-background' => '/remove-background',
        'qr-code-generator' => '/qr-code', 'heic-to-jpg' => '/heic-to-jpg', 'passport-photo' => '/passport-photo',
        'image-converter' => '/image-converter', 'compress-image' => '/compress-image', 'invoice-generator' => '/invoice',
        'sign-pdf' => '/sign-pdf', 'png-to-pdf' => '/jpg-to-pdf', 'images-to-pdf' => '/jpg-to-pdf', 'add-page-numbers' => '/page-numbers', 'watermark-pdf' => '/page-numbers', 'pdf-to-jpg' => '/pdf-to-jpg', 'organize-pdf' => '/organize-pdf', 'redact-pdf' => '/redact-pdf', 'exif-remover' => '/hidden-data', 'remove-exif' => '/hidden-data',
    ];
}

function kit_valid(string $slug): bool { return isset(kit_tools()[$slug]); }

/* What search engines should list. Visitors can use every page either way.
   KIT_HIDDEN_LANGS: languages whose /tools/... pages are kept out of search for now (almost never shown there; see CHANGELOG 3.68.1).
   KIT_SAME_AS: tools that only preset one option of a bigger tool; that tool is the page to list. */
const KIT_HIDDEN_LANGS = ['hi'];
const KIT_SAME_AS = ['uppercase' => 'case-converter', 'lowercase' => 'case-converter', 'title-case' => 'case-converter', 'sentence-case' => 'case-converter', 'camel-case' => 'case-converter', 'pascal-case' => 'case-converter',
    'snake-case' => 'case-converter', 'kebab-case' => 'case-converter', 'constant-case' => 'case-converter', 'dot-case' => 'case-converter', 'path-case' => 'case-converter'];
function kit_hidden(string $lang, string $path): bool { return in_array($lang, KIT_HIDDEN_LANGS, true) && str_starts_with($path, '/tools/'); }
/* The languages of a page that search engines may list (for hreflang and the sitemap). */
function search_langs(string $path): array { return array_values(array_filter(array_keys(langs()), fn($l) => !kit_hidden($l, $path))); }

function kit_by_cat(): array
{
    $by = [];
    foreach (kit_tools() as $slug => $t) $by[$t[4]][$slug] = $t;
    return $by;
}

/* The list the browser needs for search: slug, translated name and blurb, category. Cached per language. */
function kit_index_json(): string
{
    $out = [];
    foreach (kit_tools() as $slug => $t) $out[] = [$slug, t($t[0]), t($t[1]), $t[4]];
    $map = ['pdf' => 'pdf', 'photos' => 'images'];
    foreach (tools() as $slug => $t) { $g = tool_meta($slug)[0]; $out[] = ['/' . $slug, t($t[0]), t($t[4]), $map[$g] ?? 'main', tool_meta($slug)[1], $g]; }
    return json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function page_kit_index(?string $cat = null): void
{
    $GLOBALS['__translated'] = true;
    $cats = kit_cats();
    if ($cat !== null && !isset($cats[$cat])) abort(404);
    $title = $cat ? t('{cat} tools', ['cat' => t($cats[$cat][0])]) : t('All tools');
    $count = count(kit_tools()) + count(tools());
    $hidden = kit_hidden(lang(), $cat ? '/tools/c/' . $cat : '/tools');
    render('kit_index', ['robots' => $hidden ? 'noindex, follow' : null, 'noAlternates' => $hidden, 'title' => $title, 'desc' => $cat ? t($cats[$cat][2]) . ' ' . t('Free, private, no upload.') : t('{n} free tools that run in your browser. Nothing is uploaded.', ['n' => $count]),
        'cat' => $cat, 'cats' => $cats, 'byCat' => kit_by_cat(), 'count' => $count, 'scripts' => [['/assets/js/kit/index.js', true]]]);
}

function page_kit_tool(string $slug): void
{
    if (isset(kit_aliases()[$slug]) && !kit_valid($slug)) { header('Location: ' . lurl(kit_aliases()[$slug]), true, 301); exit; }
    if (!kit_valid($slug)) abort(404);
    $GLOBALS['__translated'] = true;
    [$name, $blurb, $kind, $cfg, $cat] = kit_tools()[$slug];
    $GLOBALS['__tool'] = $slug;
    stat_hit($slug);
    $related = array_slice(array_keys(array_filter(kit_by_cat()[$cat], fn($k) => $k !== $slug, ARRAY_FILTER_USE_KEY)), 0, 60);
    // Show the closest neighbours: tools whose slug shares a word, then the rest of the category.
    $words = explode('-', $slug);
    usort($related, fn($a, $b) => count(array_intersect(explode('-', $b), $words)) <=> count(array_intersect(explode('-', $a), $words)));
    $main = KIT_SAME_AS[$slug] ?? null; $hidden = kit_hidden(lang(), '/tools/' . $slug);
    render('kit_tool', ['robots' => $hidden ? 'noindex, follow' : null, 'canonical' => $main && !$hidden ? url(lurl('/tools/' . $main)) : null, 'noAlternates' => $hidden || $main,
        'seoTitle' => $slug === 'case-converter' && lang() === 'en' ? 'Case Converter: UPPERCASE, lowercase, Title, camelCase' : null, 'title' => t($name), 'desc' => t($blurb) . ' ' . t('Free, private, no upload.'), 'kslug' => $slug, 'name' => $name, 'blurb' => $blurb,
        'kind' => $kind, 'cfg' => $cfg, 'cat' => $cat, 'related' => array_slice($related, 0, 8),
        'scripts' => [['/assets/js/kit/engine.js', true]]]);
}

/* Strings the tool engine shows, sent to the browser already translated. */
function kit_ui_strings(): array
{
    $keys = ['Your text', 'Result', 'Copy', 'Copied', 'Download', 'Clear', 'Paste', 'Run', 'Swap', 'Original', 'Changed', 'Upload a file',
        'Words', 'Characters', 'Characters (no spaces)', 'Sentences', 'Paragraphs', 'Lines', 'Empty lines', 'Longest line', 'Reading time', 'Speaking time',
        'Average sentence', 'words', 'min', 'sec', 'Count', 'Word', 'Phrase', 'Character', 'Code', 'Bytes (UTF-8)', 'Type', 'Total', 'Found',
        'Wrong password or damaged text.', 'Enter a password first.', 'Nothing found.', 'Readability (Flesch)', 'Unique words', 'Top words',
        'Added', 'Removed', 'Saved in this browser', 'Link', 'Text', 'Image', 'Type or paste here…', 'Start typing to see the result.', 'Tip: click a style to copy it.'];
    $o = []; foreach ($keys as $k) $o[$k] = t($k);
    return $o;
}
