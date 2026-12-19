---
title: Character limits for posts, bios, titles and meta descriptions
description: Checked character limits for X, Instagram, YouTube, Mastodon and SMS, what Google really does with long titles, and how emoji and links change the count.
date: 2026-12-19
tool: character-counter
---
> **Quick answer:** An X post allows 280 characters and an X bio 160. An Instagram caption allows 2,200, a YouTube title 100 and a YouTube description 5,000. Mastodon's default is 500. One text message holds 160 plain characters, but only 70 if it contains an emoji. Google sets no limit on page titles or meta descriptions. It simply cuts them off to fit the screen, so put the important words first.

A character limit sounds simple until you hit it. You paste a post, the box turns red, and you're three characters over with no idea which three. Or you write a meta description for your website and wonder whether Google will show all of it. This guide collects the limits that matter, checked against each platform's own documentation, and explains the part most lists leave out: what actually counts as a character.

To count your own text, paste it into the free [character counter](/tools/character-counter). It counts as you type, and the text stays in your browser.

## What counts as a character

Every letter, digit, space, punctuation mark and line break counts. Spaces are the ones people forget: "Hello, world!" is 13 characters, or 12 without the space.

Things get less obvious once you leave plain English letters behind. On a computer, one thing you see on screen can be stored as several pieces, and different services count those pieces differently:

| What you see | Unicode code points | What X counts | Bytes (UTF-8) |
|---|---|---|---|
| a | 1 | 1 | 1 |
| é | 1 (or 2 if typed as e + accent) | 1 | 2 (or 3) |
| 👍 | 1 | 2 | 4 |
| 👍🏽 (with skin tone) | 2 | 2 | 8 |
| 👨‍👩‍👧 (family emoji) | 5 | 2 | 18 |
| 日本 (two Japanese characters) | 2 | 4 | 6 |

The figures in this table were worked out in code. The "What X counts" column follows X's developer documentation. X weighs Latin letters, punctuation and common symbols as 1. It weighs emoji, Chinese, Japanese and Korean characters as 2, and every web link as 23, however long the link really is. That is why a post full of emoji runs out of room faster than the plain count suggests.

## Limits for posts, bios and captions

These limits come from each platform's own help pages or developer documentation. Platforms change them from time to time, so if a limit decides whether your text is accepted, check the box itself before you publish.

