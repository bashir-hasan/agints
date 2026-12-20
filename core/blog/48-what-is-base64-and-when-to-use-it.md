---
title: What Base64 is and when to use it
description: Base64 turns any data into plain letters and digits so it can travel through text-only systems. How it works, when it helps, and when it doesn't.
date: 2026-12-20
tool: base64-encode
---
> **Quick answer:** Base64 is a way of writing any data, including pictures and files, using only 64 safe characters: A–Z, a–z, 0–9, `+` and `/`, with `=` for padding. It exists so binary data can pass through systems built for text, such as email, JSON, URLs and HTML. It makes data about a third bigger, and it is not encryption: anyone can turn it back.

If you have ever seen a long block of letters like `iVBORw0KGgoAAAANSUhEUgAA…` inside a web page, an email's source or an API response, that was almost certainly Base64. It looks like a secret code, but it is closer to a different alphabet: the same information, written in characters that won't get mangled on the way.

To try it, type something into the free [Base64 encoder](/tools/base64-encode). The result appears as you type, worked out in your browser, and the [Base64 decoder](/tools/base64-decode) turns it back.

## The problem Base64 solves

Computers store everything as bytes, numbers from 0 to 255. Text is a small, polite subset of those bytes. Many older systems, and some newer ones, were built to carry text only. Feed them raw bytes from a photo and some of those bytes will be read as line endings, control characters or the end of the message, and the file arrives broken.

Base64 sidesteps this by rewriting the bytes using only characters that every text system handles safely. It became widespread through email attachments, and today the common definition is RFC 4648 from the IETF.

## How it works, step by step

Base64 reads the input three bytes at a time. Three bytes are 24 bits. It splits those 24 bits into four groups of 6 bits, and each 6-bit group (a number from 0 to 63) picks one character from the alphabet: `A` is 0, `Z` is 25, `a` is 26, `z` is 51, `0` is 52, `9` is 61, `+` is 62 and `/` is 63.

Take the word `Hi!`:

| Step | H | i | ! |
|---|---|---|---|
| Byte value | 72 | 105 | 33 |
| Bits | 01001000 | 01101001 | 00100001 |

Those 24 bits, regrouped as six-bit chunks, are `010010 000110 100100 100001`, which are 18, 6, 36 and 33. In the alphabet that is `S`, `G`, `k` and `h`. So `Hi!` becomes `SGkh`.

When the input isn't a multiple of three bytes, the last group is padded with zero bits and the output gets one or two `=` signs to show how many bytes were missing:

| Input | Bytes | Base64 |
|---|---|---|
| `a` | 1 | `YQ==` |
| `Hi` | 2 | `SGk=` |
| `Hi!` | 3 | `SGkh` |
| `Hello` | 5 | `SGVsbG8=` |
| `café` | 5 (é takes 2 bytes in UTF-8) | `Y2Fmw6k=` |
| 😀 | 4 | `8J+YgA==` |

All of these were worked out in code. Notice that `café` is four letters but five bytes. Base64 works on bytes, not letters, so text must first be turned into bytes using an encoding, and UTF-8 is the standard choice. The Agints encoder uses UTF-8, which is why accents, non-Latin scripts and emoji come out correctly.

## Why Base64 makes things bigger

Every 3 bytes become 4 characters, so Base64 output is about 33% larger than the input, plus up to two padding characters. Worked out exactly:

| Original size | Base64 length |
|---|---|
| 3 bytes | 4 characters |
| 100 KB (102,400 bytes) | 136,536 characters |
| 1 MB (1,048,576 bytes) | 1,398,104 characters |

That overhead is the price of safety. It is fine for small things and wasteful for big ones.

## When Base64 is the right tool

- **Embedding a small image in a page or stylesheet.** A data URL such as `data:image/png;base64,iVBOR…` puts a tiny icon directly into HTML or CSS, saving a separate download. The [file to Base64](/tools/file-to-base64) tool produces a data URL, a CSS background line or a ready-made `<img>` tag from any file up to 20 MB.
- **Putting binary data inside JSON or XML.** These formats are text, so a file or a cryptographic key in an API payload is usually Base64. If you work with JSON, see [what JSON is and how to check it](/blog/what-is-json-format-and-validate).
- **Email attachments.** Your email program does this for you, which is why a 3 MB attachment makes a bigger message.
- **Tokens and URLs.** The pieces of a JSON Web Token are Base64, in a web-safe form. The [JWT decoder](/tools/jwt-decoder) unpacks them so you can read the contents.
- **Basic authentication.** A simple login header sends `user:pass` as `dXNlcjpwYXNz`, which is why it must only ever travel over HTTPS.

## When it is the wrong tool

**Hiding secrets.** Base64 is not encryption, and RFC 4648 says so plainly: it hides data from a casual glance but gives no real confidentiality. Anyone can decode it in a second. A password or API key in Base64 is a password or API key in plain sight. If you need secrecy, you need encryption; if you need a fingerprint, you need a [hash](/blog/what-is-a-hash-md5-sha1-sha256).

**Large images on a website.** A big picture inlined as Base64 is a third larger, can't be cached separately from the page, and holds up the page while it loads. Inline only very small images and serve the rest as normal files.

**Saving space.** Base64 always makes data bigger, never smaller.

## Standard Base64 and web-safe Base64

Standard Base64 uses `+` and `/`, which have special meanings in web addresses and file names. The URL-safe variant, also defined in RFC 4648, swaps them for `-` and `_`. The bytes `FB FF BF`, for example, are `+/+/` in standard Base64 and `-_-_` in the web-safe form. The `=` padding is often left off too, because `=` also has a meaning in URLs.

| Where it goes | Use |
|---|---|
| Email, JSON, data URLs | Standard (`+`, `/`, with `=`) |
| Web addresses, file names, JWTs | Web-safe (`-`, `_`, usually no `=`) |

## How to encode text to Base64 with Agints

1. Open the [Base64 encoder](/tools/base64-encode).
2. Type or paste your text into the box. The Base64 appears as you type.
3. If the result is going into a web address or file name, tick **Web-safe (- and _ instead of + and /)**. This also drops the `=` padding.
4. Copy the result, or download it as a file.

To go the other way, paste Base64 into the [Base64 decoder](/tools/base64-decode). It accepts both the standard and web-safe forms, adds back missing padding, and strips a `data:…,` prefix if you paste a whole data URL. If the input isn't valid Base64, it tells you rather than showing garbage. For Base64 that holds a file rather than text, such as an image, the [Base64 to file](/tools/base64-to-file) tool turns it back into a file you can save.

Everything runs in your browser, which matters here: people often paste tokens and keys into Base64 tools, and nothing you type on Agints is sent to a server.

## Frequently asked questions

### Is Base64 encryption?

No. It is an encoding, like writing the same message in a different alphabet. There is no key, and anyone can decode it instantly. Never use it to protect passwords or private data.

### Why does my Base64 end with = or ==?

The input's length wasn't a multiple of three bytes. One `=` means the last group had two bytes; `==` means it had one. The padding tells the decoder how many real bytes to rebuild.

### How much bigger does Base64 make a file?

About a third. Every 3 bytes become 4 characters, so a 1 MB file becomes 1,398,104 characters of Base64.

### Why does my decoded text show strange characters?

Usually the original was encoded with a different text encoding than UTF-8, or the Base64 holds a file (such as an image) rather than text. For files, use a Base64-to-file tool instead of a text decoder.

### What is the difference between Base64 and Base64URL?

Base64URL replaces `+` with `-` and `/` with `_`, and usually drops the `=` padding, so the result is safe in web addresses and file names. The data inside is the same.
