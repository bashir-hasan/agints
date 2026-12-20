---
title: How to check colour contrast for accessibility (WCAG)
description: What the WCAG contrast ratios 4.5:1, 3:1 and 7:1 mean, which text counts as large, and how to check and fix your colours in a minute.
date: 2026-12-20
tool: contrast-checker
---
> **Quick answer:** Enter your text colour and background colour into a contrast checker and read the ratio. Under WCAG level AA, normal text needs at least 4.5:1, and large text (18 point, or 14 point bold) needs at least 3:1. Level AAA asks for 7:1 and 4.5:1. If a pair fails, darken the darker colour or lighten the lighter one until it passes.

Light grey text on a white page can look elegant on a designer's bright screen and be close to unreadable on a phone in sunlight, on an old monitor, or for anyone whose eyesight isn't perfect. Contrast checking replaces "it looks fine to me" with a number everyone can agree on.

The free [colour contrast checker](/tools/contrast-checker) gives you that number and tells you which WCAG levels the pair passes, with a live preview of real text in your colours.

## What WCAG is and why contrast is in it

WCAG, the Web Content Accessibility Guidelines, is published by the W3C, the body that sets web standards. The current version is WCAG 2.2. Many accessibility laws and public-sector rules point to WCAG level AA, so it has become the usual target for websites, apps and documents.

Its success criteria come in three levels: A (the minimum), AA and AAA (the strictest). Three of them deal with contrast:

| Criterion | Level | What it covers | Minimum ratio |
|---|---|---|---|
| 1.4.3 Contrast (Minimum) | AA | Normal text | 4.5:1 |
| 1.4.3 Contrast (Minimum) | AA | Large text | 3:1 |
| 1.4.6 Contrast (Enhanced) | AAA | Normal text | 7:1 |
| 1.4.6 Contrast (Enhanced) | AAA | Large text | 4.5:1 |
| 1.4.11 Non-text Contrast | AA | Icons, input borders, chart lines and other parts people need to see | 3:1 |

## What the ratio actually measures

The contrast ratio compares how bright two colours appear, from 1:1 (identical, invisible) to 21:1 (black on white). It is worked out from each colour's **relative luminance**, a measure of brightness that gives green much more weight than red, and red more than blue, because that is how human eyes respond. The formula is:

(lighter luminance + 0.05) ÷ (darker luminance + 0.05)

You don't need to do this by hand, but it explains some surprises. Pure red on white looks strong, yet scores only 4.00:1, just short of AA for normal text. Yellow on white scores 1.07:1, almost nothing. Pure blue on white scores 8.59:1, well above AAA.

Here are real results for some common pairs, all calculated with the WCAG formula:

| Text | Background | Ratio | Normal text | Large text |
|---|---|---|---|---|
| Black `#000000` | White | 21.00:1 | AAA | AAA |
| Dark grey `#333333` | White | 12.63:1 | AAA | AAA |
| Grey `#595959` | White | 7.00:1 | AAA | AAA |
| Grey `#767676` | White | 4.54:1 | AA | AAA |
| Grey `#777777` | White | 4.48:1 | Fail | AA |
| Grey `#949494` | White | 3.03:1 | Fail | AA |
| Light grey `#aaaaaa` | White | 2.32:1 | Fail | Fail |
| Red `#ff0000` | White | 4.00:1 | Fail | AA |
| White | Blue `#2f6fe4` | 4.65:1 | AA | AAA |

Look at `#767676` and `#777777`. They are one step apart and look identical, but one passes AA for body text and the other fails. WCAG doesn't round: its own guidance says 4.499:1 does not meet 4.5:1. That is why you check with a tool rather than by eye.

## What counts as "large text"

WCAG defines large text as at least **18 point**, or at least **14 point if bold**. On the web, its guidance gives rough CSS equivalents of about **24px** regular and **18.5px** bold (1 point is about 1.333 pixels).

So headings can often use a softer colour than body text. A 16px paragraph does not count as large, even if it looks big on your screen.

## What doesn't need to pass

WCAG excludes a few things from the text contrast rule:

- Text in a disabled (inactive) button or field.
- Purely decorative text, and text nobody can see.
- Text that is part of a logo or brand name.
- Incidental text inside a photo with lots of other content.

Everything else, including placeholder text, links, captions and small print, is covered. Placeholder text in form fields is a frequent failure, because it is usually pale grey.

## Colour alone isn't enough

Contrast is about brightness, not hue. Red and green of similar brightness can be hard to tell apart for people with red–green colour blindness: pure red `#ff0000` on pure green `#00ff00` scores only 2.91:1, despite looking vivid. If a chart or form uses colour to mean something, add a label, an icon or a pattern as well. The [colour blindness simulator](/tools/color-blindness-simulator) shows how a set of colours looks with common types of colour blindness.

## How to check contrast with Agints

1. Open the [colour contrast checker](/tools/contrast-checker).
2. Enter the **Text colour**. You can type a HEX code like `#5f5b66`, an `rgb()` or `hsl()` value, or a colour name like `teal`.
3. Enter the **Background colour** the same way.
4. Read the **contrast ratio** and the five checks: AA normal text, AA large text, AAA normal text, AAA large text, and icons and borders. Each shows a tick for pass or a cross for fail.
5. Look at the preview, which shows "Aa" and a sample sentence in your colours, to judge it by eye too.

The ratio is shown to two decimal places, but the pass and fail checks use the exact value, as WCAG requires. So a pair displayed as 4.50:1 can still fail if the true value is just under. The defaults, `#5f5b66` on `#f7f4ee`, score 6.03:1, which passes AA for all text and AAA for large text.

## How to fix a failing pair

- **Change one colour, not both.** Usually the text gets darker. Keep the background, nudge the text towards black, and re-check until it passes.
- **Keep the hue.** Darken a brand colour rather than swapping it. The [colour shades generator](/tools/color-shades) gives a range of lighter and darker versions of one colour, so you can pick the first one that passes.
- **Flip it.** If white text on your brand colour fails, try dark text. On orange `#ff5b2e`, white text scores 3.09:1, enough only for large text, while near-black `#16151d` scores 5.86:1, which passes AA for all text.
- **Make the text large instead.** If a colour must stay, using it only for large or bold headings may meet the 3:1 rule.

To turn a colour between HEX, RGB and HSL before you test it, use the [colour converter](/tools/color-converter).

## Frequently asked questions

### What contrast ratio do I need for WCAG AA?

At least 4.5:1 for normal text and 3:1 for large text (18 point, or 14 point bold). Icons, form field borders and other important graphics need at least 3:1 against what is next to them.

### Is AAA required?

Not usually. Most laws and policies aim for level AA. The W3C itself does not recommend requiring AAA for whole sites, because some content can't meet it. Aiming for 7:1 on body text is still a good habit where you can.

### Does contrast apply to text on images?

Yes, if the text carries information. Check the text colour against the lightest and darkest parts of the image behind it, or put the text on a solid or semi-transparent panel.

### Why does my brand colour fail with white text?

Mid-brightness colours such as orange, light green and sky blue sit in the middle of the brightness scale, so neither white nor black stands out strongly. Try dark text instead, or a darker shade of the brand colour for buttons with white text.

### Can I round 4.47 up to 4.5?

No. WCAG treats the ratios as exact thresholds. Anything under 4.5:1 fails for normal text, however close it is.
