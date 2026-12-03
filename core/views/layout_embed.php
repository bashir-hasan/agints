<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title) ?> · Agints</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="/assets/css/app.css?v=<?= APP_VERSION ?>">
<script src="/assets/js/app.js?v=<?= APP_VERSION ?>" defer></script>
<?php foreach (($scripts ?? []) as [$src, $module]): $src .= str_starts_with($src, '/assets/js/') ? '?v=' . APP_VERSION : ''; ?>
<?php if ($module): ?><script type="module" src="<?= e($src) ?>"></script><?php else: ?><script src="<?= e($src) ?>" defer></script><?php endif; ?>
<?php endforeach; ?>
</head>
<body class="embedded">
<main><?= $content ?></main>
<p class="embedfoot">🔒 Runs on your device. Your files are never uploaded. <a href="https://agints.tech" target="_blank" rel="noopener">Powered by Agints</a></p>
</body>
</html>
