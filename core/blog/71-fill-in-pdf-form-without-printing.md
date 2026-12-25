---
title: How to fill in a PDF form on your phone or computer without printing it
description: Fill in a PDF form on screen instead of printing and scanning it. How fillable fields work, what to do when a form isn't fillable, and how to lock answers.
date: 2026-12-25
tool: fill-pdf-form
---
> **Quick answer:** If the PDF has fillable fields, open it in the free [Fill PDF forms](/fill-pdf-form) tool, type your answers into the boxes it shows, and press **Save filled PDF**. It works in any modern browser on a phone or computer and never uploads the file. If the form has no fillable fields, use [Sign PDF](/sign-pdf) to type text anywhere on the page instead.

Printing a form, filling it in with a pen and scanning it back takes ten minutes, uses paper and usually produces a crooked, grey PDF that's hard to read. If the form arrived as a PDF, you can almost always fill it in on screen. How you do it depends on one question: does the form have real fields, or is it just a picture of a form?

## Fillable forms and flat forms

A **fillable** PDF has form fields built into it: text boxes, tick boxes, drop-down lists and radio buttons, each with a name. When you click in one, a cursor appears. Government agencies, banks and schools usually publish fillable forms, because the answers can be read by software later.

A **flat** PDF only looks like a form. The boxes are lines drawn on the page, and clicking in them does nothing. Scanned paper forms are always flat.

There's a third, rarer kind: **XFA forms**, made with Adobe's older LiveCycle Designer. They store the form as XML inside the PDF instead of as normal fields. XFA was deprecated in PDF 2.0, and most viewers, including the ones built into web browsers and phones, don't show XFA content; these forms generally need Adobe Acrobat or Reader on a computer. If a form opens with a message like "Please wait… If this message is not eventually replaced", it is almost certainly XFA.

| Kind of form | How to tell | How to fill it in |
|---|---|---|
| Fillable (AcroForm) | Clicking a box gives you a cursor | [Fill PDF forms](/fill-pdf-form), or any PDF app |
| Flat | Clicking does nothing; boxes are just lines | [Sign PDF](/sign-pdf): type text and place it on the page |
| XFA | A "Please wait" message, or blank page in most viewers | Adobe Acrobat or Reader on a computer |

## How to fill in a fillable form, step by step

1. Open [agints.tech/fill-pdf-form](/fill-pdf-form).
2. Choose or drop the PDF. The tool reads the form and tells you how many fields it found.
3. Each field appears as a normal web form box, labelled with the field's tooltip text or, if there is none, its name. Text fields become text boxes (multi-line where the form allows it), tick boxes become tick boxes, and drop-downs and radio buttons become lists you can pick from.
4. Fill in the boxes. Fields the form has marked read-only are greyed out, and fields with a character limit stop you at that limit, just as the PDF would.
5. If you want, tick **Lock the answers (flatten, so they can't be changed)**.
6. Press **Save filled PDF**. You get a new file ending in `-filled.pdf`. Your original stays as it was.

Open the saved file before you send it, and check every answer appears where you expect.

## Stop typing your address again: the autofill profile

Most forms ask for the same things: name, email, phone, address. Under **My autofill profile** you can store 14 common details once: full name, first and last name, email, phone, date of birth, street address, city, state or region, postcode, country, company, job title and website.

The profile is saved in your browser's local storage on that device. It isn't sent to Agints or anywhere else, and clearing your browser data deletes it. Don't store ID numbers in it.

When you open a form, the tool compares each field's name and tooltip with a list of common wordings: "surname", "family name" and "last name" all count as last name, and "zip", "post code" and "postal code" as postcode. It also understands a few Spanish and German labels such as *nombre*, *apellido*, *Vorname* and *Nachname*. Press **Fill from my profile** and it fills only the matching text boxes that are still empty, highlights them, and tells you how many it filled. It never ticks boxes or picks from lists for you, and it doesn't overwrite anything you've typed.

If your profile has a full name but no first and last name, it splits the full name at the first space. If it has first and last names but no full name, it joins them. Field names on real forms can be odd, so always read the filled answers before saving.

## Should you lock (flatten) the answers?

Flattening turns each field into ordinary page content: the answer is drawn on the page and the box stops being editable.

**Flatten when** you're sending a finished form to someone who shouldn't change it, or when the recipient's system has trouble showing filled fields. Flattened answers look the same in every viewer.

**Don't flatten when** the recipient needs to read the answers with software (many online portals and HR systems do), or when someone else has to add their part later. A flattened form has no fields left to read or fill.

If you're not sure, save one copy of each. To flatten a PDF you've already filled in elsewhere, use [Flatten PDF](/tools/flatten-pdf).

## Filling in forms on a phone

The tool works the same way on a phone: open the page, choose the PDF from your files or downloads, and fill in the boxes, which are larger and easier to tap than the tiny boxes on a PDF page.

Phones also have their own options. On an iPhone with iOS 17 or later, Apple's guide explains that you can open a PDF form in the Files app and fill in fields, with AutoFill using the details on your My Card in Contacts (this needs iOS 17.2 or later). On Android, PDF viewers vary by phone maker; many can fill fillable fields, and some can't. If yours can't, the browser route works on any of them.

## When the form needs a signature

Filling in a form and signing it are separate steps. Signature fields in a fillable form are skipped by this tool. To add your signature, save the filled form, then open it in [Sign PDF](/sign-pdf), which lets you draw or type your signature and place it anywhere on the page. If you only have a signature on paper, [signature from photo](/signature-from-photo) turns a photo of it into a clean, see-through image you can then sign with.

Whether an on-screen signature is accepted depends on who's asking. Many organisations accept it; some official forms still ask for a handwritten signature in ink. If the form or its instructions say "wet signature", print that page.

## Common problems and fixes

- **"This PDF has no fillable fields."** It's a flat form. Use [Sign PDF](/sign-pdf) to type text onto the page.
- **"This PDF is password-protected."** Open it with the password using [Unlock PDF](/unlock-pdf) first, if you're allowed to, then fill it.
- **Letters outside the Latin alphabet won't save.** The tool writes answers with the standard Helvetica font, which only covers Latin letters. For names in Bangla, Arabic, Chinese and other scripts, type them onto the page with Sign PDF.
- **Answers look cut off.** The PDF's box is smaller than your text. Shorten the answer or use an abbreviation; a box can't grow.
- **A field I need is greyed out.** The form's author made it read-only, often because it's for office use.

## Frequently asked questions

### Do I need Adobe Acrobat to fill in a PDF form?

Not for normal fillable forms. Any modern browser can do it with the Fill PDF forms tool, and many free PDF apps can too. You only need Acrobat or Reader on a computer for older XFA forms.

### Is my form uploaded anywhere?

No. The PDF is opened and filled inside your browser, and the saved copy is created on your device. Your autofill profile stays in that browser too.

### Can I fill in a scanned form?

A scanned form is a picture, so it has no fields. Use Sign PDF to type your answers and place them over the boxes on the page.

### Can the recipient change my answers after I send the form?

If you don't flatten it, yes: the fields stay editable in any PDF app. Tick "Lock the answers" before saving if you want them fixed.

### Why did autofill skip some fields?

It only fills text boxes that are empty and whose name or tooltip matches a known wording, such as "postcode" or "email". Fields with codes like "Text1" give it nothing to match, so fill those by hand.
