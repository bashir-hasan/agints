---
title: How fancy Unicode fonts work, and why screen readers struggle with them
description: The fancy fonts used in bios and posts are really maths symbols. How they work, what screen readers do with them, and how to use them safely.
date: 2027-01-02
tool: fancy-text-generator
---
> **Quick answer:** "Fancy font" generators don't change the font. They swap each normal letter for a different Unicode character that happens to look styled, mostly from a block of maths symbols, so 𝗛𝗲𝗹𝗹𝗼 is five mathematical characters, not the word "Hello" in bold. That is why it pastes anywhere, and also why screen readers may skip it or spell it out letter by letter, and why search may not find it. Use it for a few decorative words, never for whole posts or important information.

You can't choose a font for your Instagram bio, a WhatsApp message or a post on X. Yet people manage to post in 𝓬𝓾𝓻𝓼𝓲𝓿𝓮, 𝔊𝔬𝔱𝔥𝔦𝔠 and Ⓑⓤⓑⓑⓛⓔⓢ. The trick isn't a font at all. This guide explains what is really going on, who it causes problems for, and how to use it without shutting people out.

The free [fancy text generator](/tools/fancy-text-generator) shows your text in 23 styles at once; click any of them to copy it.

## Letters that are really symbols

Every character you type is stored as a number called a Unicode code point. The capital letter A is U+0041. A font then decides how that number is drawn on screen.

Normally, bold or italic is a setting applied on top of the same letters: a bold A is still U+0041. But in 2001, Unicode 3.1 added a block called **Mathematical Alphanumeric Symbols** (U+1D400 to U+1D7FF). Mathematicians use different letter styles to mean different things: a bold **v** might be a vector, while a script ℒ or a double-struck ℝ has its own meaning. So each style got its own separate characters.

That means there is a character for "mathematical bold capital H" (𝐇, U+1D407), one for "mathematical bold script small e" (𝓮, U+1D4EE) and so on, for whole alphabets in bold, italic, script, fraktur (Gothic), double-struck (outline), sans-serif and monospace.

A fancy text generator simply looks up each letter you type and replaces it with the matching maths character. The result looks like styled text, but to a computer it is a string of symbols.

Unicode itself recommends that these characters should not be used in ordinary text as a substitute for real formatting. They are meant to carry mathematical meaning, not decoration.

## Where the other styles come from

Not every style comes from the maths block. The generator borrows from several corners of Unicode:

| Style | Example | Where the characters come from |
|---|---|---|
| Bold, italic, cursive, Gothic, outline, typewriter | 𝗛𝗲𝗹𝗹𝗼, 𝓗𝓮𝓵𝓵𝓸, ℌ𝔢𝔩𝔩𝔬 | Mathematical Alphanumeric Symbols, plus a few older Letterlike Symbols that fill gaps in the alphabets |
| Wide | Ｈｅｌｌｏ | Full-width forms, made for mixing Latin letters into Chinese, Japanese and Korean text |
| Bubble | Ⓗⓔⓛⓛⓞ | Enclosed alphanumerics (circled letters) |
| Squares, dark bubble, dark squares | 🄷🄴🄻🄻🄾, 🅗🅔🅛🅛🅞 | Enclosed alphanumeric supplement |
| Small caps | ʜᴇʟʟᴏ | Phonetic letters used by linguists |
| Tiny | Hᵉˡˡᵒ | Superscript and modifier letters |
| Strikethrough, underline | H̶e̶l̶l̶o̶, H̲e̲l̲l̲o̲ | A normal letter followed by a combining line character |
| Upside down | ollǝH | Look-alike letters from other alphabets, in reverse order |

The gaps explain some oddities. The script alphabet in the maths block has holes where older characters already existed: script capital H is ℋ from the Letterlike Symbols block, not a maths character. And some styles simply don't have every letter. The generator's "tiny" style only has small letters and digits, so capitals stay normal size, and its small caps set uses an ordinary s and x, which is why some letters in these styles look slightly different from their neighbours.

## What screen readers do with fancy text

A screen reader turns text into speech (or braille) for people who are blind or have low vision. It reads the characters, not their appearance. To a screen reader, 𝗛𝗲𝗹𝗹𝗼 isn't the word "hello"; it is five maths symbols.

What happens next depends on the screen reader, its version and its settings. In recordings published in 2025 by accessibility consultant Adrian Roselli, testing fake bold and italic text:

- **JAWS** read each styled letter out on its own, naming its case and style.
- **NVDA**, **VoiceOver** (on Mac and iPad) and **Narrator** did not announce the fake bold or italic words.
- **TalkBack** on Android read them as if they were ordinary text.

So the same bio can be spelt out painfully slowly for one person, missing entirely for another, and fine for a third. None of these is a bug in the screen reader: it is doing its job with characters that were never meant to be words.

Other styles have their own problems. Strikethrough and underline text put an extra combining character after every letter, which some screen readers announce. Upside-down text uses look-alike letters from other scripts, in reverse order.

## Other problems with fancy text

