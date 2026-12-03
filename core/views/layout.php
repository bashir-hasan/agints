<?php $f = flash(); $desc = $desc ?? 'Free everyday tools that never upload your files: sign PDFs, make a CV, clean photo location data, read text aloud, make invoices and more. Everything runs on your device.'; ?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e(($title ? $title . ' · ' : '') . 'Agints') ?></title>
<meta name="description" content="<?= e($desc) ?>">
<?php if (!empty($robots)): ?><meta name="robots" content="<?= e($robots) ?>"><?php endif; ?>
<meta name="theme-color" content="#16151d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Agints">
<meta property="og:title" content="<?= e($title ?? 'Agints: everyday tools that never upload your files') ?>">
<meta property="og:description" content="<?= e($desc) ?>">
<meta property="og:image" content="<?= e(url('/assets/img/og.png')) ?>">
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
    <a href="/pricing" class="hide-sm">Pricing</a>
    <?php if (accounts_on()): $me = current_user(); ?>
      <?php if ($me): ?><?php if ($me['role'] === 'admin'): ?><a href="/admin" class="hide-sm">Admin</a><?php endif; ?><a href="/account" class="btn sm ghost">Account</a>
      <?php else: ?><a href="/login" class="hide-sm">Log in</a><a href="/signup" class="btn sm ghost">Sign up</a><?php endif; ?>
    <?php endif; ?>
    <a href="#" class="btn sm coral" data-install hidden>Install app</a>
  </nav>
</div></header>
<main>
<?php if ($f): ?><div class="wrap narrow" style="padding-top:18px"><div class="flash" role="status"><?= e($f) ?></div></div><?php endif; ?>
<?= $content ?>
</main>
<footer><div class="wrap">
  <div><strong>Agints</strong> · Everyday tools that never upload your files · No sign-up, no ads.</div>
  <div><a href="/about">About</a><a href="/pricing">Pricing</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/stats">Usage</a><a href="https://github.com/bashir-hasan/agints" rel="noopener">Source code</a></div>
</div></footer>
</body>
</html>
