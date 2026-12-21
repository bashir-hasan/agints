---
title: How to record your screen without installing anything
description: Record your whole screen, one window or a browser tab straight from the browser, with your voice and the tab's sound, and save it as a video file.
date: 2026-12-21
tool: screen-recorder
---
> **Quick answer:** On a computer, open a browser screen recorder such as the free [Agints screen recorder](/tools/screen-recorder), press **Start recording**, choose whether to share your entire screen, one window or one browser tab, and press **Stop** when you are done. You get a video file to download, made by your own browser, with nothing installed and nothing uploaded. Tick **Also record my microphone** to talk over it.

Showing someone how to do something is often quicker than writing it down. A two-minute screen recording can replace a long email to a colleague, explain a bug to a developer, walk a relative through a settings page, or capture a presentation for people who missed it.

Modern desktop browsers can capture the screen themselves, using the same feature that video-call sites use for screen sharing. A web page can ask to use it, you choose what to share, and the browser records it into a normal video file. This guide explains the choices you will see, how sound works, how to keep private things out of the shot, and what to do on a phone.

## What you need

- **A computer** running Windows, macOS, Linux or ChromeOS.
- **A recent desktop browser**: Chrome, Edge, Firefox or Safari.
- **On a Mac**, permission for your browser to record the screen. macOS asks the first time. If you said no, open the Apple menu, then **System Settings**, **Privacy & Security**, **Screen & System Audio Recording**, and turn your browser on. You may need to restart the browser.

Phones are covered further down, because they work differently.

## How to record your screen with Agints

1. Open the free [screen recorder](/tools/screen-recorder) on your computer.
2. If you want to talk while you record, tick **Also record my microphone**.
3. Press **Start recording**.
4. Your browser opens its own sharing window. Choose what to record (see the table below) and confirm. If you ticked the microphone option, the browser also asks for permission to use the microphone.
5. Recording starts at once. A running timer and a preview of what is being captured appear on the page.
6. Do what you want to show.
7. To finish, press **Stop** on the Agints page, or use the browser's own **Stop sharing** control. Either one ends the recording.
8. Watch it back in the player that appears, check the file size underneath, and press **Download**.

The page must stay open until you have downloaded the file, because the video is held in your browser's memory until then. Starting a new recording replaces the previous one, so save anything you want to keep first.

## Screen, window or tab: which to choose

The sharing window is drawn by your browser, not by Agints, so its wording varies, but the choices are the same three:

| Choice | Records | Best for |
|---|---|---|
| Entire screen | Everything on one monitor, including other apps and pop-up notifications | Showing work across several apps |
| Window | One app window and nothing else on the screen | A single program, such as a spreadsheet or design app |
| Browser tab | One tab only | Walking through a website or web app; usually the only choice that can include the tab's sound |

A tab or a single window is the safest choice when you can use it, because nothing outside it ends up in the video. If you record your entire screen, everything that appears on it is recorded: messages, email previews, open tabs and the desktop.

One small trap: if you record the same tab or screen that shows the Agints page, the live preview on the page will show the recording inside itself, like two mirrors facing each other. Record a different tab or window, or move the recorder's window aside.

## How sound works

There are two different sounds you might want, and browsers treat them differently.

**Your voice** comes from your microphone. Tick **Also record my microphone** and it is mixed into the video. This works in any browser that can record the screen.

**The sound your computer is playing**, such as a video or a call, depends on the browser. The recorder always asks the browser for this sound, and whether it is offered is up to the browser:

- **Chrome and Edge** can include the sound of a shared tab. In the sharing window, make sure the option to share the tab's audio is switched on. Depending on your operating system, they may also offer the whole computer's sound when you share the entire screen.
- **Firefox and Safari** currently record the picture of the screen without the sound it plays, according to the browser compatibility data on caniuse.com. Your microphone still works with the microphone option.

If you tick the microphone and also share a tab with sound, the two are mixed together into one sound track. Use headphones in that case, or the microphone may pick up the tab's sound from your speakers as well.

## Which file you get

The recorder asks your browser for these formats, in this order, and uses the first one it supports:

| Format | Extension | Notes |
|---|---|---|
| MP4 with H.264 video and AAC sound | .mp4 | Plays almost everywhere, including phones and most editing apps |
| WebM with VP9 or VP8 video and Opus sound | .webm | Plays in modern browsers and many media players |

The recorder asks for 30 frames per second, which is smooth for clicking through apps, scrolling and presentations. Its sharpness follows what you share: a large, high-resolution screen produces a larger picture and a bigger file than a small window. The file size is shown before you download.

If you need an MP4 and your browser gives you WebM, many video editors and players can open WebM and save it as MP4.

## Before you press record

A little preparation makes the recording shorter and keeps private details out of it:

- **Turn on Do Not Disturb** or focus mode so notifications don't pop up mid-recording.
- **Close tabs and windows you don't need**, especially email, chat and banking.
- **Make text larger.** Zoom the browser or app to 125% or more so the video is readable on a small screen.
- **Plan the steps.** Know the three or four things you want to show. A short recording is watched; a long one is skipped.
- **Do a 10-second test** with the microphone on, and listen back.
- **Sign in first.** Log in to any site or app before you start, so passwords and codes never appear in the video. If you must sign in partway, stop, sign in, and start a new recording.

## Recording on a phone

Most phone browsers do not let web pages capture the screen at all. If you open the recorder on a phone where this isn't available, it tells you so instead of failing silently.

Phones have their own built-in screen recording instead. On iPhone and iPad it is a Screen Recording control in Control Centre. On Android it is usually a Screen record tile in the Quick Settings panel, though the name varies by phone maker. Both save the video to your photo gallery.

## After recording

These Agints tools open the video in your browser, without uploading it:

- **[Video screenshot](/tools/video-frame-grabber)** saves a still picture from any moment, useful for a thumbnail or a step-by-step document.
- **[Extract audio from video](/tools/extract-audio-from-video)** saves the sound track separately, for example to get a transcript made.
- **[Video info](/tools/video-info)** shows the length, resolution and file size.

To record only your voice, use the [voice recorder](/tools/voice-recorder); see [how to record your voice online and make it sound good](/blog/record-your-voice-online-free). To film yourself, use the [webcam recorder](/tools/webcam-recorder).

## Frequently asked questions

### Is the screen recording uploaded?

No. Your browser captures and records the screen itself. The video stays on your device until you download it, and nothing is sent to Agints.

### Is there a time limit?

The tool sets no limit, but the video is held in memory until you download it. Long recordings of a large screen use a lot of memory, so for anything over a few minutes, record in parts or share a single window.

### Why is there no sound from my video or call?

Only Chrome and Edge can include the sound of what you share, and usually only for a browser tab. Make sure the share-audio option is on in the sharing window. Firefox and Safari don't capture that sound.

### Can I record my webcam and screen at the same time?

Not in one recording with this tool. You can record your screen with your voice, and use the [webcam recorder](/tools/webcam-recorder) separately.

### Does it work on a phone?

Most phone browsers do not allow it. Use your phone's built-in screen recording instead, which saves the video to your gallery.

### Why do I get a WebM file instead of an MP4?

The recorder picks MP4 when your browser can record it, and WebM otherwise. Both are normal video files that modern players open.
