---
title: HEX, RGB and HSL colours explained
description: What HEX, RGB and HSL colour codes mean, how to read and convert them by hand, which to use when, and why screen colours don't convert exactly to CMYK.
date: 2026-12-23
tool: color-converter
---
> **Quick answer:** HEX, RGB and HSL are three ways of writing the same screen colour. RGB gives the amounts of red, green and blue from 0 to 255; HEX writes those same three numbers in base 16, so rgb(255, 91, 46) is #ff5b2e; HSL describes the colour as a hue angle, a saturation and a lightness, which is easier for people to adjust. Any one can be converted to the others without loss, apart from rounding.

A brand guide gives you `#2F6FE4`. A design tool shows `rgb(47, 111, 228)`. A stylesheet uses `hsl(219, 77%, 54%)`. They are all the same blue. Once you know how each format is built, you can read a colour code at a glance, adjust it with confidence and pick the format that makes your work easiest.

The free [colour converter](/tools/color-converter) takes any of these, or a colour name like `teal`, and gives you HEX, RGB, HSL, HSV and CMYK at once, each ready to copy with a click. This guide explains what those codes mean.

## RGB: how screens make colour

Every pixel on a screen is made of tiny red, green and blue lights. RGB describes a colour by how bright each of those three is, on a scale from 0 (off) to 255 (full).

- `rgb(0, 0, 0)` is all three off: black.
- `rgb(255, 255, 255)` is all three at full: white.
- `rgb(255, 0, 0)` is pure red; `rgb(255, 255, 0)` is red plus green, which the eye sees as yellow.
- Equal amounts of all three, like `rgb(128, 128, 128)`, give a grey.

With 256 levels for each of three channels there are 256 × 256 × 256 = 16,777,216 possible colours. This is called additive colour: adding more light makes the result lighter.

## HEX: the same numbers in base 16

A HEX code is RGB written in hexadecimal, the base-16 number system that uses the digits 0–9 and then a–f for 10–15. Each channel takes two digits, from `00` (0) to `ff` (255), in the order red, green, blue.

To read `#ff5b2e` by hand:

1. Split it into pairs: `ff`, `5b`, `2e`.
2. Convert each pair: the first digit counts sixteens, the second counts ones.
   - `ff` = 15 × 16 + 15 = 255
   - `5b` = 5 × 16 + 11 = 91
   - `2e` = 2 × 16 + 14 = 46
3. So `#ff5b2e` is `rgb(255, 91, 46)`, a warm orange-red.

A few extras are worth knowing. HEX codes are not case-sensitive, so `#FF5B2E` and `#ff5b2e` are the same. Three-digit shorthand doubles each digit, so `#f80` means `#ff8800`. And the CSS Color specification also allows a fourth pair for transparency: in `#ff5b2e80` the `80` (128 out of 255) makes the colour about 50% opaque.

HEX is compact and easy to copy, which is why brand guides and design files use it. Its weakness is that it is hard to adjust by eye: it is not obvious that `#cc2c00` is a darker version of `#ff5b2e`.

## HSL: colour the way people describe it

HSL stands for hue, saturation and lightness. It describes the same colours as RGB, but in terms closer to how we talk about them.

- **Hue** is the position on the colour wheel, as an angle from 0 to 360 degrees. Red is 0, yellow 60, green 120, cyan 180, blue 240 and magenta 300.
- **Saturation** is how vivid the colour is, from 0% (grey) to 100% (full colour).
- **Lightness** runs from 0% (black) through 50% (the pure colour) to 100% (white).

Our orange-red `#ff5b2e` is `hsl(13, 100%, 59%)`: a hue just past red towards orange, fully saturated, a little lighter than the pure colour.

The advantage shows when you need variations. Keep the hue and change one number:

| Change | HSL | HEX |
|---|---|---|
| Original | hsl(13, 100%, 59%) | #ff5b2e |
| Lighter (lightness 75%) | hsl(13, 100%, 75%) | #ff9b80 |
| Darker (lightness 40%) | hsl(13, 100%, 40%) | #cc2c00 |
| Muted (saturation 40%) | hsl(13, 40%, 59%) | #c07f6d |

That is why HSL is popular for hover states, borders and whole families of tints and shades. The [tints and shades generator](/tools/color-shades) builds a full 50–900 scale from one colour in this spirit.

One caution: HSL lightness is not the same as how light a colour *looks*. A yellow and a blue with the same HSL lightness look very different in brightness to the eye. So never use HSL lightness alone to judge whether text is readable; check the actual contrast ratio with the [colour contrast checker](/tools/contrast-checker), and see our guide on [checking colour contrast for WCAG](/blog/check-colour-contrast-wcag).

## HSV and CMYK: the other two you will see

