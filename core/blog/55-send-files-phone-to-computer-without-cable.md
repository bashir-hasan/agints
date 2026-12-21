---
title: How to send files from your phone to your computer without a cable
description: The cable-free ways to move photos, videos and documents between a phone and a computer, and how to send them directly between devices with Beam.
date: 2026-12-21
tool: beam
---
> **Quick answer:** Open [agints.tech/beam](/beam) on your computer and press **Show a QR code**, then scan that code with your phone (or open the same page on the phone and type the 6-digit code). Once both screens show the same 4-digit safety number, pick photos, videos or any files on the phone and they travel straight to the computer over an encrypted connection, with no app, account or cloud storage in between.

Getting a photo or a scanned document from your phone onto your laptop should be easy, yet it often turns into emailing yourself, hunting for a cable, or uploading everything to a cloud service and downloading it again. Each of those works, but each has a cost: size limits, compressed photos, an account to sign into, or a copy of your files sitting on someone else's server.

This guide compares the usual cable-free options, then explains how to send files directly from one device to the other in a browser.

## The cable-free options compared

| Method | Account needed | Size limits | Where the files go | Works between any brands |
|---|---|---|---|---|
| Email it to yourself | Yes | Attachment limits set by your email provider | Through your email provider's servers, and kept there | Yes |
| Messaging app to yourself | Yes | Set by the app; photos may be compressed | Through the app's servers | Yes, if the app is on both |
| Cloud storage folder | Yes | Your storage allowance | Uploaded and stored in the cloud, then downloaded | Yes |
| The device maker's built-in sharing | Depends on the maker | Depends on the maker | Directly, nearby | Often only between devices from the same maker |
| Direct browser transfer (Beam) | No | No fixed limit | Directly from one device to the other | Yes, in any modern browser |

If both your devices come from the same maker, its built-in sharing feature may be the quickest option. When they don't, or when you are sending to someone else's computer, a direct browser transfer works across brands with nothing to install.

## How Beam sends files directly

Beam uses WebRTC, the technology browsers use for video calls, to open a data connection straight between your two devices. Getting there takes three steps:

1. **Finding each other.** Two devices on the internet can't simply call each other; each needs to know the other's network address and connection details. Beam's server holds these details under a short code, only until the devices have exchanged them. The code lasts 15 minutes and works once. After the devices connect, the room is deleted.
2. **Connecting.** The devices then connect directly. If they are on the same Wi-Fi, the connection usually stays inside your home or office network.
3. **Sending.** Files and text travel over that connection. The WebRTC standard (RFC 8831) requires data channels to be secured with DTLS encryption, which provides confidentiality, integrity and authentication. File contents never pass through Agints' server.

The **safety number** is the extra check. Both screens show a 4-digit number made from the two devices' encryption fingerprints. If both screens show the same number, you are connected to each other and not to someone in the middle. If the numbers differ, close the page.

## How to send files from your phone to your computer

1. On your computer, open [Beam](/beam) and press **Show a QR code**. A 6-digit code, a QR code and a link appear. Keep this page open.
2. On your phone, scan the QR code with the camera app. It opens Beam with the code already filled in and connects on its own. Alternatively, open agints.tech/beam on the phone, choose **Scan or type a code**, and type the 6 digits. Beam connects as soon as the sixth digit is entered.
3. Check that both screens show the same 4-digit safety number.
4. On your phone, tap **Photos & videos** to pick from your gallery, or **Other files** for documents and anything else. You can choose several at once.
5. Each file appears under **Sent** on the phone and **Received** on the computer, with a progress bar, the speed and the time left.
6. On the computer, press **Save** next to each received file.

It works in both directions. Once connected, either device can send files, and either can start: you can just as easily show the QR code on the phone and scan it with a laptop's webcam if the laptop's browser can read QR codes. If it can't, Beam says so, and you type the code instead.

