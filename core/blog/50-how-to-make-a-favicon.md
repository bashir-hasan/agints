---
title: How to make a favicon for your website
description: Which favicon sizes you need, how to make favicon.ico and touch icons from one picture, and the HTML that makes browsers and Google use them.
date: 2026-12-20
tool: favicon-generator
---
> **Quick answer:** Start with a simple, square picture, at least 512 × 512 pixels. Turn it into a `favicon.ico` holding 16, 32 and 48 pixel sizes, plus a 180 × 180 `apple-touch-icon.png` and 192 and 512 pixel PNGs. Upload them to the root of your site and add `<link>` tags to your home page's `<head>`. The free Agints favicon generator makes all of these files from one picture in your browser.

A favicon is the small icon in a browser tab, in bookmarks and history, on a phone's home screen when someone saves your site, and next to your page in Google's results. Without one, your site shows a blank or generic icon, which looks unfinished and makes your tab harder to find among twenty others.

Making one takes a few minutes. The hard part is knowing which sizes go where, and that is mostly what this guide covers.

## The files you need, and where each is used

There is no single favicon size, because each place shows the icon at a different size. This set covers the places that matter today:

| File | Size in pixels | Where it is used |
|---|---|---|
| `favicon.ico` | 16, 32 and 48, in one file | Browser tabs, bookmarks, history, and older software |
| `apple-touch-icon.png` | 180 × 180 | iPhone and iPad home screen, when someone adds your site |
| `icon-192.png` | 192 × 192 | Android home screen and installable web apps |
| `icon-512.png` | 512 × 512 | Splash screens and app stores for installable web apps; also a good large icon for search |

Why these numbers? 180 × 180 is the default touch icon size for current iPhones. For installable web apps, Google's web.dev guidance says Chromium browsers need at least a 192 × 192 and a 512 × 512 icon in the web app manifest. And the ICO format can hold several sizes in one file, so the browser picks 16 pixels for a standard tab and 32 for a high-resolution screen.

## What Google needs to show your favicon in search

Google shows a favicon beside your site's name in search results. Its published guidelines say:

- The icon must be **square** (a 1:1 aspect ratio) and **at least 8 × 8 pixels**, and Google recommends going **larger than 48 × 48** so it looks sharp on different screens.
- Put the `<link>` tag on your **home page**. Google uses one favicon per hostname, and only home pages at the domain or subdomain level, such as `example.com` or `shop.example.com`, not `example.com/shop`.
- Googlebot must be allowed to crawl your home page, and Googlebot-Image must be allowed to crawl the icon file. Check that your `robots.txt` doesn't block either.
- Keep the icon's address stable, and make it a fair visual representation of your brand.

Because the largest size inside a typical `favicon.ico` is 48 pixels, it is worth also linking one of the larger PNGs as an icon, as in the HTML below.

Google updates favicons when it recrawls your home page, so a new icon can take days or weeks to appear in results.

## Design an icon that survives 16 pixels

A 16 × 16 icon has 256 pixels in total. Your full logo, with its wordmark and tagline, will turn into a smudge at that size. What works:

- **One shape or one or two letters.** Use the symbol from your logo, or your initial, not the whole thing.
- **Bold, simple forms.** Thin lines and fine detail vanish when shrunk.
- **Strong contrast.** The icon sits on light tabs and dark tabs. A shape with its own solid background usually reads well on both.
- **Little or no empty margin.** Space around the edges makes the shape smaller still. Fill most of the square.
- **A square source.** If your picture isn't square, decide whether to crop it or fit all of it inside a square.

Always look at the result at real size. The Agints tool shows the 16, 32 and 48 pixel versions without smoothing, pixel by pixel, so you can see exactly what a browser tab will show.

## How to make a favicon with Agints

