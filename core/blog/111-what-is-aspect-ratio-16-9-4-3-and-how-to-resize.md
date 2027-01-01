---
title: "What aspect ratio means (16:9, 4:3) and how to resize to one"
description: What 16:9, 4:3 and other aspect ratios mean, how to find the ratio of any size, and how to resize or crop to a ratio without stretching the picture.
date: 2027-01-01
tool: aspect-ratio-calculator
---
> **Quick answer:** An aspect ratio is the shape of a picture or screen: its width compared with its height. 16:9 means 16 units wide for every 9 units tall, so 1920 × 1080 is 16:9. To resize without stretching, keep the ratio: new height = new width × old height ÷ old width. To change to a different ratio, crop or add borders, because scaling alone can't change the shape.

Aspect ratios come up whenever a picture has to fit somewhere: a video on YouTube, a photo on a profile, a slide on a projector, a new monitor. Get the ratio wrong and you see black bars, stretched faces or important parts cut off. The numbers behind it are simple once you see them as a shape rather than a size.

The free [aspect ratio calculator](/tools/aspect-ratio-calculator) finds the ratio of any width and height and tells you the height that keeps the same shape at a new width.

## What the two numbers mean

An aspect ratio is written as width:height. It describes the shape only, not the size. A 1280 × 720 video and a 3840 × 2160 video are very different sizes, but both are 16:9: divide each side by the same number and you get 16 and 9.

You can also write the ratio as a single decimal by dividing width by height. 16 ÷ 9 = 1.7778, so 16:9 is sometimes written 1.78:1. A square is 1:1, or 1. A number below 1 means the picture is taller than it is wide: a phone video held upright is 9:16, or 0.5625.

## How to find the ratio of any size

Divide the width and height by their greatest common divisor, the biggest whole number that goes into both.

For 1920 × 1080, the greatest common divisor is 120. 1920 ÷ 120 = 16 and 1080 ÷ 120 = 9, so the ratio is 16:9.

For 1024 × 768, it is 256. 1024 ÷ 256 = 4 and 768 ÷ 256 = 3, so the ratio is 4:3.

Some sizes don't simplify to small numbers, and that tells you something. A 1366 × 768 laptop screen works out to 683:384. Its decimal is 1.7786, almost the same as 16:9 (1.7778), so it is sold and treated as 16:9, but it is not exactly that shape.

## Common aspect ratios and sizes

All ratios below were worked out from the pixel sizes with the calculator.

| Size (pixels) | Exact ratio | Decimal | Where you see it |
|---|---|---|---|
| 640 × 480, 800 × 600, 1024 × 768 | 4:3 | 1.33 | Older TVs and monitors, some tablets |
| 4032 × 3024 | 4:3 | 1.33 | A common phone camera photo size |
| 6000 × 4000 | 3:2 | 1.5 | Many DSLR and mirrorless cameras, the shape of 35 mm film |
| 1440 × 900, 1920 × 1200 | 8:5 (16:10) | 1.6 | Many laptop and office monitors |
| 1280 × 720, 1920 × 1080, 2560 × 1440, 3840 × 2160 | 16:9 | 1.78 | HD and 4K TV, most video, YouTube |
| 2560 × 1080 | 64:27 | 2.37 | Ultrawide monitors sold as "21:9" |
| 3440 × 1440 | 43:18 | 2.39 | Ultrawide monitors sold as "21:9" |
| 1080 × 1080 | 1:1 | 1 | Square posts |
| 1080 × 1350 | 4:5 | 0.8 | Portrait posts |
| 1080 × 1920 | 9:16 | 0.56 | Stories, Reels, Shorts, upright phone video |

Notice the ultrawide rows. "21:9" is a marketing name: 21 ÷ 9 is 2.33, while these two popular sizes work out to 2.37 and 2.39. Close, but if you are making a wallpaper or a video to fill one exactly, use the real pixel size.

16:10 and 8:5 are the same shape. People say 16:10 so it sounds comparable with 16:9, but it simplifies to 8:5.

## Resizing without stretching

To scale a picture to a new width while keeping its shape:

**New height = new width × old height ÷ old width**

A 4032 × 3024 photo resized to 1600 pixels wide: 1600 × 3024 ÷ 4032 = 1200. So the new size is 1600 × 1200, still 4:3.

