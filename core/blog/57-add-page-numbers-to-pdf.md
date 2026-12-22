---
title: How to add page numbers to a PDF
description: Number the pages of a finished PDF, skip the cover, continue from an earlier chapter, and choose a style and position, all without uploading the file.
date: 2026-12-22
tool: page-numbers
---
> **Quick answer:** Open [Page numbers & watermark](/page-numbers), choose your PDF, pick a style ("1", "Page 1", "Page 1 of 9" or "1 / 9") and a position such as bottom centre, then press **Apply to PDF**. Tick **Don't number the first page** to leave a cover page blank, or change **Start at** to continue numbering from another file. The numbers are written into the PDF on your device; the file is never uploaded.

Page numbers are easy to add while you write a document and surprisingly awkward to add afterwards. Maybe the PDF was exported without them, several files were merged into one, or a scan came out as plain images. Whatever the reason, you need numbers stamped onto the pages of a finished PDF, in the right place, starting at the right number.

This guide covers the decisions that matter (style, position, where to start, what to do about the cover) and then walks through doing it in your browser.

## Why add page numbers at all

A reader can always see "page 7 of 30" in their PDF viewer, so why print numbers on the page?

- **Printed copies have no viewer.** Once a contract, thesis or report is on paper, the printed number is the only way to say "see page 12".
- **Meetings and reviews need a shared reference.** "Clause 4 on page 9" works for everyone in the room, whatever app they're using.
- **Merged files lose track.** If you combine a cover letter, a CV and certificates into one application PDF, numbers show the reader that nothing is missing.
- **Some institutions require them.** Universities, courts and publishers often set rules for numbering. If yours has a format guide, it overrides any general advice here.

## The choices you need to make

| Choice | Options in the tool | When to pick it |
|---|---|---|
| Style | 1 · Page 1 · Page 1 of 9 · 1 / 9 | "Page 1 of 9" for contracts and forms, where a missing page matters; "1" for books and theses |
| Position | Bottom centre, bottom right, bottom left, top centre, top right, top left | Bottom centre is the most common; a corner suits documents that will be flicked through on paper |
| Text size | Small (9 pt), medium (11 pt), large (14 pt) | Medium matches most body text; small for dense reports |
| Start at | Any whole number from 1 | 1 for a standalone file; a higher number to continue from an earlier part |
| Skip the first page | On or off | On when page one is a cover or title page |

### Showing the total: "Page 1 of 9"

The total makes it obvious when a page is missing, which is why it's common on contracts, statements and forms. In this tool the total is the number on the **last** page, not simply the count of pages. If you start at 31 on a 20-page file, the pages read "Page 31 of 50" through "Page 50 of 50". That's what you want when the file is one part of a longer document. If you want each file to show its own total, leave **Start at** on 1.

### Leaving the cover unnumbered

Title pages and covers usually carry no number. Tick **Don't number the first page (cover)** and the first page stays blank, while the second page gets your starting number. On a 10-page file with "Page 1 of 9" style, the second page shows "Page 1 of 9" and the last shows "Page 9 of 9", because the cover isn't counted.

### Continuing from another file

Long documents are often made in parts: chapters exported separately, or an appendix added later. Set **Start at** to the next number after the previous part ends. If chapter 1 ends on page 30, number chapter 2 starting at 31.

## How to add page numbers, step by step

1. Open [Page numbers & watermark](/page-numbers) on your computer or phone.
2. Choose or drop your PDF. You can add up to three files at a time on the free plan; each file is listed with its size and page count.
3. Make sure **Page numbers** is ticked. Untick **Watermark** unless you want one too.
4. Pick the **Style**, **Position** and **Text size**.
5. Set **Start at**, and tick **Don't number the first page** if page one is a cover.
6. Press **Apply to PDF**. The numbered copy downloads with `-numbered` added to its name. With several files, you get each one separately plus a **Download all as ZIP** button.

Your original file isn't changed, so if the numbers land in the wrong spot you can simply run it again with a different position.

## Where the numbers go on the page

The tool places each number about 28 points (just under 1 cm) in from the edge of the page, in a plain Helvetica font in near-black. It measures every page separately, so a PDF that mixes A4 and US Letter pages, or portrait and landscape pages, still gets numbers in the right corner of each one.

The numbers are added on top of what's already on the page. If your document already has a footer with text in the bottom centre, choose bottom right or a top position instead so the two don't overlap. Open the result and check a couple of pages before you send it.

The numbers are real text, not pictures, so they print sharply at any size and can be found with your viewer's search.

## Adding a watermark at the same time

The same tool can stamp a word such as DRAFT, CONFIDENTIAL or COPY across every page. Tick **Watermark**, type the text, and choose:

- **Layout:** once in the middle, or repeated across the page.
- **Size**, **Colour** and **See-through**, from 5% to 80% opacity (20% by default).
- **Diagonal:** on by default, which runs the text corner to corner. On an A4 page that's an angle of about 55 degrees.

The watermark only works with Latin letters, numbers and common symbols for now. A watermark is a label, not a lock: anyone with a PDF editor can remove it. If you need to stop people opening or copying a file, use [Protect PDF](/protect-pdf) as well.

## Page numbers vs page labels

You may notice that your PDF viewer still says "page 2" when the page itself shows "1". That's because viewers count physical pages in the file. PDFs can also store *page labels*, a separate setting that tells the viewer to display, say, roman numerals for the front matter and restart at 1 for the main text. The W3C's accessibility guidance recommends setting page labels so the viewer's numbers match the printed ones.

Stamped page numbers and page labels are separate things. This tool adds the visible, printed numbers, which is what readers of a printout or a shared screen rely on. It doesn't change the viewer's page labels, so the two can differ when you skip a cover or start at a number other than 1.

## Common problems

**"Skipped: password-protected."** The tool can't change a PDF that's locked with a password. If it's your own file and you know the password, remove it first with [Unlock PDF](/unlock-pdf), add the numbers, and protect it again if needed.

**Numbers appear in the wrong order.** The tool numbers pages in the order they are in the file. Put the pages in order first with [Organize PDF](/organize-pdf); our guide on [merging PDFs and reordering pages](/blog/merge-pdfs-and-reorder-pages) explains how.

**You need a header too.** For a title, date or file name at the top of every page alongside the numbers, the [PDF header and footer tool](/tools/pdf-header-footer) lets you write text in six positions using placeholders such as {page} and {pages}.

**Roman numerals for the front matter.** This tool numbers with ordinary digits. One approach is to split off the main part, number it from 1 here, and merge it back after front matter that was numbered in the app you wrote it in.

## Frequently asked questions

### Can I skip the cover page?
Yes. Tick **Don't number the first page (cover)** and numbering starts on page two, which shows your starting number.

### Can I start numbering at a number other than 1?
Yes. Change **Start at** to any whole number. This is useful when a file continues from an earlier chapter or volume.

### Is my PDF uploaded?
No. The PDF is opened and changed by your browser, on your device, and the numbered copy is saved straight to your downloads.

### Can I number several PDFs at once?
Yes. Choose up to three PDFs at a time on the free plan, or any number with Pro. Each is numbered separately and you can download them all as one ZIP.

### Why does my PDF viewer show a different page number from the one printed?
The viewer counts pages in the file, while the printed number follows your chosen start and any skipped cover. Both are correct; they're counting different things.

### Will the page numbers change the rest of my document?
No. The numbers are added on top of each page. Text, images, links and layout stay as they were.