The converter also shows two formats you won't type into a stylesheet but will meet elsewhere.

**HSV** (hue, saturation, value), also called HSB, is what many colour pickers in design and photo software use. Hue is the same angle as in HSL, but "value" runs from black to the pure colour, and full saturation at full value is the pure colour rather than a mid-point. CSS has no `hsv()` function, so convert to HEX, RGB or HSL before using it on the web.

**CMYK** (cyan, magenta, yellow, black) is the ink model used in printing. It is subtractive: more ink means a darker result. The converter's CMYK figures come from a simple standard formula, which is fine as a starting point. Real print colour depends on the paper, the press and a colour profile, and many bright screen colours, especially vivid oranges, greens and blues, can't be printed exactly. If colour accuracy in print matters, ask your printer for their profile and a proof.

## The same colours in every format

Here are some colours as the converter shows them, rounded to whole numbers:

| Colour | HEX | RGB | HSL | CMYK |
|---|---|---|---|---|
| Red | #ff0000 | 255, 0, 0 | 0, 100%, 50% | 0, 100, 100, 0 |
| Green | #00ff00 | 0, 255, 0 | 120, 100%, 50% | 100, 0, 100, 0 |
| Blue | #0000ff | 0, 0, 255 | 240, 100%, 50% | 100, 100, 0, 0 |
| Mid grey | #808080 | 128, 128, 128 | 0, 0%, 50% | 0, 0, 0, 50 |
| Steel blue | #336699 | 51, 102, 153 | 210, 50%, 40% | 67, 33, 0, 40 |
| Bright blue | #2f6fe4 | 47, 111, 228 | 219, 77%, 54% | 79, 51, 0, 11 |

Because HSL and CMYK are rounded to whole numbers, converting them back can occasionally land one step away from the original HEX. When an exact match matters, such as a brand colour, keep the HEX or RGB value as the master copy.

## Which format should you use?

| Situation | Best format | Why |
|---|---|---|
| Storing a brand colour | HEX | Short, exact, works everywhere |
| Adjusting colours in CSS | HSL | Change lightness or saturation without guessing |
| Code that calculates colours | RGB | Channels are plain numbers to work with |
| Picking a colour in an editor | HSV / HSB | Matches most colour picker layouts |
| Preparing artwork for print | CMYK | The ink model the press uses (with a proper profile) |

All the screen formats describe the same set of colours, so there is no quality difference between them. Choose the one that makes the next step easiest.

## How to convert a colour with the Agints converter

1. Open the [colour converter](/tools/color-converter).
2. Type or paste a colour into the box. It accepts HEX with or without `#`, `rgb()`, `hsl()`, three plain numbers like `255 91 46`, CSS colour names such as `tomato`, and other CSS colour formats your browser understands.
3. The large swatch shows the colour, with its HEX code written in near-black or white, whichever reads better on it.
4. Below it, find the **HEX**, **RGB**, **HSL**, **HSV** and **CMYK** values, plus a ready-made **CSS variable** line.
5. Click any value to copy it.

The converter shows solid colours, so a transparency value in an 8-digit HEX code or `rgba()` is left out of the results. Everything runs in your browser. If you have a code and want a friendly name for it, the [colour name finder](/tools/color-name-finder) picks the closest of 141 CSS colour names, and the [colour palette generator](/tools/color-palette-generator) builds matching colours from it.

## Frequently asked questions

### Is HEX the same as RGB?

Yes, for the colour itself. HEX is RGB written in base 16: each pair of digits is one channel from 00 to ff (0 to 255). `#2f6fe4` and `rgb(47, 111, 228)` are identical.

### How do I convert HEX to RGB by hand?

Split the code into three pairs and convert each from base 16: multiply the first digit by 16 and add the second, where a–f mean 10–15. For `#2f6fe4`: 2f = 47, 6f = 111, e4 = 228.

### Why does my colour look different on another screen?

Screens differ in brightness, colour range and settings, so the same code can look slightly different from one device to another. The code is exact; the display is not. For critical work, designers calibrate their monitors.

### Can I use HSL in CSS?

Yes. `hsl(13 100% 59%)` and the older comma form `hsl(13, 100%, 59%)` both work in current browsers. You can add transparency as a fourth value, for example `hsl(13 100% 59% / 50%)`.

### Why is CMYK from a converter not exact for print?

Because a simple RGB-to-CMYK formula doesn't know your paper, inks or press. Printers use colour profiles to translate screen colour to ink, and some bright screen colours can't be reproduced in ink at all. Treat converter CMYK values as a starting point and ask for a proof.

### How many colours can HEX codes describe?

16,777,216, which is 256 levels for each of red, green and blue (256 × 256 × 256). An 8-digit code adds 256 levels of transparency on top.
