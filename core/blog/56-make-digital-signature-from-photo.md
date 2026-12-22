---
title: How to make a clean digital signature from a photo
description: Turn a phone photo of your handwritten signature into a see-through PNG for PDFs, Word files and emails, and learn what such a signature can and can't do.
date: 2026-12-22
tool: signature-from-photo
---
> **Quick answer:** Sign your name in dark pen on plain white paper, photograph it in even light, and open the photo in [Signature from a photo](/signature-from-photo). The tool removes the paper, shadows and grey background, crops tightly around the ink and gives you a PNG with a see-through background that you can place on PDFs, Word documents and emails. The photo is processed on your device and never uploaded.

Drawing your signature with a finger on a phone screen rarely looks like the one you write on paper. A photo of the real thing does, but a raw photo has its own problems: a grey or yellow page, a shadow from your hand or phone, and a white box around the ink that covers lines and text when you drop it onto a document. Cleaning it up means separating the ink from the paper and making everything that isn't ink transparent.

This guide covers how to take a photo that cleans up well, what the tool actually does to it, and where an image of your signature is (and isn't) the right thing to use.

## What "clean" means for a signature image

A good signature file has four qualities:

- **Transparent background.** Only the ink is visible, so the signature sits on top of the signature line instead of hiding it under a white rectangle.
- **Even, solid ink.** No grey speckles from paper texture, no faint patches where the pen ran dry.
- **Tight crop.** Little empty space around the ink, so it's easy to position and resize.
- **Enough resolution.** Sharp enough to look like ink when printed, not a blur of pixels.

The usual format is PNG, because PNG supports transparency. A JPG can't have a see-through background, which is why a signature saved as a JPG always brings a white box with it.

## How to photograph your signature so it cleans up well

The tool can cope with shadows and uneven light, but the better the photo, the less it has to guess.

1. **Use plain white paper.** Lined, squared or coloured paper adds marks the tool may treat as ink.
2. **Use a dark pen.** Black or dark blue ballpoint or felt tip works best. Pencil and light colours give weak contrast.
3. **Sign a little larger than usual.** A bigger signature keeps more detail in the photo.
4. **Find even light.** Daylight from a window is ideal. Avoid a lamp directly above, which casts the shadow of your phone onto the page.
5. **Hold the phone flat above the page.** Tilting it makes one end of the signature smaller than the other.
6. **Fill most of the frame** with the signature and some white paper around it, then tap to focus before you take the picture.

Sign three or four times on the same sheet and photograph the best one. There's no cost to trying again.

## How to make the PNG, step by step

1. Open [Signature from a photo](/signature-from-photo) on your phone or computer.
2. Tap **Take or choose a photo of your signature**. On a phone this can open the camera directly; on a computer, pick the image file.
3. The cleaned signature appears straight away on a checked background, so you can see which parts are transparent.
4. If faint smudges or paper texture are still showing, move **Clean-up strength** to the right. If thin strokes are disappearing, move it to the left.
5. Choose an **Ink colour**: **Black**, **Blue**, or **As in the photo** to keep the original pen colour.
6. Tick **Make lines thicker** if the signature looks thin or broken, for example after a fine-tip pen.
7. Press **Save as PNG** to download `signature.png`, or **Use it to sign a PDF** to go straight to the [PDF signing tool](/sign-pdf) with the signature ready to place.

If the tool says no signature was found, the ink is too faint compared with the paper. Retake the photo with a darker pen or better light, or move the slider left.

## What the tool does to your photo

Knowing what happens helps you get a better result.

**It shrinks very large photos.** Images are scaled so the longest side is at most 1,600 pixels. That keeps processing fast on a phone and is still plenty for a signature on a printed page.

**It compares each pixel with its own neighbourhood, not with the whole page.** For every point, the tool works out the average brightness of the area around it (a square about a twelfth as wide as the photo's longest side). A pixel counts as ink only if it's clearly darker than its surroundings. This is why a shadow across one corner doesn't turn into a black blob: the shadowed paper is compared with other shadowed paper, not with the bright paper on the other side. The **Clean-up strength** slider sets how much darker than its surroundings a pixel must be, from 4% to 40%, starting at 16%.

**It keeps soft edges.** Instead of a hard cut between ink and no ink, pixels near the edge of a stroke are made partly transparent. That keeps curves smooth rather than jagged.

**It crops to the ink.** Rows and columns with only a stray speck or two are ignored when finding the edges, then a small margin is added around the signature.

**It recolours the ink if you ask.** Black and blue give a uniform, solid colour. "As in the photo" keeps each pixel's original colour, which can look more natural but also keeps any unevenness in the pen.

All of this runs in your browser. The photo is never sent to a server, and there's no account to create.

## Where you can use the PNG

| Where | How to add it | Tip |
|---|---|---|
| A PDF form or contract | Use **Use it to sign a PDF**, or open the [sign and fill tool](/sign-pdf) and place it on the line | Resize it to match the height of the signature line |
| A Word or Google document | Insert it as a picture, then set the picture to float in front of text | Floating lets it overlap the signature line like real ink |
| An email signature | Add it as an image in your email app's signature settings | Keep it small; a typed name and contact details are often enough |
| A scanned letter | Sign the paper instead and scan it with the [document scanner](/scanner) | A real wet signature is better where one is expected |

If you choose **Use it to sign a PDF**, the signature is kept in this browser's storage so the signing tool can pick it up. Nothing leaves your device, but anyone who uses the same browser profile could use it too. On a shared computer, save the PNG instead, or clear the remembered signature in the signing tool by drawing a new one with "Remember on this device" unticked.

## An image of a signature is not a "digital signature" in the technical sense

People say "digital signature" for two very different things:

- **An image of your handwriting** placed on a document, which is what this guide makes.
- **A cryptographic digital signature**, created with a certificate, which locks the document so any later change can be detected and ties it to a verified identity.

Both are forms of electronic signature, and the law in many places accepts the simpler kind for everyday agreements. In the United States, the ESIGN Act defines an electronic signature broadly as "an electronic sound, symbol, or process" attached to or associated with a record and adopted by a person who intends to sign it. In the European Union, the eIDAS Regulation says an electronic signature can't be denied legal effect just because it is electronic, while giving only a *qualified* electronic signature, which needs a certificate and approved signing equipment, the same legal effect as a handwritten one.

In practice, that means:

- For tenancy forms, quotes, school permission slips and many workplace documents, an image signature is usually accepted.
- For some government, notary, property or banking documents, the sender may require a certificate-based signature, a specific signing service, or ink on paper.
- If the form or the person who sent it says how it must be signed, follow that. If you're not sure, ask before you send.

This isn't legal advice, and rules differ between countries and between types of document.

## Keep your signature file safe

A clean, transparent copy of your signature is easy to reuse, which is exactly why you should treat it like a key:

- Don't post it publicly or send the PNG on its own to people who don't need it. Send signed documents instead.
- Keep it in a private folder rather than on your desktop or in a shared drive.
- When you sign a PDF, consider flattening or locking it so the signature can't simply be copied out as a separate image. The signing tool's "Lock fields" option and the [protect PDF tool](/protect-pdf) help with this.

## Frequently asked questions

### Why does my signature have a white box around it?
The image has a solid background, usually because it was saved as a JPG or straight from the camera. Run it through [Signature from a photo](/signature-from-photo) to get a PNG where everything except the ink is transparent.

### Can I use blue ink?
Yes. Choose **Blue** in the ink colour menu to make the whole signature an even dark blue, or **As in the photo** to keep the exact colour of your pen.

### My signature looks broken or too thin. What can I do?
Move **Clean-up strength** to the left so fainter parts of the strokes count as ink, and tick **Make lines thicker**. Next time, a slightly thicker pen and brighter, even light help most.

### Is my photo uploaded anywhere?
No. The photo is read and cleaned by your browser on your own device. If you choose to use the signature in the PDF signing tool, it is kept only in this browser until you clear it.

### Is a signature image legally valid?
For many everyday documents an image signature is accepted as an electronic signature, but some documents require a certificate-based digital signature or a handwritten one. Check what the document or the organisation asks for.

### What size should the PNG be?
The tool crops it tightly and keeps up to 1,600 pixels on the photo's longest side, which is enough for printing. Resize it on the document itself so it fits the signature line.
