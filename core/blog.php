<?php
// Blog: Markdown files in core/blog/*.md with a small front matter block.
// A post with a date in the future stays hidden until that day (so posts can be scheduled).

// The Markdown files shipped with the site (core/blog/NN-slug.md).
function blog_file_posts(): array
{
    static $files = null;
    if ($files !== null) return $files;
    $files = [];
    foreach (glob(APP . '/blog/*.md') ?: [] as $file) {
        $raw = (string)file_get_contents($file);
        if (!preg_match('/^---\R(.*?)\R---\R(.*)$/s', $raw, $m)) continue;
        $meta = [];
        foreach (preg_split('/\R/', $m[1]) as $line) if (preg_match('/^(\w+):\s*(.*)$/', $line, $kv)) $meta[$kv[1]] = trim($kv[2], " \"'");
        $slug = preg_replace('/^\d+-/', '', basename($file, '.md'));
        $files[$slug] = $meta + ['slug' => $slug, 'body' => $m[2], 'title' => $slug, 'description' => '', 'date' => '2026-12-03', 'tool' => '', 'updated' => '', 'source' => 'file'];
    }
    return $files;
}

function blog_posts(bool $includeFuture = false): array
{
    static $all = null;
    if ($all === null) {
        $all = blog_file_posts();
        // Posts saved in Admin → Blog override files with the same address; "hidden" removes a post from the site.
        if (db_on()) try {
            foreach (all('SELECT * FROM posts') as $r) {
                if ($r['status'] !== 'published') { unset($all[$r['slug']]); continue; }
                $all[$r['slug']] = ['slug' => $r['slug'], 'title' => $r['title'], 'description' => $r['description'], 'body' => (string)$r['body'], 'date' => $r['date'], 'tool' => $r['tool'],
                    'updated' => substr($r['updated_at'], 0, 10), 'source' => isset($all[$r['slug']]) ? 'edited' : 'admin'];
            }
        } catch (Throwable $e) {}
        uasort($all, fn($a, $b) => strcmp($b['date'], $a['date']) ?: strcmp($a['slug'], $b['slug']));
    }
    if ($includeFuture) return $all;
    $today = gmdate('Y-m-d');
    return array_filter($all, fn($p) => $p['date'] <= $today);
}

function md_inline(string $s): string
{
    $s = e($s);
    // Code spans are set aside first, so Markdown characters inside them (**, *, [ ]) are shown as typed.
    $codes = [];
    $s = preg_replace_callback('/`([^`]+)`/', function ($m) use (&$codes) { $codes[] = $m[1]; return "\x00" . (count($codes) - 1) . "\x00"; }, $s);
    $s = preg_replace('/\*\*(.+?)\*\*/', '<strong>$1</strong>', $s);
    $s = preg_replace('/(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])/', '<em>$1</em>', $s);
    $s = preg_replace_callback('/\[([^\]]+)\]\(([^)\s]+)\)/', function ($m) {
        $href = html_entity_decode($m[2]);
        if (!preg_match('#^(https?://|/|mailto:|\#)#', $href)) return $m[1];
        $ext = preg_match('#^https?://#', $href) && !str_contains($href, 'agints.tech');
        return '<a href="' . e($href) . '"' . ($ext ? ' rel="noopener"' : '') . '>' . $m[1] . '</a>';
    }, $s);
    return preg_replace_callback('/\x00(\d+)\x00/', fn($m) => '<code>' . $codes[(int)$m[1]] . '</code>', $s);
}

