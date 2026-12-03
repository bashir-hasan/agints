<?php
// Admin → Blog: write, edit, hide, restore and delete posts. Edits are stored in the database (table `posts`),
// so a git deploy never overwrites them. The Markdown files in core/blog stay as the originals.

function admin_blog_rows(): array
{
    $files = blog_file_posts(); $db = [];
    foreach (all('SELECT * FROM posts') as $r) $db[$r['slug']] = $r;
    $rows = [];
    foreach ($files as $s => $p) $rows[$s] = ['slug' => $s, 'title' => isset($db[$s]) && $db[$s]['title'] !== '' ? $db[$s]['title'] : $p['title'], 'date' => $db[$s]['date'] ?? $p['date'],
        'status' => $db[$s]['status'] ?? 'published', 'kind' => isset($db[$s]) ? 'edited' : 'original', 'tool' => $db[$s]['tool'] ?? $p['tool']];
    foreach ($db as $s => $r) if (!isset($files[$s])) $rows[$s] = ['slug' => $s, 'title' => $r['title'], 'date' => $r['date'], 'status' => $r['status'], 'kind' => 'new', 'tool' => $r['tool']];
    uasort($rows, fn($a, $b) => strcmp($b['date'], $a['date']));
    return $rows;
}
function page_admin_blog(): void
{
    require_admin();
    render('admin/blog', ['title' => 'Blog · Admin', 'robots' => 'noindex', 'scripts' => [['/assets/js/admin-settings.js', false]], 'rows' => admin_blog_rows(), 'today' => gmdate('Y-m-d')]);
}
function page_admin_blog_edit(): void
{
    $u = require_admin();
    $slug = (string)input('slug'); $p = null;
    if ($slug !== '') {
        $p = one('SELECT * FROM posts WHERE slug = ?', [$slug]) ?: (blog_file_posts()[$slug] ?? null);
        if (!$p) abort(404);
        if (!isset($p['status'])) $p['status'] = 'published';
    }
    $p = $p ?: ['slug' => '', 'title' => '', 'description' => '', 'body' => "## First heading\n\nWrite your post here. **Bold**, *italic*, [links](/sign-pdf), lists:\n\n- one\n- two\n", 'tool' => '', 'date' => gmdate('Y-m-d'), 'status' => 'draft'];
    render('admin/blog_edit', ['title' => ($slug ? 'Edit post' : 'New post') . ' · Admin', 'robots' => 'noindex', 'scripts' => [['/assets/js/admin-settings.js', false]], 'p' => $p, 'isNew' => $slug === '', 'isFile' => isset(blog_file_posts()[$p['slug']]), 'demo' => !empty($u['demo'])]);
}
function admin_blog_save(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $orig = (string)input('orig');
    $slug = strtolower(trim(preg_replace('/[^a-z0-9-]+/i', '-', str('slug', 90)), '-'));
    $title = str('title', 160); $desc = str('description', 320); $body = mb_substr((string)input('body'), 0, 200000);
    $tool = (string)input('tool'); if (!isset(tools()[$tool])) $tool = '';
    $date = (string)input('date'); if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !strtotime($date)) $date = gmdate('Y-m-d');
    $status = in_array(input('status'), ['published', 'draft', 'hidden'], true) ? (string)input('status') : 'draft';
    $back = '/admin/blog/edit' . ($orig !== '' ? '?slug=' . rawurlencode($orig) : '');
    if ($title === '' || trim($body) === '') { flash('Please add a title and some text.'); redirect($back); }
    if (strlen($slug) < 3) { flash('The address must be at least 3 letters (a-z, 0-9 and dashes).'); redirect($back); }
    if (in_array($slug, ['feed.xml', 'feed'], true)) { flash('That address is reserved.'); redirect($back); }
    $taken = $slug !== $orig && (one('SELECT id FROM posts WHERE slug = ?', [$slug]) || isset(blog_file_posts()[$slug]));
    if ($taken) { flash('Another post already uses the address /blog/' . $slug . '.'); redirect($back); }
    if ($orig !== '' && $orig !== $slug && isset(blog_file_posts()[$orig])) { flash('Posts that came with the site keep their address. Change the title instead.'); redirect($back); }
    $now = gmdate('Y-m-d H:i:s');
    if ($orig !== '' && one('SELECT id FROM posts WHERE slug = ?', [$orig]))
        q('UPDATE posts SET slug = ?, title = ?, description = ?, body = ?, tool = ?, date = ?, status = ?, updated_at = ? WHERE slug = ?', [$slug, $title, $desc, $body, $tool, $date, $status, $now, $orig]);
    else q('INSERT INTO posts (slug, title, description, body, tool, date, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [$slug, $title, $desc, $body, $tool, $date, $status, $now, $now]);
    metric('admin:blog:save');
    flash($status === 'published' ? ($date > gmdate('Y-m-d') ? 'Saved. It will appear on ' . $date . '.' : 'Published.') : ($status === 'draft' ? 'Saved as a draft (not on the site yet).' : 'Saved and hidden from the site.'));
    redirect('/admin/blog/edit?slug=' . rawurlencode($slug));
}
function admin_blog_action(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $slug = (string)input('slug'); $do = (string)input('do'); $file = blog_file_posts()[$slug] ?? null;
    $row = one('SELECT * FROM posts WHERE slug = ?', [$slug]);
    switch ($do) {
        case 'hide': case 'show':
            $st = $do === 'hide' ? 'hidden' : 'published';
            if ($row) q('UPDATE posts SET status = ?, updated_at = UTC_TIMESTAMP() WHERE slug = ?', [$st, $slug]);
            elseif ($file && $do === 'hide') q('INSERT INTO posts (slug, title, description, body, tool, date, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())', [$slug, $file['title'], $file['description'], $file['body'], $file['tool'], $file['date'], 'hidden']);
            flash($do === 'hide' ? 'Hidden from the site.' : 'Back on the site.'); break;
        case 'delete':
            if ($file) { flash('Posts that came with the site can be hidden, not deleted.'); break; }
            q('DELETE FROM posts WHERE slug = ?', [$slug]); flash('Deleted.'); break;
        case 'revert':
            if ($file && $row) { q('DELETE FROM posts WHERE slug = ?', [$slug]); flash('Back to the original version.'); } break;
    }
    metric('admin:blog:' . $do);
    redirect('/admin/blog');
}
