<?php
// Lists the blog guides as JSON for tests/blog-images.js: slug, title, the tool's name and address.
// Run from the repo root with config.php present: php tests/blog_posts.php
$_SERVER['REQUEST_URI'] = '/';
require dirname(__DIR__) . '/core/bootstrap.php';
$out = [];
foreach (blog_posts(true) as $p) {
    [$name, $href] = blog_tool_info((string)$p['tool']);
    $out[] = ['slug' => $p['slug'], 'title' => $p['title'], 'tool' => $p['tool'], 'name' => $name, 'url' => $href];
}
echo json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
