# Agints

**546 everyday tools that never upload your files.**

Agints is a free toolbox of 546 private tools for PDFs, photos, text, calculations, developer work, business documents and more. Every tool runs entirely in your browser: files and text are processed on your own device and never reach a server, not ours and not anyone's. The tools work on any phone or computer, need no sign-up, keep working offline once loaded, and are available in 9 languages.

🌐 Live at **https://agints.tech** · 🎬 Try the demo accounts at **https://agints.tech/demo**

## Why

Most free online tool sites upload your passport, payslip, contract or photos to their servers to process them. Agints does the same jobs inside the browser with WebAssembly and modern web APIs. Because there is nothing to store, there is nothing to leak.

## Tools

| Category | Tools | Examples |
|---|---:|---|
| Text & writing | 102 | Word counter, case converter, text diff, find and replace, readability, syllable counter |
| Calculators & utilities | 90 | Loan, retirement, debt payoff, GPA and final grade, gold price (gram, vori, ana, roti), unit converters, timers |
| Developer | 67 | JSON, YAML and XML tools, regex tester, JWT decoder, cron builder, ULID, security headers checker |
| Images | 56 | Convert JPG/PNG/WebP, crop, rotate, watermark, meme maker, collage, upscaler, compress to a size |
| PDF | 33 | Merge, split, compress, sign, redact, protect, unlock, page numbers, PDF to Word or JPG |
| Data | 33 | CSV viewer and summary, CSV to JSON, SQL or Excel, Excel to CSV, compare lists, vCard |
| Social media | 28 | Post length checker, hashtags, UTM builder, link preview mockup, email signature, WhatsApp text formatter |
| Business | 24 | Profit margin, break-even, ROI, freelance rate, loan schedule, zakat, A/B test |
| Design | 23 | Gradients, shadows, glassmorphism, contrast checker, colour shades |
| Security | 21 | Password generator and strength check, hashes, TOTP codes, file encryption |
| Files | 20 | Create and extract ZIP files, split and join files, bulk renamer, duplicate finder |
| Media | 19 | Audio trimmer and converter, voice, screen and webcam recorders, video frame grabber |
| Flagship tools | 30 | Sign & fill PDF, document scanner, OCR, remove background, Beam device-to-device transfer, CV builder, invoice maker, passport photos, QR codes, read aloud |

**Languages:** English, Spanish, French, German, Hindi, Bangla, Arabic (right to left), Chinese and Japanese.

**Games:** `/games` has 15 games with hundreds of levels (Brick breaker, Star defender, Dash runner, Box pusher, Unblock, Pipe flow, Gem swap, Stacker, Snake quest, Minesweeper, Maze chase, Word search, Sudoku, Pixel logic and Echo), playable with keyboard, mouse or touch.

## Plans

Every plan includes all 546 tools.

| | Free | Pro | Business |
|---|---|---|---|
| Price | $0 | $4/month or $44/year | $19/month or $190/year |
| Tasks | 50 a day | Unlimited | Unlimited |
| Batch mode | 3 files at a time | Any number, ZIP download | Any number, ZIP download |
| Embed tools on your own websites | | | Up to 5 websites |
| Your brand on embedded tools | | | Colour, company name, hide "Powered by" |
| Embed analytics | | | Opens, tasks and websites |
| Team seats | | | 5 people with unlimited use |
| WordPress plugin | | | Block and `[agints]` shortcode |

Accounts are optional; the tools never need one. Payments run through [Polar](https://polar.sh).

## For reviewers

- **Demo:** `/demo` opens shared Pro, Business and read-only admin accounts with one click.
- **Admin area:** dashboard with revenue and usage charts, analytics, users, payment events, a blog manager and settings for limits, analytics, Polar keys, products, webhook, plan wording and Beam servers.
- **Public usage numbers:** https://agints.tech/stats shows daily counts per tool (tool name only).
- **Blog:** guides at `/blog`, with an RSS feed.

## How it is built

- **PHP 8 + vanilla JavaScript**, no frameworks, no build step. Runs on ordinary cPanel hosting.
- **One engine for most tools:** each tool is a short definition in `core/kit/<category>.php`; the browser loads only the code its tool needs from `assets/js/kit/kinds/`.
- **Translations:** `lang/*.json`, one file per language, with right-to-left layout for Arabic.
- **Strict Content Security Policy:** `script-src 'self' 'wasm-unsafe-eval'`. No inline scripts, no CDNs, no third-party trackers.
- **Open-source engines**, stored in `assets/vendor/` with their licences and credited on [/about](https://agints.tech/about#built-with): pdf.js, pdf-lib, QPDF (WebAssembly), tesseract.js, heic-to/libheif, exifr, MediaPipe and qrcode-generator.
- **Works offline and installs as an app (PWA).**
- **Light and dark mode**, responsive from small phones to large screens.
- **Security:** hashed passwords, rate-limited sign-in, CSRF protection on every form, secure session cookies, "log out everywhere", HSTS, COOP and CORP isolation, read-only demo accounts.
- **SEO and AI search:** canonical URLs, Open Graph and JSON-LD on every page, `/sitemap.xml`, `/llms.txt` and `/llms-full.txt` generated automatically.
- **Database migrations run themselves** on the first request after a deploy.

Agints was built by its founder, Md Bashir Hasan Saikat, with help from AI coding assistants (Anthropic's Claude).

## Install on cPanel

1. Add `agints.tech` as a domain. Its folder should be `$HOME/agints.tech/` (or edit `.cpanel.yml`).
2. Git Version Control → Create → clone `https://github.com/bashir-hasan/agints.git`. Then Manage → Pull or Deploy → **Deploy HEAD Commit**.
3. In the web root, copy `config.sample.php` to `config.php` and fill in the database details and `admin_emails`. Everything else (Polar keys and products, webhook, analytics, limits, plan wording) can then be set in **Admin → Settings**, or in `config.php`:
   - the database details
   - `admin_emails`
   - the Polar keys and product IDs, including the yearly `polar_product_pro_yearly` and `polar_product_business_yearly`
4. In **Admin → Settings → Payments**, save your Polar access token and press **Create webhook** (or add `https://agints.tech/webhooks/polar` in Polar yourself for `subscription.*` and `order.paid`).
5. Optional: add a TURN server to `beam_ice` so Beam also connects on networks that block direct connections.
6. Make sure AutoSSL has issued a certificate.

## Local development

```
cp config.sample.php config.php   # set base_url to http://127.0.0.1:8080 and force_https to false
php -S 127.0.0.1:8080 tests/router.php
python3 tests/smoke.py http://127.0.0.1:8080 /tmp/shots / /sign-pdf /beam
```

See the [CHANGELOG](CHANGELOG.md) for every release.

## Licence

MIT for Agints' own code. Vendor libraries keep their own licences (see `assets/vendor/`).
