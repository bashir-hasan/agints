---
title: What is a UUID? Version 4 vs version 7 explained
description: A UUID is a 128-bit ID you can create anywhere without checking for duplicates. Here is how v4 and v7 differ, and which one to pick.
date: 2026-12-20
tool: uuid-generator
---
> **Quick answer:** A UUID (universally unique identifier) is a 128-bit number, usually written as 36 characters like `550e8400-e29b-41d4-a716-446655440000`, that you can create on any computer without asking a central server whether it is taken. Version 4 is almost entirely random. Version 7 starts with the current time in milliseconds and fills the rest with random bits, so new IDs sort in the order they were made, which databases handle better.

Most IDs come from a counter: customer 1, customer 2, customer 3. That works while one database hands out every number. It stops working when a phone app needs to create a record while offline, when two servers add rows at the same moment, or when you want to merge data from two systems without the numbers clashing. A UUID solves this by making the space of possible IDs so large that two computers picking at random will, in practice, never pick the same one.

You can make as many as you need with the free [UUID generator](/tools/uuid-generator). It uses your browser's cryptographic random number generator, and nothing is sent anywhere.

## What a UUID looks like

A UUID is 128 bits. Written down, it becomes 32 hexadecimal digits (0–9 and a–f) split into five groups of 8, 4, 4, 4 and 12, joined by hyphens. That makes 36 characters in total.

Two of those digits are not random. They tell any program reading the UUID what kind it is:

- **The version** is the first digit of the third group. A `4` there means version 4; a `7` means version 7.
- **The variant** is the first digit of the fourth group. For standard UUIDs it is always `8`, `9`, `a` or `b`.

So in `3f2b9c1e-7d4a-4c2e-9b8f-1a2b3c4d5e6f`, the `4` at the start of the third group says "version 4", and the `9` at the start of the fourth says "standard variant". Once you know where to look, you can tell the type of any UUID at a glance.

The current rulebook is RFC 9562, published by the IETF in May 2024. It replaced the older RFC 4122 and added versions 6, 7 and 8. Letters may be written in upper or lower case; both mean the same thing.

## Version 4: random

A version 4 UUID is 128 bits where 6 bits are fixed (4 for the version, 2 for the variant) and the other **122 bits are random**. That gives 2¹²² possible values, which is about 5.3 × 10³⁶.

That number is hard to picture, so here is what it means in practice. The chance that any two IDs in a set collide grows with the square of the set size (the "birthday problem"). Worked out for version 4:

| UUIDs created | Rough chance that any two are the same |
|---|---|
| 1 billion (10⁹) | about 1 in 10¹⁹ |
| 1 trillion (10¹²) | about 1 in 10¹³ |
| 1,000 trillion (10¹⁵) | about 1 in 10 million |
| 2.7 × 10¹⁸ | about 1 in 2 |

You would need to create about 2.7 billion billion version 4 UUIDs before a duplicate became as likely as not. This only holds if the random bits come from a good source. A generator built on a weak, predictable random function can repeat itself far sooner, which is why the Agints tool uses `crypto.getRandomValues`, the browser's cryptographic source.

The strength of version 4 is that it reveals nothing. You cannot tell when it was made, on which machine, or in what order. That suits invite links, file names and anything a user might see.

## Version 7: time first, then random

A version 7 UUID is laid out differently:

| Part | Bits | What it holds |
|---|---|---|
| Timestamp | 48 | Milliseconds since 1 January 1970 (UTC) |
| Version | 4 | Always `7` |
| Random | 12 | Random bits |
| Variant | 2 | Always binary `10` |
| Random | 62 | Random bits |

Because the time comes first, a UUID made later sorts after one made earlier, both as text and as raw bytes. For example, 09:40 UTC on 20 December 2026 is 1,797,759,600,000 milliseconds after 1970, which is `01a292d28580` in hexadecimal. Every version 7 UUID made in that millisecond begins `01a292d2-8580-7`. The 48-bit timestamp keeps counting until about the year 10889, so running out is not a concern.

