<?php
$f = flash(); $desc = $desc ?? 'Free everyday tools that never upload your files: sign, compress and redact PDFs, make a CV or invoice, clean photo location data, convert HEIC and more. Everything runs on your device.';
$reqPath = '/' . trim((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
$canonical = $canonical ?? url($reqPath === '/' ? '/' : $reqPath);
$isTool = $__tool !== null; if ($isTool) $slug = $__tool;
$ld = $jsonld ?? [];
if ($reqPath === '/') {
    $ld[] = ['@context' => 'https://schema.org', '@type' => 'Organization', 'name' => 'Agints', 'url' => url('/'), 'logo' => url('/assets/img/icon-512.png'), 'email' => 'hello@agints.tech', 'founder' => ['@type' => 'Person', 'name' => 'Md Bashir Hasan Saikat'], 'sameAs' => ['https://github.com/bashir-hasan/agints']];
    $ld[] = ['@context' => 'https://schema.org', '@type' => 'WebSite', 'name' => 'Agints', 'url' => url('/'), 'description' => $desc, 'inLanguage' => 'en'];
}
if ($isTool) {
    $ld[] = ['@context' => 'https://schema.org', '@type' => 'WebApplication', 'name' => $title, 'url' => $canonical, 'description' => $desc, 'applicationCategory' => 'UtilitiesApplication', 'operatingSystem' => 'Any (web browser)', 'browserRequirements' => 'Requires a modern browser with JavaScript', 'isAccessibleForFree' => true,
        'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'USD'], 'publisher' => ['@type' => 'Organization', 'name' => 'Agints', 'url' => url('/')]];
    $ld[] = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array_map(fn($qa) => ['@type' => 'Question', 'name' => $qa[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $qa[1]]], tool_faq($slug))];
    $ld[] = ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => [['@type' => 'ListItem', 'position' => 1, 'name' => 'Agints', 'item' => url('/')], ['@type' => 'ListItem', 'position' => 2, 'name' => $title, 'item' => $canonical]]];
}
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($title ? $title . ' · Agints' : 'Agints: free PDF, photo and video tools that never upload your files') ?></title>
<meta name="description" content="<?= e($desc) ?>">
<?php if (!empty($robots)): ?><meta name="robots" content="<?= e($robots) ?>"><?php endif; ?>
<meta name="theme-color" content="#16151d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Agints">
<link rel="canonical" href="<?= e($canonical) ?>">
<link rel="alternate" type="application/rss+xml" title="Agints blog" href="/blog/feed.xml">
<meta property="og:site_name" content="Agints">
<meta property="og:type" content="<?= e($ogType ?? 'website') ?>">
<meta property="og:url" content="<?= e($canonical) ?>">
<meta property="og:title" content="<?= e($title ?? 'Agints: everyday tools that never upload your files') ?>">
<meta property="og:description" content="<?= e($desc) ?>">
<meta property="og:image" content="<?= e(url('/assets/img/og.png')) ?>">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($title ?? 'Agints: everyday tools that never upload your files') ?>">
<meta name="twitter:description" content="<?= e($desc) ?>">
<meta name="twitter:image" content="<?= e(url('/assets/img/og.png')) ?>">
<?php foreach ($ld as $block): ?><script type="application/ld+json"><?= json_encode($block, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<?php endforeach; ?>
<link rel="stylesheet" href="/assets/css/app.css?v=<?= APP_VERSION ?>">
<script src="/assets/js/app.js?v=<?= APP_VERSION ?>" defer></script>
<?php foreach (($scripts ?? []) as [$src, $module]): $src .= str_starts_with($src, '/assets/js/') ? '?v=' . APP_VERSION : ''; ?>
<?php if ($module): ?><script type="module" src="<?= e($src) ?>"></script><?php else: ?><script src="<?= e($src) ?>" defer></script><?php endif; ?>
<?php endforeach; ?>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/assets/img/logo.svg" alt="" width="32" height="32">agints</a>
  <nav class="nav">
    <a href="/#tools" class="hide-sm">Tools</a>
    <a href="/about" class="hide-sm">About</a>
    <?php if (demo_on() && empty($me0 = (accounts_on() ? current_user() : null))): ?><a href="/demo" class="navdemo">Demo</a><?php endif; ?>
    <a href="/blog" class="hide-sm">Blog</a>
    <a href="/pricing" class="hide-sm">Pricing</a>
    <?php if (accounts_on()): $me = current_user(); ?>
      <?php if ($me): ?><?php if ($me['role'] === 'admin'): ?><a href="/admin" class="hide-sm">Admin</a><?php endif; ?><a href="/account" class="btn sm ghost">Account</a>
      <?php else: ?><a href="/login" class="hide-sm">Log in</a><a href="/signup" class="btn sm ghost">Sign up</a><?php endif; ?>
    <?php endif; ?>
    <a href="#" class="btn sm coral" data-install hidden>Install app</a>
  </nav>
</div></header>
<main>
<?php if (accounts_on() && ($dm = current_user()) && !empty($dm['demo'])): ?><div class="demobar">Demo account · changes are disabled · <a href="/demo">switch demo</a> · <form method="post" action="/logout" style="display:inline"><?= csrf_field() ?><button class="btn link small" type="submit">leave demo</button></form></div><?php endif; ?>
<?php if ($f): ?><div class="wrap narrow" style="padding-top:18px"><div class="flash" role="status"><?= e($f) ?></div></div><?php endif; ?>
<?= $content ?>
<?php if ($isTool) require APP . '/views/tools/_faq.php'; ?>
</main>
<footer><div class="wrap">
  <div><strong>Agints</strong> · Everyday tools that never upload your files · No sign-up, no ads.</div>
  <div><a href="/about">About</a><a href="/blog">Blog</a><a href="/pricing">Pricing</a><?php if (demo_on()): ?><a href="/demo">Demo</a><?php endif; ?><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/stats">Usage</a><a href="https://github.com/bashir-hasan/agints" rel="noopener">Source code</a></div>
</div></footer>
</body>
</html>
