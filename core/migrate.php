<?php
// Schema. Runs only when a database is configured, and only does work when the version changes.
// Agints keeps no user data: the database holds settings and anonymous daily page counts.
const DB_VERSION = 2;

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
    q("REPLACE INTO settings (k, v) VALUES ('db_version', ?)", [(string)DB_VERSION]);
}

function setting(string $k, $d = null) { $v = val('SELECT v FROM settings WHERE k = ?', [$k]); return $v === null ? $d : $v; }
function set_setting(string $k, string $v): void { q('REPLACE INTO settings (k, v) VALUES (?, ?)', [$k, $v]); }
function stat_hit(string $tool): void
{
    if (!db_on()) return;
    try { q('INSERT INTO stats (day, agent, n) VALUES (UTC_DATE(), ?, 1) ON DUPLICATE KEY UPDATE n = n + 1', [substr($tool, 0, 20)]); } catch (Throwable $e) {}
}
