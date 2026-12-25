---
title: How to compress images for a website without visible quality loss
description: Make website images smaller without visible loss. Get the pixel size right first, then pick a format and quality. Real test numbers and a simple routine.
date: 2026-12-25
tool: compress-image
---
> **Quick answer:** First resize each image to the largest size it's actually shown on the page (twice that for sharp phone and laptop screens), then save photos as JPG or WebP at a quality of about 75–85%. Those two steps usually cut a phone photo to a small fraction of its original size with no difference anyone will notice. The free [Compress image](/compress-image) tool does both in your browser, one photo or many.

Images are often the heaviest part of a web page. A single photo straight off a phone can be several megabytes, and a page with a handful of them can take seconds to appear on a mobile connection. The good news is that most of that weight is invisible: pixels the screen never shows, and detail the eye can't see. Remove those and the page gets lighter without looking any different.

## Step one: the right number of pixels

The biggest saving almost never comes from the quality slider. It comes from not sending pixels nobody sees.

A browser can only show as many pixels as the space on the page allows. If a photo is displayed 800 pixels wide, a 4032-pixel-wide original is mostly wasted. High-density screens do use extra pixels: many phones and laptops have a *device pixel ratio* of 2 or more, which means an image shown 800 pixels wide looks sharpest with about 1600 real pixels. Google's web.dev guide on image performance makes the same point: an image in a 500 × 500 box is ideally 500 × 500, and the ideal size grows on higher-density screens.

So for an image shown 800 pixels wide, a sensible target is 1600 pixels wide. A 4032 × 3024 phone photo has about 6.35 times as many pixels as a 1600 × 1200 version. Resizing alone removes most of the file.

| Where the image appears | Shown about this wide | A good width to save |
|---|---|---|
| Full-width hero or banner | 1200–1440 px | 2000–2400 px |
| Inside an article or blog post | 700–800 px | 1400–1600 px |
| Half-width or two-column image | 400–600 px | 800–1200 px |
| Thumbnail or card | 200–300 px | 400–600 px |

These are starting points: measure your own layout (in the browser, right-click the image and inspect it to see its displayed size).

## Step two: a sensible quality setting

JPG and WebP let you trade quality for size. The relationship isn't a straight line: the first steps down from maximum quality save a lot, and the picture barely changes, while very low settings save little more and start to look blocky.

To show the shape of that curve with real numbers, we saved a 741 × 500 test photo (the "motorcycle" image that ships with scikit-image) at different quality settings using the Pillow image library. Saved as a lossless PNG, it was 630 KB.

| Quality | JPG | WebP |
|---|---|---|
| 95 | 166.0 KB | 133.1 KB |
| 90 | 116.0 KB | 94.4 KB |
| 85 | 92.9 KB | 72.7 KB |
| 80 | 79.4 KB | 59.4 KB |
| 75 | 69.7 KB | 48.7 KB |
| 60 | 53.4 KB | 40.6 KB |
| 50 | 46.9 KB | 36.4 KB |

Going from 95 down to 75 cut the JPG by 58%. Going on down to 50 only saved another 23 KB, and that's where blockiness and smearing start to show in skies, skin and smooth gradients. At the same quality number, WebP came out smaller every time; at 75 it was about 30% smaller than the JPG. Different encoders, including the one in your browser, give somewhat different numbers, but the curve looks the same.

The same photo resized to half its width and height (370 × 250) and saved as a JPG at quality 80 was 25.9 KB, about two-thirds smaller than the full-size version at the same quality. That's step one beating step two.

Google's Lighthouse audit uses a similar rule of thumb: in its "Efficiently encode images" check, it re-saves each JPEG at quality 85 and flags the image if that would save 4 KiB or more.

## Step three: the right format

- **Photos:** JPG works everywhere; WebP is smaller and supported by all current browsers.
- **Screenshots, logos, charts, icons:** PNG, or lossless WebP. These compress very well without loss, while JPG adds smudges around text.
- **Logos and icons that must stay sharp at any size:** SVG, if you have it.

