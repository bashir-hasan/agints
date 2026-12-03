---
title: How browser-only tools work without uploading your files
description: A plain explanation of how modern web apps process documents, photos and video on your own device, and how to check it yourself.
date: 2026-12-03
tool: ""
---
For years, "online tool" meant "upload your file to our server". That was because browsers couldn't do heavy work like reading PDFs, recognising text or encoding video. That has changed.

## What changed in browsers

- **WebAssembly** lets programs written in fast languages run inside the browser at close to native speed. Text recognition (Tesseract) and the HEIC photo decoder (libheif) run this way.
- **WebCodecs** gives web pages access to the phone or computer's own video chip, so video can be compressed on the device.
- **Canvas and modern JavaScript** handle images and PDFs. PDF libraries such as pdf.js (made by Mozilla, and built into Firefox) and pdf-lib read and write PDFs directly in the browser.
- **Service workers** keep a website working offline after the first visit.

## How a browser-only tool works

1. You open the page. Your browser downloads the **tool**: its code and, when needed, data like a language model for text recognition.
2. You choose a file. The browser reads it from your device into memory.
3. The tool's code changes the file in memory.
4. You save the result. The browser writes it straight to your Downloads.

At no point does the file itself need to go anywhere.

## How to check for yourself

- **Airplane mode test:** load a tool, switch on airplane mode, then use it. If it still works, your file isn't being uploaded.
- **Network panel:** on a computer, open the browser's developer tools, go to the Network tab, and use the tool. You'll see no upload of your file.
- **Open source:** [Agints' code is public](https://github.com/bashir-hasan/agints), so anyone can read exactly what it does.

## Are there limits?

On-device tools depend on your device. A very long video or a 500-page PDF needs more memory than an older phone has. In return, you get privacy, no waiting for uploads, and tools that keep working offline.

Try it with any of the [Agints tools](/#tools).
