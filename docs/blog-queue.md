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
- Topics are SEO-friendly questions people really search for, one guide per tool. Never write a second guide for a tool that already has one (check `tool:` in core/blog/*.md).
- When "Next up" has fewer than 5 topics, add new ones first: pick tools in core/kit/*.php and core/views/tools/ with no guide yet, and phrase each as a question or how-to.
- No keyword stuffing, no "best ever" claims, no comparisons that name and criticise other companies.

## Next up

1. hidden-data: What hidden data your files carry, and how to remove it (unblocked on 24 December 2026: the PDF clean bug is fixed in 3.64.1)
2. fill-pdf-form: How to fill in a PDF form on your phone or computer without printing it
3. resize-image: How to resize a photo to exact pixels without stretching it
4. image-converter: PNG vs JPG vs WebP: which image format to use, and how to convert
5. compress-image: How to compress images for a website without visible quality loss
6. data-size-converter: KB vs KiB, GB vs GiB: why a 1 TB drive shows about 931 GB
7. roi-calculator: How to calculate ROI, and why annualised ROI matters
8. cagr-calculator: What CAGR is and how to calculate compound annual growth
9. freelance-rate-calculator: How to work out your freelance hourly rate from the income you want
10. overtime-calculator: How overtime pay is calculated: time and a half and double time
11. pay-rise-calculator: How to work out a pay rise as a percentage
12. inflation-calculator: How inflation shrinks the value of money over time
13. simple-interest-calculator: Simple interest vs compound interest, with worked examples
14. savings-goal-calculator: How much to save each month to reach a savings goal
15. fixed-deposit-calculator: How fixed deposit interest is worked out (monthly, quarterly or yearly)
16. recurring-deposit-calculator: How recurring deposit (DPS) maturity is calculated
17. depreciation-calculator: Straight-line vs reducing-balance depreciation explained
18. unit-price-calculator: How to compare unit prices to find the cheapest pack
19. late-payment-calculator: How to charge interest on a late invoice
20. customer-lifetime-value: How to calculate customer lifetime value and the LTV to CAC ratio
21. ab-test-calculator: How to tell if an A/B test result is significant or just chance
22. nps-calculator: What Net Promoter Score is and how to calculate it
23. ad-cost-calculator: CPM, CPC and CTR explained, with the formulas
24. conversion-rate-calculator: How to calculate conversion rate and what changes it
25. engagement-rate-calculator: How social media engagement rate is calculated
26. zakat-calculator: How to calculate zakat on savings, gold and business stock
27. fuel-cost-calculator: How to work out the fuel cost of a trip
28. temperature-converter: Celsius to Fahrenheit: the formula and a quick mental shortcut
29. cooking-converter: Cups to grams: converting recipe measurements
30. week-number: ISO week numbers explained: what week is it?
31. leap-year-checker: How leap years work, and why 1900 was not one
32. date-calculator: How to add or subtract days, weeks or months from a date
33. time-duration-calculator: How to add up hours and minutes for a timesheet
34. due-date-calculator: How a pregnancy due date is estimated
35. grade-calculator: How to calculate a weighted grade
36. average-calculator: Mean, median and mode: which average to use
37. fraction-calculator: How to add, subtract, multiply and divide fractions
38. aspect-ratio-calculator: What aspect ratio means (16:9, 4:3) and how to resize to one
39. rounding-calculator: Rounding rules explained, including rounding half to even
40. scientific-notation-converter: How scientific notation works
41. readability-checker: What readability scores mean and how to improve them
42. keyword-density-checker: Keyword density: what it is and why stuffing backfires
43. slug-generator: How to write a good URL slug
44. lorem-ipsum: What lorem ipsum is and when to use placeholder text
45. fancy-text-generator: How fancy Unicode fonts work, and why screen readers struggle with them
46. remove-duplicate-lines: How to remove duplicate lines from a list
47. compare-lists: How to compare two lists and find what is missing
48. csv-to-excel: Opening a CSV in Excel without losing leading zeros or dates
49. text-encoding-converter: UTF-8 explained, and how to fix garbled characters
50. line-ending-converter: CRLF vs LF line endings and how to convert them
51. regex-tester: Regular expressions for beginners, with examples you can test
52. jwt-decoder: What a JWT is and how to read one safely
53. url-encode: URL encoding explained: why spaces become %20
54. number-base-converter: Binary, octal, decimal and hexadecimal explained
55. chmod-calculator: Linux file permissions: what chmod 755 and 644 mean
56. subnet-calculator: Subnetting and CIDR notation explained
57. http-status-codes: HTTP status codes explained: 200, 301, 404, 500 and more
58. json-to-yaml: JSON vs YAML: differences and how to convert
59. robots-txt-generator: How to write a robots.txt file
60. sitemap-generator: How to make an XML sitemap for your site
61. htaccess-redirect-generator: 301 vs 302 redirects, and how to set them up in .htaccess
62. open-graph-generator: Open Graph tags explained: control how links look when shared
63. email-signature-generator: How to make an HTML email signature that works in every inbox
64. whatsapp-link-generator: How to make a WhatsApp click-to-chat link
65. youtube-chapters: How to add chapters to a YouTube video
66. social-image-sizes: Social media image sizes for posts, profiles and covers
67. totp-generator: How authenticator app codes (TOTP) work
68. passphrase-generator: Passphrases vs passwords: why four random words work
69. encrypt-file: How to encrypt a file with a password before you share it
70. luhn-checker: How the Luhn check catches typos in card and ID numbers
71. iban-validator: What an IBAN is and how its check digits work
72. isbn-converter: ISBN-10 vs ISBN-13 and how to convert between them
73. caesar-cipher: How the Caesar cipher works, and how to crack it
74. rotate-pdf: How to rotate PDF pages and save them the right way up
75. pdf-to-text: How to extract text from a PDF
76. flatten-pdf: What flattening a PDF means and when you need it
77. grayscale-pdf: How to convert a PDF to black and white for printing
78. pdf-booklet-maker: How to print a PDF as a folded booklet
79. watermark-image: How to watermark photos before posting them
80. color-blindness-simulator: How colour blindness changes what people see in your design
81. px-to-rem: px vs rem in CSS and how to convert
82. gradient-generator: CSS gradients explained, with examples
83. audio-converter: MP3, WAV, OGG and M4A: which audio format to use
84. extract-audio-from-video: How to get the audio out of a video file
85. create-zip: How to zip files, and when compressing actually helps
86. nato-phonetic-alphabet: The NATO phonetic alphabet and how to spell things over the phone

## Blocked

Topics waiting on a tool fix. Don't take these until the fix lands.

- (none)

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
- 65-profit-margin-vs-markup.md (profit-margin-calculator), 24 December 2026
- 66-break-even-point-explained.md (break-even-calculator), 24 December 2026
- 67-how-bmi-is-calculated.md (bmi-calculator), 24 December 2026
- 68-cron-expression-explained.md (cron-explainer), 24 December 2026
- 69-what-are-utm-parameters.md (utm-builder), 24 December 2026
