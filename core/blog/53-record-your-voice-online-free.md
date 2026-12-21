---
title: How to record your voice online for free, and make it sound good
description: Record your voice in the browser with no app or account, choose the right noise setting, get a clean sound, and trim or convert the file afterwards.
date: 2026-12-21
tool: voice-recorder
---
> **Quick answer:** Open a browser voice recorder such as the free [Agints voice recorder](/tools/voice-recorder), press **Start recording**, allow the microphone when your browser asks, speak, then press **Stop** and **Download**. The sound is recorded by your own browser and never uploaded. For speech, leave **Reduce echo and noise** on; for music, turn it off.

You don't need to install an app to record a voice note, a podcast intro, a pronunciation sample for a language teacher or an audition piece. Every recent version of Chrome, Edge, Firefox and Safari has a built-in recorder that web pages can use, with your permission. The result is a normal audio file you can keep, send or edit.

This guide covers the whole job: what you need, how to get a clean sound in an ordinary room, the one setting worth understanding, which file you get, and what to do with it afterwards.

## What you need

- **A microphone.** The one built into your laptop, phone or headset works. A headset or a plug-in USB microphone usually sounds better because it sits closer to your mouth.
- **A recent browser.** Chrome, Edge, Firefox or Safari on a computer, phone or tablet.
- **A secure connection.** Browsers only let pages use the microphone over HTTPS, which is why the address starts with `https://`. Agints always uses it.

No account, sign-up or plug-in is needed.

## How to record your voice with Agints

1. Open the free [voice recorder](/tools/voice-recorder).
2. Decide on **Reduce echo and noise** (see the next section). For talking, leave it ticked.
3. Press **Start recording**.
4. Your browser asks whether this site may use your microphone. Choose **Allow**. If you have more than one microphone, the browser's prompt or its site settings let you pick which one.
5. Speak. A live meter shows coloured bars and a wave line that move with your voice, along with a red dot and a running timer, so you can see the microphone is picking you up.
6. Press **Stop** when you are done.
7. Listen back with the player that appears. The file size is shown underneath.
8. Press **Download** to save the file. It is named with the word voice and the date and time, for example `voice-2026-12-21-09-40-12`. The time comes from your device's clock written in UTC (world time), so it may differ from your local time.

Keep the page open while you record. The recording is held in your browser's memory until you download it, so closing the tab before then loses it. If you press **Start recording** again, the previous take is replaced, so download anything you want to keep first.

## The one setting: Reduce echo and noise

This option switches on three processing features that browsers offer for microphones, all together:

| Feature | What it does |
|---|---|
| Echo cancellation | Removes sound from your speakers that the microphone picks up again |
| Noise suppression | Turns down steady background sounds such as fans, air conditioning and traffic hum |
| Automatic gain control | Raises or lowers the recording level so your voice stays at an even loudness |

The exact processing is done by your browser and operating system, so results differ a little between devices.

**Leave it on** for speech in an everyday room: voice notes, lectures, interviews over a laptop microphone, language practice. It makes speech clearer and more even.

**Turn it off** when you record music, singing or sound effects, or when you already have a good microphone in a quiet room. Noise suppression is designed for speech, so it can treat a held note or a soft instrument as noise and thin it out, and automatic gain can make the loud and quiet passages of a song more alike than you intended. With it off, you get the microphone's sound as it is.

The setting is read when you press **Start recording**, so choose before you begin.

## Getting a clean sound in an ordinary room

The biggest improvements cost nothing:

- **Get closer to the microphone.** About a hand's width to a forearm's length away is a good range for most built-in and headset microphones. Being closer makes your voice louder compared with the room.
- **Choose a soft room.** Bare walls and hard floors bounce sound around and make you sound distant. A room with curtains, a sofa, carpet or a full wardrobe sounds much drier. Some people record facing an open wardrobe of clothes for this reason.
- **Turn off the noise you can control.** Fans, a humming fridge, notifications, a ticking clock. Put your phone on silent if it is not the recorder.
- **Speak slightly across the microphone, not straight into it.** This reduces the pops from "p" and "b" sounds.
- **Do a ten-second test.** Record a sentence, listen back with headphones, adjust, then record the real take.
- **Leave a second of silence** at the start and end. It is easy to trim later, and it means the first word is never cut off.

