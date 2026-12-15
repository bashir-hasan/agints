---
title: How long should a password be? A plain guide to strong passwords
description: What makes a password strong, why length beats symbols, what the current NIST guidance says, a table of how long passwords hold up, and how to make and keep strong passwords without remembering them.
date: 2026-12-15
tool: password-generator
---
> **Quick answer:** Use at least 15 characters for any password that protects an account on its own, and make it random. A random 16-character password using letters, numbers and symbols has about 104 bits of strength, far beyond what anyone can guess. Use a different password for every site and keep them in a password manager.

Most advice about passwords is out of date. Rules like "one capital, one number, one symbol, change it every 90 days" made passwords harder to remember without making them much harder to crack. The people who write the standards have changed their minds, and the reasons are worth understanding, because they make good passwords simpler, not harder.

If you just need a password now, the free [password generator](/tools/password-generator) makes strong random ones in your browser. Nothing you generate is sent anywhere.

## What makes a password strong

A password is strong when an attacker can't guess it, even with a computer trying billions of guesses. Two things decide that:

1. **How random it is.** A password you invent follows human habits: a word, a capital at the start, a number and a "!" at the end. Attackers know these habits and try them first. A password picked by a computer has no habits.
2. **How long it is.** Each extra random character multiplies the number of possible passwords. Length grows strength faster than anything else.

Security people measure strength in **bits**. Each bit doubles the number of guesses needed. A password with 60 bits needs about a billion billion guesses; one with 100 bits needs more guesses than any computer could make in the lifetime of the universe.

## Length beats symbols

Here is how strength grows for random passwords. "Letters and digits" means a–z, A–Z and 0–9 (62 characters). "With symbols" adds 27 common symbols (89 characters), as the Agints generator does.

| Length | Letters and digits | With symbols |
|---|---|---|
| 8 characters | 48 bits | 52 bits |
| 12 characters | 71 bits | 78 bits |
| 16 characters | 95 bits | 104 bits |
| 20 characters | 119 bits | 130 bits |

Adding symbols to a 12-character password gains about 7 bits. Adding four more characters gains about 24. That is why modern advice focuses on length: it adds far more strength, and long passwords are easier to type than short ones full of symbols.

These numbers only apply to **random** passwords. "Summer2026!" is 11 characters but takes seconds to crack, because it follows a pattern attackers try early.

## What the standards say now

The US National Institute of Standards and Technology (NIST) writes the guidance most companies and governments follow. Its digital identity guidelines, SP 800-63B Revision 4, were released in August 2025. The main points for passwords are:

- **Length:** a password that is the only thing protecting an account should be at least **15 characters**. A password used together with a second factor, such as a code from an app, can be as short as 8.
- **Long passwords must be allowed:** sites should accept at least 64 characters.
- **No forced complexity rules:** sites shouldn't demand a mix of capitals, numbers and symbols.
- **No routine expiry:** sites shouldn't force you to change passwords on a schedule, only when there is evidence one has leaked.
- **Blocklists:** sites should reject passwords known to be common or already leaked.

In short: long, unique and random, and only change it when there is a reason.

## Use a different password everywhere

The biggest real-world risk isn't a short password; it's the same password on many sites. When one site is breached, attackers try the leaked email and password on email, banking and shopping sites. This is called *credential stuffing*, and it works because so many people reuse passwords.

A unique password for every account means a breach at one site stays at that site.

## You don't need to remember them

Nobody can remember 80 random 16-character passwords. You don't have to. A **password manager** remembers them for you and fills them in. Your phone and browser have one built in (Apple Passwords, Google Password Manager, or the one in Firefox), and there are independent ones too.

You only need to remember two or three passwords yourself:

- the password for your password manager,
- the password for your main email (which can reset everything else),
- perhaps the password to unlock your computer.

For these, a **passphrase** is easier: several random words joined together. The [passphrase generator](/tools/passphrase-generator) picks random words for you. Its list has about 1,000 words, so each word adds about 10 bits: six words give about 60 bits and eight give about 80. For the password that unlocks your password manager, use eight. It is still much easier to type and remember than a jumble of symbols. Let the computer pick the words; phrases you choose yourself, like song lyrics, are guessable.

## Turn on two-step sign-in

Even a perfect password can be stolen by a fake login page. **Two-step sign-in** (also called two-factor authentication or 2FA) adds a second check, such as a code from an authenticator app or a passkey on your phone. Turn it on for email, banking and any account with money or personal data. Where a site offers **passkeys**, use them: they can't be phished and there's nothing to type.

## How to make a strong password with the generator

1. Open the [password generator](/tools/password-generator).
2. Set the length to **16 or more**. The default is 20.
3. Keep capital letters, small letters and numbers on. Turn symbols off only if a site refuses them.
4. Turn on **Avoid look-alikes** if you'll ever type the password by hand, so you don't confuse l, 1, O and 0.
5. Click a password to copy it, paste it into the site, and save it in your password manager.

The generator uses your browser's built-in secure random number source, the same kind used for encryption. The passwords are made on your device and never sent to Agints or anyone else, and nothing is stored after you close the page.

## Common mistakes to avoid

- **Small changes to an old password.** "Password1" to "Password2" fools nobody.
- **Personal details.** Names, birthdays, pets and phone numbers are easy to find online.
- **Keyboard patterns.** "qwerty", "1qaz2wsx" and "asdfgh" are in every cracking list.
- **Writing passwords in a notes app or email.** If that account is breached, everything is.
- **Sharing passwords by message.** Use your password manager's sharing feature instead.

## Frequently asked questions

### How many characters should a strong password have?
At least 15 for an account protected by a password alone, following current NIST guidance. 16 to 20 random characters is a comfortable choice for most accounts.

### Are symbols necessary in a password?
Not if the password is long and random. Symbols add a little strength, but adding a few more characters adds much more. Use symbols when a site allows them; skip them if a site rejects them and make the password longer instead.

### Should I change my passwords regularly?
Only when there's a reason, such as a breach or if you shared it. NIST no longer recommends routine changes, because forced changes lead people to pick weaker, predictable passwords.

### Is a passphrase better than a password?
For passwords you must remember, yes. Several random words are long, strong and easy to type. For everything stored in a password manager, a random string is just as good and shorter.

### Is it safe to use an online password generator?
It is when the password is made on your own device and never sent anywhere. The Agints generator runs in your browser using its secure random number source, works offline once loaded, and doesn't store or upload anything.

### What is a password with 100 bits of strength?
It means there are about 2¹⁰⁰ equally likely possibilities, a number with 31 digits. A random 16-character password with letters, numbers and symbols has about 104 bits, which no attacker can guess.
