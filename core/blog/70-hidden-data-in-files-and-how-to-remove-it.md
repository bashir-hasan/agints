---
title: What hidden data your files carry, and how to remove it
description: PDFs, photos and Word, Excel or PowerPoint files can carry your name, company, comments and location. See what each one holds and how to remove it.
date: 2026-12-25
tool: hidden-data
---
> **Quick answer:** Most files carry *metadata*: details saved alongside the content, such as the author's name, the company, the app used, editing time, comments, tracked changes and, in photos, the GPS location. You can see and remove it with the free [hidden data checker](/hidden-data), or with Word's Document Inspector for Office files. Check comments, tracked changes and hidden sheets by hand before you send anything important.

When you send a file, you send more than what's on the page. Word quietly records who wrote the document and who saved it last. A PDF exported from your office laptop can carry your company's name. A photo from your phone can hold the exact spot where it was taken. None of this shows up when you open the file normally, which is why people forget it's there.

Most of the time it doesn't matter. But before you send a CV to a new employer, a contract to the other side, a document you wrote anonymously or a photo of your home to a stranger, it's worth a 30-second check.

## What each kind of file can hold

The details depend on the file type. These are the main fields, and where they live inside the file:

| File type | What it can carry | Where it's stored |
|---|---|---|
| PDF | Author, title, subject, keywords, the app that made it, the app that saved it, created and changed dates, comments and highlights, attached files, scripts | The document information dictionary and the XMP metadata stream |
| Photo (JPG, HEIC, some PNG) | GPS location, phone or camera model, lens, date and time taken, editing software, owner name, camera serial number | EXIF, XMP and IPTC blocks |
| Word (.docx) | Author, last saved by, company, manager, template path, created and changed dates, times saved, minutes spent editing, comments, tracked changes, hidden text | `docProps/core.xml`, `docProps/app.xml` and the document body |
| Excel (.xlsx) | The same properties, plus comments and hidden sheets | As above, plus `xl/workbook.xml` |
| PowerPoint (.pptx) | The same properties, plus comments and speaker notes | As above, plus the notes slides |

Word, Excel and PowerPoint files are really ZIP folders full of small XML files. The "minutes spent editing" figure, for example, is a field called `TotalTime` in `app.xml`, and the template path can include a folder name like `C:\Users\yourname\...`, which reveals your login name.

## The fields that cause real trouble

Some fields are harmless: a title or a page count tells nobody anything new. The ones worth worrying about are those that point to a person or an organisation.

- **Author and last saved by.** Office apps fill these in from your account name. If you started from a colleague's file, their name may still be there too.
- **Company and manager.** Often filled in automatically on work computers. A CV with your current employer's name in its properties tells the recipient where you wrote it.
- **Comments and tracked changes.** These are the classic leak. Text you deleted with tracking switched on is still in the file, and anyone can switch the view to see it.
- **Hidden text, hidden sheets and speaker notes.** Hiding is not removing. A hidden Excel sheet with cost prices travels with the file.
- **Photo location.** GPS coordinates are usually accurate enough to point to a building. Our guide on [removing location data from photos](/blog/remove-gps-location-from-photos) covers this in detail.
- **Attachments and scripts in PDFs.** A PDF can carry whole other files inside it, which most viewers keep out of sight.

## How to check and clean a file, step by step

The [hidden data checker](/hidden-data) reads the file in your browser, so it's never uploaded.

1. Open [agints.tech/hidden-data](/hidden-data) on your phone or computer.
2. Choose or drop a PDF, a photo (JPG, PNG or HEIC) or a Word, Excel or PowerPoint file.
3. Read the table. Rows marked ⚠ are the ones that could identify you or your organisation, and the line above the table says how many there are.
4. If anything was flagged, press **Remove it and save a clean copy**. You get a new file with `-clean` in its name; your original stays as it was.
5. Run the clean copy through the checker again to confirm what's left.

## What the clean copy removes, and what it doesn't

It's important to know exactly what a cleaning tool does, so here it is for each file type.