// Small Markdown subset: headings, paragraphs, lists, quotes, bold, italic, links, inline code. Returns [html, headings].
function md_render(string $md): array
{
    $html = ''; $toc = []; $para = []; $list = null; $items = []; $tbl = [];
    // Tables: | a | b | rows; the first row is the header, a |---| row is skipped.
    $flushT = function () use (&$tbl, &$html) { if (!$tbl) return; $rows = array_values(array_filter($tbl, fn($r) => !preg_match('/^:?-{2,}:?$/', $r[0] ?? ''))); $head = array_shift($rows);
        $html .= '<div class="tablewrap"><table><thead><tr>' . implode('', array_map(fn($c) => '<th>' . md_inline($c) . '</th>', $head)) . '</tr></thead><tbody>' . implode('', array_map(fn($r) => '<tr>' . implode('', array_map(fn($c) => '<td>' . md_inline($c) . '</td>', $r)) . '</tr>', $rows)) . "</tbody></table></div>\n"; $tbl = []; };
    $flushP = function () use (&$para, &$html) { if ($para) { $html .= '<p>' . md_inline(implode(' ', $para)) . "</p>\n"; $para = []; } };
    $flushL = function () use (&$list, &$items, &$html) { if ($list) { $html .= "<$list>" . implode('', array_map(fn($i) => '<li>' . md_inline($i) . '</li>', $items)) . "</$list>\n"; $list = null; $items = []; } };
    foreach (preg_split('/\R/', $md) as $line) {
        $t = rtrim($line);
        if ($tbl && !preg_match('/^\|(.+)\|$/', $t)) $flushT();
        if ($t === '') { $flushP(); $flushL(); continue; }
        if (preg_match('/^(#{2,4})\s+(.*)$/', $t, $m)) {
            $flushP(); $flushL();
            $lvl = strlen($m[1]); $id = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($m[2])), '-');
            if ($lvl === 2) $toc[] = [$id, $m[2]];
            $html .= "<h$lvl id=\"" . e($id) . '">' . md_inline($m[2]) . "</h$lvl>\n"; continue;
        }
        if (preg_match('/^[-*]\s+(.*)$/', $t, $m)) { $flushP(); if ($list !== 'ul') { $flushL(); $list = 'ul'; } $items[] = $m[1]; continue; }
        if (preg_match('/^\d+\.\s+(.*)$/', $t, $m)) { $flushP(); if ($list !== 'ol') { $flushL(); $list = 'ol'; } $items[] = $m[1]; continue; }
        if (preg_match('/^>\s?(.*)$/', $t, $m)) { $flushP(); $flushL(); $html .= '<blockquote>' . md_inline($m[1]) . "</blockquote>\n"; continue; }
        if ($list && preg_match('/^\s{2,}(.*)$/', $line, $m)) { $items[count($items) - 1] .= ' ' . trim($m[1]); continue; }
        if (preg_match('/^\|(.+)\|$/', $t, $m)) { $flushP(); $flushL(); $tbl[] = array_map('trim', explode('|', $m[1])); continue; }
        $flushL(); $para[] = $t;
    }
    $flushP(); $flushL(); $flushT();
    return [$html, $toc];
}
/* Questions under a "## Frequently asked questions" heading (### question, then the answer) become FAQPage data for search engines and AI assistants. */
function md_faq(string $md): array
{
    if (!preg_match('/^## Frequently asked questions\s*$(.*?)(?=^## |\z)/msi', $md, $m)) return [];
    preg_match_all('/^### (.+?)\s*$\R(.*?)(?=^### |\z)/ms', $m[1], $qs, PREG_SET_ORDER);
    return array_map(fn($q) => ['@type' => 'Question', 'name' => trim($q[1]), 'acceptedAnswer' => ['@type' => 'Answer', 'text' => md_plain(trim($q[2]))]], $qs);
}
function md_plain(string $md): string { return trim(preg_replace(['/[#>*`]+/', '/\[([^\]]+)\]\([^)]+\)/', '/\s+/'], ['', '$1', ' '], $md)); }
function reading_minutes(string $md): int { return max(1, (int)round(str_word_count(md_plain($md)) / 220)); }

function page_blog(): void
{
    render('blog/index', ['title' => 'Blog', 'desc' => 'Practical guides to signing, shrinking, redacting and converting documents and photos privately, without uploading them.', 'posts' => blog_posts(), 'canonical' => url('/blog')]);
}
/* ---------- Pictures ----------
   Each guide can have two pictures in assets/img/blog/ (made by tests/blog-images.js):
   <slug>.webp (1200×630): the featured picture, shown at the top of the guide and on the blog list; <slug>.jpg is the same picture for link previews.
   <slug>-shot.webp (1200×675): a screenshot of the guide's tool, placed before the middle section of the guide.
   Alt text and caption come from the guide's tool, or from image_alt, figure_alt and figure_caption in the front matter. */
