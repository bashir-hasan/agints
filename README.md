# Agints

**Everyday tools that never upload your files.**

Agints is 27 private tools for PDFs and photos that run entirely in your browser. You can sign, compress, redact, protect, convert and scan files, then save the result straight back to your device. The files never reach a server: not ours, not anyone's. The tools work on any phone or computer, need no sign-up, and keep working offline once loaded.

🌐 Live at **https://agints.tech** · 🎬 Try the demo accounts at **https://agints.tech/demo**

## Games

/games has four daily puzzles (Five, Crowns, Zip, Sun & Moon) and six classics (Block drop, Colour sort, 2048, Snake, Memory match, Tic-tac-toe). Everything runs in the browser.

## Why

Most free "online PDF" sites upload your passport, payslip or contract to their servers to process it. Agints does the same jobs inside the browser with WebAssembly and modern web APIs. Because there is nothing to store, there is nothing to leak.

## Tools

### PDF
| Tool | What it does |
|---|---|
| Sign & fill a PDF | Draw, type or upload a signature, add text and dates, fill form fields |
| Fill PDF forms | Fill fillable PDF forms like a web form; autofill name, email and address from a profile kept only in your browser |
| Compress PDF | Make PDFs small enough for email and upload forms |
| Organize PDF pages | Reorder, rotate, delete and split pages |
| Redact PDF | Black out text for real: redacted pages are rebuilt so the hidden text is gone |
| Protect PDF | 256-bit AES password, optional print, copy and edit restrictions (QPDF in WebAssembly) |
| Unlock PDF | Remove the password from your own PDF, only with its real password (no guessing or cracking) |
| Page numbers & watermark | "Page 1 of 9", DRAFT or CONFIDENTIAL stamps, several PDFs at once |
| PDF to Word | Editable .docx with headings, bold, lists and page breaks; scanned pages read with OCR |
| PDF to JPG | Pages to JPG or PNG at 96, 150 or 300 DPI |
| Hidden data checker | Shows author, company, GPS, comments and tracked changes hidden in PDFs, photos and Office files, then saves a clean copy |

### Photos and scanning
| Tool | What it does |
|---|---|
| Document scanner | Finds the page in a photo, straightens it, cleans it up and makes a multi-page PDF |
| JPG to PDF | Photos to one tidy PDF, in your order, on A4 or Letter |
| Compress image | Quality slider or a size limit like "under 200 KB" |
| Resize image | Pixels, percentage or social-media sizes; fit or crop |
| HEIC to JPG | iPhone photos to JPG |
| Photo privacy cleaner | Removes location and camera data from photos |
| Signature from a photo | A photo of your signature on paper becomes a see-through PNG |
| Image to text (OCR) | Text from photos and scans in 12 languages |

### Everyday
| Tool | What it does |
|---|---|
| Beam | Send files and text straight from one device to another over encrypted WebRTC: no cloud and no account. Share an 8-character code or a QR code. |
| CV & resume builder | Clean, ATS-friendly CVs as PDF |
| Invoice & receipt maker | Professional invoices and receipts as PDF |
| QR codes that never expire | Static QR codes for links, Wi-Fi and contacts |
| Read aloud | Listen to PDFs and text with the browser's voices |
| Magnifier & large print | Phone camera magnifier with text reading |
| Private file tools | Merge PDFs, photos to PDF, shrink photos, ID and visa photos |
| Subscription finder | Find recurring charges in a bank statement export |

## Plans

| | Free | Pro | Business |
|---|---|---|---|
| Price | $0 | $4/month or $44/year (1 month free) | $19/month or $190/year (2 months free) |
| Tasks | 10 a day | Unlimited | Unlimited |
| Batch mode | 3 files at a time | Any number, ZIP download | Any number, ZIP download |
| Embed tools on your own websites | | | Up to 5 websites |
| Your brand on embedded tools | | | Colour, company name, hide "Powered by" |
| Embed analytics | | | Opens, tasks and websites, 30 days |
| Team seats | | | 5 people with unlimited use |
| WordPress plugin | | | Block and `[agints]` shortcode |

Accounts are optional; the tools never need one. Payments run through [Polar](https://polar.sh). Signed-in users can log out on every other device from their account page.

## For reviewers

- **Demo:** `/demo` opens shared Pro, Business and read-only admin accounts with one click.
- **Admin area:** dashboard with revenue and usage charts, analytics (pages, devices, countries, referrers, UTM), users (search, plans, roles, blocking), payment events, a **blog manager** (write, edit, schedule, hide, delete) and **settings** for limits, Google Analytics/Plausible, Polar keys, products, one-click webhook, plan wording and Beam servers.
- **Public usage numbers:** https://agints.tech/stats shows daily counts per tool (tool name only).
- **Blog:** 19 guides at `/blog`, with an RSS feed.

## How it is built

- **PHP 8 + vanilla JavaScript**, no frameworks, no build step. Runs on ordinary cPanel hosting.
- **Strict Content Security Policy:** `script-src 'self' 'wasm-unsafe-eval'`. No inline scripts, no CDNs, no third-party trackers.
- **Open-source engines**, stored in `assets/vendor/` with their licences and credited on [/about](https://agints.tech/about#built-with):
  - pdf.js and pdf-lib for reading and writing PDFs
  - QPDF (WebAssembly) for PDF encryption
  - tesseract.js for OCR
  - heic-to/libheif for HEIC photos
  - exifr for photo metadata
  - qrcode-generator for QR codes
- **Works offline and installs as an app (PWA).** The service worker (`/sw.js`) is generated from the tool list.
- **One tool registry:** `core/tools.php` drives the homepage, routes, sitemap, FAQs, app shortcuts and the WordPress plugin's tool list.
- **Security:**
  - Hashed passwords and rate-limited sign-in.
  - Every form is protected against cross-site request forgery.
  - Secure session cookies, idle timeouts, and "log out everywhere".
  - HSTS, plus COOP and CORP isolation.
  - Read-only demo accounts.
  - Free limits are counted per device, per account and per network (IP addresses are hashed).
- **SEO and AI search:**
  - Canonical URLs, Open Graph and JSON-LD on every page, with an FAQ on each tool page.
  - `/sitemap.xml`, `/llms.txt` and `/llms-full.txt` are generated automatically.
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