Our comparison of [PNG, JPG and WebP](/blog/png-vs-jpg-vs-webp-which-image-format) goes into more detail, with file sizes for a photo and a chart.

## How to compress images, step by step

1. Open [agints.tech/compress-image](/compress-image) and choose or drop your photos (JPG, PNG or WebP). Up to 3 at a time are free.
2. In **Longest side, in pixels**, enter the width you worked out in step one, such as 1600 or 2000. Photos already smaller than that are left at their size.
3. Choose how small:
   - **Choose a quality** and set the slider (75% is the default) if you want consistent quality across all images.
   - **Under a size limit**, such as 200 KB, if you have a hard budget per image.
4. Under **Save as**, pick **WebP (smallest)** for your own site, or **JPG** if the image will be used elsewhere too. "Same as the original" keeps each file's format.
5. Press **Compress photos**. Each result shows its size before and after, and the total saving appears at the end. Save each one or use **Download all as ZIP**.
6. Open a couple of the results at full size and compare them with the originals before publishing.

## What "under a size limit" actually does

When you set a size limit, the tool searches for the highest quality that fits. For JPG and WebP it tries qualities between 30% and 95%, homing in on the best one that comes in under your limit. If even 30% is too big, it shrinks the pixel size by about a fifth and tries again, up to eight times. PNG has no quality setting, so for PNGs it only reduces the pixel size, step by step, until the file fits.

That makes size limits handy for upload forms with strict rules. For a website, though, a fixed quality with the right pixel size usually looks better, because each image gets the bytes it needs rather than squeezing a detailed photo into the same budget as a plain one. If you set a very small limit and a big photo, the result can be noticeably blurry; the tool tells you if it can't get a photo under the limit at all.

## A few extras that help

- **Hidden data is removed.** The compressed file is a fresh image drawn by your browser, so it doesn't carry the original's EXIF data such as GPS location and phone model. That saves a few kilobytes and protects your privacy.
- **Transparent PNGs saved as JPG get a white background**, because JPG has no transparency. Choose WebP or "same as the original" to keep it.
- **Lazy loading** helps too. Adding `loading="lazy"` to images further down the page tells the browser not to download them until they're near the screen. Don't lazy-load the main image at the top of the page, which should appear as quickly as possible.
- **Page speed is measured.** Google's guidance treats a Largest Contentful Paint of 2.5 seconds or less as good, measured at the 75th percentile of page visits. A large, uncompressed hero image is a common reason pages miss it.

If you need exact dimensions rather than a smaller file, such as 1200 × 630 for link previews, use [Resize image](/resize-image), which can crop to fill an exact size.

## Frequently asked questions

### What quality should I use for website images?

For most photos, 75–85% for JPG or WebP is a good range: much smaller than the maximum, with no difference most people can see. Go higher for images where fine detail matters, such as product close-ups.

### What size should a website image be in KB?

There's no single right number, because it depends on the image's displayed size and content. Get the pixel size right and use a sensible quality, and most in-article photos land somewhere in the tens to low hundreds of kilobytes.

### Does compressing an image reduce its quality?

JPG and WebP compression is lossy, so some detail is removed, but at moderate settings it's very hard to see. Resizing a photo down to the size it's shown on the page doesn't lose anything the visitor would have seen.

### Is WebP better than JPG for websites?

It's usually smaller at the same visible quality, and all current browsers support it, so for images on your own site it's a good default. Keep JPG for images that will also be downloaded, emailed or used in other apps.

### Are my photos uploaded when I compress them?

No. Your browser decodes and re-saves each photo on your device. The photos never leave it.

### Can I compress PNG screenshots?

Yes. Choose "same as the original" to keep them as PNG; with a size limit, the tool reduces the pixel size until the file fits. Saving screenshots as WebP is often smaller still.
