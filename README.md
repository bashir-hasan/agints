# Agints

Small agents for everyday problems: scam checker, subscription finder, bill splitter, private file tools, family reminders and warranty keeper. No sign-up. Installable as an app (PWA) on iPhone and Android, with a Chrome extension.

## Install on cPanel

1. **Domain:** add `agints.tech` as a domain (Domains → Create a new domain). Note its folder, e.g. `/home/USER/agints.tech`.
2. **Files:** upload the zip to that folder and Extract.
3. **Database:** MySQL Databases → create a database and a user, add the user to the database with ALL PRIVILEGES.
4. **Config:** copy `config.sample.php` to `config.php` and fill in the database details, `secret` and `admin_key` (long random strings).
5. **SSL:** make sure AutoSSL has issued a certificate for agints.tech.
6. Open https://agints.tech. Tables are created automatically.

## Telegram bot (for reminders, warranty alerts and the forward-to-check bot)

1. In Telegram, open @BotFather → `/newbot`. Copy the token.
2. In `config.php` set `tg_token`, `tg_bot` (the username without @) and `tg_secret` (random letters and digits).
3. Open `https://agints.tech/setup?key=YOUR_ADMIN_KEY` and click **Connect webhook**.

## Cron (reminders)

cPanel → Cron Jobs → every minute:

```
php /home/USER/agints.tech/cron.php
```

## Optional

- `safe_browsing_key`: a Google Safe Browsing API key makes the scam checker catch known bad links.
- `ai_provider` + `ai_key`: an OpenAI or Anthropic key adds an AI second opinion to scam checks.

## Extension

The Chrome extension source is in `extension/`. A ready zip is at `/assets/agints-extension.zip`. To publish in the Chrome Web Store, upload that zip from the developer dashboard.
