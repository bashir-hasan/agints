---
title: How to redact a PDF properly (and why black boxes often fail)
description: Drawing a black box over text in a PDF usually doesn't remove it. Learn how real redaction works and how to check yours.
date: 2026-12-03
tool: redact-pdf
---
You need to send a bank statement but not your account number. Or a contract, minus the salary. Or an ID scan, minus the ID number. The common trick is to draw a black rectangle over the private part. In many PDFs that does not remove anything.

## Why black boxes fail

A PDF is built in layers. When you draw a shape on top of text, the text is still in the file underneath. Anyone can often:

- select the hidden area and copy the text out,
- search the PDF for the hidden number,
- or delete the black box in any PDF editor.

Over the years, legal filings and official documents have leaked confidential details exactly this way.

## What real redaction does

Real redaction **removes** the underlying text and images, not just covers them. The page that remains has no hidden content where the box is.

[Redact PDF](/redact-pdf) does this by rebuilding every page that has a redaction: the page is redrawn as an image with the black boxes burned in, so the covered text simply no longer exists. Pages without redactions are copied unchanged, so they stay sharp and searchable. The whole process runs in your browser; the PDF is never uploaded.

## How to redact a PDF

1. Open [Redact PDF](/redact-pdf) and choose your file.
2. Drag over anything you want to hide.
3. Or use **Find and black out**: type a name or number, or tick email addresses, phone numbers, long numbers (accounts, IDs, cards) or money amounts.
4. Check every page. Automatic search can't read scanned pages, so drag boxes by hand there.
5. Keep "remove the hidden title and author" ticked to clear document properties too.
6. Tap **Download redacted PDF**. The tool re-opens the result and confirms the redacted pages contain no hidden text.

## Check your redaction

Open the downloaded file, try to select text in a redacted area, and search for the words you removed. Nothing should be found.

## What redaction can't fix

If the same detail appears in a part you didn't redact, such as a footer, an attachment, or a filename, it's still exposed. Read the whole document once more before you send it.
