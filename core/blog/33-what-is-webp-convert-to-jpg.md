---
title: What is a WebP file, and how to convert it to JPG
description: What WebP is, why saved pictures often end up as .webp, why some apps and forms won't take them, and how to turn them into JPG without uploading.
date: 2026-12-17
tool: webp-to-jpg
---
> **Quick answer:** WebP is an image format made by Google to keep pictures small on websites, which is why images you save from the web often end in *.webp*. To turn one into a JPG that opens anywhere, use the free [WebP to JPG](/tools/webp-to-jpg) tool: choose the file, set the quality and a background colour for any transparent parts, and press Download. The conversion happens in your browser.

You right-click a picture on a website, save it, and get a file called something like *product-photo.webp*. Then your photo editor won't open it, a job portal says "only JPG or PNG", or the person you sent it to sees a blank icon. Nothing is wrong with the file. It is just a newer format that not every program and upload form accepts yet.

This guide explains what WebP is, why websites use it, where it still causes trouble, and how to convert it to JPG without losing more quality than you need to.

## What WebP is

WebP is an image format that Google announced in September 2010. It was built from the technology behind VP8, a video format Google acquired when it bought On2 Technologies. The format is now described in an official internet standards document, RFC 9649, published in November 2024, and its registered media type is `image/webp`.

What makes WebP useful is that one format can do the jobs of several older ones:

| Feature | WebP | JPG | PNG | GIF |
|---|---|---|---|---|
| Lossy compression (small photos) | Yes | Yes | No | No |
| Lossless compression (exact pixels) | Yes | No | Yes | Yes, but only 256 colours |
| Transparency | Yes | No | Yes | On or off only |
| Animation | Yes | No | No (APNG is a separate format) | Yes |

Google's own figures say lossless WebP files are 26% smaller than PNGs, and lossy WebP files are 25–34% smaller than comparable JPGs at the same measured quality. Real savings depend on the picture, but smaller is the usual result, and that is the whole point.

## Why websites serve WebP

Every image on a page has to be downloaded before you see it. Smaller images mean faster pages, less mobile data and lower hosting costs. Since all the major browsers can show WebP, many sites, shops and content systems now convert their images to WebP automatically, sometimes without the site owner even knowing.

That is why "Save image as" gives you a WebP: you are saving exactly the file the site sent your browser, and the site chose WebP to save bandwidth. The original photo the site owner uploaded may well have been a JPG.

## Where WebP still causes problems

Browser support is no longer the issue. Apple added WebP to Safari 14 in 2020, with iOS 14 and macOS Big Sur, so every current browser shows it. The trouble is everything outside the browser:

- **Upload forms and portals.** Many forms, especially government, job and exam sites, check the file type and accept only JPG, JPEG or PNG.
- **Older software.** Some older photo editors, office programs and printer apps can't open WebP. Windows Photos only gained native WebP support in 2023.
- **Printing services.** Many photo labs and print shops ask for JPG.
- **Sharing.** If the other person's device or app is older, they may see an unknown file instead of a picture.

When you hit one of these, converting to JPG is the simplest fix, because JPG is accepted almost everywhere.

## What changes when you convert

Converting is not quite like renaming a file. A few things are worth knowing before you start.

**Quality.** A lossy WebP has already thrown away some detail. Converting to JPG can't bring that back, and JPG compression drops a little more. At a high quality setting the difference is invisible to most eyes. The tool uses 90 out of 100 by default, which is a good balance. Raise it towards 100 if you plan to edit the picture further.

**File size.** Don't be surprised if the JPG is *larger* than the WebP. WebP compresses more efficiently, so the same picture usually needs more bytes as a JPG. Lowering the quality to around 80 brings the size down if that matters, for example for a form with a size limit.

**Transparency.** JPG has no transparent pixels. If your WebP is a logo or cut-out with a see-through background, those parts have to become a solid colour. The tool fills them with white by default, and you can pick any colour. If you need to keep the transparency, convert to PNG with [WebP to PNG](/tools/webp-to-png) instead.

**Animation.** An animated WebP is a series of frames. JPG holds a single picture, so only the first frame is saved.

**Hidden details.** The tool redraws the picture and saves a fresh file, so camera details and other metadata stored in the WebP are not copied into the JPG. For most people that is a bonus. If you want to know what else files carry, see our guide on [removing GPS location from photos](/blog/remove-gps-location-from-photos).

## How to convert WebP to JPG, step by step

1. Open [WebP to JPG](/tools/webp-to-jpg).
2. Choose your WebP file, drop it onto the tool, or paste a copied image.
3. Leave **Quality** at 90, or change it: higher for editing and printing, lower for a smaller file.
4. If the picture has transparent parts, set the **Background colour** they should become. White suits most documents and forms.
5. Check the preview. Below it you can see the new size in pixels and kilobytes, next to the size of the original.
6. Press **Download**. The JPG keeps the original file name with a *.jpg* ending.

The tool uses your browser's own image engine to read the WebP and save the JPG. Nothing is uploaded, so it works the same for a screenshot of a private message as for a product photo, and it keeps working on a slow connection once the page has loaded.

## Converting many WebP files at once

The WebP to JPG tool handles one picture at a time. If you have a folder full of WebP files, use the [image converter](/image-converter) instead: choose up to three images at a time on the free plan, pick JPG, and download them all. It also accepts PNG, AVIF, GIF, BMP and other formats, and can shrink the longest side while converting.

If the converted photo is still too large for an upload form, [Compress image](/compress-image) can bring it under a limit such as 200 KB. Our guide to [reducing photo size for online forms](/blog/reduce-photo-size-for-online-forms) covers the other rules forms often have.

## Should you convert at all?

If the file opens and works where you need it, leave it as WebP: it is smaller and looks the same. Convert only when something specific won't take it. And if you run a website, WebP is usually worth using for your own images, since every current browser supports it. The [JPG to WebP](/tools/jpg-to-webp) tool does that direction.

## Frequently asked questions

### What is a WebP file?

WebP is an image format created by Google, first announced in 2010, that makes pictures smaller than JPG or PNG while looking much the same. It supports both lossy and lossless compression, transparency and animation, which is why websites use it to load faster.

### Why do images save as WebP from websites?

Because the website sent your browser a WebP file to make the page load faster. "Save image as" saves exactly what the browser received, so you get the WebP even if the original was a JPG.

### Does converting WebP to JPG lose quality?

A little, because JPG uses lossy compression. At the default quality of 90 the difference is very hard to see. Use a higher setting if you plan to edit or print the picture.

### Why is my JPG bigger than the WebP?

WebP compresses images more efficiently than JPG, so the same picture usually takes more space as a JPG. Lower the quality to around 80 if you need a smaller file.

### What happens to the transparent background?

JPG can't store transparency, so transparent areas become a solid colour. The tool uses white by default and lets you choose another colour. To keep transparency, convert to PNG instead.

### Is my image uploaded when I convert it?

No. The picture is read and converted by your own browser, and the JPG is saved straight to your device. Nothing is sent to a server.