Screen readers are the most serious issue, but not the only one.

**Search may not find it.** If your name in a bio is written in 𝓼𝓬𝓻𝓲𝓹𝓽, someone typing your name in ordinary letters into a search box may not find it, depending on whether that app treats styled characters as normal letters.

**It uses up character limits faster.** Each maths letter is outside the basic set of Unicode characters, so it takes 4 bytes in UTF-8 instead of 1, and two "code units" in UTF-16 instead of one. "Hello 2027" in the bold style is 10 characters to your eye, 19 UTF-16 code units and 37 bytes. Some apps count limits in UTF-16 units, so fancy text can hit a limit sooner than you expect. See [character limits for posts, bios and titles](/blog/character-limits-posts-bios-titles) for the usual limits.

**Some devices can't draw it.** Older phones or unusual fonts may show empty boxes instead of the styled letters, especially for the newer enclosed letters and squares.

**Translation and copying break.** Translation tools usually leave styled text untranslated, and pasting it into a document or spreadsheet carries the symbols, not the words.

**It can look like spam.** Whole posts in fancy letters are hard to read for everyone, not just screen reader users.

## How to use fancy text responsibly

You don't have to give it up completely. A few habits keep it decorative without locking anyone out:

1. **Keep it short.** A single decorative word or a short heading does much less harm than a whole bio or post.
2. **Never put important information in it.** Your name, your business name, prices, dates, links and calls to action should be in plain text.
3. **Repeat it in plain text if it matters.** If your display name is styled, write the plain name in the bio as well.
4. **Don't use it for hashtags.** Hashtags are meant to be searched, and styled hashtags may not match anything.
5. **Use real formatting when it exists.** Many apps support real bold and italics in messages, often with simple markers such as *asterisks*. Real formatting stays readable for screen readers and search.
6. **Check it on more than one device.** Look at your post on a phone and a computer before relying on it.

## Turning fancy text back into normal text

Many of these characters have an official "compatibility" link to a normal letter in Unicode. A standard process called NFKC normalisation follows those links, turning 𝗛𝗲𝗹𝗹𝗼, Ｈｅｌｌｏ and Ⓗⓔⓛⓛⓞ back into "Hello".

The [fancy text to plain](/tools/fancy-to-plain-text) tool uses that process, plus its own lookups for small caps and some upside-down letters, and removes strikethrough and underline marks. Most styles come back cleanly. A few don't:

- **Squares** come back as capital letters, because the square letters exist only in capitals: 🄷🄴🄻🄻🄾 becomes "HELLO".
- **Small caps** come back as lower case.
- **Dark bubble and dark squares** (🅗🅔🅛🅛🅞, 🅷🅴🅻🅻🅾) have no compatibility link, so they stay as they are.
- **Upside-down text** has its letters fixed but stays in reverse order.

This is also useful when you receive styled text, such as a name you need to copy into a form.

## How to make fancy text

1. Open the [fancy text generator](/tools/fancy-text-generator).
2. Type your text. Until you do, it shows the word "Agints" as a sample.
3. Look through the 23 styles, which update as you type: bold, italic, cursive, script, Gothic, outline, typewriter, wide, bubble, squares, small caps, tiny, strikethrough, underline, upside down and more.
4. Click the style you want. It is copied to your clipboard.
5. Paste it into your bio, post or message.

Digits are styled too in some styles (bold, outline, typewriter, wide and bubble, for example); in others they stay as normal numbers.

Everything happens in your browser. If you only need one style, the [bold text generator](/tools/bold-text-generator) does just bold, and the [case converter](/tools/case-converter) changes capital letters without any special characters, which is the safe choice for headings and names.

## Frequently asked questions

### Are fancy text generators real fonts?
No. A font changes how the same letters are drawn. Fancy text generators replace your letters with different Unicode characters, mostly maths symbols, that look styled in any font. That is why the style survives when you paste it into apps that don't let you choose a font.

### Can screen readers read fancy text?
Not reliably. In published tests, one popular screen reader spelt out every styled letter by its symbol name, several others didn't announce the styled words, and one read them as normal text. Because you can't know which one your reader uses, keep important words in plain text.

### Is fancy text bad for SEO?
It can be. Styled letters are different characters from normal ones, so a name or keyword written in them may not match what people type into a search box. Keep names, business details and hashtags in plain text.

### Why do some fancy letters show as boxes?
The device's fonts don't include those characters. Newer symbols, such as the squared and dark circled letters, are missing from some older phones and computers, which draw an empty box or a question mark instead.

### How do I turn fancy text back into normal text?
Paste it into a fancy-text-to-plain converter. It uses Unicode's compatibility rules to map most styled letters back to ordinary ones. A few styles, such as dark bubbles, have no official link to a normal letter and can't be converted automatically.

### Does fancy text count as more characters?
It can. Each maths letter takes two UTF-16 code units and 4 bytes in UTF-8, where a normal letter takes one and 1. Apps that count UTF-16 units treat a styled word as roughly twice as long, so you may reach a character limit sooner.