| Where | Limit | Notes |
|---|---|---|
| X post | 280 | Weighted: emoji and CJK characters count 2, links count 23 |
| X bio | 160 | From X's profile help page |
| Instagram caption | 2,200 | Also up to 30 hashtags and 20 @ tags (Meta's developer documentation) |
| YouTube video title | 100 | From YouTube Help |
| YouTube video description | 5,000 | From YouTube Help |
| Mastodon post | 500 by default | Each server can change it. Every link counts as 23 |
| Text message (SMS) | 160 | Only 70 if the message contains an emoji or other non-standard character; see below |

A limit is a ceiling, not a target. A 2,200-character caption is allowed, but most people only see the first line or two before a "more" link. Put the point of a post at the start, whatever the limit.

## Page titles and meta descriptions

If you run a website, two pieces of text decide how a page looks in search results. One is the title (the `<title>` tag), which usually becomes the blue link. The other is the meta description, which may become the grey snippet under it.

You will often read that titles must be under 60 characters and descriptions under 160. Google's own documentation says something different. Google says there is no limit on how long a `<title>` element can be, and no limit on how long a meta description can be. Instead, both are truncated in search results as needed, typically to fit the device width. Google can also choose to write its own title or snippet from the page content.

So the practical rule is not a magic number. It's this:

1. **Front-load the words that matter.** If the end gets cut off on a phone, the reader should still know what the page is about.
2. **Keep it short enough to show in full on most screens.** Some organisations set their own limit for this. GOV.UK, for example, asks its writers to keep page titles to 65 characters or less.
3. **Write each one for the page it describes.** A unique, accurate description is more useful to a searcher than one that hits a length.

Agints' own guides keep their meta descriptions under 160 characters, which is a sensible house rule rather than a Google requirement.

## Text messages: why one emoji can double the cost

A standard SMS uses a 7-bit alphabet called GSM-7. It covers the English alphabet, digits and common punctuation. In that alphabet one message holds 160 characters.

Add a single character outside it, such as an emoji, a curly quotation mark or an accented letter the GSM alphabet lacks, and the whole message switches to an encoding called UCS-2. Then one message holds only 70 characters. Longer messages are split into parts that your phone joins back together. Each part loses a few characters to the joining information, so a long plain message carries 153 characters per part, and a long UCS-2 message carries 67.

| Message length | Parts (plain GSM-7) | Parts (with an emoji, UCS-2) |
|---|---|---|
| 70 characters | 1 | 1 |
| 71 characters | 1 | 2 |
| 160 characters | 1 | 3 |
| 161 characters | 2 | 3 |
| 306 characters | 2 | 5 |
| 307 characters | 3 | 5 |

The part counts were worked out in code using the 160/153 and 70/67 rules that SMS providers such as Twilio document. This matters most for businesses sending bulk messages, because providers usually charge per part.

## How to check a character count

1. Open the [character counter](/tools/character-counter).
2. Paste or type your text. You can also upload a plain text file.
3. Read the results, which update as you type:
   - **Characters** and **Characters (no spaces)**
   - **Words** and **Lines**
   - **Bytes (UTF-8)**, which is useful when a database field or form limit is set in bytes rather than characters
   - **X / Twitter (280)**, showing how many characters are left out of 280
   - **SMS (160)**, a quick estimate of how many 160-character messages the text fills
4. Edit until you're under the limit, then copy your text back.

Two of those figures are deliberately simple. The X figure subtracts the plain character count from 280, and the SMS figure divides by 160. For a post with links, emoji or non-Latin text, use the [social post length checker](/tools/social-post-length-checker). It counts the way X does (links as 23, emoji and wide characters as 2) and shows the result against several networks at once. For a long SMS, use the table above, because long messages are split every 153 characters, not every 160.

## Ways to cut characters without losing meaning

- **Remove filler openings.** "I just wanted to let you know that" carries no information.
- **Use numerals.** "10" is shorter than "ten", and easier to scan.
- **Swap emoji for words where space is tight** on X, where each emoji costs 2.
- **Shorten links, or drop them** where the platform already counts a link as a fixed 23 characters and gives you nothing for a short one.
- **Split long posts.** The [thread splitter](/tools/thread-splitter) cuts a long text into numbered posts that each fit, without breaking words.

If you're working to a word count rather than a character count, the guide to [how many words fit on a page](/blog/how-many-words-is-a-page) covers that side.

## Frequently asked questions

### Do spaces count as characters?

Yes, almost everywhere. Social networks, SMS and form fields all count spaces, line breaks and punctuation. The character counter shows the count both with and without spaces, because some forms and assignments ask for one or the other.

### How many characters is an emoji?

It depends on who is counting. X counts every emoji as 2, including emoji with skin tones and combined emoji such as families. Measured in Unicode code points, a simple emoji is 1 but a family emoji can be 5. In a text message, any emoji switches the whole message to the 70-character format.

### What is the ideal length for a meta description?

Google sets no limit and says it truncates snippets to fit the device width. Write a description that makes sense even if the end is cut off, with the key information first. Many sites keep descriptions under about 160 characters as a house rule.

### Why does X say my post is too long when my count is under 280?

X weighs characters. Links count as 23 each, and emoji and Chinese, Japanese or Korean characters count as 2. A plain counter doesn't do this, so use the social post length checker for an X-accurate number.

### Does the character counter store or send my text?

No. The counting happens in your browser, so the text never leaves your device.