A 1920 × 1080 video scaled to 1280 wide: 1280 × 1080 ÷ 1920 = 720.

Sometimes the answer is not a whole number. A 16:9 picture 854 pixels wide should be 480.38 pixels tall. Pixels can't be split, so you round to 480, which is why YouTube's list of 16:9 sizes includes 854 × 480 even though it is a fraction of a pixel off. A difference that small can't be seen.

If you type both a new width and a new height that don't match the original shape, most editors will stretch or squash the picture to fill the box. That is where fat faces and thin buildings come from. Set one side and let the other follow, or lock the ratio in your editor.

## Changing to a different ratio: crop or pad

Scaling keeps the shape. To go from one ratio to another, say a 4:3 photo to a 16:9 video frame, you have two choices.

**Crop.** Cut away part of the picture. For a 4032 × 3024 photo, keep the full width and work out the height that makes 16:9: 4032 × 9 ÷ 16 = 2268. You need to remove 3024 − 2268 = 756 rows of pixels, for example 378 from the top and 378 from the bottom. The result is 4032 × 2268, which you can then scale to 1920 × 1080. Cropping fills the frame but loses the edges, so check that nobody's head is cut off.

**Pad.** Keep the whole picture and add bars to fill the gap. A 4:3 picture in a 16:9 frame gets bars on the left and right (pillarboxing); a wide film on a 4:3 screen gets bars at the top and bottom (letterboxing). Nothing is lost, but the bars take up space.

For YouTube, YouTube's own help says the standard ratio on a computer is 16:9, that the player adjusts to other ratios by itself, and that you shouldn't add black bars to the video file, because the player handles the fit.

## How to use the aspect ratio calculator

1. Open the [aspect ratio calculator](/tools/aspect-ratio-calculator).
2. Enter the current width and height in pixels (or any unit, such as centimetres for a print).
3. Read the simplified ratio and its decimal. Whole numbers are reduced to their simplest form, such as 16:9. If you type a decimal size, the ratio is shown as a decimal against 1, such as 1.5:1.
4. To resize, type the new width. The calculator shows the height that keeps the same shape, to two decimal places. Round it to the nearest whole pixel.

Everything is worked out in your browser as you type. When you are ready to change the picture itself, the [crop image tool](/tools/crop-image) cuts to 1:1, 4:5, 3:4, 2:3, 9:16, 16:9, 4:3, 3:2 or exact pixels, and [resize image](/resize-image) scales it to the size you worked out. The guide on [cropping a photo to an exact size or ratio](/blog/crop-photo-to-exact-size-or-ratio) goes through both steps.

## Screens: ratio, size and sharpness

A screen's aspect ratio tells you its shape, not how big or sharp it is. A 24-inch and a 32-inch 16:9 monitor are the same shape. How sharp it looks depends on pixels per inch, which comes from the resolution and the diagonal size. The [screen size and PPI calculator](/tools/screen-ppi-calculator) works out the pixel density and the real width and height from those two figures.

## Frequently asked questions

### Is 1920 × 1080 16:9?
Yes. Both numbers divide by 120, giving 16 and 9. 1280 × 720, 2560 × 1440 and 3840 × 2160 are also exactly 16:9.

### What is the difference between 16:9 and 4:3?
16:9 is wider. For the same height, a 16:9 picture is a third wider than a 4:3 one, because 16/9 ÷ 4/3 = 1.33. 4:3 was the shape of older TVs and computer screens; 16:9 is the shape of HD and 4K TV and most video today.

### How do I calculate the height for a given width?
Multiply the new width by the original height and divide by the original width. For 16:9 at 1280 pixels wide: 1280 × 9 ÷ 16 = 720.

### Why does my picture look stretched after resizing?
You changed the width and height by different amounts, so the shape changed. Set only one side and let the other be worked out from the ratio, or crop first if you need a different shape.

### Is 21:9 really 21:9?
Not exactly. It is a name for ultrawide screens. 2560 × 1080 is 64:27 (about 2.37:1) and 3440 × 1440 is 43:18 (about 2.39:1), while 21:9 itself is 2.33:1.

### Can I change the aspect ratio of a video or photo without cropping?
Only by adding bars (padding) or by stretching. Padding keeps everything visible; stretching distorts it. To fill a new shape with the picture itself, you have to crop.
