---
title: How to remove duplicate lines from a list
description: Clean repeated lines out of email lists, keywords or names while keeping the original order, and avoid the traps of spaces, capitals and blank lines.
date: 2027-01-02
tool: remove-duplicate-lines
---
> **Quick answer:** Paste the list, one item per line, into a duplicate line remover, and it keeps the first copy of each line and deletes the later repeats, without changing the order. Before you run it, decide two things: whether lines that differ only in spaces at the ends count as the same, and whether "Anna" and "anna" count as the same. Those two choices decide how many duplicates are found.

Duplicate lines creep into lists all the time. You merge two email exports, paste keywords from several tools, or copy names from a sign-up form where people registered twice. Going through by eye is slow and unreliable, especially past a few dozen lines.

This guide shows how to remove duplicates quickly, what counts as a "duplicate" in practice, and how to do the same job in a spreadsheet or on the command line. The free [remove duplicate lines](/tools/remove-duplicate-lines) tool does it in your browser as you paste.

## What counts as a duplicate?

To a computer, two lines are duplicates only if every character matches. That sounds simple, but several invisible differences can stop two lines that look the same from matching:

- **Spaces at the start or end.** "anna@example.com" and "anna@example.com " (with a trailing space) look identical on screen.
- **Capital letters.** "Ben@example.com" and "ben@example.com" are different strings, even though for email addresses they almost always reach the same inbox.
- **Invisible characters.** Text copied from web pages, PDFs or chat apps sometimes carries zero-width spaces or non-breaking spaces you can't see.
- **Different punctuation.** A straight apostrophe (') and a curly one (’) are different characters.

The first two are the most common, so the Agints tool has an option for each. For the others, clean the list first (see below).

## A worked example

Here is a short list of eight lines, exported from two places and merged. Line 3 has a space at the end, and there are two blank lines:

```
anna@example.com
Ben@example.com
anna@example.com 
ben@example.com

clara@example.com

Anna@Example.com
```

This is what the remove duplicate lines tool keeps with each setting:

| Setting | Lines kept | What happened |
|---|---|---|
| Exact match (both options off) | 7 | Only the second blank line is removed. The trailing space and the capitals make every address look unique. |
| Ignore spaces at the ends (the default) | 6 | "anna@example.com " now matches line 1 and is removed. |
| Ignore spaces and capital letters | 4 | "ben@example.com" and "Anna@Example.com" now match earlier lines and are removed. |

The final result is:

```
anna@example.com
Ben@example.com

clara@example.com
```

Three things are worth noticing:

- **The first copy wins.** Each line stays where it first appeared, and it keeps the capitals and spacing it had there. "Ben@example.com" keeps its capital B because that copy came first.
- **The order is kept.** Nothing is sorted. This matters for lists where order means something, such as a ranking, a playlist or steps.
- **Blank lines are lines too.** The first blank line stays and any later blank lines are removed as duplicates. If you want no blank lines at all, run the list through [remove empty lines](/tools/remove-empty-lines) as well.

## Which setting should you use?

| Kind of list | Ignore spaces at the ends | Ignore capital letters |
|---|---|---|
| Email addresses | Yes | Yes, almost always |
| Website addresses (URLs) | Yes | Usually no: the part after the domain can be case-sensitive |
| Names of people | Yes | Usually yes, but check: "Mac" and "MAC" may be different things |
| Keywords and tags | Yes | Yes |
| Product codes, passwords, file names on Linux | Yes | No: capitals can change the meaning |
| Code or data where spacing matters | No | No |

When in doubt, start strict (capitals counted) and compare the number of lines before and after with each setting. If ignoring capitals removes lines you wanted to keep, switch it back.

## Clean the list first

Duplicates that slip through are usually caused by hidden differences. These tools fix the common ones before you remove duplicates:

- [Trim spaces](/tools/trim-whitespace) removes spaces at the start and end of every line, so the cleaned version is what you keep, not just what is compared.
- [Invisible character remover](/tools/invisible-character-remover) finds zero-width spaces, direction marks and similar characters that make two identical-looking lines different.
- [Case converter](/tools/case-converter) puts everything in lower case if you want the final list to be consistent, not only compared that way.

If your list is separated by commas rather than new lines, split it into one item per line first, then remove the duplicates.

## Remove duplicates, or keep only one of each and sort?

There are two different jobs that people call "removing duplicates":

- **Deduplicating in place**: keep the first copy of each line, in the original order. That is what the remove duplicate lines tool does.
- **Making a sorted list of unique values**: put everything in A to Z order and keep one of each. This is useful for reference lists, where order doesn't matter.

For the second job, remove the duplicates and then use [sort lines](/tools/sort-lines), or sort first and then remove duplicates. Either order gives the same final list.

## Doing it in a spreadsheet

If your data is already in Excel or Google Sheets, you can remove duplicates there:

- **Excel:** select the range, then **Data > Remove Duplicates**, choose which columns to compare, and select **OK**. Microsoft notes that the removed rows are deleted permanently, so copy the original data to another sheet first.
- **Google Sheets:** select the data, then **Data > Data cleanup > Remove duplicates**. Alternatively, type **=UNIQUE(A2:A100)** in an empty column to get a list without repeats while leaving the original untouched.
- **Highlighting instead of deleting:** in Excel, **Home > Conditional Formatting > Highlight Cells Rules > Duplicate Values** colours the repeats so you can review them before anything is removed.

Spreadsheets compare whole rows or chosen columns. For a file with many columns, such as a CSV export with names, emails and dates, [remove duplicate CSV rows](/tools/csv-remove-duplicates) can drop rows that repeat one column, such as the email, while keeping the rest of the row.

## Doing it on the command line

On macOS and Linux, two short commands cover most cases:

- `sort -u list.txt` sorts the lines and keeps one of each.
- `awk '!seen[$0]++' list.txt` keeps the first copy of each line in the original order, like the online tool with both options off.

A common mistake is using `uniq` on its own. It only removes repeats that sit next to each other, so on an unsorted list like "pear, apple, pear" it removes nothing. Sort the file first, or use one of the commands above.

## How to remove duplicate lines

1. Open [remove duplicate lines](/tools/remove-duplicate-lines).
2. Paste your list, one item per line.
3. Leave **Ignore spaces at the ends** ticked unless spacing matters in your data.
4. Tick **Ignore capital letters** if "Anna" and "anna" should count as the same.
5. The cleaned list appears straight away. Copy it, or download it as a text file.

The list never leaves your browser, which matters when it is full of customer emails or phone numbers. Nothing is uploaded or stored.

If you need to know which items are in one list but not another, rather than just tidy a single list, [compare two lists](/tools/compare-lists) shows what is only in list A, only in list B, and in both.

## Frequently asked questions

### Does removing duplicates change the order of my list?
Not with this tool. It keeps the first copy of each line in its original position and removes later copies. If you want the list sorted as well, sort it afterwards.

### Which copy of a duplicate is kept?
The first one, exactly as it was written. If you ignore capital letters and "Anna" comes before "anna", the list keeps "Anna".

### Why are some duplicates not being removed?
The lines are probably not exactly the same. Look for spaces at the ends, different capital letters, curly and straight quotes, or invisible characters copied from a web page. Turn on the matching options or clean the list with a trim or invisible-character tool first.

### Can I remove duplicate lines in Excel?
Yes. Select the data and use Data > Remove Duplicates. It deletes the repeated rows permanently, so keep a copy of the original. In newer versions of Excel and in Google Sheets, the UNIQUE function gives a deduplicated copy instead.

### How many lines can I paste?
There is no fixed limit. The tool runs in your browser, so the practical limit is your device's memory. Lists of many thousands of lines are handled in a moment on a normal computer or phone.

### Is it safe to paste a list of customer emails?
Yes. The tool runs entirely in your browser. The list isn't uploaded, saved or sent anywhere, and you can use it offline once the page has loaded.
