<?php
// Schema. Runs on every request but only does work when the version changes.
const DB_VERSION = 1;

function migrate(): void
{
    try { $v = (int)val("SELECT v FROM settings WHERE k = 'db_version'"); }
    catch (PDOException $e) { $v = 0; }
    if ($v >= DB_VERSION) return;

    $t = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $sql = [
        "CREATE TABLE IF NOT EXISTS settings (k VARCHAR(64) PRIMARY KEY, v TEXT) $t",
        "CREATE TABLE IF NOT EXISTS rate (k CHAR(40) PRIMARY KEY, win INT NOT NULL, n INT NOT NULL) $t",
        // Only counts, never the message itself
        "CREATE TABLE IF NOT EXISTS stats (day DATE NOT NULL, agent VARCHAR(20) NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (day, agent)) $t",

        "CREATE TABLE IF NOT EXISTS splits (id INT AUTO_INCREMENT PRIMARY KEY, token CHAR(24) NOT NULL UNIQUE, title VARCHAR(120) NOT NULL,
            currency VARCHAR(8) NOT NULL DEFAULT 'USD', created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL) $t",
        "CREATE TABLE IF NOT EXISTS split_people (id INT AUTO_INCREMENT PRIMARY KEY, split_id INT NOT NULL, name VARCHAR(60) NOT NULL, KEY (split_id)) $t",
        "CREATE TABLE IF NOT EXISTS split_expenses (id INT AUTO_INCREMENT PRIMARY KEY, split_id INT NOT NULL, payer_id INT NOT NULL, title VARCHAR(120) NOT NULL,
            amount_cents BIGINT NOT NULL, shares TEXT NOT NULL, created_at DATETIME NOT NULL, KEY (split_id)) $t",

        "CREATE TABLE IF NOT EXISTS care (id INT AUTO_INCREMENT PRIMARY KEY, token CHAR(24) NOT NULL UNIQUE, person_name VARCHAR(60) NOT NULL,
            tz VARCHAR(64) NOT NULL DEFAULT 'UTC', follow_up_min INT NOT NULL DEFAULT 30,
            caregiver_code CHAR(16) NOT NULL UNIQUE, caregiver_chat BIGINT NULL, person_code CHAR(16) NOT NULL UNIQUE, person_chat BIGINT NULL,
            created_at DATETIME NOT NULL) $t",
        "CREATE TABLE IF NOT EXISTS care_items (id INT AUTO_INCREMENT PRIMARY KEY, care_id INT NOT NULL, label VARCHAR(120) NOT NULL, at_time CHAR(5) NOT NULL,
            active TINYINT NOT NULL DEFAULT 1, KEY (care_id)) $t",
        "CREATE TABLE IF NOT EXISTS care_events (id INT AUTO_INCREMENT PRIMARY KEY, item_id INT NOT NULL, due_at DATETIME NOT NULL, sent_at DATETIME NULL,
            taken_at DATETIME NULL, alerted_at DATETIME NULL, UNIQUE KEY (item_id, due_at)) $t",

        "CREATE TABLE IF NOT EXISTS boxes (id INT AUTO_INCREMENT PRIMARY KEY, token CHAR(24) NOT NULL UNIQUE, code CHAR(16) NOT NULL UNIQUE, chat_id BIGINT NULL,
            created_at DATETIME NOT NULL) $t",
        "CREATE TABLE IF NOT EXISTS box_items (id INT AUTO_INCREMENT PRIMARY KEY, box_id INT NOT NULL, product VARCHAR(120) NOT NULL, store VARCHAR(120) NULL,
            price VARCHAR(30) NULL, bought_on DATE NOT NULL, return_days INT NOT NULL DEFAULT 0, warranty_months INT NOT NULL DEFAULT 0, notes VARCHAR(500) NULL,
            told_return TINYINT NOT NULL DEFAULT 0, told_warranty TINYINT NOT NULL DEFAULT 0, created_at DATETIME NOT NULL, KEY (box_id)) $t",
    ];
    foreach ($sql as $s) db()->exec($s);
    q("REPLACE INTO settings (k, v) VALUES ('db_version', ?)", [(string)DB_VERSION]);
}

function setting(string $k, $d = null) { $v = val('SELECT v FROM settings WHERE k = ?', [$k]); return $v === null ? $d : $v; }
function set_setting(string $k, string $v): void { q('REPLACE INTO settings (k, v) VALUES (?, ?)', [$k, $v]); }
function stat_hit(string $agent): void
{
    try { q('INSERT INTO stats (day, agent, n) VALUES (UTC_DATE(), ?, 1) ON DUPLICATE KEY UPDATE n = n + 1', [$agent]); } catch (Throwable $e) {}
}