To send a link, an address or a note instead of a file, type or paste it into **Or send text or a link** and press **Send text**. It appears on the other device with a **Copy** button, which is handy for long web addresses and Wi-Fi passwords.

## Getting photos and videos into the gallery

When a phone receives a photo or video, Beam adds a **Save to Photos** button next to it if the phone supports sharing files from a web page. It opens the phone's share sheet, where you can save straight into the photo gallery. Other files get a **Share** button that opens the same sheet. The plain **Save** button is always there and saves the file like any other download.

Files are sent exactly as they are, byte for byte, so photos and videos are not compressed on the way.

## How fast is it?

Beam is as fast as the connection between the two devices, and it tells you which kind of connection you have once you are connected:

- **Directly on the same network (fastest).** Both devices are on the same Wi-Fi or local network.
- **Directly over the internet.** The devices are on different networks but could still reach each other. The speed is limited by the slower of the sender's upload and the receiver's download.
- **Through a relay server (slower).** Shown only if a relay is used.

While files move, Beam shows the live speed in megabytes per second (MB/s) and megabits per second (Mbps), the amount sent and the time left. Internet plans are usually sold in megabits; one byte is eight bits, so a 10 Mbps upload moves at most 1.25 MB each second.

To see what this means, here is how long a 2 GB video takes at a few steady speeds:

| Connection speed | Time for 2 GB |
|---|---|
| 20 MB/s | 100 seconds |
| 100 Mbps (12.5 MB/s) | about 2 minutes 40 seconds |
| 10 Mbps upload (1.25 MB/s) | about 27 minutes |

These are worked examples, not promises: real speeds change with Wi-Fi signal strength and network traffic. Putting both devices on the same Wi-Fi usually gives the best result.

## Large files

There is no fixed size limit. What matters is the receiving device:

- On browsers that support it, files over 32 MB are written to the device's storage as they arrive, rather than held in memory. This lets phones receive large videos without running out of memory. If the device looks short of space, Beam warns you before the transfer gets far.
- On older browsers, files are kept in memory, and Beam warns you about files over 400 MB, which may fail there.

Keep both pages open and the screens on until the transfer finishes. Beam asks the browser to keep the screen awake while connected, and if you try to close the page during a transfer, the browser asks you to confirm.

## When the devices won't connect

- **The code expired.** Codes last 15 minutes. Start again for a new one.
- **"Someone already joined this room."** Each code works for one device only. Ask for a new code.
- **It says it can't connect directly.** Some mobile networks and office or school networks block direct connections between devices. Putting both devices on the same Wi-Fi almost always fixes it.
- **The phone can't scan the code.** Use the phone's own camera app to scan it, or type the 6 digits.
- **The other device left.** Files you already received stay on the page, ready to save.

Beam needs an internet connection on both devices to find each other, even when they sit side by side.

## Related guides and tools

If the document you want on your computer is still on paper, [scan it with your phone](/blog/scan-documents-with-your-phone) first using the [document scanner](/scanner), then send the PDF with Beam. For a printed QR code that opens a link or joins your Wi-Fi, use the [QR code generator](/qr-code).

## Frequently asked questions

### Do my files go through Agints' server?

No. The server only passes connection details between the two devices for a few minutes so they can find each other. Files and text travel directly between the devices over an encrypted WebRTC connection.

### Do I need to install an app or create an account?

No. Beam runs in any modern browser on phones, tablets and computers. Open the page on both devices and connect with the code.

### Is there a size limit?

No fixed limit. Very large files need enough free space or memory on the receiving device, and both pages must stay open until the transfer finishes.

### Are my photos compressed?

No. Files arrive exactly as they were sent, at full size and quality.

### Is Beam free?

Yes. Sending and receiving are free, and saving a received file counts as one of the free daily tasks. Pro removes the daily limit.

### Can I send files to someone else's computer?

Yes. Send them the link shown under the QR code, or read out the 6-digit code. Check that you both see the same safety number before sending anything.
