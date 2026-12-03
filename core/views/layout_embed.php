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
<?php $brand = $brand ?? ['color' => '#ff5b2e', 'name' => '', 'hide' => false]; $ink = brand_ink($brand['color']); ?>
<style>body.embedded{--coral:<?= e($brand['color']) ?>}body.embedded .btn.coral,body.embedded .btn.coral:hover{background:<?= e($brand['color']) ?>;color:<?= e($ink) ?>;box-shadow:none}body.embedded .drop:hover,body.embedded .drop.over{background:color-mix(in srgb,<?= e($brand['color']) ?> 8%,#fff)}body.embedded .tg{color:inherit}</style>
</head>
<body class="embedded"<?= !empty($ekey) ? ' data-ekey="' . e($ekey) . '"' : '' ?>>
<main><?= $content ?></main>
<p class="embedfoot">🔒 Runs on your device. Your files are never uploaded.<?php if ($brand['name'] !== ''): ?> Provided by <?= e($brand['name']) ?>.<?php endif; ?><?php if (!$brand['hide']): ?> <a href="https://agints.tech" target="_blank" rel="noopener">Powered by Agints</a><?php endif; ?></p>
</body>
</html>
