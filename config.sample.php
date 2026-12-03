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

    // Accounts (need the database above). These emails become admins when they sign up or log in.
    'admin_emails' => ['you@example.com'],
    // Outgoing email: set smtp_host, smtp_port (465), smtp_user and smtp_pass here or in Admin → Settings → Email.
    'mail_from'   => 'hello@agints.tech',   // a real mailbox on this domain, so emails are not marked as spam

    // Payments with Polar (polar.sh). Leave the token empty to show plans without taking payments yet.
    'polar_sandbox'          => false,      // true while testing with sandbox.polar.sh
    'polar_token'            => '',         // Organization Access Token (scopes: checkouts:read+write, customer_sessions:write, products:read, webhooks:read+write, subscriptions:read+write, refunds:read+write)
    'polar_webhook_secret'   => '',         // from the webhook endpoint you add for https://agints.tech/webhooks/polar
    'polar_product_pro'      => '',         // Product ID of the Pro subscription
    'polar_product_business' => '',         // Product ID of the Business subscription
    'polar_product_pro_yearly'      => '',  // Product ID of Pro, yearly
    'polar_product_business_yearly' => '',  // Product ID of Business, yearly
    'free_daily_limit' => 10,               // free tasks per day per device or account (Pro and Business are unlimited)
    'free_ip_daily_limit' => 30,            // free tasks per day per network (stops resets by clearing the browser or making new accounts)
    'trust_cloudflare' => false,            // true only if the site is behind Cloudflare (uses its real visitor IP and country)
    'demo_on' => true,                      // /demo: shared Pro, Business and read-only admin demo accounts for reviewers
    'demo_daily_limit' => 20,               // tasks per day per network in demo accounts
    'price_pro'      => '$4',               // shown on the pricing page; set the real price in Polar
    'price_business' => '$19',
    // Beam (device-to-device transfer). STUN servers help two devices find each other. Add a TURN server
    // (for example from Cloudflare Calls or Metered) for networks that block direct connections:
    // 'beam_ice' => [['urls' => ['stun:stun.cloudflare.com:3478']], ['urls' => ['turn:turn.example.com:3478'], 'username' => '...', 'credential' => '...']],
    'business_seats' => 5,                  // team members a Business account can invite
    'price_pro_yearly' => '$44',            // 1 month free
    'price_business_yearly' => '$190',      // 2 months free
];
