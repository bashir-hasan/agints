# Blog guide queue

Five guides a day, taken from the top of "Next up". Move each one to "Done" with its file name once it is published.

## Writing standard (every guide)

- 1,000–2,000 words. Written for a person first: plain words, short sentences, British-neutral spelling as used elsewhere on the site.
- Start with a `> **Quick answer:**` block of 2–3 sentences that fully answers the title. Search engines and AI assistants quote this.
- One clear idea per `##` section. Use a table where numbers or options are compared.
- Facts must be true and checked: work out every number with code, check standards and rules against an official source (search the web), and describe the tool only as it really works (read its view and JavaScript in the repo). Never invent statistics, studies, quotes or user counts.
- A numbered "how to" section using the real tool, linked with its real address (`/compress-pdf` for main tools, `/tools/<slug>` for kit tools).
- Link 2–5 genuinely related Agints tools or guides. Only link addresses that exist.
- End with `## Frequently asked questions` and 4–6 `### question` headings, each followed by a short answer. These become FAQPage data automatically.
- Front matter: `title`, `description` (under 160 characters), `date` (today), `tool` (the tool's slug).
- File name: next number, then the address, e.g. `core/blog/26-how-many-words-is-a-page.md`.
- Each guide must answer a different question in a different way. Don't reuse paragraphs or the same outline across guides. Skip a topic rather than write a thin one.
- No keyword stuffing, no "best ever" claims, no comparisons that name and criticise other companies.

## Next up

1. hidden-data: What hidden data your files carry, and how to remove it. **Skipped on 22 December 2026:** the PDF clean in assets/js/hidden-data.js (and `strip` in assets/js/kit/kinds/pdf.js) unlinks the XMP metadata block, removed comments and attachments but pdf-lib still writes those objects into the saved file, so an author name in uncompressed XMP can still be read in the "clean" copy. Fix the tool (drop unreachable objects before saving) before writing this guide. **Still skipped on 23 December 2026:** neither file has changed since.

## Done

- 21-how-to-calculate-emi.md (loan-calculator), 15 December 2026
- 22-how-long-should-a-password-be.md (password-generator), 15 December 2026
- 23-remove-background-from-photo-free.md (remove-background), 15 December 2026
- 24-convert-pdf-to-word-editable.md (pdf-to-word), 15 December 2026
- 25-convert-jpg-photos-to-pdf.md (jpg-to-pdf), 15 December 2026
- 26-how-many-words-is-a-page.md (word-counter), 16 December 2026
- 27-work-out-exact-age.md (age-calculator), 16 December 2026
- 28-how-to-calculate-a-percentage.md (percentage-calculator), 16 December 2026
- 29-scan-documents-with-your-phone.md (scanner), 16 December 2026
- 30-password-protect-pdf-before-email.md (protect-pdf), 16 December 2026
- 31-remove-password-from-bank-statement-pdf.md (unlock-pdf), 17 December 2026
- 32-convert-pdf-pages-to-jpg.md (pdf-to-jpg), 17 December 2026
- 33-what-is-webp-convert-to-jpg.md (webp-to-jpg), 17 December 2026
- 34-crop-photo-to-exact-size-or-ratio.md (crop-image), 17 December 2026
- 35-what-is-json-format-and-validate.md (json-formatter), 17 December 2026
- 36-add-or-remove-vat-gst-from-price.md (vat-calculator), 18 December 2026
- 37-how-compound-interest-works.md (compound-interest-calculator), 18 December 2026
- 38-work-out-discount-and-final-price.md (discount-calculator), 18 December 2026
- 39-does-pomodoro-technique-work.md (pomodoro-timer), 18 December 2026
- 40-ways-to-use-a-countdown-timer.md (countdown-timer), 18 December 2026
- 41-title-case-vs-sentence-case.md (case-converter), 19 December 2026
- 42-character-limits-posts-bios-titles.md (character-counter), 19 December 2026
- 43-count-days-between-two-dates.md (date-difference-calculator), 19 December 2026
- 44-count-working-days-excluding-holidays.md (working-days-calculator), 19 December 2026
- 45-schedule-meeting-across-time-zones.md (time-zone-converter), 19 December 2026
- 46-what-is-a-uuid-v4-vs-v7.md (uuid-generator), 20 December 2026
- 47-what-is-a-hash-md5-sha1-sha256.md (hash-generator), 20 December 2026
- 48-what-is-base64-and-when-to-use-it.md (base64-encode), 20 December 2026
- 49-check-colour-contrast-wcag.md (contrast-checker), 20 December 2026
- 50-how-to-make-a-favicon.md (favicon-generator), 20 December 2026
- 51-markdown-basics-convert-to-html.md (markdown-to-html), 21 December 2026
- 52-convert-csv-to-json-and-back.md (csv-to-json), 21 December 2026
- 53-record-your-voice-online-free.md (voice-recorder), 21 December 2026
- 54-record-your-screen-without-installing.md (screen-recorder), 21 December 2026
- 55-send-files-phone-to-computer-without-cable.md (beam), 21 December 2026
- 56-make-digital-signature-from-photo.md (signature-from-photo), 22 December 2026
- 57-add-page-numbers-to-pdf.md (page-numbers), 22 December 2026
- 58-percentage-increase-and-decrease.md (percentage-change-calculator), 22 December 2026
- 59-calculate-gpa-4-0-scale.md (gpa-calculator), 22 December 2026
- 60-how-much-to-tip-and-split-bill.md (tip-calculator), 22 December 2026
- 61-how-reading-time-is-estimated.md (reading-time), 23 December 2026
- 62-compare-hourly-monthly-yearly-pay.md (salary-converter), 23 December 2026
- 63-what-is-a-unix-timestamp.md (unix-timestamp-converter), 23 December 2026
- 64-hex-rgb-hsl-colours-explained.md (color-converter), 23 December 2026