1. Open the [favicon generator](/tools/favicon-generator).
2. Choose your picture, or drop or paste it onto the tool. JPG, PNG, WebP and SVG all work. A large, square source of 512 pixels or more gives the sharpest results.
3. Pick a **Fit**: **Fill the square (crop)** cuts the edges off a non-square picture so it fills every pixel, while **Fit inside (keep all of it)** shrinks the whole picture to fit, leaving transparent space on the short sides.
4. Tick **Rounded corners** if you want softened corners. The corner radius is 20% of the icon's width.
5. Check the preview of the 16, 32 and 48 pixel versions and the larger icon.
6. Press **Download**. You get a ZIP containing `favicon.ico` (with 16, 32 and 48 pixel images inside), `apple-touch-icon.png` (180 pixels), `icon-192.png` and `icon-512.png`.

The pictures are resized and packed into the ICO file by your browser, so your logo isn't uploaded anywhere. Each size inside the ICO is stored as a PNG image, a format modern browsers read.

If your picture needs work first, the [crop image](/tools/crop-image) tool trims it to a square, [make image square](/tools/square-image) fits a whole picture into a square with a background colour, and [remove background](/remove-background) cuts a logo out of a photo. If your logo is an SVG file, [SVG to PNG](/tools/svg-to-png) makes a large PNG copy for other uses too.

## Add the files to your site

Unzip the download and upload the four files to the root folder of your website, the same folder as your home page, so that `https://yoursite.com/favicon.ico` opens the icon. Then add these three lines inside the `<head>` of your pages, or at least your home page:

- `<link rel="icon" href="/favicon.ico" sizes="48x48">` points browsers to the ICO file.
- `<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">` offers a larger icon, which helps Google and high-resolution screens.
- `<link rel="apple-touch-icon" href="/apple-touch-icon.png">` gives iPhones and iPads their home screen icon.

If you want your site to be installable as a web app, you also need a web app manifest: a small JSON file, usually called `manifest.webmanifest`, linked with `<link rel="manifest" href="/manifest.webmanifest">`. At minimum it holds your site's `name` and an `icons` list with two entries: `{ "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" }` and `{ "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }`. If you are unsure whether the file is valid, see [what JSON is and how to check it](/blog/what-is-json-format-and-validate).

On WordPress and most site builders you don't edit the HTML yourself. Look for a setting called "Site Icon" or "Favicon" and upload the 512 pixel PNG there; the platform makes its own sizes.

## When the new icon doesn't show

Browsers cache favicons stubbornly, often longer than the page itself. If you still see the old icon:

- Open `yoursite.com/favicon.ico` directly to confirm the new file is really there.
- Try a private window, or a different browser, which won't have the old icon cached.
- Clear the site's cached data in your browser settings.
- If you replaced the files but kept the same names, add a version to the link, such as `href="/favicon.ico?v=2"`, so browsers fetch it again.

## Frequently asked questions

### What size should a favicon be?

There isn't one size. Use a `favicon.ico` with 16, 32 and 48 pixel versions for browser tabs, a 180 × 180 PNG for Apple devices, and 192 and 512 pixel PNGs for Android and installable web apps. Google needs a square icon of at least 8 × 8 pixels and recommends larger than 48 × 48.

### Do I still need a favicon.ico file?

It is still the safest choice. Every browser understands it, and many look for `/favicon.ico` automatically even if your page doesn't link it. Add PNG icons alongside it for larger sizes.

### Can I use a PNG or SVG instead of ICO?

Yes. Modern browsers accept PNG icons in a `<link rel="icon">` tag, and many accept SVG. Google accepts any valid favicon format. Keeping a `favicon.ico` as well covers older software.

### Why isn't my favicon showing in Google search results?

Check that the `<link>` tag is on your home page, that the icon is square and larger than 48 × 48, and that `robots.txt` doesn't block Googlebot or Googlebot-Image. Then wait: Google only picks up the change after it recrawls your home page.

### Should a favicon have a transparent background?

It can, but test it on both light and dark browser themes. A dark logo on a transparent background can disappear in a dark tab bar. A solid background shape is the more reliable choice.
