<?php
// The tool list. One place drives the homepage grid, routes, sitemap, service worker and the app manifest shortcuts.
// Every tool runs in the browser. The server only sends the page.

function tools(): array
{
    // slug => [name, industry, icon, tint (1-6), one-line promise, button text, scripts]
    // scripts: list of [path, isModule]. Vendor libraries live in /assets/vendor with their licences.
    static $t = null;
    if ($t !== null) return $t;
    $t = [
        'sign-pdf' => ['Sign & fill a PDF', 'Government & documents', '✍️', 1,
            'Type into any PDF form, add your signature and the date, then download it. The PDF never leaves your device.',
            'Sign a PDF', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/sign.js', true]]],
        'compress-pdf' => ['Compress PDF', 'Online forms & uploads', '🗜️', 4,
            'Shrink a PDF under 500 KB, 1 MB, 2 MB or 5 MB so visa, job and government portals accept it. Nothing uploaded.',
            'Shrink a PDF', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/compress-pdf.js', true]]],
        'organize-pdf' => ['Organize PDF pages', 'Office & admin', '📑', 5,
            'Reorder, rotate, delete, combine and split PDF pages, or pull out just the pages you need. Nothing uploaded.',
            'Organize pages', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/organize-pdf.js', true]]],
        'redact-pdf' => ['Redact PDF', 'Legal & privacy', '⬛', 6,
            'Black out account numbers, addresses or names so they are truly removed, not just covered. Find-and-redact included.',
            'Redact a PDF', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/redact-pdf.js', true]]],
        'pdf-to-word' => ['PDF to Word', 'Office & admin', '📝', 4,
            'Turn a PDF into an editable Word file with headings, bold and lists kept. Scanned pages can be read with OCR. Nothing uploaded.',
            'Convert to Word', [['/assets/vendor/tesseract/tesseract.min.js', false], ['/assets/js/pdf-to-word.js', true]]],
        'pdf-to-jpg' => ['PDF to JPG', 'Media & photos', '🖼️', 1,
            'Save PDF pages as sharp JPG or PNG images, all of them or just the pages you pick. Nothing uploaded.',
            'Convert pages', [['/assets/js/pdf-to-jpg.js', true]]],
        'jpg-to-pdf' => ['JPG to PDF', 'Travel & visas', '📎', 3,
            'Turn photos of receipts, IDs or homework into one tidy PDF, in the order you choose, on A4 or Letter. Nothing uploaded.',
            'Make a PDF', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/jpg-to-pdf.js', true]]],
        'compress-image' => ['Compress image', 'Online forms & uploads', '🗜️', 2,
            'Make JPG, PNG and WebP photos smaller, or get them under a size limit like 200 KB, in bulk. Nothing uploaded.',
            'Compress photos', [['/assets/js/images.js', true]]],
        'resize-image' => ['Resize image', 'Media & photos', '📐', 6,
            'Resize photos by pixels or percentage, or to Instagram, YouTube and profile sizes, one or many at once. Nothing uploaded.',
            'Resize photos', [['/assets/js/images.js', true]]],
        'fill-pdf-form' => ['Fill PDF forms', 'Government & documents', '🗂️', 4,
            'Fill in fillable PDF forms like a web form, with your name and address filled from a profile kept only in your browser.',
            'Fill a form', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/fill-form.js', true]]],
        'beam' => ['Beam: send files to any device', 'Sharing', '📡', 4,
            'Send photos, videos and documents from phone to laptop or to a friend, directly and encrypted. No cloud, no account.',
            'Send files', [['/assets/vendor/qrcode/qrcode.js', false], ['/assets/js/beam.js', true]]],
        'protect-pdf' => ['Protect PDF', 'Legal & privacy', '🔒', 5,
            'Put a password on PDFs with 256-bit AES before you email them, and block printing or copying if you like. Nothing uploaded.',
            'Add a password', [['/assets/vendor/qpdf/qpdf.js', false], ['/assets/js/pdf-lock.js', true]]],
        'unlock-pdf' => ['Unlock PDF', 'Banking', '🔓', 3,
            'Remove the password from your own PDF, like a bank statement or payslip, once you type it. Nothing uploaded.',
            'Unlock a PDF', [['/assets/vendor/qpdf/qpdf.js', false], ['/assets/js/pdf-lock.js', true]]],
        'scanner' => ['Document scanner', 'Office & admin', '📷', 3,
            'Photograph letters, receipts and forms. Pages are found, straightened, cleaned and saved as one PDF. Nothing uploaded.',
            'Scan a document', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/scanner.js', true]]],
        'page-numbers' => ['Page numbers & watermark', 'Office & admin', '#️⃣', 2,
            'Number the pages of a PDF and stamp DRAFT or CONFIDENTIAL across them, in seconds. Nothing uploaded.',
            'Add numbers', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/stamp-pdf.js', true]]],
        'signature-from-photo' => ['Signature from a photo', 'Government & documents', '🖋️', 1,
            'Photograph your signature on paper and get a clean, see-through PNG, ready to sign PDFs. Nothing uploaded.',
            'Clean my signature', [['/assets/js/signature-photo.js', true]]],
        'hidden-data' => ['Hidden data checker', 'Legal & privacy', '🕵️', 6,
            'See the names, company, location, comments and tracked changes hidden in PDFs, photos and Office files, then remove them.',
            'Check a file', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/vendor/exifr/exifr.min.js', false], ['/assets/js/hidden-data.js', true]]],
        'resume' => ['CV & resume builder', 'Jobs', '💼', 3,
            'Make a clean, ATS-friendly CV and download a real PDF. No email, no paywall, nothing uploaded.',
            'Build my CV', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/resume.js', false]]],
        'photo-privacy' => ['Photo privacy cleaner', 'Security', '🛡️', 2,
            'See the hidden GPS location, date and phone model in your photos, remove them, and pixelate faces or number plates.',
            'Clean my photos', [['/assets/vendor/exifr/exifr.min.js', false], ['/assets/js/photo-privacy.js', false]]],
        'read-aloud' => ['Read aloud', 'Education', '🔊', 5,
            'Open a PDF or paste text and hear it read out, with each sentence highlighted. Great for study, dyslexia and tired eyes.',
            'Listen to a document', [['/assets/js/read-aloud.js', true]]],
        'invoice' => ['Invoice & receipt maker', 'Small business & finance', '🧾', 6,
            'Make invoices, receipts and quotes with your logo, tax and any currency. Details are remembered on your device.',
            'Make an invoice', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/invoice.js', false]]],
        'heic-to-jpg' => ['HEIC to JPG', 'Media & photos', '🖼️', 5,
            'Convert iPhone HEIC photos to JPG or PNG in bulk, so websites and Windows PCs accept them. Nothing uploaded.',
            'Convert photos', [['/assets/js/heic.js', true]]],
        'ocr' => ['Image to text (OCR)', 'Work & office', '🔎', 1,
            'Copy text out of photos, screenshots and scanned PDFs in 12 languages. Read on your device, never uploaded.',
            'Get the text', [['/assets/vendor/tesseract/tesseract.min.js', false], ['/assets/js/ocr.js', true]]],
        'qr-code' => ['QR codes that never expire', 'Shops & small business', '🔳', 4,
            'Make QR codes for links, Wi-Fi, contact cards and WhatsApp that work for ever. No redirect, no tracking, no trial.',
            'Make a QR code', [['/assets/vendor/qrcode/qrcode.js', false], ['/assets/js/qr.js', false]]],
        'magnifier' => ['Magnifier & large print', 'Health & accessibility', '🔍', 2,
            'Use your camera to zoom into small print with high contrast, or turn a label into large text and hear it read out.',
            'Open the magnifier', [['/assets/vendor/tesseract/tesseract.min.js', false], ['/assets/js/magnifier.js', false]]],
        'files' => ['Private file tools', 'Travel & visas', '📄', 4,
            'Merge PDFs, photos to PDF, shrink a photo under a size limit, and passport or visa photos in official sizes.',
            'Open file tools', [['/assets/vendor/pdf-lib.min.js', false], ['/assets/js/files.js', false]]],
        'remove-background' => ['Remove background', 'Media & photos', '✂️', 3,
            'Cut out a person automatically, or tap any object to keep it. Transparent PNG, white or any colour. Nothing uploaded.',
            'Remove a background', [['/assets/js/remove-bg.js', true]]],
        'passport-photo' => ['Passport & visa photo', 'Travel & visas', '🪪', 2,
            'Finds your face, crops to the official size, whitens the background, and makes a 4×6 print sheet. Nothing uploaded.',
            'Make a passport photo', [['/assets/js/passport-photo.js', true]]],
        'image-converter' => ['Image converter', 'Media & photos', '🔄', 5,
            'WebP, PNG, AVIF, GIF, BMP or SVG to JPG, PNG or WebP, one or a whole batch. Nothing uploaded.',
            'Convert images', [['/assets/js/image-converter.js', false]]],
        'subscriptions' => ['Subscription finder', 'Banking', '🔁', 2,
            'Drop in a bank statement. It finds repeating charges and what they cost you a year, inside your browser.',
            'Find subscriptions', [['/assets/js/subs.js', false]]],
    ];
    return $t;
}

function tool_url(string $slug): string { return '/' . $slug; }

// Line icons (24x24 stroke paths) and filter groups for the redesigned grid.
function tool_meta(string $slug): array
{
    $m = [
        'sign-pdf' => ['pdf', 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4'],
        'compress-pdf' => ['pdf', 'M8 3v6H2M16 3v6h6M8 21v-6H2M16 21v-6h6'],
        'organize-pdf' => ['pdf', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
        'redact-pdf' => ['pdf', 'M4 6h16M4 12h10M4 18h16M15 10h5v4h-5z'],
        'resume' => ['work', 'M6 3h9l3 3v15H6zM9 10h6M9 14h6M9 18h4'],
        'fill-pdf-form' => ['pdf', 'M6 3h9l3 3v15H6zM9 9h6M9 13h3M9 17h6M15 12l3 3'],
        'beam' => ['photos', 'M5 12a7 7 0 0 1 14 0M8 12a4 4 0 0 1 8 0M12 12v9M9 21h6'],
        'protect-pdf' => ['pdf', 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4M12 15v2'],
        'unlock-pdf' => ['pdf', 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2M12 15v2'],
        'scanner' => ['work', 'M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M4 12h16'],
        'page-numbers' => ['pdf', 'M6 3h9l3 3v15H6zM10 9l-1 8M14 9l-1 8M8.5 11.5h7M8 14.5h7'],
        'signature-from-photo' => ['work', 'M3 17c3-6 5-6 6-2s3 4 5-1 4-3 7 0M3 21h18'],
        'hidden-data' => ['access', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
        'pdf-to-word' => ['pdf', 'M6 3h9l3 3v15H6zM8 10l1.5 6L12 11l2.5 5L16 10'],
        'pdf-to-jpg' => ['pdf', 'M6 3h9l3 3v6M6 3v18h6M14 15h7v6h-7zM14 19l2-2 2 2 3-3'],
        'jpg-to-pdf' => ['pdf', 'M3 4h8v7H3zM3 9l3-2 2 2 3-3M13 8h5l3 3v10h-8z'],
        'compress-image' => ['photos', 'M4 5h16v14H4zM9 9l-3 3 3 3M15 9l3 3-3 3'],
        'resize-image' => ['photos', 'M4 4h7v7H4zM13 13h7v7h-7zM11 4h9v9M4 11v9h9'],
        'photo-privacy' => ['photos', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'],
        'read-aloud' => ['access', 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6'],
        'invoice' => ['work', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],
        'heic-to-jpg' => ['photos', 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4'],
        'ocr' => ['work', 'M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3M8 10h8M8 14h5'],
        'qr-code' => ['work', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z'],
        'magnifier' => ['access', 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5'],
        'files' => ['pdf', 'M4 6h6l2 2h8v11H4z'],
        'remove-background' => ['photos', 'M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8.1 7.9 20 20M8.1 16.1 20 4'],
        'passport-photo' => ['photos', 'M4 4h16v16H4zM12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM7 19c1-3 9-3 10 0'],
        'image-converter' => ['photos', 'M4 7h13l-3-3M20 17H7l3 3'],
        'subscriptions' => ['work', 'M4 12a8 8 0 0 1 14-5M20 12a8 8 0 0 1-14 5M18 3v4h-4M6 21v-4h4'],
    ];
    return $m[$slug] ?? ['work', 'M5 5h14v14H5z'];
}
function tool_groups(): array { return ['pdf' => 'PDF', 'photos' => 'Photos & video', 'work' => 'Work & money', 'access' => 'Accessibility']; }
function tool_icon(string $slug, int $size = 24): string
{
    return '<svg width="' . $size . '" height="' . $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' . e(tool_meta($slug)[1]) . '"/></svg>';
}

function page_tool(string $slug): void
{
    $all = tools();
    if (!isset($all[$slug])) abort(404);
    [$name, $industry, $icon, , $blurb, , $scripts] = $all[$slug];
    $GLOBALS['__tool'] = '/' . $slug;
    stat_hit($slug);
    render('tools/' . $slug, ['title' => $name, 'seoTitle' => lang() === 'en' ? (tool_guide($slug)[0] ?? null) : null, 'desc' => $blurb, 'industry' => $industry, 'icon' => $icon, 'slug' => $slug, 'scripts' => $scripts]);
}

/* A finished task: the browser sends only the tool's name. */
function api_used(): void
{
    $d = json_decode((string)file_get_contents('php://input', false, null, 0, 200), true);
    $slug = is_array($d) ? (string)($d['t'] ?? '') : '';
    if (isset(tools()[$slug]) || kit_valid($slug)) {
        stat_hit('d:' . $slug);
        // From an embed: count it for the website owner's embed analytics, not against any visitor's quota.
        if (!empty($d['k']) && ($o = embed_owner((string)$d['k']))) embed_stat((int)$o['id'], 'task:' . $slug);
        elseif (isset(tools()[$slug])) count_user_task(); // the small kit tools are unlimited for everyone
    }
    http_response_code(204);
}

/* Public usage numbers: evidence of real use, with nothing personal in them. */
function usage(): array
{
    $u = ['opens' => [], 'done' => [], 'opens30' => 0, 'done30' => 0, 'since' => null];
    if (!db_on()) return $u;
    try {
        foreach (all('SELECT agent, SUM(n) n, SUM(CASE WHEN day >= UTC_DATE() - INTERVAL 30 DAY THEN n ELSE 0 END) n30 FROM stats GROUP BY agent') as $r) {
            $done = str_starts_with($r['agent'], 'd:'); $slug = $done ? substr($r['agent'], 2) : $r['agent'];
            if (!isset(tools()[$slug])) continue;
            $u[$done ? 'done' : 'opens'][$slug] = (int)$r['n'];
            $u[$done ? 'done30' : 'opens30'] += (int)$r['n30'];
        }
        $u['since'] = val('SELECT MIN(day) FROM stats');
    } catch (Throwable $e) {}
    return $u;
}
function page_stats(): void { render('stats', ['title' => 'Usage', 'desc' => 'Live, anonymous usage numbers for every Agints tool.', 'u' => usage()]); }

/* Admin: anonymous page counts, for the owner only. */
function page_setup(): void
{
    $key = (string)cfg('admin_key', '');
    if ($key === '' || !hash_equals($key, (string)input('key'))) abort(404);
    $stats = db_on() ? all('SELECT agent, SUM(n) n FROM stats WHERE day >= UTC_DATE() - INTERVAL 30 DAY GROUP BY agent ORDER BY n DESC') : [];
    $total = db_on() ? (int)val('SELECT COALESCE(SUM(n),0) FROM stats') : 0;
    render('setup', ['title' => 'Setup', 'stats' => $stats, 'total' => $total, 'robots' => 'noindex']);
}

/* Service worker, generated so its offline list always matches the tool list. */
function service_worker(): void
{
    header('Content-Type: text/javascript; charset=utf-8');
    header('Cache-Control: no-cache');
    $shell = ['/', '/privacy', '/about', '/assets/css/app.css?v=' . asset_v(), '/assets/js/app.js?v=' . asset_v(), '/assets/js/boot.js?v=' . asset_v(), '/assets/img/logo.svg', '/assets/img/icon-192.png', '/favicon.svg', '/games', '/assets/js/games/main.js?v=' . asset_v(), '/assets/js/games/brick.js?v=' . asset_v(), '/assets/js/games/shooter.js?v=' . asset_v(), '/assets/js/games/runner.js?v=' . asset_v(), '/assets/js/games/sokoban.js?v=' . asset_v(), '/assets/js/games/unblock.js?v=' . asset_v(), '/assets/js/games/pipes.js?v=' . asset_v(), '/assets/js/games/match3.js?v=' . asset_v(), '/assets/js/games/stacker.js?v=' . asset_v(), '/assets/js/games/snake.js?v=' . asset_v(), '/assets/js/games/mines.js?v=' . asset_v(), '/assets/js/games/chase.js?v=' . asset_v(), '/assets/js/games/wordsearch.js?v=' . asset_v(), '/assets/js/games/sudoku.js?v=' . asset_v(), '/assets/js/games/nonogram.js?v=' . asset_v(), '/assets/js/games/simon.js?v=' . asset_v(), '/assets/js/games/three-kit.js?v=' . asset_v(), '/assets/vendor/three/three.module.min.js', '/assets/vendor/three/three.core.min.js', '/assets/vendor/three/addons/RoomEnvironment.js', '/assets/vendor/three/addons/EffectComposer.js', '/assets/vendor/three/addons/RenderPass.js', '/assets/vendor/three/addons/UnrealBloomPass.js', '/assets/vendor/three/addons/OutputPass.js', '/assets/vendor/three/addons/ShaderPass.js', '/assets/vendor/three/addons/MaskPass.js', '/assets/vendor/three/addons/Pass.js', '/assets/vendor/three/addons/CopyShader.js', '/assets/vendor/three/addons/LuminosityHighPassShader.js', '/assets/vendor/three/addons/OutputShader.js'];
    foreach (tools() as $slug => $t) {
        $shell[] = tool_url($slug);
        foreach ($t[6] as [$src]) $shell[] = $src . (str_starts_with($src, '/assets/js/') ? '?v=' . asset_v() : '');
    }
    $shell = array_values(array_unique($shell));
    $v = 'agints-' . asset_v() . '-' . substr(md5(implode('|', $shell)), 0, 6);
    echo "// Agints service worker: every tool works offline after its first visit. Large models are cached the first time they are used.\n";
    echo 'const V = ' . json_encode($v) . ";\nconst SHELL = " . json_encode($shell, JSON_UNESCAPED_SLASHES) . ";\n";
    readfile(APP . '/sw-body.js');
}

// Retired tool pages send visitors (and search engines) to the homepage.
function page_moved_home(): void { header('Location: /', true, 301); exit; }
