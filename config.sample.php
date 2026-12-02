<?php
// Copy to config.php and fill in. Never commit config.php.
return [
    'base_url'  => 'https://agints.tech',
    'force_https' => true,
    'admin_key' => '',          // random string; open /setup?key=THIS to see anonymous page counts

    // Optional. Only used for anonymous daily page counts. Leave db_name empty to run without a database.
    'db_host'   => 'localhost',
    'db_name'   => '',
    'db_user'   => '',
    'db_pass'   => '',
    'secret'    => '',          // long random string: php -r "echo bin2hex(random_bytes(32));"
];