That leaves 74 random bits for IDs made in the same millisecond. Even if one system made a million UUIDs inside a single millisecond, the chance of two matching would be about 1 in 38 billion, and real systems rarely make anywhere near that many.

## Why the order matters for databases

Many databases store a table's primary key in a sorted structure called a B-tree index. When new keys arrive in order, each one is added at the end, next to the last. When they arrive in random order, as version 4 UUIDs do, each one lands somewhere in the middle, so the database keeps reading and splitting different pages of the index.

RFC 9562 itself makes this point: random UUIDs have poor "index locality", and time-ordered ones avoid the problem. It recommends version 7 over the older time-based versions 1 and 6 wherever you don't need them for compatibility. If you are choosing a UUID for a new table's primary key, version 7 is the usual choice now.

The same standard also suggests storing UUIDs as 16 bytes of binary where the database supports it, rather than as 36-character text, which takes more than twice the space.

## Which version should you use?

| Situation | Better choice | Why |
|---|---|---|
| Primary key in a new database table | Version 7 | Sorted inserts, and records can be ordered by creation time |
| Event or log IDs you want to sort by time | Version 7 | The ID itself carries the order |
| Public links, invite codes, file names | Version 4 | It reveals nothing about when it was made |
| Test data and placeholders | Either | Both are valid UUIDs |
| A system that already uses version 4 | Keep version 4 | Mixing versions gains little |

One caution with version 7: anyone who sees the ID can read the time it was created, to the millisecond. That is usually harmless, but if creation times are private (for example, when an account was opened), use version 4 for IDs shown to users.

Neither version is a password or a secret token. A UUID is meant to be unique, not secret. For secrets, use a long random password from the [password generator](/tools/password-generator), and see [how long a password should be](/blog/how-long-should-a-password-be).

## How to generate UUIDs with Agints

1. Open the [UUID generator](/tools/uuid-generator).
2. Under **Version**, choose **Version 4 (random)** or **Version 7 (time-ordered)**.
3. Set **How many** you need, from 1 up to 1,000 at a time.
4. Tick **Capital letters** if your system expects upper-case hex, and untick **With hyphens** if you need the bare 32-character form.
5. Press **Generate**. Click any UUID to copy it, or copy the whole list.

Each version 7 UUID in a batch uses the current millisecond, then random bits for the rest, exactly as the standard describes. Version 4 UUIDs use 122 fresh random bits each. Because everything happens in your browser, it still works offline once the page has loaded.

If you work with dates stored as numbers, the [Unix timestamp converter](/tools/unix-timestamp-converter) turns the millisecond count at the start of a version 7 UUID into a readable date. For checking files and text, see [what a hash is](/blog/what-is-a-hash-md5-sha1-sha256), which explains a different kind of 128-bit (and longer) fingerprint.

## Frequently asked questions

### Can two UUIDs ever be the same?

In theory yes, in practice no, as long as they come from a good random source. For version 4 you would need around 2.7 × 10¹⁸ IDs before a duplicate became a 50:50 chance. A faulty or predictable random generator is a far bigger risk than chance.

### What is the difference between a UUID and a GUID?

GUID (globally unique identifier) is Microsoft's name for the same thing. A GUID from Windows or .NET is a UUID in the standard format, and most are version 4.

### Is a UUID case-sensitive?

No. The standard allows upper case, lower case or a mix, and they all mean the same value. Pick one style and stick to it, because some programs compare IDs as plain text.

### Can I get the creation time back out of a version 7 UUID?

Yes. Take the first 12 hex digits (ignoring the hyphen), read them as a hexadecimal number, and you have the milliseconds since 1 January 1970 in UTC. A version 4 UUID contains no time at all.

### Should I use a UUID as a secret token, like a password reset link?

It is better to use a purpose-made random token. A version 4 UUID has 122 random bits, which is a lot, but version 7 has fewer and includes a readable timestamp. Tokens should be built for secrecy, with enough random bits and an expiry time.

### Are UUIDs slower than ordinary number IDs?

They take more space (16 bytes instead of 4 or 8) and random version 4 keys can slow down inserts on large tables. Version 7 removes most of the insert problem because new IDs arrive in order.
