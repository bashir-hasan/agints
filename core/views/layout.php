<?php
$f = flash(); $desc = $desc ?? 'Free everyday tools that never upload your files: sign, compress and redact PDFs, make a CV or invoice, clean photo location data, convert HEIC and more. Everything runs on your device.';
$reqPath = '/' . trim((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
$englishOnly = preg_match('#^/(blog(/|$)|changelog)#', $GLOBALS['__path'] ?? '');
$canonical = $canonical ?? url($englishOnly ? $GLOBALS['__path'] : ($reqPath === '/' ? '/' : $reqPath));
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
<html lang="<?= e(lang()) ?>" dir="<?= e(lang_dir()) ?>" data-v="<?= e(APP_VERSION) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($title ? ($seoTitle ?? $title) . ' · Agints' : 'Agints: free PDF and photo tools that never upload your files') ?></title>
<meta name="description" content="<?= e($desc) ?>">
<?php if (!empty($robots)): ?><meta name="robots" content="<?= e($robots) ?>"><?php endif; ?>
<meta name="theme-color" content="#0f0e15">
<meta name="color-scheme" content="dark light">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Agints">
<link rel="canonical" href="<?= e($canonical) ?>">
<?php if (page_translated() && !$englishOnly && empty($noAlternates)): foreach (search_langs($GLOBALS['__path'] ?? '/') as $lc): ?><link rel="alternate" hreflang="<?= e($lc) ?>" href="<?= e(url(lang_url($lc))) ?>">
<?php endforeach; ?><link rel="alternate" hreflang="x-default" href="<?= e(url(lang_url('en'))) ?>">
<?php endif; ?>
<link rel="alternate" type="application/rss+xml" title="Agints blog" href="/blog/feed.xml">
<meta property="og:site_name" content="Agints">
<meta property="og:type" content="<?= e($ogType ?? 'website') ?>">
<meta property="og:url" content="<?= e($canonical) ?>">
<meta property="og:title" content="<?= e($seoTitle ?? $title ?? 'Agints: everyday tools that never upload your files') ?>">
<meta property="og:description" content="<?= e($desc) ?>">
<?php $ogImg = !empty($ogImage) ? $ogImage : og_url(og_for_page($title ?? null, $desc, $__tool, $GLOBALS['__path'] ?? $reqPath)); ?>
<meta property="og:image" content="<?= e($ogImg) ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="<?= e(!empty($ogImageAlt) ? $ogImageAlt : ($title ?? 'Agints')) ?>">
<?php if (!empty($ogImageAlt)): ?><meta name="twitter:image:alt" content="<?= e($ogImageAlt) ?>">
<?php endif; ?>
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($seoTitle ?? $title ?? 'Agints: everyday tools that never upload your files') ?>">
<meta name="twitter:description" content="<?= e($desc) ?>">
<meta name="twitter:image" content="<?= e($ogImg) ?>">
<?php foreach ($ld as $block): ?><script type="application/ld+json"><?= json_encode($block, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<?php endforeach; ?>
<script src="/assets/js/boot.js?v=<?= asset_v() ?>"></script>
<?php if (live_on()): ?><script src="/assets/js/live.js?v=<?= asset_v() ?>" defer></script><?php endif; ?>
<?php if (analytics_on() && ($ga = cfg('ga4_id', GA4_DEFAULT)) !== ''): ?><script src="/assets/js/analytics.js?v=<?= asset_v() ?>" data-ga="<?= e($ga) ?>" data-consent="<?= cfg('ga_consent', true) ? '1' : '0' ?>" defer></script><?php endif; ?>
<?php if (analytics_on() && ($pd = cfg('plausible_domain', '')) !== ''): ?><script src="https://plausible.io/js/script.js" data-domain="<?= e($pd) ?>" defer></script><?php endif; ?>
<?php if (($gsv = (string)cfg('gsc_verify', '730Z00RtcfkFVKwnbnW-QgBwmKj-Xk49vMtvD_FJFv0')) !== ''): ?><meta name="google-site-verification" content="<?= e($gsv) ?>">
<?php endif; ?><link rel="stylesheet" href="/assets/css/app.css?v=<?= asset_v() ?>">
<?php if (lang() !== 'en'): ?><script src="/assets/js/i18n.js?v=<?= asset_v() ?>"></script>
<?php endif; ?><script src="/assets/js/app.js?v=<?= asset_v() ?>" defer></script><script src="/assets/js/search.js?v=<?= asset_v() ?>" defer></script><script src="/assets/js/glass.js?v=<?= asset_v() ?>" defer></script><script src="/assets/js/share.js?v=<?= asset_v() ?>" defer></script><script src="/assets/js/fx.js?v=<?= asset_v() ?>" defer></script><script src="/assets/js/comments.js?v=<?= asset_v() ?>" defer></script>
<?php foreach (($scripts ?? []) as [$src, $module]): $src .= str_starts_with($src, '/assets/js/') ? '?v=' . asset_v() : ''; ?>
<?php if ($module): ?><script type="module" src="<?= e($src) ?>"></script><?php else: ?><script src="<?= e($src) ?>" defer></script><?php endif; ?>
<?php endforeach; ?>
</head>
<body<?= !empty($bodyClass) ? ' class="' . e($bodyClass) . '"' : '' ?><?= !empty($GLOBALS['__tool']) ? ' data-tool="' . e($GLOBALS['__tool']) . '"' : '' ?><?= empty($bare) ? ' data-tabbar' : '' ?>>
<a class="skip" href="#main"><?= e(t('Skip to content')) ?></a>
<?php if (empty($bare)): ?>
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="Agints home"><span class="mark" aria-hidden="true"><i></i></span>agints</a>
  <span class="safe-pill"><span class="dot" aria-hidden="true"></span> <?= e(t('Nothing uploaded')) ?></span>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Open menu" data-menu><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="hb1" d="M4 7h16"/><path class="hb2" d="M4 12h16"/><path class="hb3" d="M4 17h16"/></svg></button>
  <nav class="nav" id="nav" aria-label="Main">
    <a href="<?= e(lurl('/tools')) ?>"<?= str_starts_with($GLOBALS['__path'] ?? '', '/tools') ? ' class="on" aria-current="page"' : '' ?>><?= e(t('Tools')) ?></a>
    <a href="/games"<?= $reqPath === '/games' ? ' class="on" aria-current="page"' : '' ?>><?= e(t('Games')) ?></a>
    <a href="/lab">Lab</a>
    <a href="<?= e(lurl('/chat')) ?>" class="navchat<?= str_starts_with($GLOBALS['__path'] ?? '', '/chat') ? ' on' : '' ?>"<?= str_starts_with($GLOBALS['__path'] ?? '', '/chat') ? ' aria-current="page"' : '' ?>><span class="nc-dot" aria-hidden="true"></span><span class="nc-long">Two Strangers</span><span class="nc-short"><?= e(t('Chat')) ?></span></a>
    <a href="/blog"><?= e(t('Blog')) ?></a>
    <a href="/pricing"<?= $reqPath === '/pricing' ? ' class="on" aria-current="page"' : '' ?>><?= e(t('Pricing')) ?></a>
    <a href="/about"><?= e(t('About')) ?></a>
    <?php if (SUPPORT_URL !== '' && ($GLOBALS['__path'] ?? $reqPath) === '/'): ?><a class="navsup" href="<?= e(SUPPORT_URL) ?>" target="_blank" rel="noopener" aria-label="<?= e(t('Support Agints')) ?>" title="<?= e(t('Support Agints')) ?>"><span aria-hidden="true">☕</span><span class="ns-t"><?= e(t('Support Agints')) ?></span></a><?php endif; ?>
    <?php $me = accounts_on() ? current_user() : null; ?>
    <?php if (demo_on() && !$me): ?><a href="/demo" class="navdemo">Live demo</a><?php endif; ?>
    <?php if (accounts_on()): ?>
      <?php if ($me): ?><?php if ($me['role'] === 'admin'): ?><a href="/admin">Admin</a><?php endif; ?><a href="/account" class="btn sm ghost"><?= e(t('Account')) ?></a><form method="post" action="/logout" class="navout"><?= csrf_field() ?><button type="submit" class="navlink" title="Log out"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg> <?= e(t('Log out')) ?></button></form>
      <?php else: ?><a href="/login"><?= e(t('Log in')) ?></a><a href="/signup" class="btn sm coral"><?= e(t('Start free')) ?></a><?php endif; ?>
    <?php endif; ?>
    <div class="nav-extra">
      <button type="button" class="navlink" data-theme-toggle><?= e(t('Dark or light mode')) ?></button>
      <div class="nav-langs" translate="no" aria-label="<?= e(t('Language')) ?>"><?php foreach (langs() as $lc => [$ln]): ?><a href="<?= e(lang_url($lc, page_translated() ? null : '/tools')) ?>" hreflang="<?= e($lc) ?>" lang="<?= e($lc) ?>"<?= $lc === lang() ? ' aria-current="true"' : '' ?>><?= e($ln) ?></a><?php endforeach; ?></div>
    </div>
  </nav>
  <button class="theme-btn search-btn" type="button" data-search-open aria-label="Search tools (/)" title="Search tools (/)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button>
  <details class="langmenu"><summary class="theme-btn" aria-label="<?= e(t('Language')) ?>: <?= e(langs()[lang()][0]) ?>" title="<?= e(t('Language')) ?>"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg><span class="langcode"><?= e(strtoupper(lang())) ?></span></summary>
    <div class="langlist" translate="no"><?php $lp = page_translated() ? null : '/tools'; foreach (langs() as $lc => [$ln]): ?><a href="<?= e(lang_url($lc, $lp ?? null)) ?>" hreflang="<?= e($lc) ?>" lang="<?= e($lc) ?>"<?= $lc === lang() ? ' aria-current="true"' : '' ?>><?= e($ln) ?></a><?php endforeach; ?></div>
  </details>
  <button class="theme-btn a11y-btn" type="button" data-a11y-open aria-haspopup="dialog" aria-controls="a11y" aria-label="Accessibility options (Alt+A)" title="Accessibility options (Alt+A)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="2"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5M8.5 21l3.5-6 3.5 6"/></svg></button>
  <button class="theme-btn" type="button" data-theme-toggle aria-label="Switch between dark and light mode" title="Dark or light mode"><svg class="moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
</div></header>
<button class="totop" type="button" data-totop aria-label="<?= e(t('Back to top')) ?>" title="<?= e(t('Back to top')) ?>" tabindex="-1"><svg class="totop-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="tt-p" cx="24" cy="24" r="21" pathLength="100"/></svg><svg class="totop-arr" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
<button class="a11y-fab" type="button" data-a11y-open aria-haspopup="dialog" aria-controls="a11y" aria-label="Accessibility options (Alt+A)" title="Accessibility options (Alt+A)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="2"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5M8.5 21l3.5-6 3.5 6"/></svg></button>
<?php endif; ?>
<div class="a11y-panel" id="a11y" role="dialog" aria-modal="true" aria-labelledby="a11y-h" hidden>
  <div class="a11y-box" tabindex="-1">
    <div class="a11y-head"><h2 id="a11y-h">Accessibility</h2><button class="theme-btn" type="button" data-a11y-close aria-label="Close accessibility options">✕</button></div>
    <p class="small muted" style="margin:0 0 10px">Saved on this device. Shortcut: Alt+A. Press ? for all keyboard shortcuts.</p>
    <div class="a11y-row" role="group" aria-labelledby="a11y-ts"><span id="a11y-ts">Text size</span><div class="seg"><button type="button" data-a11y-size="0" aria-pressed="true">A</button><button type="button" data-a11y-size="1" aria-pressed="false" style="font-size:1.08em">A+</button><button type="button" data-a11y-size="2" aria-pressed="false" style="font-size:1.18em">A++</button><button type="button" data-a11y-size="3" aria-pressed="false" style="font-size:1.28em">A+++</button></div></div>
    <div class="a11y-grid">
      <button type="button" class="a11y-opt" data-a11y="contrast" aria-pressed="false"><b>◐ High contrast</b><span>Black and white, strong outlines</span></button>
      <button type="button" class="a11y-opt" data-a11y="links" aria-pressed="false"><b>🔗 Underline links</b><span>See every link at a glance</span></button>
      <button type="button" class="a11y-opt" data-a11y="readable" aria-pressed="false"><b>Aa Readable text</b><span>Plain font, more space between letters and lines</span></button>
      <button type="button" class="a11y-opt" data-a11y="still" aria-pressed="false"><b>⏸ Stop animations</b><span>No movement or sliding</span></button>
      <button type="button" class="a11y-opt" data-a11y="focus" aria-pressed="false"><b>▣ Big focus outline</b><span>See where the keyboard is</span></button>
      <button type="button" class="a11y-opt" data-a11y="guide" aria-pressed="false"><b>═ Reading guide</b><span>A line that follows your pointer</span></button>
    </div>
    <div class="sbtns" style="margin-top:12px"><button type="button" class="btn sm ghost" data-a11y-reset>Reset all</button><a class="btn sm ghost" href="/accessibility">Accessibility statement</a></div>
  </div>
</div>
<div class="a11y-guide" aria-hidden="true" hidden></div>
<div class="a11y-panel" id="keys" role="dialog" aria-modal="true" aria-labelledby="keys-h" hidden>
  <div class="a11y-box" tabindex="-1">
    <div class="a11y-head"><h2 id="keys-h">Keyboard shortcuts</h2><button class="theme-btn" type="button" data-keys-close aria-label="Close keyboard shortcuts">✕</button></div>
    <table class="keys"><tbody>
      <tr><td><kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd></td><td>Move between links, buttons and fields</td></tr>
      <tr><td><kbd>Enter</kbd> or <kbd>Space</kbd></td><td>Press a button, open a file picker</td></tr>
      <tr><td><kbd>/</kbd></td><td>Search tools</td></tr>
      <tr><td><kbd>Alt</kbd>+<kbd>A</kbd></td><td>Accessibility options</td></tr>
      <tr><td><kbd>Alt</kbd>+<kbd>T</kbd></td><td>Switch dark or light mode</td></tr>
      <tr><td><kbd>G</kbd> then <kbd>H</kbd> / <kbd>T</kbd> / <kbd>G</kbd> / <kbd>P</kbd> / <kbd>A</kbd></td><td>Go to Home, Tools, Games, Pricing, Account</td></tr>
      <tr><td><kbd>Esc</kbd></td><td>Close a menu or window</td></tr>
      <tr><td><kbd>?</kbd></td><td>Show this list</td></tr>
      <tr><td>Games</td><td>Arrow keys move (2048, Snake, Zip, Block drop); Enter places or selects</td></tr>
    </tbody></table>
  </div>
</div>
<main id="main" tabindex="-1">
<?php if (accounts_on() && ($dm = current_user()) && !empty($dm['demo'])): ?><div class="demobar">Demo account · changes are disabled · <a href="/demo">switch demo</a> · <form method="post" action="/logout" style="display:inline"><?= csrf_field() ?><button class="btn link small" type="submit">leave demo</button></form></div><?php endif; ?>
<?php if ($f): ?><div class="wrap narrow" style="padding-top:18px"><div class="flash" role="status"><?= e($f) ?></div></div><?php endif; ?>
<?php if ($isTool) { $tagPos = strpos($content, '<span class="tag">'); if ($tagPos !== false) $content = substr_replace($content, '<div class="toolstrip"><span class="tag">' . tool_icon($slug, 16), $tagPos, strlen('<span class="tag">')); $content = preg_replace('~(<div class="toolstrip"><span class="tag">.*?</span>)~s', '$1<span class="quota" data-quota hidden aria-live="polite"></span></div>', $content, 1); } ?>
<?= $content ?>
<?php if ($isTool) require APP . '/views/tools/_faq.php'; ?>
</main>
<?php if (empty($bare)): ?><footer><div class="wrap">
  <div class="foot-install" data-install hidden><div><strong><?= e(t('Install Agints as an app')) ?></strong><span><?= e(t('Open your tools from the home screen, even offline.')) ?></span></div><a href="#" class="btn coral sm" data-install-btn><?= e(t('Install app')) ?></a></div>
  <?php if (live_on()): $lc = live_counts(); ?><div class="live-pill" data-live><span class="lv-dot" aria-hidden="true"></span><span><b data-live-online><?= number_format($lc['online']) ?></b> <?= e(t('online now')) ?></span><span class="lv-sep" aria-hidden="true">·</span><span><b data-live-total><?= number_format($lc['total']) ?></b> <?= e(t('visitors')) ?></span></div><?php endif; ?>
  <div><strong>Agints</strong> · <?= e(t('Everyday tools that never upload your files')) ?> · <?= e(t('No sign-up, no ads.')) ?></div>
  <div><a href="<?= e(lurl('/tools')) ?>"><?= e(t('All tools')) ?></a><a href="/about"><?= e(t('About')) ?></a><a href="/blog"><?= e(t('Blog')) ?></a><a href="/pricing">Pricing</a><?php if (demo_on()): ?><a href="/demo">Demo</a><?php endif; ?><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refund">Refunds</a><?php if (SUPPORT_URL !== ''): ?><a href="<?= e(SUPPORT_URL) ?>" target="_blank" rel="noopener"><?= e(t('Support Agints')) ?></a><?php endif; ?><a href="/games">Games</a><a href="/chat">Talk to a stranger</a><a href="/rates">Exchange rates</a><a href="/extension">Browser extension</a><a href="/accessibility">Accessibility</a><a href="/changelog">What's new</a><a href="/stats">Usage</a><a href="https://github.com/bashir-hasan/agints" rel="noopener">Source code</a></div>
</div></footer>
<?php $rp = $GLOBALS['__path'] ?? $reqPath; $acc = accounts_on() ? (current_user() ? '/account' : '/login') : '/pricing'; $tab = fn($on) => $on ? ' class="on" aria-current="page"' : ''; ?>
<nav class="tabbar" aria-label="<?= e(t('Quick links')) ?>">
  <a href="<?= e(lurl('/')) ?>"<?= $tab($rp === '/' || $rp === '') ?>><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg><span><?= e(t('Home')) ?></span></a>
  <a href="<?= e(lurl('/tools')) ?>"<?= $tab(str_starts_with($rp, '/tools') || !empty($GLOBALS['__tool'])) ?>><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span><?= e(t('Tools')) ?></span></a>
  <button type="button" class="tab-fab" data-search-open aria-label="<?= e(t('Search tools')) ?>"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button>
  <a href="/games"<?= $tab($rp === '/games') ?>><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></svg><span><?= e(t('Games')) ?></span></a>
  <a href="<?= e($acc) ?>"<?= $tab(in_array($rp, ['/account', '/login', '/pricing'], true)) ?>><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 14.5-4 16 0"/></svg><span><?= e(accounts_on() ? t('Account') : t('Pricing')) ?></span></a>
</nav><?php endif; ?>
</body>
</html>
