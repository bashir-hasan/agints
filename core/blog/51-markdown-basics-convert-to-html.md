---
title: Markdown basics, and how to turn Markdown into HTML
description: The Markdown you will actually use, what each mark becomes in HTML, where flavours differ, and how to convert a note into clean HTML code.
date: 2026-12-21
tool: markdown-to-html
---
> **Quick answer:** Markdown is a way of formatting plain text with a few symbols: `#` for headings, `**two asterisks**` for bold, `-` for bullet points and `[text](link)` for links. A converter reads those symbols and writes the matching HTML tags, so `**Friday**` becomes `<strong>Friday</strong>`. You can learn the common marks in ten minutes and convert any note with a free [Markdown to HTML](/tools/markdown-to-html) tool.

Markdown was created by John Gruber, with feedback from Aaron Swartz, and released in 2004. Gruber's own description is "a text-to-HTML conversion tool for web writers", and his main design goal was that the text should be as readable as possible before it is converted. That is why it has spread so far: README files, chat apps, note-taking apps, forums, documentation sites and many blogs (this one included) are written in it.

This guide covers the marks you will use every day, shows exactly what HTML each one produces, explains why the same file can look different in two apps, and walks through converting a note into HTML you can paste into a website or email template.

## Why write in Markdown at all

HTML is precise, but it is noisy to write by hand. A short list in HTML needs an opening tag, a closing tag and a tag around every item. The same list in Markdown is just lines that start with a dash.

Markdown has three practical advantages:

- **It reads well before it is converted.** A Markdown file opened in Notepad still looks like a tidy document. Bold words have stars around them, headings stand out, lists look like lists.
- **It is plain text.** It works in any editor, on any device, and in version control systems that compare text line by line. Nothing is locked inside a file format.
- **It converts cleanly.** Because each mark maps to one HTML element, the output is simple, predictable HTML with no inline styles or editor clutter.

The trade-off is that Markdown only covers common writing structures. Colours, fonts, columns and layouts are not part of it. For those you style the resulting HTML with CSS.

## The Markdown you will actually use

These marks cover almost everything in a normal document. The right-hand column shows what a converter produces.

| You type | You get | HTML produced |
|---|---|---|
| `# Trip notes` | Top-level heading | `<h1>Trip notes</h1>` |
| `## Packing` | Second-level heading | `<h2>Packing</h2>` |
| `**Friday**` | Bold | `<strong>Friday</strong>` |
| `*8am*` | Italic | `<em>8am</em>` |
| `[map](https://example.com)` | Link | `<a href="https://example.com">map</a>` |
| `![Beach](beach.jpg)` | Image | `<img alt="Beach" src="beach.jpg">` |
| `- Passport` | Bullet item | `<ul><li>Passport</li></ul>` |
| `1. Book taxi` | Numbered item | `<ol><li>Book taxi</li></ol>` |
| `> Keep receipts.` | Quotation | `<blockquote>` |
| Backticks around `npm run build` | Inline code | `<code>npm run build</code>` |
| `---` on its own line | Dividing line | `<hr>` |

Heading levels go from one `#` to six. Leave a space after the hashes. Paragraphs are separated by a blank line: lines with no blank line between them belong to the same paragraph.

For longer pieces of code, put three backticks on the line before and the line after. Everything between is shown exactly as typed, in a `<pre><code>` block. You can write a language name straight after the opening backticks, such as `python`, and many converters add it as a class so a code highlighter can colour it.

## Extras: tables, task lists and strikethrough

The original 2004 Markdown had no tables. GitHub added several popular extensions and published them in its GitHub Flavored Markdown (GFM) specification, which builds on CommonMark (more on that below). The three you will meet most:

- **Tables.** Put cells between pipe characters, with a row of dashes under the header row. A colon in the dash row, such as `---:`, asks for right alignment.
- **Task lists.** A bullet that starts with `[ ]` becomes an empty checkbox, and `[x]` becomes a ticked one.
- **Strikethrough.** Text between double tildes, such as `~~old price~~`, is crossed out.

A table in Markdown looks like this when typed:

`| Item | Cost |`

`|---|---:|`

`| Train | 12 |`

and becomes a `<table>` with a `<thead>` for the first row and a `<tbody>` for the rest.

## Why the same Markdown looks different in two apps

Gruber's original description left some details open, so early converters made different choices. In 2014 a group of developers started CommonMark, a detailed specification backed by a large set of test examples, so that the same text gives the same result everywhere. GFM is CommonMark plus GitHub's extensions. Most modern tools follow one of the two, but some still have their own rules.

The differences you are most likely to notice:

