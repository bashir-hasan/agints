---
title: How to password-protect a PDF before you email it
description: How PDF passwords work, which kind really protects your file, how to choose and share the password safely, and how to lock a PDF free without uploading it.
date: 2026-12-16
tool: protect-pdf
---
> **Quick answer:** Add a password to open the PDF, which encrypts its contents, then send the password a different way from the email, such as a phone call or text message. The free [Protect PDF](/protect-pdf) tool locks a PDF with 256-bit AES encryption in your browser, so neither the file nor the password is uploaded.

Email is convenient, but an attachment can end up in more places than you intended: a mistyped address, a shared inbox, a forwarded thread, a hacked account. A payslip, a signed contract, a tax return or a medical letter sitting unprotected in someone's inbox is readable by anyone who reaches that inbox. A password on the PDF means the file is still useless without the one thing you didn't put in the email.

## Two kinds of PDF password

PDFs can carry two different passwords, and they do very different jobs.

| | Password to open | Permissions password |
|---|---|---|
| Also called | User password | Owner password |
| What it does | Encrypts the content; nobody can read the PDF without it | Lets the author set rules, such as no printing or copying |
| What the reader sees | A password prompt before anything appears | The PDF opens normally, but some menu options are disabled |
| How strong it is | As strong as the encryption and your password | Only as strong as the reader software's willingness to obey |

The password to open is the one that protects your file. The permissions password is closer to a polite request. The QPDF project, whose code the Agints tool uses, says plainly in its documentation that there is "fundamentally no way to prevent an application from disregarding the security restrictions": they are enforced only by the software opening the file. Most mainstream PDF readers respect them, but tools that ignore them exist.

So if the goal is to stop the wrong person reading your PDF, always set a password to open. Use print and copy restrictions only as an extra on top.

## What "256-bit AES" means for you

When you set a password to open, the PDF's contents are encrypted. Without the right password, the file is scrambled data rather than readable pages.

Older PDF encryption methods, such as 40-bit RC4, are weak by modern standards. The Agints tool uses 256-bit AES, the encryption method in the current PDF standard, PDF 2.0 (ISO 32000-2). QPDF's documentation notes that this is the only PDF encryption revision that isn't marked as deprecated in that standard.

The encryption itself is very strong. In practice the weak point is the password. A PDF protected with "1234" can be opened by someone who simply tries common passwords, however good the encryption is. Which brings us to the password.

## Choosing the password

The tool accepts a password of at least 4 characters, but a short password is easy to guess. For anything sensitive:

- **Make it long.** A passphrase of four or five random words is long and still easy to read out over the phone. Our guide on [how long a password should be](/blog/how-long-should-a-password-be) explains why length matters more than symbols.
- **Make it unique.** Don't reuse your email or bank password. If the PDF password leaks, nothing else should be exposed.
- **Avoid guessable details.** A date of birth, a phone number or an account number is often the first thing someone would try.
- **Generate it if you like.** The [passphrase generator](/tools/passphrase-generator) makes random word passwords that are easy to dictate.

Write the password down somewhere safe before you send the file. There is no way to recover a forgotten password: not for you, not for the recipient, and not for us.

## Sharing the password safely

Never put the password in the same email as the PDF. If someone can read the email, they can read the password too, and the protection is gone.

The UK Information Commissioner's Office, in its guidance on encrypted attachments, says to give the recipient the password "over a separate communication channel", and gives the example of disclosing it over the telephone once you've confirmed the email has been delivered. Good options include:

- a phone call
- a text or a messaging app, if the email went to a different account
- agreeing a password in person before you send anything, for people you send files to regularly

## How to protect a PDF, step by step

1. Open [Protect PDF](/protect-pdf).
2. Choose or drop your PDF. You can lock up to three at once for free.
3. Type the **password to open**, then type it again to confirm. Tick **Show passwords** if you want to check what you typed.
4. Optional: open **Restrictions** and untick **Allow printing**, **Allow copying text** or **Allow changes**. You can also set a separate **permissions password** there. If you set restrictions and leave that box empty, the tool uses a random permissions password that nobody knows, so the restrictions can't be lifted with the open password.
5. Click **Protect PDF**. The locked copy downloads with "-protected" added to its name, for example `payslip-protected.pdf`. With several files, you can download them all as one ZIP.
6. Open the protected copy once to check that your password works, then attach it to your email.
7. Send the password by phone or text, not in the email.

Your original file isn't changed; the tool makes a new, locked copy. Everything happens in your browser using a WebAssembly version of QPDF, so the PDF and the password never leave your device.

If the PDF already has a password, the tool says so and asks you to remove it first. You can do that with [Unlock PDF](/unlock-pdf) as long as you know the current password.

## What a password doesn't do

Password protection keeps a file closed in transit and at rest. It has limits worth knowing:

- **Once opened, the content is out.** The recipient can read it, and can usually save or forward an unlocked copy. A password protects the file from the wrong people, not from the right person choosing to share it.
- **The file name and email still show.** A subject line or file name like "Divorce settlement – J Smith" reveals information even if nobody can open the attachment. Use a neutral name.
- **Blacked-out boxes aren't redaction.** If part of the document shouldn't be seen even by the recipient, remove it properly with [Redact PDF](/redact-pdf) before you lock it, rather than drawing a box over it.
- **Hidden details can come along.** PDFs can carry author names, software details and comments. The [hidden data checker](/hidden-data) shows what's inside and removes it.

## When the recipient can't open it

If someone says the PDF won't open:

- Check they're typing the password exactly, including capital letters and any spaces.
- Ask which app they're using. Up-to-date PDF readers and browsers generally handle 256-bit AES, but very old or unusual software might not.
- If the password was read out, letters such as I and l, or O and 0, are easy to mix up. Word-based passphrases avoid this.

## Frequently asked questions

### How do I put a password on a PDF for free?
Open Protect PDF, choose your file, type a password to open twice and click Protect PDF. The locked copy downloads straight away, and nothing is uploaded.

### Is it safe to email a password-protected PDF?
It is much safer than an unprotected one, as long as the password is strong and you send it separately, for example by phone or text. If the password is in the same email, anyone who reads the email can open the file.

### What is the difference between an open password and a permissions password?
The open (user) password encrypts the file, so it can't be read without it. The permissions (owner) password only asks reader software to block printing, copying or editing, and some software ignores that.

### Can I recover a PDF if I forget the password?
No. With 256-bit AES there is no back door and no reset. Keep a record of the password, and keep your original unprotected file somewhere safe.

### Can I stop people printing or copying my PDF?
You can ask, by turning off printing and copying under Restrictions. Most PDF readers respect it, but it isn't guaranteed, so don't rely on restrictions alone for sensitive files.

### Is my PDF uploaded when I protect it?
No. The encryption runs in your browser, and both the PDF and the password stay on your device.
