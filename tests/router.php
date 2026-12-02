<?php
// Local dev server: php -S 127.0.0.1:8080 tests/router.php (from the repo root). Mirrors .htaccess routing.
$p = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$f = dirname(__DIR__) . $p;
if ($p !== '/' && is_file($f) && !preg_match('#^/(core|tests)/#', $p)) {
    if (str_ends_with($p, '.mjs')) { header('Content-Type: text/javascript'); readfile($f); return true; }
    if (str_ends_with($p, '.wasm')) { header('Content-Type: application/wasm'); readfile($f); return true; }
    if (str_ends_with($p, '.gz')) { header('Content-Type: application/octet-stream'); readfile($f); return true; }
    if (str_ends_with($p, '.webmanifest')) { header('Content-Type: application/manifest+json'); readfile($f); return true; }
    return false;
}
require dirname(__DIR__) . '/index.php';
