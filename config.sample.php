<?php
// Copy to config.php and fill in. Never commit config.php.
return [
    'base_url'  => 'https://agints.tech',
    'db_host'   => 'localhost',
    'db_name'   => '',
    'db_user'   => '',
    'db_pass'   => '',
    'secret'    => '',          // long random string: php -r "echo bin2hex(random_bytes(32));"
    'admin_key' => '',          // another random string; open /setup?key=THIS once
    'force_https' => true,

    // Telegram bot (optional but needed for reminders and warranty alerts)
    'tg_token'  => '',          // from @BotFather
    'tg_bot'    => '',          // bot username without @, e.g. AgintsBot
    'tg_secret' => '',          // random letters and digits, 20+ characters

    // Optional extras for the scam checker
    'safe_browsing_key' => '',  // Google Safe Browsing API key
    'ai_provider' => 'openai',  // openai or anthropic
    'ai_key'    => '',
    'ai_model'  => '',
];