**PDFs.** The author, title, subject, keywords, "made with" and "saved by" fields are emptied. The XMP metadata stream, attached files, document scripts and comment-type annotations (notes, highlights, underlines, strike-outs, ink and file attachments) are removed. The file is then rebuilt with only the objects that are still in use, so old revisions and unlinked data don't stay behind in the saved file. The created and changed dates are not removed. Filled-in form fields and links stay.

**Photos.** The photo is redrawn and saved as a new image, which carries none of the original EXIF, XMP or IPTC data: no location, no phone model, no dates. PNG files stay PNG; everything else is saved as a high-quality JPG. HEIC photos can be checked but not cleaned here; convert them with [HEIC to JPG](/heic-to-jpg), which also leaves the location behind.

**Word, Excel and PowerPoint.** The author, last saved by, keywords, description, last printed date, company, manager and template fields are emptied, and any custom properties are removed. The created and changed dates, the number of times saved and the editing time stay. So do comments, tracked changes, hidden text, speaker notes and hidden sheets: those are part of the content, and removing them automatically could break the document or delete something you meant to keep. The checker lists them so you can deal with them in the app.

## Removing comments and tracked changes in Office

For the content-level items, use the app itself.

- **Tracked changes:** on the Review tab, accept or reject every change, then turn Track Changes off.
- **Comments:** on the Review tab, choose Delete, then Delete All Comments in Document.
- **Hidden sheets in Excel:** right-click any sheet tab and choose Unhide to see what's there, then delete what shouldn't go.
- **Speaker notes:** check the notes pane under each slide, or don't send the editable file at all.

Microsoft Office also has a built-in **Document Inspector**: File, then Info, then Check for Issues, then Inspect Document. Microsoft's own help page says it checks for comments, revisions, document properties, headers and footers, hidden text, custom XML data and invisible content, and recommends running it on a copy because removed data may not come back with Undo. It also warns that it can't find text hidden in other ways, such as white text on a white background.

## The safest habit: send a PDF, not the editable file

If the other person only needs to read the document, export it to PDF and send that instead of the .docx or .xlsx. A PDF is a fixed copy of what's on the page, so the history behind tracked changes and the contents of hidden sheets don't come along (just make sure the export isn't printing the markup itself). It can still carry your name as the author. So the routine is simple: export to PDF, run it through the [hidden data checker](/hidden-data), and send the clean copy.

What no metadata tool can fix is what's visible. If a name is printed on page three, it's still there after cleaning. To black out text on the page itself, use [Redact PDF](/redact-pdf), which removes the covered text from the file rather than drawing a box over it. Our guide on [how to redact a PDF properly](/blog/how-to-redact-a-pdf-properly) explains why plain black boxes often fail.

## A quick checklist before you send

- Is this the final version, with all tracked changes accepted or rejected?
- Have you deleted the comments?
- Are there hidden sheets, rows or columns you didn't mean to share?
- Does the recipient need the editable file, or would a PDF do?
- Have you checked the file and saved a clean copy?
- If it's a photo, does it show the location, and does that matter?

## Frequently asked questions

### Does removing metadata change how my file looks?

No. Metadata sits alongside the content, so emptying the author or company fields doesn't change the text, layout or pictures. Removing comments from a PDF does remove those notes and highlights, which is the point.

### Is my original file changed?

No. The checker saves a separate clean copy with `-clean` in its name. Your original file stays exactly as it was, on your device.

### Can someone recover metadata after I remove it?

Not from the clean copy: the cleared fields are empty and, in PDFs, unused objects are dropped when the file is rebuilt. Anyone who already has an earlier copy of the file still has whatever that copy contained.

### Why does my PDF still show a created date?

The cleaner leaves the created and changed dates in place, because they rarely identify anyone and some systems expect them. If the date itself is sensitive, export a fresh PDF at the time you send it.

### Do screenshots carry hidden data?

Usually far less than the original file. A screenshot doesn't carry the document's author or tracked changes, but it can carry the device or app details and the date. Check it like any other image if that matters.

### Does WhatsApp or email remove this data for me?

Don't rely on it. Some apps strip photo location when they compress an image, but documents such as PDFs and Word files are generally sent as they are. Clean the file yourself before you send it.