## Which file you get

The recorder saves in the format your browser records natively, so there is no conversion step that could lower the quality. Browsers differ in what they support, so the tool tries the options in this order and uses the first one your browser accepts:

| Format | File extension | Notes |
|---|---|---|
| WebM with the Opus codec | .webm | Small files with good speech quality; plays in modern browsers and many media players |
| MP4 audio | .m4a | Plays on Apple devices and most phones and players |
| Ogg with the Opus codec | .ogg | Common in open-source software |

All three use compression, so files stay small enough to send by email or messaging apps. The size of the finished recording is shown before you download it.

If the place you are sending the file wants a particular format, such as a WAV file for a podcast host or editing program, convert it afterwards (see below).

## Editing the recording afterwards

The audio tools on Agints work the same way as the recorder: the file is opened and changed in your browser, not uploaded. The ones that fit naturally after a voice recording:

- **[Remove silence from the ends](/tools/trim-silence)** cuts the quiet seconds at the start and end automatically.
- **[Audio trimmer](/tools/audio-trimmer)** cuts the start and end at times you choose, with optional fades, for when you also want to remove a false start or a cough.
- **[Audio volume changer](/tools/audio-volume-changer)** makes a quiet recording louder or brings its peak to a set level.
- **[Audio converter](/tools/audio-converter)** turns the recording into a WAV file that plays almost everywhere.

WAV files are uncompressed, so they are much larger than the recording. The converter writes 16-bit WAV, which takes 2 bytes per sample per channel. That works out as follows for each minute of sound:

| WAV setting | Size per minute |
|---|---|
| 48,000 Hz, mono | 5.76 MB |
| 48,000 Hz, stereo | 11.52 MB |
| 44,100 Hz, stereo | 10.58 MB |
| 16,000 Hz, mono (speech) | 1.92 MB |

For a spoken recording, 16,000 Hz mono is usually enough and keeps the file small. Choose **Mix down to mono** and the 16,000 Hz sample rate in the converter.

If you want a video of yourself instead of only your voice, the [webcam recorder](/tools/webcam-recorder) works the same way. To capture what is on your screen while you talk, see [how to record your screen without installing anything](/blog/record-your-screen-without-installing).

## When the microphone doesn't work

- **"Permission was not given"**: you, or an earlier visit, blocked the microphone. Click the padlock or site settings icon next to the web address, set the microphone to Allow, and reload the page.
- **The meter doesn't move**: the browser may be using a different microphone than you expect. Check the microphone choice in the browser's site settings, and in your computer's sound settings.
- **Nothing happens on a computer**: some operating systems also ask whether the browser itself may use the microphone. Check the privacy settings of your computer.
- **Another app is using the microphone**: close video-call apps and try again.
- **"Your browser cannot record here"**: the browser is too old or doesn't support recording. Update it or try another recent browser.

## Frequently asked questions

### Is my recording uploaded anywhere?

No. The sound goes from your microphone to your browser and stays there until you download the file. Nothing is sent to Agints or anyone else.

### Is there a time limit?

The tool sets no limit. The recording is kept in your browser's memory until you download it, so a very long session depends on your device having enough free memory. For long recordings, it is safer to record in parts.

### Can I record on my phone?

Yes. Open the recorder in your phone's browser, allow the microphone, and record. Keep the screen on and the page open until you have downloaded the file.

### Why is my file a .webm and not an MP3?

Browsers record in their own built-in formats, and MP3 is not one of them. WebM, M4A and Ogg files play in most modern players. If you need a file that plays almost everywhere, convert it to WAV with the [audio converter](/tools/audio-converter).

### Should I leave "Reduce echo and noise" on?

For speech, yes. For music or singing, or with a good microphone in a quiet room, turn it off so the sound is not processed.
