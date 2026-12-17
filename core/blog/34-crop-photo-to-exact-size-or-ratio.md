---
title: How to crop a photo to an exact size or ratio
description: Cropping to a ratio vs exact pixels, how much of your photo each shape keeps, and how to get sizes like 1080 × 1350 right first time.
date: 2026-12-17
tool: crop-image
---
> **Quick answer:** To crop to a shape, such as square or 4:5, use the free [Crop image](/tools/crop-image) tool, pick the shape and choose which part of the photo to keep. To end up at an exact size, such as 1080 × 1350 pixels, crop to the matching ratio first (4:5 in this case), then resize; or use [Resize image](/resize-image), which can crop and resize to exact pixels in one step.

"Crop to 1:1", "upload a 4:5 image", "must be 600 × 600 pixels": instructions like these show up on social media, online shops, job portals and ID forms. They sound similar but ask for two different things, and mixing them up is the usual reason a crop comes out too small, blurry or chopped in the wrong place.

This guide explains the difference, shows how much of a typical photo each common shape keeps, and walks through getting both a ratio and an exact size right.

## Ratio and size are not the same thing

An **aspect ratio** describes shape only: how wide a picture is compared with how tall. 1:1 is a square. 4:5 is a little taller than wide. 16:9 is the wide shape of a TV screen. A 400 × 500 photo and a 2400 × 3000 photo are both 4:5.

An **exact size** describes shape *and* number of pixels: 1080 × 1350 means 1080 pixels wide and 1350 tall. That happens to be a 4:5 shape, because 1080 ÷ 1350 = 0.8, the same as 4 ÷ 5.

Cropping changes the shape by cutting away edges. Resizing changes the number of pixels by scaling the whole picture up or down. To get an exact size from a photo of a different shape, you need both: crop to the right shape, then resize to the right pixels.

## How much of your photo each shape keeps

Phone cameras usually take 4:3 photos, for example 4000 × 3000 pixels when held sideways or 3000 × 4000 when upright. Cropping to another shape always cuts something away. This table shows the largest crop the tool makes for each shape it offers, and how much of the photo survives:

| Shape | From a 4000 × 3000 photo (sideways) | Kept | From a 3000 × 4000 photo (upright) | Kept |
|---|---|---|---|---|
| Square 1:1 | 3000 × 3000 | 75% | 3000 × 3000 | 75% |
| Portrait 4:5 | 2400 × 3000 | 60% | 3000 × 3750 | 94% |
| Portrait 3:4 | 2250 × 3000 | 56% | 3000 × 4000 | 100% |
| Portrait 2:3 | 2000 × 3000 | 50% | 2667 × 4000 | 89% |
| Story 9:16 | 1688 × 3000 | 42% | 2250 × 4000 | 75% |
| Wide 16:9 | 4000 × 2250 | 75% | 3000 × 1688 | 42% |
| Landscape 4:3 | 4000 × 3000 | 100% | 3000 × 2250 | 56% |
| Landscape 3:2 | 4000 × 2667 | 89% | 3000 × 2000 | 50% |

The lesson: **take the photo the right way round.** If you know you need a tall 4:5 or 9:16 picture, hold the phone upright and you keep most of the shot. Hold it sideways and you throw away half or more, including whatever was near the edges.

If you can't afford to lose anything, cropping is the wrong tool. [Make image square](/tools/square-image) fits the whole photo into a square on a blurred or plain background instead of cutting it.

## Choosing which part to keep

When the tool crops, it has to decide where to cut. The **Keep** setting controls that:

- **Centre** keeps the middle and trims evenly from both sides. Right for most photos.
- **Top** keeps the top and trims the bottom. Useful for portraits, so heads aren't cut off when a tall photo becomes square.
- **Bottom** keeps the bottom and trims the top.
- **Left** and **Right** keep that side and trim the other, for landscape photos where the subject stands off-centre.

Top and Bottom only make a difference when the crop removes height; Left and Right only when it removes width. If you turn an upright photo into a square, the cut is at the top and bottom, so choose Top, Centre or Bottom. If you turn a sideways photo into a square, the cut is at the sides, so choose Left, Centre or Right.

## Cropping to exact pixels

The shape list also has **Exact pixels**. This cuts out a piece of exactly the width and height you type, at full resolution, without scaling. Type 800 × 800 and you get an 800 × 800 piece from the centre (or the side you chose) of the original.

