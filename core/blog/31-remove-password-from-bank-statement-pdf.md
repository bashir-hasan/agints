---
title: How to remove the password from a bank statement or payslip PDF
description: Why banks and employers lock statement PDFs, where to find the password, and how to save an unlocked copy free in your browser without uploading it.
date: 2026-12-17
tool: unlock-pdf
---
> **Quick answer:** Open the PDF once with its password, then save a copy that has no password. The free [Unlock PDF](/unlock-pdf) tool does this in your browser: choose the file, type the password you already have, and download a copy that opens without it. You do need the real password; no honest tool can remove it without one.

Bank statements, credit card bills, payslips and tax forms often arrive as locked PDFs. That is sensible while the file sits in your inbox, but it gets in the way the moment you need to do something with it: upload it to a loan or visa application, merge three months of statements into one file, print it from a shared computer, or open it on a device where typing a long code each time is a nuisance.

This guide explains why these files are locked, how to work out the password, how to save an unlocked copy safely, and what to do when the password you have doesn't work.

## Why your statement is locked in the first place

Your bank or employer sends the statement by email, and email is not a private channel. Messages get forwarded, sit in shared inboxes and are kept on servers for years. A password on the PDF means that even if someone else reaches the email, they cannot read your balance, salary or account number without the password.

Technically, this is an *open password* (the PDF standard calls it the *user password*). It encrypts the contents of the file, so without it a PDF reader has nothing readable to show. Modern files use AES encryption, and the strongest setting, 256-bit AES, is the only one the current PDF 2.0 standard has not deprecated.

There is a second kind of PDF password, the *permissions password*, which leaves the file readable but asks the reader app to block printing or copying. Statements almost always use the first kind. Our guide to [password-protecting a PDF before you email it](/blog/password-protect-pdf-before-email) explains both in detail.

## Where to find the password

The sender chooses the password, and they almost always build it from details only you should know. Common patterns include:

- Your customer ID or account number, or part of it.
- Your date of birth, often written as DDMMYYYY or DDMM.
- The first few letters of your name in capitals, combined with your date of birth or the last digits of a card number.
- For payslips, an employee number or part of your national ID or tax number.

The exact rule differs between banks, between account and card statements at the same bank, and between employers. The quickest place to look is the email the statement came with: most senders state the format in the message itself, or in a line at the bottom. If not, the bank's website or app usually has a help page on "e-statement password". Your HR or payroll team can tell you the payslip format.

Two tips that save a lot of guessing:

1. **Check letter case.** If the rule says "first four letters of your name", it often means capitals. "RAJE" and "Raje" are different passwords.
2. **Check the date format.** 05/03/1990 might need to be typed as 05031990, 050390 or 0503, depending on the rule. Leave out slashes and dashes unless the rule includes them.

## Is removing the password allowed?

Removing the password from *your own* document, using the password you were given, is the same as opening it and saving a copy. You are not breaking anything: you are choosing to store a file you can already read in a more convenient way.

What the tool will not do is guess, crack or bypass a password you don't have. It checks the password you type against the file, and if it isn't the real one, nothing is removed. That is a deliberate limit, not a missing feature.

## How to unlock a PDF, step by step

1. Open [Unlock PDF](/unlock-pdf) on your phone or computer.
2. Tap **Choose or drop locked PDFs** and pick your statement. You can choose up to three files at a time on the free plan.
3. Type the PDF's password. Tick **Show password** if you want to check what you typed.
4. Press **Unlock PDF**.
5. The unlocked copy downloads with *-unlocked* added to its name, for example *statement-march-unlocked.pdf*. If you unlocked several files, press **Download all as ZIP** to get them together.

For several files at once, they all need the same password. Monthly statements from one bank usually share one, so you can do a whole year in one go.

The tool runs QPDF, a long-standing open-source PDF program, compiled to run inside your browser. The PDF is read from your device, decrypted in the page, and saved back to your device. Neither the file nor the password is sent to our server, which matters a great deal for a document that shows your income and account details. If you are curious how that works, see [how browser-only tools work](/blog/how-browser-only-tools-work).

## What the error messages mean

| Message | What it means | What to do |
|---|---|---|
| Wrong password. | The file needs a password to open, and the one you typed isn't it. | Check the case, the date format and any spaces. Reread the email for the exact rule. |
| Wrong password. This PDF opens without a password but its author restricted printing or copying… | The file only has a permissions password. | You need the permissions (owner) password, which senders rarely share. The file is still readable, so you may not need to unlock it at all. |
| This PDF has no password. | Nothing to remove. | Use the file as it is. |
| Could not process this PDF. | The file may be damaged or incomplete. | Download the statement again from the email or your bank's app. |

## Keep the unlocked copy safe

An unlocked statement is now as readable as a printed one. A few habits keep it that way:

- **Don't email the unlocked copy.** If you must send it, lock it again with your own password using [Protect PDF](/protect-pdf), and share that password by phone or text rather than in the same email.
- **Delete it when you are done.** If you only needed it for one upload, remove it from your Downloads folder afterwards.
- **Watch shared computers.** On a library or office computer, the download stays on that machine until someone deletes it.

## Common things to do next

Once your statements open without a password, the usual next steps are quick:

- **Merge several months into one file.** Many applications ask for "the last three months" as a single PDF. Use [Organize PDF](/organize-pdf) to combine them in order.
- **Get under an upload size limit.** If the merged file is too big for a form, [Compress PDF](/compress-pdf) can usually bring it down.
- **Hide what the other side doesn't need.** If you are sharing a statement only to prove your address or income, you can black out transactions or account numbers properly with [Redact PDF](/redact-pdf).

Most other Agints PDF tools need an unlocked file to work, because they have to read the pages. If one of them says your PDF is password-protected, unlock it here first and then go back.

## If you really don't have the password

If you have tried the format in the email and it still fails, don't spend time on "password recovery" software. Ask the sender for a fresh copy instead. Many banks let you download past statements, already unlocked or with a password you set, from their app or online banking. Employers can re-send a payslip or give you a printed copy. That is faster and safer than any workaround.

## Frequently asked questions

### Can I remove a PDF password without knowing it?

No. The open password encrypts the file's contents, so without it there is nothing readable to save. Unlock PDF only works with the PDF's real password and does not guess or crack passwords. If you have lost it, ask the bank or employer to send the document again.

### Is it safe to unlock a bank statement online?

It depends on where the file goes. Unlock PDF runs entirely in your browser: your statement and password stay on your device and are never uploaded. With a tool that uploads your file, you are trusting a stranger's server with your financial details.

### Why does my bank statement password say wrong when I type it correctly?

Usually it is the letter case or date format. "First four letters of your name" often means capitals, and dates may need to be typed as DDMMYYYY with no slashes. Check the exact rule in the email the statement came with.

### Can I unlock several statements at once?

Yes, as long as they all use the same password. Choose up to three PDFs at a time on the free plan, unlock them together, and download them as one ZIP.

### Will unlocking change the statement itself?

No. The pages, text and layout stay the same. Only the encryption is removed, so the copy opens without asking for a password.

### Can I put a password back on afterwards?

Yes. Use Protect PDF to lock the file with a password of your own choice, with 256-bit AES encryption, before you send or store it.