- **Single line breaks.** In CommonMark, pressing Enter once inside a paragraph does not start a new line in the output; the lines are joined. To force a line break you end the line with two spaces or a backslash. Many chat and note apps instead treat every Enter as a new line.
- **Nested lists.** Indenting a bullet to make a sub-list works in CommonMark, but the amount of indentation needed differs between tools.
- **Raw HTML.** CommonMark lets you mix HTML tags into Markdown and passes them through. Many websites switch this off for safety, because a pasted `<script>` tag could run code.
- **Extensions.** Tables, task lists, footnotes and highlighted text work only in tools that support those extensions.

If your Markdown is going somewhere specific, such as a README on a code-hosting site or a particular blog platform, check that platform's own help page for its rules.

## How the Agints converter handles your text

The [Markdown to HTML](/tools/markdown-to-html) tool runs in your browser. Your text is converted on your own device and is not sent anywhere. It is worth knowing the choices it makes, because they differ from CommonMark in places:

- **Every line break is kept.** Lines inside a paragraph are joined with a `<br>` tag, so the output looks like what you typed, as in most chat and note apps.
- **HTML you type is shown, not run.** Any `<` and `>` in your text are written as `&lt;` and `&gt;`, so a pasted tag appears as text instead of becoming part of the page. This makes the output safe to paste into a site.
- **Unsafe links are removed.** Links must start with `http:`, `https:`, `mailto:`, `#`, `/` or `.`. Anything else, such as a `javascript:` link, is replaced with `#`. Links get `rel="noopener nofollow"`.
- **Headings get anchors.** Each heading is given an `id` made from its words, so `## Packing list` becomes `<h2 id="packing-list">`, and you can link straight to it with `#packing-list`.
- **Tables, task lists, strikethrough and fenced code blocks are supported.** Column alignment colons are accepted but not written into the HTML, so align columns with CSS if you need to. Bare web addresses starting with `http://` or `https://` become links on their own.
- **Lists are kept flat.** An indented line under a bullet is added to that bullet's text instead of starting a sub-list. If you need nested lists, add them in the HTML afterwards.
- **No styling is added.** The result is a fragment of plain HTML elements, with no `<html>` or `<head>` and no CSS, ready to drop into your own page or template.

## How to convert Markdown to HTML with Agints

1. Open the free [Markdown to HTML](/tools/markdown-to-html) tool.
2. Type or paste your Markdown into the box. You can also drag a `.md` file from your computer onto the box to load its text.
3. The HTML appears in the result box as you type. There is no button to press.
4. Press **Copy** to put the HTML on your clipboard, or **Download** to save it as an `.html` file.
5. Paste the HTML where you need it: a website editor's HTML view, an email template, or between the `<body>` tags of your own page.

If you want to see the formatted result rather than the code, use [Markdown preview](/tools/markdown-preview) for a quick look, or the [Markdown editor](/tools/markdown-editor), which shows a live preview while you write and keeps your draft in this browser. Going the other way, [HTML to Markdown](/tools/html-to-markdown) turns a web page or HTML snippet back into Markdown, and [Markdown table of contents](/tools/markdown-toc) builds a linked contents list from your headings.

## Habits that keep Markdown clean

- **Leave a blank line around headings, lists and tables.** It makes the source easier to read and avoids surprises in stricter converters.
- **Use one style for bullets.** Dashes, stars and plus signs all work, but mixing them in one list can split it into several lists in some tools.
- **Write link text that makes sense alone.** "Download the price list" is clearer than "click here", for readers and for screen reader users who jump from link to link.
- **Always fill in image descriptions.** The words in `![...]` become the image's `alt` text, which is read aloud by screen readers and shown when an image fails to load.
- **Use the heading levels in order.** One `#` for the title, `##` for sections, `###` for sub-sections. Skipping levels makes the document harder to navigate.

## Frequently asked questions

### Is Markdown the same everywhere?

The common marks (headings, bold, italic, links, lists, quotes and code) work almost everywhere. Line breaks, nested lists, raw HTML and extras like tables differ between tools. CommonMark and GitHub Flavored Markdown are the two most widely followed specifications.

### How do I make a new line without starting a new paragraph?

In CommonMark, end the line with two spaces or a backslash. In many chat apps, and in the Agints converter, simply pressing Enter once is enough, because every line break is kept as a `<br>`.

### Can I put HTML inside Markdown?

The CommonMark specification allows it, but many sites block it for safety. The Agints converter shows any tags you type as text instead of running them, so the HTML it produces is safe to paste into a page.

### Does the converter upload my text?

No. The conversion is done by your browser on your own device. Nothing you type is sent to a server.

### What file extension does Markdown use?

Markdown files usually end in `.md`, and sometimes `.markdown`. They are plain text, so any text editor can open them.

### How do I turn the HTML back into Markdown?

Paste the HTML into [HTML to Markdown](/tools/html-to-markdown). It converts headings, lists, links, tables and emphasis back into Markdown marks.
