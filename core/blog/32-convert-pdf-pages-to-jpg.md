---
title: How to turn PDF pages into JPG images
description: Convert every page of a PDF, or just the ones you pick, into JPG or PNG images. Which DPI to choose, how big the images will be, and when PNG is better.
date: 2026-12-17
tool: pdf-to-jpg
---
> **Quick answer:** Open the free [PDF to JPG](/pdf-to-jpg) tool, choose your PDF, pick a quality (150 DPI suits most screens and forms, 300 DPI suits printing), type the pages you want or leave it blank for all of them, and press **Convert to images**. Each page becomes its own JPG, drawn in your browser, so the PDF is never uploaded.

A PDF is great for keeping a document exactly as it was laid out, but plenty of places only accept pictures. Social media posts, chat apps that show a preview, slides, some job and government portals that ask for "an image of your certificate", or an email where you want the page visible without anyone opening an attachment. Turning each page into a JPG solves all of these.

This guide covers how to do it, how to choose the right quality, what size the images will come out, and when PNG is the better choice.

## What "converting a PDF to JPG" really does

A PDF page isn't a photo. It is a set of instructions: put this text here in this font, draw this line, place this image. A PDF reader follows those instructions every time you open the file, at whatever size your screen needs, which is why text in a PDF stays sharp when you zoom in.

A JPG is a fixed grid of coloured dots called pixels. To convert, the tool *renders* the page once at a size you choose and saves the result as pixels. After that, the image is fixed: zoom in far enough and you will see the dots, and the text is no longer text you can select or search.

That is why the quality setting matters so much. You are choosing, once, how many pixels the page gets.

## Choosing the DPI

DPI means *dots per inch*. A PDF page has a real-world size, such as A4 (210 × 297 mm) or US Letter (8.5 × 11 inches), and DPI says how many pixels to use for each inch of it. The tool offers three settings. Here is what they produce for the two most common page sizes:

| Setting | A4 page | US Letter page | Good for |
|---|---|---|---|
| Screen (96 DPI) | 793 × 1122 px | 816 × 1056 px | Quick previews, chat messages, thumbnails |
| Good (150 DPI) | 1240 × 1753 px | 1275 × 1650 px | Most uses: social posts, slides, online forms, email |
| Print (300 DPI) | 2480 × 3507 px | 2550 × 3300 px | Printing, small text you need to zoom into, archiving |

Each step up gives sharper text but a bigger file. Going from 150 to 300 DPI doubles the width and the height, so the image has four times as many pixels. A 300 DPI A4 page is about 8.7 million pixels, against about 2.2 million at 150 DPI.

A simple way to decide:

- If the image will only ever be seen on a phone or laptop screen, **150 DPI** is plenty.
- If someone might print it, or the page has small print like a contract or a table of figures, use **300 DPI**.
- If you just need something recognisable, like a cover page for a chat, **96 DPI** keeps it tiny.

### Very large pages

Posters, architectural drawings and other large-format pages can get very big at high DPI. The tool stops at 40 million pixels per page to keep your browser from running out of memory. An A2 page fits at 300 DPI (about 34.8 million pixels), but an A1 or A0 drawing does not, so choose 150 DPI for those. If a page is too big, the tool says so and asks for a lower DPI.

## JPG or PNG?

The tool can save each page as JPG or PNG. They suit different pages:

| | JPG | PNG |
|---|---|---|
| How it stores the image | Lossy: drops detail the eye barely notices to make the file small | Lossless: keeps every pixel exactly |
| Best for | Pages with photos, scanned documents, colourful designs | Pages that are mostly text, line drawings, charts, diagrams |
| File size | Usually smaller for photos and scans | Often smaller for clean text on a white background |
| Accepted everywhere? | Yes, almost every site and app | Nearly everywhere |

The tool saves JPGs at a high quality setting (92 out of 100), so text stays clean, but JPG compression can still leave faint smudges around sharp black letters if you look closely. For a page that is mostly text, PNG keeps the edges crisp and is often no bigger. When a form says "JPG only", choose JPG; otherwise pick whichever looks best for your page.

One more difference: the tool paints a white background behind every page before drawing it. That means pages without a background in the PDF won't come out transparent or black in either format.

## How to convert PDF pages to JPG, step by step

1. Open [PDF to JPG](/pdf-to-jpg).
2. Tap **Choose or drop a PDF** and pick your file. The tool shows its name, size and number of pages.
3. Choose the **Format**: JPG or PNG.
4. Choose the **Quality**: Screen (96 DPI), Good (150 DPI) or Print (300 DPI).
5. In **Pages**, leave it empty to convert every page, or type the pages you want, such as `1-3, 5`.
6. Press **Convert to images**. Each page appears as a small preview with a download link as it is drawn.
7. If you converted one page, it downloads straight away. For several, press **Download all as ZIP** to get them in one file.

Images are named after your PDF and the page number, for example *certificate-page-1.jpg*, so they stay in order.

The tool uses pdf.js, the PDF engine built into Firefox, running inside the web page. It reads the PDF from your device and draws the pages on your device. Nothing is uploaded, which is useful when the PDF is a certificate, ID scan, contract or bank document.

## Picking just the pages you need

The **Pages** box understands simple lists and ranges:

- `2` converts page 2 only.
- `1-4` converts pages 1, 2, 3 and 4.
- `1, 3, 7-9` converts pages 1, 3, 7, 8 and 9.
- Leaving it empty converts the whole document.

Page numbers here are the physical order in the file, starting at 1, not the numbers printed on the pages. If a report has a cover and a contents page before "page 1", the printed page 1 might be page 3 in the file. Numbers beyond the end of the document are ignored, and a backwards range like `5-2` is read as `2-5`.

## When the tool says the PDF is password-protected

PDFs that need a password to open can't be drawn until they are unlocked, because their contents are encrypted. If you have the password, save an unlocked copy first with [Unlock PDF](/unlock-pdf), then convert that copy. Our guide on [removing the password from a bank statement](/blog/remove-password-from-bank-statement-pdf) walks through it.

## Going the other way, and other useful tools

- To turn photos or images back into a single PDF, use [JPG to PDF](/jpg-to-pdf).
- If you want the *text* from a page rather than a picture of it, [PDF to Word](/pdf-to-word) gives you editable text.
- To extract a few pages as a smaller PDF instead of images, use [Organize PDF](/organize-pdf).
- If a page image is too large for an upload form, [Compress image](/compress-image) can shrink it to a target size.

## Frequently asked questions

### How do I convert a PDF to JPG for free?

Open the PDF to JPG tool, choose your PDF, pick JPG and a quality, and press Convert to images. Each page is saved as its own JPG, and several pages download together as a ZIP. It is free and runs in your browser.

### What DPI should I use to convert a PDF to JPG?

Use 150 DPI for anything viewed on a screen, such as social posts, slides and online forms. Use 300 DPI if the image will be printed or has small text. 96 DPI is fine for quick previews.

### Can I convert just one page of a PDF to JPG?

Yes. Type the page number in the Pages box, for example 3, or a list such as 1-3, 5. Leave it empty to convert every page.

### Is the text still selectable after converting to JPG?

No. A JPG is a picture of the page, so the text can no longer be selected, copied or searched. If you need the text, convert the PDF to Word instead, or keep the original PDF alongside the images.

### Is my PDF uploaded when I convert it?

No. The pages are drawn by pdf.js inside your browser and saved straight to your device. The PDF never leaves your phone or computer.

### Why is my converted image blurry?

The quality setting was probably too low for how you are using it. A page rendered at 96 DPI looks soft when zoomed or printed. Convert again at 150 or 300 DPI.