function blog_tool_info(string $tool): array
{
    if ($tool !== '' && isset(tools()[$tool])) return [tools()[$tool][0], tool_url($tool)];
    if ($tool !== '' && function_exists('kit_tools') && isset(kit_tools()[$tool])) return [kit_tools()[$tool][0], '/tools/' . $tool];
    if ($tool === 'chat') return ['Two Strangers random chat', '/chat'];
    if ($tool === 'chat-rooms') return ['public chatrooms', '/chat/rooms'];
    return ['', '/tools'];
}
function blog_img_file(string $name): ?string
{
    $f = dirname(APP) . '/assets/img/blog/' . $name;
    return is_file($f) ? '/assets/img/blog/' . $name . '?v=' . filemtime($f) : null;
}
function blog_image(array $p): ?array
{
    if (!($src = blog_img_file($p['slug'] . '.webp'))) return null;
    [$name] = blog_tool_info((string)$p['tool']);
    $alt = trim((string)($p['image_alt'] ?? '')) ?: ($name !== '' ? "{$p['title']}: guide cover with a screenshot of the free {$name} on Agints" : "{$p['title']}: Agints guide cover");
    return ['src' => $src, 'alt' => $alt, 'w' => 1200, 'h' => 630];
}
function blog_figure(array $p): ?array
{
    if (!($src = blog_img_file($p['slug'] . '-shot.webp'))) return null;
    [$name, $href] = blog_tool_info((string)$p['tool']);
    $label = $name !== '' ? $name : 'Agints tools';
    $alt = trim((string)($p['figure_alt'] ?? '')) ?: "Screenshot of the free {$label} on agints.tech, which runs in your browser without uploading anything";
    $cap = trim((string)($p['figure_caption'] ?? '')) ?: ($name !== '' ? "The {$name} on Agints. Free, no signup." : 'Agints: free tools that run in your browser.');
    return ['src' => $src, 'alt' => $alt, 'cap' => $cap, 'href' => $href, 'label' => $label, 'w' => 1200, 'h' => 675];
}
// Put the screenshot just before the middle "##" section (never before the first one or the FAQ).
function blog_with_figure(string $html, ?array $fig): string
{
    if (!$fig || !preg_match_all('/<h2[\s>]/', $html, $m, PREG_OFFSET_CAPTURE)) return $html;
    $pos = array_column($m[0], 1);
    $faq = stripos($html, '>Frequently asked questions</h2>');
    if ($faq !== false) $pos = array_values(array_filter($pos, fn($x) => $x < $faq));
    if (count($pos) < 2) return $html;
    $at = $pos[intdiv(count($pos), 2)];
    $f = '<figure class="blog-fig"><a href="' . e($fig['href']) . '"><img src="' . e($fig['src']) . '" alt="' . e($fig['alt']) . '" width="' . $fig['w'] . '" height="' . $fig['h'] . '" loading="lazy" decoding="async"></a>'
       . '<figcaption>' . e($fig['cap']) . ' <a href="' . e($fig['href']) . '">Open it</a></figcaption></figure>' . "\n";
    return substr($html, 0, $at) . $f . substr($html, $at);
}
function page_blog_post(string $slug): void
{
    $posts = blog_posts();
    if (!isset($posts[$slug])) abort(404);
    $p = $posts[$slug];
    [$html, $toc] = md_render($p['body']);
    $img = blog_image($p); $html = blog_with_figure($html, blog_figure($p));
    $others = array_filter($posts, fn($x) => $x['slug'] !== $slug);
    uasort($others, fn($a, $b) => (int)($b['tool'] === $p['tool'] && $p['tool'] !== '') <=> (int)($a['tool'] === $p['tool'] && $p['tool'] !== ''));
    $related = array_slice($others, 0, 4);
    render('blog/post', ['title' => $p['title'], 'desc' => $p['description'], 'p' => $p, 'html' => $html, 'toc' => $toc, 'related' => $related, 'img' => $img,
        'ogImage' => $img ? url(strtok(blog_img_file($p['slug'] . '.jpg') ?? $img['src'], '?')) : null, 'ogImageAlt' => $img['alt'] ?? null,
        'canonical' => url('/blog/' . $slug), 'ogType' => 'article', 'jsonld' => [
            ['@context' => 'https://schema.org', '@type' => 'BlogPosting', 'headline' => $p['title'], 'description' => $p['description'],
             'datePublished' => $p['date'], 'dateModified' => $p['updated'] ?: $p['date'], 'mainEntityOfPage' => url('/blog/' . $slug),
             'image' => $img ? ['@type' => 'ImageObject', 'url' => url(strtok($img['src'], '?')), 'width' => 1200, 'height' => 630, 'caption' => $img['alt']] : url('/assets/img/og.png'), 'inLanguage' => 'en', 'wordCount' => str_word_count(md_plain($p['body'])),
             'author' => ['@type' => 'Person', 'name' => 'Md Bashir Hasan Saikat', 'url' => url('/about')],
             'publisher' => ['@type' => 'Organization', 'name' => 'Agints', 'logo' => ['@type' => 'ImageObject', 'url' => url('/assets/img/icon-512.png')]]],
            ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => [
                ['@type' => 'ListItem', 'position' => 1, 'name' => 'Agints', 'item' => url('/')],
                ['@type' => 'ListItem', 'position' => 2, 'name' => 'Blog', 'item' => url('/blog')],
                ['@type' => 'ListItem', 'position' => 3, 'name' => $p['title'], 'item' => url('/blog/' . $slug)]]],
        ] + (($faq = md_faq($p['body'])) ? [2 => ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faq]] : [])]);
}
function blog_feed(): void
{
    header('Content-Type: application/rss+xml; charset=utf-8');
    echo '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Agints blog</title><link>' . e(url('/blog')) . '</link><description>Guides to handling documents and photos privately.</description><language>en</language>';
    foreach (array_slice(blog_posts(), 0, 30) as $p)
        echo '<item><title>' . e($p['title']) . '</title><link>' . e(url('/blog/' . $p['slug'])) . '</link><guid>' . e(url('/blog/' . $p['slug'])) . '</guid><pubDate>' . gmdate('D, d M Y 08:00:00 \G\M\T', strtotime($p['date'])) . '</pubDate><description>' . e($p['description']) . '</description></item>';
    echo '</channel></rss>';
}