That is right when you want a close-up, for example the middle 800 × 800 of a large photo. But it is usually *not* what a form means by "must be 800 × 800". On a 4000 × 3000 photo, an 800 × 800 piece is a small patch in the middle, like zooming in. What the form wants is the whole picture, cropped to a square and then scaled down to 800 × 800.

If you type a size bigger than the photo, the tool uses the photo's full width or height instead. Cropping never adds pixels.

## How to crop to a ratio, step by step

1. Open [Crop image](/tools/crop-image).
2. Choose your photo, drop it onto the tool or paste a copied picture.
3. Pick the **Shape**, for example Square 1:1 or Portrait 4:5.
4. Pick what to **Keep**: Centre, Top, Bottom, Left or Right.
5. Choose **Save as**: the same format as the original, or JPG, PNG or WebP. Leave **Quality** at 90 unless you need a smaller file.
6. Check the preview. Below it you can see the new size in pixels and the file size.
7. Press **Download**. The file name ends in *-cropped*.

The photo is cropped by your browser's canvas, on your device. It isn't uploaded, so it is fine for family photos and ID pictures.

## How to get an exact size like 1080 × 1350

There are two good ways.

**Crop, then resize.** Work out the ratio of the size you need (the [aspect ratio calculator](/tools/aspect-ratio-calculator) does this), crop to that shape with Crop image, then open [Resize image](/resize-image) and type the exact width and height. Because the shape already matches, nothing gets stretched. This way you also control which part of the photo is kept.

**Do both at once.** In [Resize image](/resize-image), type the width and height, untick **Keep the shape**, and leave **Otherwise crop to fill exactly** ticked. It scales the photo to cover the size, then trims the edges evenly, always keeping the centre. The ready-made sizes in its list, such as *Instagram post, portrait (1080 × 1350)* and *Story or reel (1080 × 1920)*, set this up for you.

Use the first way when your subject is off-centre, and the second when centre is fine.

A note on quality: scaling down is safe, but scaling up can't add real detail. If your crop ends up smaller than the size you need, the enlarged picture will look soft. Start from the original photo, not a screenshot or a copy that a chat app has already shrunk.

## Common shapes and where they're used

Platforms change their recommendations, so check the site's own help pages when it matters. At the time of writing, common choices are:

- **1:1 square:** profile pictures, product photos in many shops, and square social posts. For round avatars, [Circle crop](/tools/circle-crop) cuts the circle for you.
- **4:5 portrait (1080 × 1350):** the long-standing portrait size for Instagram feed posts.
- **3:4 portrait:** since early 2025, Instagram shows profile grid thumbnails in this shape, so 3:4 and 4:5 posts lose little on the grid.
- **9:16 (1080 × 1920):** full-screen stories and short videos on most apps.
- **16:9:** YouTube thumbnails (1280 × 720 is a common size), presentations and desktop wallpapers.

For passport and visa photos, the rules cover far more than shape: head size, background and margins. Use the [passport photo tool](/passport-photo) instead, and see our guide to [taking a passport or visa photo at home](/blog/passport-visa-photo-at-home).

## Frequently asked questions

### How do I crop a photo to a specific ratio?

Open Crop image, choose your photo, pick the shape (such as 1:1, 4:5 or 16:9) and choose which part to keep: centre, top, bottom, left or right. Check the preview and press Download. It is free and runs in your browser.

### How do I crop a photo to an exact pixel size?

Crop to the matching ratio first, then resize to the exact width and height. Or use Resize image, untick Keep the shape and leave crop to fill ticked, which crops and resizes in one step. Exact pixels in the crop tool cuts a piece at full size without scaling, which suits close-ups.

### What is the ratio of 1080 × 1350?

1080 × 1350 is 4:5, because both numbers divide by 270: 1080 ÷ 270 = 4 and 1350 ÷ 270 = 5. It is the usual portrait size for Instagram feed posts.

### Why does my cropped photo look blurry?

Usually because the crop was small and then enlarged, or the photo was already shrunk by a chat app. Cropping keeps the original pixels, but enlarging can't add detail. Start from the original photo and keep more of it.

### Does cropping reduce quality?

Cropping itself only removes pixels at the edges; what remains is unchanged. Saving as JPG or WebP recompresses the picture, so keep the quality at 90 or higher, or save as PNG if you want no further loss.

### Is my photo uploaded when I crop it?

No. Crop image works with your browser's canvas on your own device, and the cropped picture is saved straight to your downloads.
