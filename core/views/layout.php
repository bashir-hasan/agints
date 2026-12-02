<?php $f = flash(); $desc = $desc ?? 'Six small agents for everyday problems: check scams, find forgotten subscriptions, split bills, private file tools, family reminders and warranty alerts. No sign-up.'; ?>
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
<meta property="og:title" content="<?= e($title ?? 'Agints: small agents for everyday problems') ?>">
<meta property="og:description" content="<?= e($desc) ?>">
<meta property="og:image" content="<?= e(url('/assets/img/og.png')) ?>">
<link rel="stylesheet" href="/assets/css/app.css?v=<?= APP_VERSION ?>">
<script src="/assets/js/app.js?v=<?= APP_VERSION ?>" defer></script>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/assets/img/logo.svg" alt="" width="32" height="32">agints</a>
  <nav class="nav">
    <a href="/#agents" class="hide-sm">Agents</a>
    <a href="/extension" class="hide-sm">Extension</a>
    <a href="/privacy" class="hide-sm">Privacy</a>
    <a href="#" class="btn sm coral" data-install hidden>Install app</a>
  </nav>
</div></header>
<main>
<?php if ($f): ?><div class="wrap narrow" style="padding-top:18px"><div class="flash" role="status"><?= e($f) ?></div></div><?php endif; ?>
<?= $content ?>
</main>
<footer><div class="wrap">
  <div><strong>Agints</strong> · small agents for everyday problems · No sign-up, no ads.</div>
  <div><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/extension">Extension</a></div>
</div></footer>
</body>
</html>