/* ---------- Search engines and AI assistants ---------- */
function tool_faq(string $slug): array
{
    [$name, , , , $blurb] = tools()[$slug];
    $special = [
        'sign-pdf' => [['Is a signature added here legally valid?', 'For most everyday forms a drawn electronic signature is accepted. Some official, notarial or banking documents need a certified digital signature or ink; follow the instructions on the form.']],
        'compress-pdf' => [['Will the text stay selectable?', 'To reach a size limit, pages are saved as sharp images, so text can\'t be selected. Choose "Keep text selectable" for lighter compression that keeps text.']],
        'redact-pdf' => [['Is the hidden text really removed?', 'Yes. Pages with redactions are rebuilt so the covered text no longer exists in the file, and the result is checked for leftover text. Pages without redactions are unchanged.']],
        'ocr' => [['Which languages are supported?', 'English, Spanish, French, German, Portuguese, Italian, Indonesian, Turkish, Russian, Arabic, Hindi and Chinese (simplified), plus English mixed with Spanish or French.']],
        'heic-to-jpg' => [['Does converting keep the photo location?', 'No. The converted JPG or PNG does not include the hidden location data of the original photo.']],
        'qr-code' => [['Will my QR code ever stop working?', 'No. These are static QR codes: your link or details are stored in the code itself, with no redirect through our servers, so there is nothing to expire.']],
        'pdf-to-word' => [['How close to the original will the Word file look?', 'Text, headings, bold, italics, lists and page breaks are kept. Tables, columns and text boxes come out as plain paragraphs, and pictures on text pages are not copied, so complex layouts need some tidying.'],
            ['Can it convert a scanned PDF?', 'Yes. Pages with no text inside can be read with OCR in 12 languages, or kept as pictures in the Word file.']],
        'pdf-to-jpg' => [['What quality should I choose?', '150 DPI is sharp on screens and in slides. Choose 300 DPI for printing. Higher quality means bigger files.']],
        'jpg-to-pdf' => [['Can I change the order of the photos?', 'Yes. Use the arrows next to each photo before making the PDF. Each photo goes on its own page.']],
        'compress-image' => [['How small can a photo get?', 'Set a limit like 100 KB and it lowers the quality, then the size in pixels if needed, until the photo fits. Very small limits make photos blurry.']],
        'resize-image' => [['Will resizing stretch my photo?', 'No. With "Keep the shape" on, the photo fits inside your size. Turn it off to crop the edges so it fills the exact size instead.']],
        'fill-pdf-form' => [['Where is my profile saved?', 'Only in this browser on this device. It is never sent to Agints. Delete it any time from the profile section.'],
            ['What if the PDF has no fillable boxes?', 'Then use Sign PDF, which lets you type text anywhere on any PDF.']],
        'beam' => [['Do my files go through your server?', 'No. Our server only helps the two devices find each other for a few minutes. The files go directly between the devices over an encrypted WebRTC connection.'],
            ['Is there a size limit?', 'No fixed limit. Very large files need enough free memory on the receiving device, and both pages must stay open until the transfer finishes.'],
            ['How fast is it?', 'As fast as the network between the two devices allows. On the same Wi-Fi it is usually tens of megabytes per second; over the internet it is limited by the sender\'s upload speed. The live speed, amount sent and time left are shown while files move, and the page says whether the devices are connected on the same network, over the internet or through a relay.'],
            ['Why does it sometimes not connect?', 'Some mobile and office networks block direct connections between devices. Putting both devices on the same Wi-Fi almost always works.']],
        'protect-pdf' => [['How strong is the protection?', 'PDFs are encrypted with 256-bit AES, the strongest standard PDF encryption. A long password matters most.'],
            ['Can you recover a password I forget?', 'No. The password never leaves your device, so nobody, including us, can recover it.']],
        'unlock-pdf' => [['Can it unlock a PDF without the password?', 'No. You must type the PDF\'s real password. The tool does not guess or crack passwords; it saves a copy without the password once the correct one is entered.']],
        'scanner' => [['Does it find the page edges by itself?', 'It tries to: it looks for the bright sheet of paper in the photo. If the corners are not quite right, drag them into place before adding the page.'],
            ['Which look should I choose?', 'Black and white makes the smallest, sharpest files for text. Enhanced colour is best for receipts, stamps and forms with colour.']],
        'page-numbers' => [['Can I skip the cover page?', 'Yes. Tick "Don\'t number the first page" and numbering starts on page two.']],
        'signature-from-photo' => [['Is a photo of my signature safe to keep?', 'It stays on your device. If you choose "Use it to sign a PDF", it is remembered only in this browser until you clear it in the signing tool.']],
        'hidden-data' => [['What kind of hidden data is there?', 'PDFs can hold the author name and the app used; photos can hold the GPS location and phone model; Word, Excel and PowerPoint files can hold your name, company, editing time, comments, tracked changes and hidden sheets.'],
            ['Is my original changed?', 'No. You get a clean copy; the original file stays as it was.']],
        'magnifier' => [['Is the camera picture recorded?', 'No. The camera view is shown only on your screen and is never recorded or sent anywhere.']],
    ];
    if ($slug === 'beam') return array_merge([
        ["Is Beam free?", 'Yes. Sending and receiving is free; saving a received file counts as one of the ' . free_limit() . ' free daily tasks. Pro removes the limit.'],
        ['Does it work offline?', 'No. Both devices need an internet connection to find each other. After that, files go directly between them.'],
    ], $special[$slug]);
    return array_merge([
        ["Is $name free?", 'Yes. Everyone can use it free for ' . free_limit() . ' tasks a day without an account. Pro removes the limit.'],
        ['Is my file uploaded to a server?', "No. $name runs entirely in your browser. Your file is read and changed on your own device and saved straight back to it."],
        ['Does it work on a phone?', 'Yes, on iPhone, Android, tablets and computers, in any modern browser. You can also install Agints as an app.'],
        ['Does it work offline?', 'Yes. After you have opened the tool once, it keeps working without an internet connection.'],
    ], $special[$slug] ?? []);
}

