---
title: How to resize a photo to exact pixels without stretching it
description: Why photos stretch when you resize them, the difference between fit, fill and stretch, and how to get an exact size like 1080 × 1080 without squashing faces.
date: 2026-12-25
tool: resize-image
---
> **Quick answer:** A photo stretches when the new width and height have a different shape (ratio) from the original. To avoid it, either set only one side and let the other follow, *fit* the photo inside the size you want, or *fill* the size exactly by trimming the edges. The free [Resize image](/resize-image) tool does all three, in your browser, without uploading your photos.

You type 1080 × 1080 into an editor, press resize, and suddenly everyone in the photo looks shorter and wider. Nothing went wrong with the maths: the editor did exactly what it was told. It squeezed a rectangle into a square. Once you know why that happens, getting an exact size without distortion takes a few seconds.

## Why photos get stretched

Every photo has a shape, called its *aspect ratio*: width divided by height. A typical 12-megapixel phone photo is 4032 × 3024 pixels, a ratio of 4:3. A square is 1:1.

If you force a 4:3 photo into 1080 × 1080, the width shrinks to about 27% of the original while the height only shrinks to about 36%. The picture is squeezed sideways, so everything ends up 25% narrower than it should be, relative to its height. That's the "stretched" look, and it's why faces seem wider or thinner after a careless resize.

The fix is to never change the width and height by different amounts. You have three ways to do that.

## Fit, fill and stretch compared

Here's what each option does to the same 4032 × 3024 photo when you ask for 1080 × 1080:

| Option | What happens | Result | Distortion? |
|---|---|---|---|
| **Fit inside** | Shrinks the whole photo until it fits within the box | 1080 × 810 | None; nothing is cut off, but it isn't square |
| **Fill exactly** | Shrinks until the box is covered, then trims what sticks out | 1080 × 1080 | None; it's scaled to 1440 × 1080, then 180 px is trimmed from each side |
| **Stretch** | Forces both sides to the new numbers | 1080 × 1080 | Yes; everything is 25% narrower |

**Fit** keeps all of your photo, which is what you want when nothing may be cut off: a document, a group photo, a product shot. The catch is that the result only matches one of your two numbers.

**Fill** gives you the exact size every time, at the cost of losing some of the edges. When the shapes are close, you lose little. When they're far apart, you lose a lot.

**Stretch** is almost never the right answer for a photo. It's only acceptable for abstract images, backgrounds or textures where nobody can tell.

## How much of the photo "fill" keeps

Filling crops from the middle, so it's worth knowing how much a given size will cost before you choose it. Working from a 4032 × 3024 landscape photo:

| Target size | Used for | Share of the width kept | Share of the height kept |
|---|---|---|---|
| 1080 × 1080 | Square post, profile photo | 75% | 100% |
| 1080 × 1350 | Portrait post | 60% | 100% |
| 1080 × 1920 | Story or reel | 42% | 100% |
| 1280 × 720 | Video thumbnail | 100% | 75% |

Squeezing a landscape photo into a tall story frame throws away more than half of it. If the subject is off to one side, it may be cut out entirely. In that case, crop by hand first so you choose what stays: our guide on [cropping a photo to an exact size or ratio](/blog/crop-photo-to-exact-size-or-ratio) walks through it.

## How to resize to exact pixels, step by step

1. Open [agints.tech/resize-image](/resize-image) and choose or drop your photos. You can add up to 3 at a time free.
2. Under **Resize by**, keep **Pixels** selected.
3. Choose a **Ready-made size** (Instagram, story, YouTube thumbnail, link preview, X header, profile photo or Full HD), or type your own **Width** and **Height**.
4. Decide how the shape is handled:
   - Leave **Keep the shape (fit inside)** ticked to fit the photo inside your size with nothing cut off.
   - Untick it and leave **Otherwise crop to fill exactly** ticked to get the exact size, trimming the edges evenly from the centre.
   - Untick both only if you really want to stretch it.
5. Pick **Save as** (same as the original, JPG, PNG or WebP) and, for JPG or WebP, a **Quality**. 90% is a good default.
6. Press **Resize photos**. Each result shows its new size in pixels and its file size. Save them one by one, or use **Download all as ZIP**.

When you choose a ready-made size, the tool unticks "Keep the shape" for you, because the whole point of a preset is the exact size, so the photo is cropped to fill it.

## The easy way: set only one side

If you don't need an exact height, type only the width and leave the height empty. The height then follows the original shape. A 4032 × 3024 photo set to 1200 pixels wide comes out at 1200 × 900. This is the best choice for websites, blog posts and emails, where you usually care about width and nothing else.

You can also switch **Resize by** to **Percentage**. At 50%, the same photo becomes 2016 × 1512. Keep in mind that halving both sides leaves a quarter of the pixels, so the file gets much smaller too.

## Making photos bigger

You can enlarge a photo (the percentage box goes up to 400%), but resizing can't invent detail that the camera never captured. A 400 × 400 profile picture blown up to 1600 × 1600 will look soft and blurry. Enlarging is fine for small steps, or when the result will be viewed small anyway, but for anything printed or shown large, start from the original, full-size photo. The tool also stops at 16,000 pixels on either side.

## Pixels and print size

Printers think in inches or centimetres, not pixels. The link between the two is the resolution, in pixels per inch. A common target for sharp photo prints is 300 pixels per inch, so a 6 × 4 inch print needs 6 × 300 by 4 × 300, which is 1800 × 1200 pixels. A 4032 × 3024 phone photo has more than enough for that, so don't shrink it before printing: send the original.

## Other things the resize changes

Resizing in the browser creates a brand-new image. That has two side effects worth knowing:

- **Hidden data is left behind.** The new file doesn't carry the original's EXIF details, such as the GPS location and phone model. That's usually a bonus. If you want to check a file before sharing it, the [hidden data checker](/hidden-data) shows what's inside.
- **Transparency becomes white in JPG.** JPG has no transparency, so see-through areas of a PNG become white if you save as JPG. Save as PNG or WebP to keep them.

If your goal is a smaller file rather than particular dimensions, for example "under 200 KB" for a form, use [Compress image](/compress-image) instead: it can lower the quality and the size together until the file fits.

## Frequently asked questions

### Will resizing stretch my photo?

Not unless you ask it to. With "Keep the shape" ticked the photo fits inside your size, and with "crop to fill" it fills the size exactly by trimming the edges. Only unticking both lets it stretch.

### How do I resize to an exact size like 1080 × 1080?

Type 1080 in both boxes, or pick the square Instagram preset, untick "Keep the shape" and leave "crop to fill exactly" ticked. You'll get exactly 1080 × 1080 with the edges trimmed evenly.

### Does resizing reduce quality?

Making a photo smaller throws away pixels you didn't need, and it usually looks just as sharp at its new size. Saving as JPG or WebP adds a little compression, controlled by the quality slider. Making a photo bigger always looks softer.

### Can I resize many photos at once?

Yes. Add several photos and every one gets the same settings, then download them together as a ZIP. Free use covers up to 3 photos at a time, and Pro removes the limit.

### What's the difference between resizing and cropping?

Resizing changes how many pixels the whole picture has. Cropping cuts part of the picture away. "Fill exactly" does both: it resizes, then crops the overflow from the centre.
