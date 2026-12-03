# Agints

**Everyday tools that never upload your files.** Free to start (10 tasks a day), no sign-up, works on any phone or computer, and keeps working offline. Every tool runs in the browser: files are read and changed on your own device and saved straight back to it.

Live at **https://agints.tech**.

## Tools

| Tool | Area | Runs on |
|---|---|---|
| Sign & fill a PDF | Government & documents | pdf.js (Apache-2.0), pdf-lib (MIT) |
| CV & resume builder | Jobs | pdf-lib (MIT) |
| Photo privacy cleaner | Security | exifr (MIT), canvas |
| Read aloud | Education | pdf.js (Apache-2.0), browser speech |
| Invoice & receipt maker | Small business & finance | pdf-lib (MIT) |
| Video compressor | Communication | Mediabunny (MPL-2.0) + WebCodecs |
| HEIC to JPG | Media & photos | heic-to CSP build + libheif (LGPL-3.0, unmodified, replaceable) |
| Image to text (OCR) | Work & office | tesseract.js (Apache-2.0), 12 languages |
| QR codes that never expire | Shops & small business | qrcode-generator (MIT) |
| Magnifier & large print | Health & accessibility | camera, tesseract.js, browser speech |
| Compress PDF | Online forms & uploads | pdf.js, pdf-lib |
| Organize PDF pages | Office & admin | pdf.js, pdf-lib |
| Redact PDF | Legal & privacy | pdf.js, pdf-lib (redacted pages rebuilt, text removed) |
| Private file tools (merge PDFs, photos to PDF, shrink photo, ID/visa photo) | Travel & visas | pdf-lib (MIT), canvas |
| Subscription finder | Banking | plain JavaScript |

See the [CHANGELOG](CHANGELOG.md) for details.

## What we built, and what we used

The product, tool designs and privacy approach are original to Agints. Inside the tools, open-source libraries do the heavy lifting (pdf.js, pdf-lib, tesseract.js, Mediabunny, heic-to/libheif, exifr, qrcode-generator). Each is stored in `assets/vendor/` with its licence, used unmodified, and credited on https://agints.tech/about#built-with. Agints was built by its founder with help from AI coding assistants (Anthropic's Claude).

## Accounts, plans and payments

Accounts are optional; the tools never need one. Free: 10 finished tasks a day (`free_daily_limit`), counted in the browser for guests and per account for signed-in users. Pro: unlimited. Business: unlimited plus embedding on the customer's own websites (embedded tools are unlimited for their visitors). Payments run through Polar: set `polar_*` in `config.php`, create a webhook endpoint at `https://agints.tech/webhooks/polar` for `subscription.*` and `order.paid` events, and list admin emails in `admin_emails`. For yearly billing (Pro $44 with one month free, Business $190 with two months free) create two more Polar products and put their IDs in `polar_product_pro_yearly` and `polar_product_business_yearly`; the pricing page's Monthly/Yearly switch sends people to the right one. The admin area is at `/admin`. Business accounts get team seats (`business_seats`, default 5), branding and analytics for embeds, and a WordPress plugin at `/downloads/agints-tools.zip` (needs PHP's zip extension). Beam (`/beam`) needs the database and works with the default STUN servers; for networks that block direct connections, add a TURN server to `beam_ice`. The AI tools (Transcribe, Private translator, Ask your PDF) need their models: sign in as admin and open **Admin → AI models** to install them (77–115 MB each, downloaded by the server from Hugging Face into `assets/models`).

## Blog, SEO and AI search

Posts are Markdown files in `core/blog/` (`NN-slug.md` with `title`, `description`, `date`, `tool` front matter). A future `date` schedules a post. Every page has canonical, Open Graph and JSON-LD; tool pages add an FAQ. `/sitemap.xml`, `/blog/feed.xml`, `/llms.txt` and `/llms-full.txt` are generated.

## Demo and admin

`/demo` opens shared Pro, Business and read-only admin accounts for reviewers. The admin area (`/admin`) has a dashboard, analytics, users (search, plans, roles, block/unblock, password reset) and payment events.

## Usage numbers

Anonymous daily counts per tool (page opens and finished tasks, tool name only) are public at https://agints.tech/stats.

## How it is built

- PHP 8 + vanilla JavaScript, no frameworks.
- Strict Content Security Policy: `script-src 'self' 'wasm-unsafe-eval'`. No inline scripts, no CDNs. `wasm-unsafe-eval` only allows WebAssembly, not `eval()`.
- Libraries are stored in `assets/vendor/` next to their licences.
- The tool list lives in `core/tools.php`. It drives the homepage grid, routes, sitemap, app shortcuts and the service worker's offline list (`/sw.js` is generated).
- A database is optional. If configured, it stores only anonymous daily page counts per tool (no IPs, no content), shown at `/setup?key=ADMIN_KEY`.

## Install on cPanel

1. Add `agints.tech` as a domain. Its folder should be `$HOME/agints.tech/` (or edit `.cpanel.yml`).
2. Git Version Control → Create → clone `https://github.com/bashir-hasan/agints.git` into `repositories/agints`. Then Manage → Pull or Deploy → **Deploy HEAD Commit**.
3. In the web root, copy `config.sample.php` to `config.php`. Set `admin_key`, the database details (needed for accounts, payments and usage numbers), `admin_emails` and the Polar keys.
4. Make sure AutoSSL has issued a certificate.

## Local development

```
cp config.sample.php config.php   # set base_url to http://127.0.0.1:8080 and force_https to false
php -S 127.0.0.1:8080 tests/router.php
python3 tests/smoke.py http://127.0.0.1:8080 /tmp/shots / /files
```

## Licence

MIT for Agints' own code. Vendor libraries keep their own licences (see `assets/vendor/`).
