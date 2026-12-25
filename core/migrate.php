<?php
// Schema. Runs only when a database is configured, and only does work when the version changes.
// Files are never stored. The database holds settings, anonymous daily counts, and (from v3) optional accounts:
// email, hashed password, plan, embed settings and a daily task count. (The v3 `brand` column is unused.)
const DB_VERSION = 20;

function migrate(): void
{
    try { $v = (int)val("SELECT v FROM settings WHERE k = 'db_version'"); }
    catch (PDOException $e) { $v = 0; }
    if ($v >= DB_VERSION) return;

    $t = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    if ($v < 1) {
        db()->exec("CREATE TABLE IF NOT EXISTS settings (k VARCHAR(64) PRIMARY KEY, v TEXT) $t");
        // Only counts of page opens per tool per day. No IPs, no files, no content.
        db()->exec("CREATE TABLE IF NOT EXISTS stats (day DATE NOT NULL, agent VARCHAR(20) NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (day, agent)) $t");
    }
    if ($v < 2) {
        // v2: Agints became browser-only tools. Drop the tables of the retired server-side agents.
        foreach (['rate', 'splits', 'split_people', 'split_expenses', 'care', 'care_items', 'care_events', 'boxes', 'box_items'] as $old) {
            db()->exec("DROP TABLE IF EXISTS `$old`");
        }
        q("DELETE FROM settings WHERE k IN ('cron_last')");
    }
    if ($v < 3) {
        db()->exec("CREATE TABLE IF NOT EXISTS users (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(190) NOT NULL UNIQUE,
            name VARCHAR(120) NOT NULL DEFAULT '',
            pass_hash VARCHAR(255) NOT NULL,
            role ENUM('user','admin') NOT NULL DEFAULT 'user',
            plan VARCHAR(20) NOT NULL DEFAULT 'free',
            plan_status VARCHAR(30) NOT NULL DEFAULT '',
            plan_renews DATETIME NULL,
            polar_customer_id VARCHAR(64) NULL,
            polar_sub_id VARCHAR(64) NULL,
            verified TINYINT(1) NOT NULL DEFAULT 0,
            verify_token VARCHAR(64) NULL,
            reset_token VARCHAR(64) NULL,
            reset_expires DATETIME NULL,
            brand JSON NULL,
            embed_key VARCHAR(40) NULL UNIQUE,
            embed_domains VARCHAR(1000) NOT NULL DEFAULT '',
            created_at DATETIME NOT NULL,
            last_login DATETIME NULL,
            INDEX (plan)) $t");
        // Payment events from Polar (for the admin revenue view). Amounts in cents.
        db()->exec("CREATE TABLE IF NOT EXISTS payments (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            event_id VARCHAR(80) NOT NULL UNIQUE,
            user_id INT UNSIGNED NULL,
            type VARCHAR(60) NOT NULL,
            amount INT NOT NULL DEFAULT 0,
            currency VARCHAR(8) NOT NULL DEFAULT 'usd',
            created_at DATETIME NOT NULL,
            INDEX (user_id)) $t");
        // Login rate limiting: hashed IP, never the address itself.
        db()->exec("CREATE TABLE IF NOT EXISTS attempts (k CHAR(64) NOT NULL, at DATETIME NOT NULL, INDEX (k, at)) $t");
    }
    if ($v < 4) {
        // Daily finished-task count per signed-in user, for the free plan limit.
        db()->exec("CREATE TABLE IF NOT EXISTS user_usage (user_id INT UNSIGNED NOT NULL, day DATE NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (user_id, day)) $t");
    }
    if ($v < 5) {
        foreach (["ADD COLUMN blocked TINYINT(1) NOT NULL DEFAULT 0", "ADD COLUMN blocked_reason VARCHAR(255) NOT NULL DEFAULT ''", "ADD COLUMN demo TINYINT(1) NOT NULL DEFAULT 0"] as $col) {
            try { db()->exec("ALTER TABLE users $col"); } catch (PDOException $e) {} // already there
        }
        // Free tasks per network per day. k = hash of the IP with a salt that changes daily; never the IP itself.
        db()->exec("CREATE TABLE IF NOT EXISTS ip_usage (k CHAR(64) NOT NULL, day DATE NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (k, day)) $t");
        // Aggregate analytics: page views, referrer domains, countries, devices. Counts only.
        db()->exec("CREATE TABLE IF NOT EXISTS metrics (day DATE NOT NULL, k VARCHAR(120) NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (day, k)) $t");
        db()->exec("DELETE FROM attempts");
    }
    if ($v < 6) {
        // "Log out everywhere": bumping this number ends every other session of the account.
        try { db()->exec("ALTER TABLE users ADD COLUMN session_ver INT NOT NULL DEFAULT 1"); } catch (PDOException $e) {}
        try { db()->exec("ALTER TABLE users ADD COLUMN plan_period VARCHAR(10) NOT NULL DEFAULT ''"); } catch (PDOException $e) {}
    }
    if ($v < 7) {
        // Beam: short-lived rooms that pass the WebRTC connection offer and answer between two devices. Files never pass through here.
        db()->exec("CREATE TABLE IF NOT EXISTS beam_rooms (
            code CHAR(8) NOT NULL PRIMARY KEY, token_a CHAR(32) NOT NULL, token_b CHAR(32) NULL,
            offer MEDIUMTEXT NULL, answer MEDIUMTEXT NULL, created_at DATETIME NOT NULL, KEY (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    }
    if ($v < 8) {
        // Embed analytics: counts only (opens, finished tasks, which sites). No visitor data.
        db()->exec("CREATE TABLE IF NOT EXISTS embed_stats (
            user_id INT UNSIGNED NOT NULL, day DATE NOT NULL, k VARCHAR(120) NOT NULL, n INT UNSIGNED NOT NULL DEFAULT 0,
            PRIMARY KEY (user_id, day, k)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        // Team seats on Business.
        db()->exec("CREATE TABLE IF NOT EXISTS team_members (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, owner_id INT UNSIGNED NOT NULL, email VARCHAR(190) NOT NULL,
            user_id INT UNSIGNED NULL, token CHAR(48) NULL, created_at DATETIME NOT NULL, accepted_at DATETIME NULL,
            UNIQUE KEY owner_email (owner_id, email), KEY (user_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    }
    if ($v < 9) {
        // Blog posts written or edited in Admin → Blog. They override the Markdown files with the same address.
        db()->exec("CREATE TABLE IF NOT EXISTS posts (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(90) NOT NULL UNIQUE, title VARCHAR(160) NOT NULL DEFAULT '',
            description VARCHAR(320) NOT NULL DEFAULT '', body MEDIUMTEXT NULL, tool VARCHAR(40) NOT NULL DEFAULT '',
            date DATE NOT NULL, status VARCHAR(12) NOT NULL DEFAULT 'published', created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    }
    if ($v < 10) {
        // Which Polar order a payment event belongs to, so partial refunds are counted once.
        try { db()->exec("ALTER TABLE payments ADD COLUMN ref VARCHAR(80) NULL, ADD INDEX (ref)"); } catch (PDOException $e) {}
    }
    if ($v < 11) {
        // Amount before tax: Polar refunds are made in this amount.
        try { db()->exec("ALTER TABLE payments ADD COLUMN net INT NOT NULL DEFAULT 0"); } catch (PDOException $e) {}
    }
    if ($v < 12) {
        // Two-step sign-in (authenticator app). The secret is encrypted; recovery codes are hashed.
        try { db()->exec("ALTER TABLE users ADD COLUMN totp_secret VARCHAR(255) NULL, ADD COLUMN totp_on TINYINT(1) NOT NULL DEFAULT 0, ADD COLUMN totp_last INT UNSIGNED NOT NULL DEFAULT 0, ADD COLUMN totp_recovery TEXT NULL"); } catch (PDOException $e) {}
    }
    if ($v < 13) {
        // Who invited this user (invite links). Bonus free tasks are worked out from this.
        try { db()->exec("ALTER TABLE users ADD COLUMN ref_by INT UNSIGNED NULL, ADD INDEX (ref_by)"); } catch (PDOException $e) {}
    }
    if ($v < 14) { // longer names for the mini tools (and their 'd:' done counters)
        try { db()->exec("ALTER TABLE stats MODIFY agent VARCHAR(64) NOT NULL"); } catch (PDOException $e) {}
    }
    if ($v < 15) {
        // Comments under tools and blog posts (public). k is the one-way daily code from ip_key(), used for limits, likes and reports.
        db()->exec("CREATE TABLE IF NOT EXISTS comments (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, page VARCHAR(90) NOT NULL, parent_id INT UNSIGNED NULL, reply_to VARCHAR(40) NULL,
            user_id INT UNSIGNED NULL, name VARCHAR(40) NOT NULL, body TEXT NOT NULL, status VARCHAR(10) NOT NULL DEFAULT 'live',
            flags VARCHAR(120) NOT NULL DEFAULT '', k CHAR(64) NOT NULL, likes INT NOT NULL DEFAULT 0, reports INT NOT NULL DEFAULT 0,
            pinned TINYINT(1) NOT NULL DEFAULT 0, lang VARCHAR(5) NOT NULL DEFAULT 'en', created_at DATETIME NOT NULL,
            INDEX (page, status), INDEX (status, created_at), INDEX (k, created_at), INDEX (parent_id)
        ) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS comment_votes (comment_id INT UNSIGNED NOT NULL, k CHAR(64) NOT NULL, kind CHAR(1) NOT NULL, PRIMARY KEY (comment_id, k, kind)) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS comment_blocks (k CHAR(64) PRIMARY KEY, until DATETIME NOT NULL) $t");
    }
    if ($v < 16) {
        // Chat. sid is a random secret per chat session; did is a random id the browser makes and keeps; k is ip_key().
        db()->exec("CREATE TABLE IF NOT EXISTS chat_peers (
            sid VARCHAR(48) PRIMARY KEY, did VARCHAR(32) NOT NULL, k CHAR(64) NOT NULL, user_id INT UNSIGNED NULL, name VARCHAR(30) NULL,
            state VARCHAR(8) NOT NULL DEFAULT 'wait', room INT UNSIGNED NULL, side CHAR(1) NULL, interests VARCHAR(200) NOT NULL DEFAULT '', lang VARCHAR(5) NOT NULL DEFAULT 'en',
            seen DATETIME(3) NOT NULL, wait_since DATETIME NOT NULL, typing_at DATETIME(3) NULL, created DATETIME NOT NULL,
            strikes INT NOT NULL DEFAULT 0, last_msg DATETIME(3) NULL, win_start DATETIME NULL, win_n INT NOT NULL DEFAULT 0, hide_ip TINYINT(1) NOT NULL DEFAULT 0,
            INDEX (state, seen), INDEX (did), INDEX (room)
        ) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS chat_rooms (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, kind VARCHAR(8) NOT NULL DEFAULT 'pair', slug VARCHAR(40) NULL, title VARCHAR(60) NULL,
            owner_user INT UNSIGNED NULL, invite VARCHAR(24) NULL, sa VARCHAR(48) NULL, sb VARCHAR(48) NULL, da VARCHAR(32) NULL, db VARCHAR(32) NULL,
            ka CHAR(64) NULL, kb CHAR(64) NULL, common VARCHAR(200) NOT NULL DEFAULT '', started DATETIME NOT NULL, ended DATETIME NULL,
            ended_by CHAR(1) NULL, end_reason VARCHAR(12) NULL, reported TINYINT(1) NOT NULL DEFAULT 0,
            UNIQUE KEY (slug), UNIQUE KEY (invite), INDEX (kind, ended), INDEX (sa), INDEX (sb)
        ) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS chat_msgs (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, room INT UNSIGNED NOT NULL, side CHAR(1) NULL, sid VARCHAR(48) NULL, user_id INT UNSIGNED NULL,
            name VARCHAR(30) NOT NULL DEFAULT '', body TEXT NOT NULL, kind VARCHAR(8) NOT NULL DEFAULT 'msg', at DATETIME(3) NOT NULL, deleted TINYINT(1) NOT NULL DEFAULT 0,
            INDEX (room, id)
        ) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS chat_members (room INT UNSIGNED NOT NULL, user_id INT UNSIGNED NOT NULL, role VARCHAR(8) NOT NULL DEFAULT 'member', joined DATETIME NOT NULL, PRIMARY KEY (room, user_id), INDEX (user_id)) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS chat_reports (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, room INT UNSIGNED NOT NULL, reason VARCHAR(12) NOT NULL, note VARCHAR(500) NOT NULL DEFAULT '',
            d_reported VARCHAR(32) NOT NULL, k_reported CHAR(64) NOT NULL, d_reporter VARCHAR(32) NOT NULL, transcript MEDIUMTEXT NOT NULL,
            created DATETIME NOT NULL, status VARCHAR(10) NOT NULL DEFAULT 'open', INDEX (status), INDEX (d_reported, created)
        ) $t");
        // WebRTC hand-shake notes between two browsers; each row is deleted as soon as the other browser reads it.
        db()->exec("CREATE TABLE IF NOT EXISTS chat_signals (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, room INT UNSIGNED NOT NULL, to_side CHAR(1) NOT NULL, body MEDIUMTEXT NOT NULL, at DATETIME NOT NULL, INDEX (room, to_side)) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS chat_bans (who VARCHAR(70) PRIMARY KEY, until DATETIME NOT NULL, reason VARCHAR(80) NOT NULL DEFAULT '') $t");
        db()->exec("CREATE TABLE IF NOT EXISTS chat_blocks (d1 VARCHAR(32) NOT NULL, d2 VARCHAR(32) NOT NULL, until DATETIME NOT NULL, PRIMARY KEY (d1, d2)) $t");
    }
    if ($v < 17) {
        // Stage 3: private groups and direct messages for signed-in people. Messages are deleted after 24 hours.
        $t = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
        db()->exec("CREATE TABLE IF NOT EXISTS chat_profiles (user_id INT UNSIGNED PRIMARY KEY, nick VARCHAR(30) NOT NULL, link VARCHAR(24) NOT NULL, created DATETIME NOT NULL,
            last_msg DATETIME(3) NULL, win_start DATETIME NULL, win_n INT NOT NULL DEFAULT 0, UNIQUE KEY (link)) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS chat_ublocks (user_id INT UNSIGNED NOT NULL, other INT UNSIGNED NOT NULL, created DATETIME NOT NULL, PRIMARY KEY (user_id, other)) $t");
        foreach (["ALTER TABLE chat_rooms ADD emoji VARCHAR(16) NULL", "ALTER TABLE chat_rooms ADD dmkey VARCHAR(24) NULL", "ALTER TABLE chat_rooms ADD UNIQUE KEY dmkey (dmkey)", "ALTER TABLE chat_rooms ADD last_at DATETIME(3) NULL",
            "ALTER TABLE chat_members ADD last_read INT UNSIGNED NOT NULL DEFAULT 0", "ALTER TABLE chat_members ADD seen DATETIME(3) NULL", "ALTER TABLE chat_members ADD typing_at DATETIME(3) NULL"] as $sql) {
            try { db()->exec($sql); } catch (Throwable $e) { /* already there */ }
        }
    }
    if ($v < 18) {
        // Live visitor counter: one row per browser (a salted hash of a random ID kept in that browser), no IP addresses.
        $t = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
        db()->exec("CREATE TABLE IF NOT EXISTS site_visitors (vid CHAR(40) PRIMARY KEY, first_day DATE NOT NULL, last_seen DATETIME NOT NULL, KEY (last_seen)) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS site_newvis (ipk CHAR(64) NOT NULL, day DATE NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (ipk, day)) $t");
    }
    if ($v < 19) {
        // Blog post views: a total per post, plus which browsers (salted hash) were counted today, so a reload doesn't count twice.
        $t = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
        db()->exec("CREATE TABLE IF NOT EXISTS post_views (slug VARCHAR(190) PRIMARY KEY, views INT UNSIGNED NOT NULL DEFAULT 0, last_at DATETIME NULL) $t");
        db()->exec("CREATE TABLE IF NOT EXISTS post_view_seen (slug VARCHAR(190) NOT NULL, vid CHAR(40) NOT NULL, day DATE NOT NULL, PRIMARY KEY (slug, vid, day), KEY (day)) $t");
    }
    if ($v < 20) {
        // Two Strangers: the country (two letters, for the flag) and who to meet ('' = worldwide, 'BD' = Bangladesh only).
        foreach (["ALTER TABLE chat_peers ADD cc CHAR(2) NOT NULL DEFAULT ''", "ALTER TABLE chat_peers ADD scope CHAR(2) NOT NULL DEFAULT ''"] as $sql) {
            try { db()->exec($sql); } catch (Throwable $e) { /* already there */ }
        }
    }
    q("REPLACE INTO settings (k, v) VALUES ('db_version', ?)", [(string)DB_VERSION]);
}

function setting(string $k, $d = null) { $v = val('SELECT v FROM settings WHERE k = ?', [$k]); return $v === null ? $d : $v; }
function set_setting(string $k, string $v): void { q('REPLACE INTO settings (k, v) VALUES (?, ?)', [$k, $v]); }
function stat_hit(string $tool): void
{
    if (!db_on()) return;
    try { q('INSERT INTO stats (day, agent, n) VALUES (UTC_DATE(), ?, 1) ON DUPLICATE KEY UPDATE n = n + 1', [substr($tool, 0, 64)]); } catch (Throwable $e) {}
}