function robots_txt(): void
{
    header('Content-Type: text/plain; charset=utf-8');
    echo "# Search engines and AI assistants are welcome to read the public pages.\nUser-agent: *\nAllow: /\n";
    foreach (['/admin', '/account', '/api/', '/setup', '/checkout', '/webhooks/', '/embed/', '/login', '/signup', '/forgot', '/reset/', '/verify/', '/demo'] as $p) echo "Disallow: $p\n";
    echo "\nSitemap: " . url('/sitemap.xml') . "\n";
}
function sitemap_xml(): void
{
    header('Content-Type: application/xml; charset=utf-8');
    $mod = gmdate('Y-m-d', (int)@filemtime(APP . '/tools.php') ?: time());
    echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">';
    $urls = [['/', $mod, '1.0']];
    foreach (array_keys(tools()) as $s) $urls[] = [tool_url($s), $mod, '0.9'];
    $urls[] = ['/blog', $mod, '0.8'];
    foreach (blog_posts() as $p) $urls[] = ['/blog/' . $p['slug'], $p['updated'] ?: $p['date'], '0.7'];
    foreach (['/chat', '/chat/rooms', '/rates', '/games', '/extension', '/accessibility', '/changelog', '/lab', '/refund', '/pricing', '/about', '/stats', '/privacy', '/terms'] as $p) $urls[] = [$p, $mod, '0.5'];
    foreach (array_keys(lab_items()) as $ls) $urls[] = ['/lab/' . $ls, $mod, '0.5'];
    foreach ($urls as [$u, $d, $pr]) echo '<url><loc>' . e(url($u)) . '</loc><lastmod>' . e($d) . '</lastmod><priority>' . $pr . '</priority></url>';
    // The tool kit, in every language, each page listing its translations.
    $kmod = gmdate('Y-m-d', (int)@filemtime(APP . '/kit.php') ?: time());
    $kpaths = array_merge(['/tools'], array_map(fn($c) => '/tools/c/' . $c, array_keys(array_filter(kit_by_cat()))), array_map(fn($k) => '/tools/' . $k, array_keys(kit_tools())));
    foreach ($kpaths as $kp) {
        if (isset(KIT_SAME_AS[substr($kp, 7)])) continue; // listed under its main tool
        $sl = search_langs($kp);
        $alt = ''; foreach ($sl as $l) $alt .= '<xhtml:link rel="alternate" hreflang="' . $l . '" href="' . e(url(lang_url($l, $kp))) . '"/>';
        foreach ($sl as $l) echo '<url><loc>' . e(url(lang_url($l, $kp))) . '</loc><lastmod>' . $kmod . '</lastmod><priority>' . ($kp === '/tools' ? '0.8' : '0.6') . '</priority>' . $alt . '</url>';
    }
    echo '</urlset>';
}
// llms.txt: a plain summary for AI assistants (https://llmstxt.org)
function llms_txt(): void
{
    header('Content-Type: text/plain; charset=utf-8');
    echo "# Agints\n\n> Agints (agints.tech) is a set of " . tool_total() . " free everyday tools for documents and photos that run entirely in the web browser. Files are never uploaded to a server. No account is needed for the free plan (" . free_limit() . " tasks a day); Pro is unlimited.\n\n";
    echo "Agints works on phones and computers, can be installed as an app, works offline after the first visit, and is open source (https://github.com/bashir-hasan/agints). It was built by Md Bashir Hasan Saikat.\n\n## Tools\n\n";
    foreach (tools() as $s => $t) echo '- [' . $t[0] . '](' . url(tool_url($s)) . '): ' . $t[4] . "\n";
    echo "\n## Guides\n\n";
    foreach (blog_posts() as $p) echo '- [' . $p['title'] . '](' . url('/blog/' . $p['slug']) . '): ' . $p['description'] . "\n";
    echo "\n## About\n\n- [Pricing](" . url('/pricing') . "): Free " . free_limit() . " tasks a day; Pro " . cfg('price_pro', '$4') . "/month unlimited; Business " . cfg('price_business', '$19') . "/month adds embedding on the customer's websites.\n- [Privacy](" . url('/privacy') . "): files never leave the device; only anonymous counts are kept.\n- [About](" . url('/about') . ")\n- [Usage numbers](" . url('/stats') . ")\n- [Full text for AI assistants](" . url('/llms-full.txt') . ")\n";
}
function llms_full_txt(): void
{
    header('Content-Type: text/plain; charset=utf-8');
    echo "# Agints: full reference\n\n";
    foreach (tools() as $s => $t) {
        echo "## {$t[0]}\n\nURL: " . url(tool_url($s)) . "\nCategory: {$t[1]}\n\n{$t[4]}\n\n";
        foreach (tool_faq($s) as [$q, $a]) echo "Q: $q\nA: $a\n\n";
    }
    foreach (blog_posts() as $p) echo "## {$p['title']}\n\nURL: " . url('/blog/' . $p['slug']) . "\n\n" . trim($p['body']) . "\n\n";
}

/* What's new: the CHANGELOG, as a public page. */
function page_changelog(): void
{
    $md = (string)@file_get_contents(ROOT . '/CHANGELOG.md');
    $md = preg_replace('/^# Changelog\s*/', '', $md);
    $md = preg_replace('/^## (\d+\.\d+\.\d+) \(([^)]+)\)/m', '## Version $1 · $2', $md);
    [$html] = md_render($md);
    render('changelog', ['title' => "What's new", 'desc' => 'Every change to Agints, newest first.', 'html' => $html]);
}
