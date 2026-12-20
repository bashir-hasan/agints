---
title: "What a hash is: MD5, SHA-1 and SHA-256 in plain words"
description: A hash is a fixed-length fingerprint of data. Learn what MD5, SHA-1 and SHA-256 are, which are still safe, and what each is good for.
date: 2026-12-20
tool: hash-generator
---
> **Quick answer:** A hash is a short, fixed-length fingerprint worked out from any amount of data. The same input always gives the same hash, and changing even one character gives a completely different one. MD5 and SHA-1 are broken for security, because people can deliberately make two different files with the same hash, so use SHA-256 (or longer) for anything that matters; MD5 is still fine for spotting accidental damage.

You meet hashes more often than you might think. A download page lists a "SHA-256 checksum" next to the file. Git names every commit with a 40-character code. A database stores something that looks like random letters instead of your password. All of these are hashes doing slightly different jobs.

You can see one being made with the free [hash generator](/tools/hash-generator). Type any text and it shows the MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes side by side, worked out in your browser.

## A fingerprint, not a code

A hash function takes input of any size, a word or a whole film, and produces an output of one fixed size. Three properties make it useful:

1. **It is repeatable.** The same input gives exactly the same hash, on any computer, forever.
2. **It is one-way.** You cannot work backwards from the hash to the input. There is no "decode" button.
3. **Small changes cause big differences.** Change one letter and roughly half the bits of the hash flip.

Here is the third property in action. These are real hashes, worked out in code:

| Input | MD5 | SHA-256 (first 16 characters) |
|---|---|---|
| `hello` | `5d41402abc4b2a76b9719d911017c592` | `2cf24dba5fb0a30e…` |
| `Hello` | `8b1a9953c4611296a827abf8c47804d7` | `185f8db32271fe25…` |
| `hello.` | `d94c10e437d18531e122ed0b45badd2a` | `1589999b0ca6ef88…` |

A capital letter or a full stop gives a hash with no visible link to the original. That is exactly what you want from a fingerprint: you can't guess one input from another's hash, and you can't nudge an input to get a hash you like.

This is the big difference from encoding schemes such as [Base64](/blog/what-is-base64-and-when-to-use-it), which are meant to be reversed. A hash is not encryption either: encryption is reversible by anyone with the key, while a hash has no key and no way back.

## The common algorithms side by side

| Algorithm | Hash length | Hex characters | Still safe for security? |
|---|---|---|---|
| MD5 | 128 bits | 32 | No |
| SHA-1 | 160 bits | 40 | No |
| SHA-256 | 256 bits | 64 | Yes |
| SHA-384 | 384 bits | 96 | Yes |
| SHA-512 | 512 bits | 128 | Yes |

SHA-256, SHA-384 and SHA-512 all belong to the SHA-2 family, published by the US National Institute of Standards and Technology (NIST). The number is simply the length of the output in bits. You can tell which algorithm made a hash by counting its hex characters: 32 means MD5, 40 means SHA-1, 64 means SHA-256.

## Why MD5 and SHA-1 are "broken"

No hash can be perfectly unique, because there are endlessly many possible inputs and only a fixed number of outputs. Two different inputs with the same hash are called a **collision**. A good hash makes collisions so hard to find that nobody can produce one on purpose.

MD5 lost that property long ago. Researchers published practical MD5 collisions in 2004, and the method has since become quick enough to run on an ordinary computer.

SHA-1 held out longer. In February 2017, researchers from CWI Amsterdam and Google published two different PDF files with the same SHA-1 hash. NIST, which had already deprecated SHA-1 in 2011 and disallowed it for digital signatures at the end of 2013, responded by urging everyone to move to SHA-2 or SHA-3. In December 2022 it announced that SHA-1 should be phased out of all its remaining uses by 31 December 2030.

Why does a collision matter? Imagine someone signs a harmless contract, and the signature is really a signature of its hash. If an attacker has prepared a second, harmful document with the same hash, the signature fits both. For signatures, certificates and anything where someone might cheat, MD5 and SHA-1 are no longer acceptable.

## Where MD5 is still fine

A collision attack needs someone deliberately building two inputs. Random damage, such as a download cut short or a bit flipped on a failing disk, is not that. For **spotting accidents**, MD5 still works: the chance that random corruption happens to produce the same MD5 is vanishingly small.

So it is reasonable to see MD5 used as a quick checksum for backups, or for spotting duplicate files on your own drive. But if a website publishes both MD5 and SHA-256 for a download, check the SHA-256. It protects you against tampering as well as accidents.

## What hashes are used for

- **Checking downloads.** The publisher lists the file's hash; you hash your copy and compare. If they match, you have the same file. The [file checksum calculator](/tools/file-checksum) does this for whole files, with SHA-256, SHA-1, SHA-512 or MD5, and compares against the published value for you.
- **Spotting changes.** Git identifies each commit and file by its hash, so any change, however small, shows up.
- **Finding duplicates.** Two files with the same SHA-256 are, in practice, identical, even if their names differ.
- **Signing messages.** Web services often add an HMAC, a hash mixed with a secret key, so the receiver can check a message really came from them. The [HMAC generator](/tools/hmac-generator) makes and checks those.
- **Storing passwords, with care.** Sites should never store your actual password. But a plain SHA-256 is too fast for this job: an attacker with a stolen database can try billions of guesses a second. Password storage needs deliberately slow, salted algorithms such as Argon2, scrypt or bcrypt. A long, random password, like those from the [password generator](/tools/password-generator), makes any of them much harder to crack.

## How to hash text with Agints

1. Open the [hash generator](/tools/hash-generator).
2. Type or paste your text into the box.
3. The table shows the MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes straight away, in lower-case hex, and updates as you type.
4. Copy the line you need.

The text is turned into bytes as UTF-8 before hashing, which is the common choice in most programming languages, so your results should match other tools. Watch out for invisible differences: a trailing space or a line break at the end is part of the input and changes the hash completely. If two hashes that "should" match don't, that is usually why.

SHA hashes are worked out with your browser's built-in Web Crypto engine. Browsers don't offer MD5 there, so the tool calculates it with its own implementation of the published MD5 standard (RFC 1321). Nothing you type is sent anywhere.

To hash a file rather than text, use the [file checksum calculator](/tools/file-checksum) instead.

## Frequently asked questions

### Can you decrypt a hash?

No. A hash is one-way and has no key, so there is nothing to decrypt. What attackers do instead is guess: they hash millions of likely inputs and look for a match. That works on short, common words, which is why a short password's hash gives little protection.

### Is SHA-256 secure?

Yes. As of 2026, no practical collision or reversal attack on SHA-256 is known, and NIST recommends the SHA-2 and SHA-3 families. It is the usual choice for checksums, signatures and certificates.

### Why do I get a different hash from another tool for the same text?

Almost always the input differs slightly: a trailing space, a line break, or a different text encoding. Make sure both tools hash exactly the same characters, and that both use UTF-8.

### Is a longer hash always better?

Longer hashes are harder to attack, but SHA-256 already has a large safety margin. SHA-384 and SHA-512 are used where a standard or a system asks for them. For most people, SHA-256 is the right choice.

### What is the difference between a hash and a checksum?

A checksum is any short value used to detect errors. Some checksums, such as CRC32, are simple and only catch accidents. A cryptographic hash such as SHA-256 also resists deliberate tampering. Many download pages call a SHA-256 hash a "checksum".
