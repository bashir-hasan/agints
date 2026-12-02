<?php
// Run every minute from cPanel Cron Jobs:  * * * * * php /home/USER/agints.tech/cron.php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require __DIR__ . '/core/bootstrap.php';
$lock = fopen(sys_get_temp_dir() . '/agints-cron.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) exit;
set_setting("cron_last", gmdate("Y-m-d H:i") . " UTC");
[$sent, $alerts] = care_tick();
$w = (int)gmdate('i') % 30 === 0 ? warranty_tick() : 0;
if ($sent || $alerts || $w) echo gmdate('c') . " reminders=$sent alerts=$alerts warranty=$w\n";
