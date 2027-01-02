# Changelog

## Guides (2027-01-02)
- Five new blog guides: "What readability scores mean and how to improve them", "Keyword density: what it is and why stuffing backfires", "What lorem ipsum is and when to use placeholder text", "How fancy Unicode fonts work, and why screen readers struggle with them" and "How to remove duplicate lines from a list".

## Guides (2027-01-01)
- Five new blog guides: "Mean, median and mode: which average to use", "How to add, subtract, multiply and divide fractions", "What aspect ratio means (16:9, 4:3) and how to resize to one", "Rounding rules explained, including rounding half to even" and "How scientific notation works".

## 3.71.2 (2026-12-31)
- Phones: the cookie notice is now a slim bar, so it hides much less of the first section on a first visit.
- Chinese and Japanese: the big home page headline no longer breaks in the middle of a word. The Japanese line is shorter.

## 3.71.1 (2026-12-31)
- The support button moved from the header to the first section of the home page, under the search box, so people on phones see it too. It says "Buy me a coffee" with "Support Agints" under it, in a bright gradient with a steaming cup that looks the same in light and dark mode. The header is back to how it was.
- Long German tool names no longer push the home page sideways on small phones.

## 3.71.0 (2026-12-31)
- "Support Agints": a link in the home page header, a short section near the end of the home page, and a link in every footer. It opens a one-time tip page on Gumroad, where people choose the amount. In all 9 languages.

## Guides (2026-12-31)
- Five new blog guides: "How leap years work, and why 1900 was not one", "How to add or subtract days, weeks or months from a date", "How to work out hours worked between two times, with breaks and night shifts", "How a pregnancy due date is estimated" and "How to turn a test score into a percentage and letter grade".

## Guides (2026-12-30)
- Five new blog guides: "How to calculate zakat on savings, gold and business stock", "How to work out the fuel cost of a trip", "Celsius to Fahrenheit: the formula and a quick mental shortcut", "Cups to grams: converting recipe measurements" and "ISO week numbers explained: what week is it?".

## 3.70.0 (2026-12-30)
- Air drawing has a new engine. Draw with one finger, all ten fingers, a fist (thick line) or a flat hand (wide line), with both hands at once. It follows your hand shape by itself, or keep to one style with the new "Draw with" buttons.
- Faster: hand tracking runs in the background and always takes the newest camera picture, the camera is asked for 60 pictures a second, and the page times the graphics chip against the processor and uses the quicker one.
- Fewer breaks: a line survives short losses of the hand (up to 0.4 seconds), one bad reading is ignored, and two hands no longer get mixed up.
- Clearer: steadier points, fast strokes drawn as curves, and a picture up to 1920 pixels wide.
- On touch screens several fingers can draw at the same time, and Undo removes everything drawn in one go.

## Guides (2026-12-29)
- Five new blog guides: "How to tell if an A/B test result is significant or just chance", "What Net Promoter Score is and how to calculate it", "CPM, CPC and CTR explained, with the formulas", "How to calculate conversion rate and what changes it" and "How social media engagement rate is calculated".

## 3.69.0 (2026-12-29)
- Home page: next to "online now" there is now "visitors in 24 hours", the number of different browsers seen in the last 24 hours. It uses the same private counter: bots and people who said no to counting are left out, and nothing new is stored.

## 3.68.1 (2026-12-29)
- Search: the Hindi pages of the small tools are kept out of search engines for now, because Google almost never showed them. They work as before for visitors, and the main tools, the tools list and the rest of the Hindi site stay in search.
- Search: the 11 single-style text case tools (uppercase, lowercase, camelCase and so on) now name Case converter as their main page. They still work as before.
- The sitemap leaves out both groups, so Google can spend its visits on the other pages.

## 3.68.0 (2026-12-29)
- Search: all 30 main tools have clearer page titles in English, for example "Compress PDF to 500 KB, 1 MB or 2 MB Free". The names inside the site stay the same.
- Every main tool page now has a short "How to" guide: the steps, how to choose between options, and what the tool can't do. English for now.
- "More tools" at the bottom of a tool page shows related tools instead of the same four everywhere.
- Language home pages have one address each: /es/ now redirects to /es, and all language links use it. The blog no longer lists translated versions, because its posts are in English.

## Guides (2026-12-28)
- Five new blog guides: "How recurring deposit (DPS) maturity is calculated", "Straight-line vs reducing-balance depreciation explained", "How to compare unit prices to find the cheapest pack", "How to charge interest on a late invoice" and "How to calculate customer lifetime value and the LTV to CAC ratio".

## Guides (2026-12-27)
- Five new blog guides: "How to work out a pay rise as a percentage", "How inflation shrinks the value of money over time", "Simple interest vs compound interest, with worked examples", "How much to save each month to reach a savings goal" and "How fixed deposit interest is worked out (monthly, quarterly or yearly)".

## Guides (2026-12-26)
- Five new blog guides: "KB vs KiB, GB vs GiB: why a 1 TB drive shows about 931 GB", "How to calculate ROI, and why annualised ROI matters", "What CAGR is and how to calculate compound annual growth", "How to work out your freelance hourly rate from the income you want" and "How overtime pay is calculated: time and a half and double time".

## 3.67.0 (2026-12-26)
- Blog pictures. Every guide now has a featured picture (1200×630): its title, Agints branding and a screenshot of its tool. It shows at the top of the guide and beside each guide on the blog list (above it on phones), and it's used for link previews: og:image (JPEG, so every app can show it) with og:image:alt and twitter:image:alt, and as the ImageObject in the guide's BlogPosting data.
- Each guide also has a screenshot of its tool, placed automatically before the middle section (never in the FAQ). It links to the tool and has a caption.
- Alt text is written from the guide's title and tool, for example "Screenshot of the free Loan and EMI calculator on agints.tech…". Guides can set their own with image_alt, figure_alt and figure_caption in the front matter.
- The pictures live in assets/img/blog/ (WebP, about 30 KB each). The top picture loads first, and the list and middle pictures load lazily, with width and height set so the page doesn't jump. `node tests/blog-images.js` makes the pictures for any guide that doesn't have them yet.

## 3.66.0 (2026-12-26)
- Two Strangers: choose who to meet, **Worldwide** or **Bangladesh** (only people whose connection is in Bangladesh). If nobody in Bangladesh is free after 15 seconds, a button offers to search worldwide.
- Two Strangers: each person sees the other's country flag and name in the chat header. The country comes from Cloudflare's request header, so there is no extra lookup; only the two-letter code is kept, with the chat session, and deleted within about a day. Unknown countries show no flag. Flags are local pictures (circle-flags, MIT) because Chrome on Windows can't show flag emoji.
- Cloudflare Turnstile bot check before Start chatting. Off until both keys are added in Admin → Chat; the secret is tested with Cloudflare before it is saved. The security policy allows Cloudflare's check on the chat page only.
- Privacy page explains the flag and the bot check. New text in all 9 languages. Database version 20.

## 3.65.0 (2026-12-26)
- "Talk to a stranger" is now called **Two Strangers**. The address stays /chat, so existing links and search rankings keep working. The page title is now "Two Strangers: free random chat to talk to a stranger" and the search description mentions random chat with strangers, text, voice calls and photos, in all 9 languages. The chat page heading reads "Two Strangers." with "Talk to a stranger" under it. The home card, phone menu, private-chat back links, share image and the Terms and Privacy headings use the new name. The brand name stays in English in every language.
- The two chat guides now use the name Two Strangers.

## Guides (2026-12-26)
- Two new blog guides for the chat: "How to talk to strangers online safely, without signing up" and "Free online chat rooms by topic: how they work, no signup needed".
- Two more Two Strangers guides: "Chat with strangers in Bangladesh: how Two Strangers' Bangladesh mode works" and "What happened to Omegle, and what to look for in a safer alternative". The safety guide's title now starts with "Two Strangers", and the chat rooms guide's description names it.

## Guides (2026-12-25)
- Five new blog guides: "What hidden data your files carry, and how to remove it", "How to fill in a PDF form on your phone or computer without printing it", "How to resize a photo to exact pixels without stretching it", "PNG vs JPG vs WebP: which image format to use, and how to convert" and "How to compress images for a website without visible quality loss".

## 3.64.2 (2026-12-24)
- Desktop header no longer breaks onto two lines in Spanish, French, German, Arabic and Japanese. When the menu is too long for one line, it first gets tighter spacing. If it still doesn't fit, the accessibility button moves to the floating button. As a last resort, the menu goes behind the ☰ button, as on tablets. Checked in all 9 languages at widths from 1101 to 1920 px.
- Bangla and Hindi menu text is a little larger, so it is easier to read.
- Removed the outdated "interest-cohort" rule from the Permissions-Policy header. New Chrome versions logged it as a console error on every page.

## Guides (2026-12-24)
- Five new blog guides: "Profit margin vs markup: the difference, the formulas and a conversion table", "What is a break-even point? How to work out how many sales you need", "How BMI is calculated, what the ranges mean and where it falls short", "Cron expressions explained: the five fields, with examples you can copy" and "What are UTM parameters? How to tag links so you know which post worked".

## Guides (2026-12-23)
- Four new blog guides: "How reading time is estimated, and why it matters for writers", "How to compare hourly, monthly and yearly pay", "What a Unix timestamp is and how to convert it" and "HEX, RGB and HSL colours explained".

## Guides (2026-12-22)
- Five new blog guides: "How to make a clean digital signature from a photo", "How to add page numbers to a PDF", "How to calculate percentage increase and decrease", "How to calculate your GPA on a 4.0 scale" and "How much to tip, and how to split a bill fairly".

## Guides (2026-12-21)
- Five new blog guides: "Markdown basics, and how to turn Markdown into HTML", "How to convert CSV to JSON (and back) without losing data", "How to record your voice online for free, and make it sound good", "How to record your screen without installing anything" and "How to send files from your phone to your computer without a cable".

## Guides (2026-12-20)
- Five new blog guides: "What is a UUID? Version 4 vs version 7 explained", "What a hash is: MD5, SHA-1 and SHA-256 in plain words", "What Base64 is and when to use it", "How to check colour contrast for accessibility (WCAG)" and "How to make a favicon for your website".

## Guides (2026-12-19)
- Five new blog guides: "Title case vs sentence case: what each one is and when to use it", "Character limits for posts, bios, titles and meta descriptions", "How to count the days between two dates (and when to add one)", "How to count working days between two dates, without weekends and holidays" and "How to schedule a meeting across time zones without mistakes".

## Guides (2026-12-18)
- Five new blog guides: "How to add or remove VAT or GST from a price (and the mistake almost everyone makes)", "How compound interest works, with real numbers", "How to work out a discount and the final price", "The Pomodoro technique: does a 25-minute timer really help?" and "Simple ways to use a countdown timer for study, cooking and meetings".

## Guides (2026-12-17)
- Five new blog guides: "How to remove the password from a bank statement or payslip PDF", "How to turn PDF pages into JPG images", "What is a WebP file, and how to convert it to JPG", "How to crop a photo to an exact size or ratio" and "What is JSON, and how to format and check it".

## 3.64.1 – 2026-12-24
- Hidden data checker and Remove PDF metadata: the cleaned PDF no longer keeps removed data inside the file. pdf-lib used to write unlinked objects back out, so an author name in the XMP block, deleted comments and attached files could still be read in the "clean" copy. Both tools now drop every object nothing links to before saving. They also remove page-level XMP and PieceInfo, and the hidden data checker removes associated files (/AF). Pages, text, fonts and images are unchanged.

## 3.64.0 – 2026-12-16
- Talk to Aggie: Aggie now has a full body (neck, torso, arms with elbows and gloved hands, legs with knees and shoes) with simple physics. The face, voices, voice costumes, talk-back and sounds are unchanged.
  - Grab any part to pick Aggie up; throw it and it bounces off the floor and walls, gets dizzy on hard hits, then stands back up.
  - Tap the head (boop), belly (giggle), hands (high five) or feet (hop); rub the belly to tickle; a hand reaches for your pointer.
  - New tricks: Walk, Sit, Fall over, Throw a ball (Aggie heads it and kicks it).
  - Outfits: Hoodie, Summer, Rainy, Autumn, Winter, Suit and Eid panjabi, each with matching weather; remembered in the browser.
  - Left alone, Aggie sits after 14 s and naps after 28 s. Reduced motion turns off throwing.

## 3.63.2 – 2026-12-16
- Talk to a stranger start: order is now "Allow voice calls" switch (shorter note), then Start chatting, then the 18+ agreement right under it. The Start button can always be pressed: without the 18+ tick it scrolls to the box, outlines and shakes it and says "Please tick the box to confirm you're 18 or older."

## 3.63.1 – 2026-12-16
- Talk to a stranger: the "Allow voice calls" switch now sits right under the Start chatting button, so you can set it before you start.

## 3.63.0 – 2026-12-16
- Talk to a stranger start screen reordered so people can start at once: headline, a one-line summary (text, voice calls, voice messages and photos), the 18+ tick and a bigger "Start chatting" button now sit at the top, inside the first screen on phones.
- Interests moved into a fold-out "Match by interests (optional)", which opens by itself when you've saved interests before.
- New "Everything you can do" list: text chat, voice calls with voice changer, voice messages, photos (blurred, view-once, protected), replies and reactions, unsend, smart matching, privacy, safety tools. Then the chat rules, the voice-call switch and the rooms / private chat links. All translated.

## 3.62.3 – 2026-12-16
- Talk to a stranger on a computer: hovering a message, photo or voice message shows two small buttons beside it, ☺ (react) and ⋯ (Reply, React, Copy text, Delete…). Right-clicking any message opens the same menu at the pointer (arrow keys and Esc work). The emoji bar on computers now holds only the emojis. Phones keep press-and-hold.

## 3.62.2 – 2026-12-16
- Talk to a stranger matching: when only two people are online, they're matched again right away after Next (before, they had to wait 90 seconds and sat on "Finding someone…"). With three or more people online, someone you just talked to is still skipped for 90 seconds so Next brings someone new. Blocked or reported pairs are never matched again; a pair that couldn't connect directly is only re-matched when the Cloudflare relay is on.

## 3.62.1 – 2026-12-16
- Talk to a stranger: press and hold any message (photos and voice messages too) to open the reaction / reply / delete bar. A short tap still opens the photo or plays the voice message.
- The bin now asks first: "Unsend for everyone" (your messages, within 10 minutes) or "Delete for me" (any message, any time, hides it only on your screen).

## 3.62.0 – 2026-12-16
- Talk to a stranger: unsend. Tap your own message (text, sticker, photo or voice) and press the bin in the bar within 10 minutes: it disappears for both people ("This message was unsent"), and quotes of it say "Unsent message". If the stranger reports you, the report can still include it.
- Photos now open a "Send this photo?" preview first, with two switches:
  - View once: the stranger sees "View-once photo · tap to open", it opens full screen one time and is thrown away when closed; you see "Opened".
  - Protect from saving (on by default, remembered): blocks long-press/right-click save and dragging, adds a faint agints.tech watermark with the time, blurs the photo while their page isn't in front (app switcher, other window) and when a screenshot key is pressed on a computer, and tells you "The stranger may have taken a screenshot." No website can fully stop screenshots, and the switch says so.
- Fix: buttons in pop-up windows (report, photo preview) stopped working after being used once.

## 3.61.0 – 2026-12-16
- Talk to a stranger: voice messages. Tap the 🎤 (shown while the box is empty) to record, then send or cancel. 1 second to 3 minutes; recording stops and sends by itself at 3:00. The other person gets a player with play/pause, a seek bar and the length.
- Photos: tap the picture button to send a JPG, PNG, WebP or GIF up to 10 MB. Your browser re-draws it before sending, which removes hidden details such as where it was taken, and shrinks very large photos. Photos from strangers arrive blurred until you tap "Tap to view photo"; tap again to see it full screen. "📷 Photos: on/off" in the chat menu turns receiving photos off (the sender is told).
- Both go straight from browser to browser in small pieces with a progress bar, never through our server, and disappear when the chat ends. They work with replies, reactions and Sent/Seen. Reports note "[photo]" or "[voice message]" without the content.
- Safety tips, chat rules and privacy policy updated.

## 3.60.0 – 2026-12-16
- Blog: every post shows its real view count to everyone, no login needed ("👁 1,234 views" next to the date and reading time), and the blog list shows it on each card. Admin → Blog has a new Views column.
- A view counts when a real browser has had the post on screen for 5 seconds, once per browser per post per day, so reloads don't inflate it. Crawlers, link previews and automated browsers aren't counted, nor are people who declined analytics. Only a salted hash of the browser's random ID is kept, for 2 days. Counting starts today, from 0.

## 3.59.1 – 2026-12-16
- Talk to a stranger: the chat header now tells you which path a chat took: "⚡ Direct · nothing saved" or "🔁 Relayed by Cloudflare · encrypted, nothing saved" when the TURN relay had to carry it.

## 3.59.0 – 2026-12-16
- Talk to a stranger: optional Cloudflare TURN relay for networks that can't connect two browsers directly (common on mobile data). Admin → Stranger chat → "Relay for blocked networks (TURN)": paste a Cloudflare TURN Key ID and API token, press Save, and it's checked with Cloudflare straight away (Test and Remove buttons too). The token stays on the server; browsers only get short-lived relay passwords from Cloudflare that expire within a day and are renewed automatically. Relayed chats and calls stay end-to-end encrypted. If the relay isn't set up or Cloudflare is unreachable, chats work direct-only as before.
- Privacy policy mentions the relay only while it's switched on.

## 3.58.1 – 2026-12-16
- Talk to a stranger: the chat header now shows "● N online" (people in Talk to a stranger right now), kept up to date while you chat. On small phones it shows just the dot and the number.

## 3.58.0 – 2026-12-16
- Talk to a stranger is now browser to browser only. "Hide my IP" and the server fallback are gone: messages, stickers, reactions, replies and "Seen" never pass through our server. If two browsers can't connect directly within about 8 seconds, both people see "Couldn't connect directly with this stranger. Finding someone else…" and are matched again (not with each other). If a direct connection drops mid-chat, the chat ends. The box stays locked on "Connecting…" until the direct connection is ready.
- The start screen now says plainly that a direct chat lets the stranger see your network address (a rough location). Privacy policy and chat notes updated.
- Live numbers update by themselves: "online now", "visitors" and the number of people in Talk to a stranger (home card and chat page) refresh every 20 seconds without reloading the page.

## 3.57.1 – 2026-12-16
- Talk to a stranger (through our server / Hide my IP): a message that hit a weak mobile signal or a busy moment on the server showed "Not sent. Please try again." straight away. It now retries by itself up to 4 times, and if it still fails the bubble says "Not sent. Tap to try again." and tapping resends it. If the chat had already ended it says so.

## 3.57.0 – 2026-12-16
- Talk to a stranger: reply to any message, yours or theirs, text or sticker. Tap/click a message and press ↩ in the reaction bar, or on a phone swipe the message to the right. A "Replying to…" strip appears above the box (✕ or Esc cancels). The sent message shows the quoted message on top; tap the quote to jump to the original. Works on a direct connection and with Hide my IP.

## 3.56.0 – 2026-12-16
- Talk to a stranger: react to any message, yours or theirs, with 👍 ❤️ 😂 😮 😢 😡. Tap or click a message to open the reaction bar (on a computer there's also a small ☺ button on hover, and arrow keys work); double-click or double-tap for a quick ❤️. Tap the same emoji again to remove it. Each person gets one reaction per message, and both reactions show under the bubble for both people. Works on a direct connection and with Hide my IP.

## 3.55.0 – 2026-12-16
- Talk to a stranger: "Sent" and "Seen" receipts. Your newest message shows "✓ Sent", and turns into a green "✓✓ Seen" once the stranger has the chat open on screen (not just in a background tab). Works for both people, on a direct connection and with Hide my IP. When the chat goes through our server, only the newest receipt is kept and it's deleted as soon as it's delivered.

## 3.54.0 – 2026-12-16
- New: live visitor counter. "● N online now · N visitors" in the footer of every page, and "● N online now" next to the tool count on the home page. Numbers update every minute.
- Counted only from real browsers: a page pings after it has been visible for 3 seconds, then once a minute while it stays open. Crawlers, link previews, monitoring services and automated browsers are left out, and so are people who declined analytics.
- Each browser keeps a random ID in its own storage; the server stores only a salted hash of it and the time it was last seen, never an IP address. "Online now" = browsers seen in the last 2 minutes; "visitors" = different browsers since the counter started (today). At most 30 new browsers per network per day are added, so clearing storage again and again doesn't pump the total.
- Privacy policy: new "Visitor counter" section. All new text translated.

## 3.53.1 – 2026-12-16
- Talk to a stranger: the page no longer says "Text only". The intro, page title and search description now mention text and voice calls (with the optional voice changer), in all 9 languages.

## 3.53.0 – 2026-12-16
- Talk to a stranger: voice calls can be switched off. "Allow voice calls" on the start screen (remembered in your browser) and "Voice calls: on/off" in the chat menu. When it's off nobody can call you and your call button is hidden.
- New "Block calls from this stranger" in the chat menu: ends any call and stops that person calling you, while the text chat carries on. "Allow calls from this stranger" undoes it. Every new chat starts with calls allowed again.
- The other person's call button greys out when you can't take calls, and tells them they can keep chatting.

## Guides (2026-12-16)
- New blog guides: “How many words is a page, an essay or a 5-minute speech?”, “How to work out your exact age in years, months and days”, “How to calculate a percentage (with everyday examples)”, “How to scan documents with your phone so they look like real scans” and “How to password-protect a PDF before you email it”.

## 3.52.3 – 2026-12-16
- Fix (phones): on the home page a long search example such as “remove background” made the search box grow and pushed the Chat button off the right edge. The box now keeps to its space and long examples end with “…”. The “/” key hint is hidden on phones and tablets.

## 3.52.2 – 2026-12-15
- Search window: the category chips can now be moved with a mouse. Scroll the wheel over them, drag them sideways, or use the ‹ › arrows that appear at the ends; the edges fade to show there are more. Clicking a chip slides it fully into view.

## 3.52.1 – 2026-12-15
- Fix: in the search window the category chips (All, PDF, Images…) were cut in half; the row now keeps its full height. The search field also lost a second focus outline drawn inside the orange one.

## 3.52.0 – 2026-12-15
- New: every page now has its own social sharing picture (Facebook, X, WhatsApp, LinkedIn…) instead of one picture for the whole site. It shows the page title, a short line about it, a coloured label (tool category, Guide, Agints Lab, Free anonymous chat…), Aggie with a speech bubble in the page's colour, and agints.tech.
- Covers all 546 tools, the home page, Talk to a stranger, public rooms, private chats, Talk to Aggie, the Lab, games, blog posts, exchange rates and every other page.
- Pictures are drawn on the server once and then kept, so later shares load instantly. The address is signed, so nobody can make the site draw other words. Pages in other languages share the English picture (the picture fonts only cover Latin letters). If the server can't draw pictures, the old site-wide picture is used.
- Fix: the public chatrooms page used the last room's description as its page description.

## 3.51.2 – 2026-12-15
- Home (phones and tablets only): a small green "Chat" button with a live dot right beside the search box opens Talk to a stranger. Desktop keeps Chat in the top menu.

## 3.51.1 – 2026-12-15
- Fix (desktop): with the mouse over a chat box, the wheel could not scroll the page (the chat trapped it, even when it had few messages). Now the wheel scrolls the messages and then the page, in Talk to a stranger, public rooms and private chats.
- When a chat starts on a computer, the whole chat box scrolls into view under the header.

## 3.51.0 – 2026-12-15
- New: private chats and groups for people with a free account (/chat/me). Pick a chat nickname (your name and email are never shown), create a group with an icon and share its invite link, or share your personal "message me" link. Nobody can be found by searching.
- Groups: @mentions, emoji and Aggie stickers, who's online, typing, a people list; the creator can reset the invite link, rename, remove people (they can't rejoin with the link) and delete the group. If the creator leaves, the longest member takes over.
- Direct messages: "Seen" receipts, block and unblock, delete the chat.
- Chat list with unread counts and last message, refreshed live. Report any message; reports show in Admin → Stranger chat with the saved messages.
- Messages pass through the server so offline people still get them, and each one is deleted 24 hours after it was sent. Deleting your account removes your groups, memberships, links and blocks.
- Phone menu: the hamburger turns into a cross, the panel springs open with the links following one by one, tapping outside closes it, and a quick double tap no longer zooms the page or opens and shuts the menu at once.
- Main menu: new "Chat" link with a live dot ("Talk to a stranger" in the phone menu).
- Fix: the public chatrooms page showed "Night owls" as its browser title.
- Privacy policy and chat rules updated; all new text translated into the 8 languages.

## 3.50.1 – 2026-12-15
- Fix: the phone menu was see-through on iPhone (Safari can’t blur behind a glass panel inside the glass header), so page text showed through the links. The open menu now has a solid surface, dims the page behind it, and the page no longer scrolls under it. Also fixed tablet widths (861–1100 px) where the menu could sit in the wrong place.

## 3.50.0 – 2026-12-15
- New: 1-to-1 voice calls in Talk to a stranger. The phone button appears once the chat is on a direct connection; the other person sees an incoming-call bar and must accept. 30-second ring, decline, cancel, missed-call and busy states, timer, mute and hang up.
- Voice disguise during a call: My voice, Deeper, Higher or Robot, changed in your own browser before it is sent (choice is remembered).
- Audio goes browser to browser over the encrypted WebRTC connection; it never passes through the server and is never recorded. Not offered with Hide my IP, and the call ends if the direct connection drops or either person presses Next.
- Privacy and chat rules updated for voice calls; all new text translated into the 8 languages.

## 3.49.0 – 2026-12-15
- New: public chatrooms (/chat/rooms) for everyone: General, Bangladesh, India, Tech & coding, Music, Movies & series, Gaming, Cricket & football, Study help, Anime & manga, Travel and Night owls, each with a live "here now" count.
- Join with a nickname (taken names get a number), 18+ confirmation and the bot check. @mentions with autocomplete and a highlight plus sound when someone mentions you, a people list, typing names, emoji and Aggie stickers, Reply, Report (saves the message and a few around it), Mute (only for you). Admins can remove a message or remove and ban straight from the room.
- Room messages pass through our server and each one is deleted 10 minutes after it was sent. Same filters as the stranger chat (blocked words, contact details hidden, shouting and repeats, under-18 check) plus a slower rate limit; three reports in a day pause someone.
- Phones: the stranger chat and rooms now open full screen like a messaging app. The chat fills exactly the visible screen, shrinks above the keyboard, keeps the newest message in view, the page behind never scrolls, and the keyboard stays open after Send. A back arrow leaves the chat.
- Shared Aggie stickers moved to stickers.js. Privacy page: public chatrooms section.

## 3.48.2 – 2026-12-15
- Home: a small "Talk to a stranger" card in the top section beside Aggie, in the same style as the other cards, with a NEW badge and little chat bubbles. It takes the loan calculator's spot (the calculator is still in All tools).

## 3.48.1 – 2026-12-15
- Home: a highlighted "Talk to a stranger" card under the rates ticker, with a sunset gradient, a live "online now" count, feature chips, a pointer-following light and a little phone that plays a looping sample chat (messages, an Aggie sticker, typing dots). Still for reduced motion; stacks on phones.

## 3.48.0 – 2026-12-15
- New: Talk to a stranger (/chat). One random person anywhere in the world, text only, no signup. Matching puts shared interests first, then the same site language, then anyone.
- Messages go straight from browser to browser over WebRTC (encrypted) and are never saved. Our server only matches people and passes the short connection notes, deleting each once read. If a direct path fails (some mobile networks) or someone turns on Hide my IP, messages pass through our server and each is deleted the moment it is delivered.
- Emoji picker, 12 animated Aggie stickers, typing dots, Next (press twice or Esc), End chat, Block (24 hours), Report with the reporter's own copy of the last 50 messages, optional message sound, unread count in the tab title.
- Safety: 18+ confirmation, a signed form timer and hidden bot field, contact details (phone, links, emails, social handles) hidden with ***, the 2,559-word list checked in both browsers and on the server, and anyone who says they are under 18 ends the chat and is paused for a day. Two reports in a day or one "under 18" report pause a device until reviewed.
- Admin → Stranger chat: people online, chats in 24 hours, open reports with saved messages, ban 1/7/30 days, dismiss, and a switch to turn the chat off.
- Privacy page and Terms: chat sections. Footer link and the homepage New pill. Database version 16.

## 3.47.1 – 2026-12-15
- Fix: pressed buttons (like "Stop dancing" and "Stop listening" in Talk to Aggie) had invisible text in light mode, and "Stop dancing" in dark mode. Pressed buttons now use dark-on-light or light-on-dark with readable text in both themes, site-wide.

## 3.47.0 – 2026-12-15
- Back to top button on every page: appears after scrolling down, bottom right (above the phone tab bar), with a ring that shows how far down the page you are. Respects reduced motion.
- Tool pages on small phones (320–430 px): long file names now wrap instead of being cut off (Compress PDF, PDF to Word, PDF to JPG, page numbers, hidden data, JPG to PDF, image tools, HEIC to JPG, photo privacy), tool headers put the title on its own line so the favourite and share buttons stay visible, and the invoice form fits.
- Talk to Aggie: Aggie always stays on screen. On desktop the options sit beside Aggie; on phones the player fills the screen with Aggie on top and the options scrolling in their own panel, each voice group as one swipeable row. Landscape and full screen layouts too.
- Home: the "New" pill at the top shows one new product at a time (Talk to Aggie, Exchange rates, Beam, Remove background) and switches to the next every 15 seconds, linking to it. It pauses while pointed at or focused.
- Comments: the hidden bot field no longer sits off-screen (safer for right-to-left pages).

## 3.46.0 – 2026-12-15
- Comments under every tool and blog post. Sort by Top or Latest; 5 show at first, with "Show more comments". Anyone can reply to any comment (replies to a reply are addressed with @name). Like, report, and admins can pin a comment to the top (from the page or from Admin).
- Live checks while typing: kind words, no links or spam, no shouting, no repeats. The server runs the same checks plus a hidden bot field, a signed form timer, duplicate detection and a rate limit (3 a minute, 20 a day).
- Unkind words: a built-in list of 2,559 abusive and vulgar words in 27 languages (LDNOOBW, CC BY 4.0) plus the admin's own words, with an allow list. It stays on the server; matching sees through tricks like "1diot", "i.d.i.o.t" and "fuuuck".
- Admin → Comments: review queue with Approve, Delete, Block and Pin, filter chips by reason, live and removed lists, rule switches and word lists. The sidebar shows how many comments are waiting.
- Three reports from different visitors hide a comment until it is reviewed.
- Privacy page: new Comments section. About page: credit for the word list. Database version 15.

## 3.45.0 – 2026-12-15
- New /rates page: Bitcoin and the 15 largest stablecoins (refreshed every 10 minutes from CoinGecko) and 160+ world currencies (daily, from ExchangeRate-API), with a converter, a "show prices in" currency picker, search and 24h/daily change.
- Live crypto switch (off by default): BTC and stablecoins update every second from Binance's public price feed. A note explains that the browser connects to Binance while it is on.
- Home: a glass rates ticker under the hero. It pauses on hover, focus or with its pause button, and stands still for reduced motion.
- Our server fetches and caches all rates (in the settings table), so visitors only talk to agints.tech unless they turn on Live. Stale data is refreshed after the page has been sent.
- Privacy page: new Microphone and Exchange rates sections. CSP allows wss://data-stream.binance.vision.

## 3.44.0 – 2026-12-15
- New Lab experiment: Talk to Aggie (/lab/aggie). Speak and Aggie says it back in the voice you pick: man, woman, baby, chipmunk, monster, robot, balloon, cat, puppy, bird, bear, alien, martian or astronaut. Each voice gives Aggie a small costume.
- Poke the belly to make Aggie giggle, tap the head to make it spin dizzy, drag it to wobble, rub back and forth to tickle (it blushes). Left alone, it yawns and falls asleep.
- Tricks: wave, dance (with a beat made in the browser), sneeze, jump, tickle, spin and sleep. The eyes follow your pointer and Aggie blinks.
- All sounds and drawings are made in the browser. Your voice is kept in memory only long enough to play it back; nothing is recorded to disk or uploaded.
- Home: a "Talk to Aggie" link on the Aggie card. New "Play" group in the Lab.

## 3.43.0 – 2026-12-15
- Admin: the sidebar menu now has the liquid glass drop that slides and stretches to the item you point at, and rests on the current page.
- Admin: KPI numbers count up when they appear, cards lift on hover, table rows tint on hover, and the 30-day chart shows the day's numbers in a tooltip as you move across it.
- Account: new coral welcome banner with a waving, blinking Aggie and an "Open a tool" button; the section menu uses the same liquid drop.
- New assets/js/fx.js (count-up and chart tooltips); respects reduced motion.

## 3.42.0 (15 December 2026)

- Five new in-depth guides:
  - How to calculate EMI: the formula, worked examples and how to pay less interest
  - How long should a password be? (with the August 2025 NIST guidance)
  - How to remove the background from a photo for free, without uploading it
  - How to convert a PDF to Word you can edit
  - How to turn photos into one PDF
- Guides can now include tables. A "Frequently asked questions" section is automatically shared with search engines and AI assistants as FAQ data, and each guide reports its word count.
- Guides can link to any of the 546 tools, not just the main ones, with a "Try it" box at the top and bottom.

## 3.41.1 (15 December 2026)

- Home page: Aggie's speech bubble is now easy to read in dark mode. It stays light with dark text in both themes.

## 3.41.0 (15 December 2026)

- Remove background: after the cut-out, the original photo slides away to reveal the result. A "Compare with the original" slider then lets you drag between before and after, with Before and After labels.
- Password, passphrase, PIN and UUID generators: new values tumble into place like a slot machine. What you copy is always the real value.
- Countdown timer, Pomodoro timer and stopwatch: a big ring around the clock that empties as time runs. It's coral while running and blue during Pomodoro breaks, and it breathes gently while it counts.
- All of this stops when "Stop animations" is on or your device asks for reduced motion.

## 3.40.0 (15 December 2026)

- Share bar on every tool and every blog post: WhatsApp, Facebook, X, LinkedIn, Telegram, Reddit, Pinterest, Threads, Bluesky and email, plus Copy link. On phones there's also a button for the phone's own share sheet.
- The buttons are plain links to each network's share page. No social media scripts are loaded, so nothing tracks you until you choose to share. Brand icons from Simple Icons (CC0).

## 3.39.0 (15 December 2026)

- Liquid menu: on computers, a glass drop slides to whichever menu link you point at. Its front edge moves first and the back catches up, so it stretches like liquid, with a light that follows your mouse and a faint rainbow rim. It returns to the page you're on when you move away, and follows the keyboard too.
- New look for every tool page, all 546 of them: the category icon beside the title, glass "Runs on your device" chips, a softly animated drop area, a shimmering progress bar, results that slide in, highlighted first result, and questions that open smoothly.
- Aggie's tip under each tool, with a useful tip and links to the next tools people usually need (for example, Compress PDF → Sign the PDF).
- Related tools use the new card design.

## 3.38.0 (15 December 2026)

- Liquid glass look. The header, buttons, search boxes, category chips and the phone tab bar are now frosted glass. A soft light follows your mouse across a button, a thin rainbow rim catches the light at the edge, and buttons squish and spring back when pressed.
- On phones, the bottom tab bar floats as a glass dock and the menu opens as a glass panel.
- Only small surfaces use the glass blur, so pages scroll smoothly. If your device asks for reduced transparency, or High contrast is on, everything goes back to plain solid colours.

## 3.37.1 (15 December 2026)

- New All tools page design: a large "Every tool, one place." heading, a bigger search box (press / to jump to it), coloured category chips with counts, and new tool cards with a coloured icon that tilts and an "Open →" hint on hover.
- Switch between grid and list view. Your choice is remembered in this browser.
- Cards rise in as you scroll. Category pages get a matching heading with the category icon and a link back to all tools.
- About page: credit for the Instrument Serif font (SIL Open Font License).

## 3.37.0 (15 December 2026)

- New home page design. The top now says "546 free tools. Nothing uploaded." with a large search box that types example tool names, and a grid of live cards beside it.
- Meet Aggie, the Agints mascot. Aggie's eyes follow your mouse, it smiles when you come close, and its speech bubble shares tips. Drop a file on Aggie (or press it) to see the right tools for that file, as the old "Drop anything" box did.
- The tool cards move: the PDF squeezes while its size counts down, the background wipes away, the Beam code rolls into place and the loan bars grow.
- Your tools, Recent and the games link now sit in one row under the top section.
- Every new line is translated into all 9 languages. Movement stops when "Stop animations" is on or your device asks for reduced motion.

## 3.36.3 (12 December 2026)

- New share image for link previews (LinkedIn, Facebook, X, WhatsApp): "546 free tools. Your files never leave your device." It replaces the old image, which still read "Small agents for the annoying parts of everyday life".

## 3.36.2 (12 December 2026)

- Pages now answer HEAD requests the same way as normal page loads. Before, they returned "not found", so LinkedIn, Slack and other apps couldn't show a preview card for agints.tech links.

## 3.36.1 (12 December 2026)

- **Beam:** when receiving big files, the progress bar, speed and time left now move again. Since 3.35.9 they stayed at zero, so the transfer looked frozen even though it was working.
- Beam asks the browser to keep its received files, so it has more storage to save large files.

## 3.36.0 (12 December 2026)

- Beam codes are now 6 numbers with no hyphen, for example 368839, instead of ABCD-2345. The phone shows a number pad, and Beam connects as soon as the 6th number is typed. Codes still expire after 15 minutes, only one device can join each code, and random guessing is slowed down.

## 3.35.9 (12 December 2026)

- **Beam on iPhone:** big files (over 32 MB) are now written straight to the phone's storage as they arrive, instead of being held in memory. Before, a 1.8 GB file filled the memory and iOS reloaded the page, so nothing was saved. Tested with a 300 MB file: the received bytes are identical to the original.
- On phones, received photos and videos get a "Save to Photos" button. Other files get "Share".
- Beam warns if the device may not have enough free space, and shows a clear message if saving fails.

## 3.35.8 (8 December 2026)

- Voice recorder: while recording, a live sound meter shows rainbow frequency bars, a white sound-wave line, and a blinking red dot with the time. It stops when you press Stop. It never plays your voice back through the speakers, so there is no squeal.

## 3.35.7 (8 December 2026)

Results of testing all 546 tools on desktop, tablet and phone:
- **Fixed:** OCR "Copy text" crashed after copying, so the "Copied" label never appeared.
- **Fixed:** in tools that show a list of results you can click to copy, such as fancy text styles, the "copied" highlight failed.
- Tools now say "Nothing found." when there is input but no result, instead of showing an empty box.
- vCard to CSV fills in first and last name from the full name when the card has no separate name field.
- Redact PDF says "1 page" or "2 pages" instead of "page(s)".

## 3.35.6 (8 December 2026)

- Background remover: the photo now appears straight away. The status reads "Loading the cut-out engine (first time only)", then "Starting", then "Cutting out", instead of a bare "Working…".
- The engine starts downloading as soon as the page opens.
- If the graphics chip does not start the engine within 15 seconds, it switches to the processor. A clear message appears if loading takes too long, instead of waiting forever.
- The same fallback is added to Passport photo.

## 3.35.5 (8 December 2026)

- In dark mode, text fields, dropdowns and text boxes are now easier to see. They are darker than the card behind them, have a brighter border that gets lighter on hover, and their placeholder text is lighter. This applies across the whole site.

## 3.35.4 (8 December 2026)

- On desktop, the login, sign-up and password reset forms are now a centred card about 480px wide instead of stretching across the whole screen. The button is full width, with the "Forgot your password?" link centred under it.
- Fields the browser fills in from saved details keep the site's own colours, in light and dark mode. Previously they turned grey-blue with white text.

## 3.35.3 (8 December 2026)

- The All tab in the home tool list has a "Load more tools" button. Each click adds about 12 tools from a mix of categories and fills out the last row, until about 130 extra tools are showing.
- A "See all 546 tools" button opens the full tools page. Inside a category it becomes "See every tool in this category" and opens that category's page.
- Both buttons hide while you search.

## 3.35.2 (8 December 2026)

- Removed the category tiles added under the home tool list. They repeated "Browse by job" just above them.
- The "See all" cards now show the same counts as the category pages.

## 3.35.1 (8 December 2026)

- The home page tool list covers the whole catalogue: 546 tools in 13 categories (Text, Calculators & utilities, Privacy & security, Developer, Data, Images, PDF, Design, Business, Social media, Audio & video, Files, Accessibility), each with its count. The old list had only 4 categories.
- Picking a category shows its main tools, its most useful kit tools, and a "See all" card.
- Search matches the tools shown on the page and adds a link that searches all 546.
- New "Browse all tools by category" tiles link to each category page.

## 3.35.0 (7 December 2026)

- **Realistic look.** The Physics sandbox, Box pusher, Unblock and Dash runner now use real photographed light (HDR studio and sky) and scanned textures for wood, concrete, brick, asphalt, rocky trail and grass. They also use real scanned models: footballs, baseballs, rubber ducks, a wooden crate and cardboard boxes. All of these come from Poly Haven (CC0) and are served from this site.
- **Lighting effects** on full quality: ambient occlusion (soft contact shadows), sharper shadows, glossy car paint, chrome, and glass that bends light.
- **Realistic photo** in the Physics sandbox renders the current moment with true light bouncing (path tracing), and you can save it.
- New in the Physics sandbox: rubber ducks, and rounded dice with real pips.
- Box pusher's player is now a rubber duck, and the boxes are cardboard. Dash runner runs a duck along a stone path through a meadow.
- On slow devices, the cube button (simple graphics) still gives the lighter version.

## 3.34.0 (7 December 2026)

- **8 games are now 3D**: Brick breaker, Dash runner, Star defender, Snake quest, Stacker, Maze chase, Box pusher and Unblock. Each game keeps its levels and controls.
- **Lighting**: realistic reflections, soft shadows and glow on full quality.
- **Simple graphics button** (cube icon) for older phones. If a device runs slowly, games switch to simple graphics on their own.
- **Lab physics sandbox in 3D** with a real rigid-body engine (cannon-es). You can drop balls, metal balls, wooden crates and dice, build ramps, grab and throw things, roll dice, and tilt gravity.
- **New Lab experiment: 3D fractal.** The Mandelbulb is ray-marched live, with orbit, zoom, shapes, colours and morphing.
- **Puzzle boards** get raised tiles and depth.
- three.js r171 and cannon-es 0.20 are served from this site with no CDN, and are credited on the About page.

## 3.33.0 (7 December 2026)

- New Lab: a page of experiments, each with its own page, controls for mouse, keyboard and touch, light and dark mode, and full screen (with a fallback for iPhone).
  - X-ray camera, now with a film-negative look, grain, a side marker and anatomical bones (skull, spine, ribs, pelvis, long bones with joints, hands); heat and night vision kept.
  - Air drawing with your fingertip (hand tracking), with glow, solid and rainbow brushes.
  - Background swap: blur, colour, gradient or your own photo behind you.
  - Time warp (slit scan), down or across.
  - Voice changer: robot, chipmunk, giant, cave, alien and radio, with live picture of your voice and recording to a clip.
  - Physics sandbox, Fractal explorer (WebGL) and Sand and water.
- Hand and face tracking models are served from this site and load only when an experiment needs them. Everything runs on the device.
- Translated into all 8 languages; Lab pages added to the sitemap.

## 3.32.1 (7 December 2026)

- Games: "Next level", "Try again" and "Play again" now close the message and start right away (the message stayed on screen before).
- Games: level menus have a Back button and close with Esc; on phones they open as a full-screen panel so every level is easy to tap.
- Every game was tested end to end at phone and desktop sizes: winning, losing, next level, try again, level menu, restart, pause, back.

## 3.32.0 (7 December 2026)

- New Games page with 15 games and hundreds of levels, replacing the old daily puzzles and classics:
  - Arcade: Brick breaker (50 levels, power-ups), Star defender (30 waves, a boss every fifth wave), Dash runner (20 levels, double jump and slide).
  - Puzzle: Box pusher (60 levels, every one solvable), Unblock (40 levels, shortest solution shown), Pipe flow (50 levels), Gem swap (40 levels with goals, line gems and bombs).
  - Classics: Stacker (falling blocks with hold and ghost piece), Snake quest (20 maze levels), Minesweeper (15 levels plus classic sizes), Maze chase (20 levels).
  - Word & brain: Word search (12 themes, 36 levels), Sudoku (4 difficulties × 20 puzzles, notes, hints), Pixel logic (30 pictures), Echo (memory with 4 or 6 pads).
- Every game works with a keyboard, a mouse and a touch screen, with pause, sound on/off, full screen, a level menu, stars and saved progress on the device.
- Translated into all 8 site languages. The accessibility button hides while a game is open.
- Page translation now also covers button titles and labels set as attributes when building the language files.

## 3.31.3 (7 December 2026)

- Phones and tablets: the language picker and the dark/light switch sit in the header, and the accessibility button floats in the bottom corner. The menu no longer repeats them.

## 3.31.2 (7 December 2026)

- Phone menu: one tidy column that scrolls, instead of breaking into two columns with the language buttons pushed off the edge.
- "Live demo" button: dark text on yellow in dark mode too (it was white and hard to read).
- Form fields in light mode: a soft tinted background and a clearer border, so boxes stand out on white cards; a coral glow when a field is selected.

## 3.31.1 (6 December 2026)

- Google data on phones: full labels above each bar, and top searches shown as cards instead of a wide table.

## 3.31.0 (6 December 2026)

- Admin → Google data: live visitors from Google Analytics (people on the site now, per-minute chart, pages, countries and devices, refreshed every 30 seconds), Analytics reports for 7, 28 or 90 days (users, sessions, page views, engagement, top pages, channels, sources, countries, devices, languages, events) and Google Search results from Search Console (clicks, impressions, click rate, position, top searches, pages, countries).
- The dashboard shows "N on the site now" from Google Analytics.
- Settings → Google data: property ID, Search Console property and a read-only service account key, with step-by-step setup and a connection test. No Google library: tokens are signed on the server and cached.

## 3.30.0 (6 December 2026)

- New admin design. On computers: a dark sidebar with icons, grouped sections (Overview, People, Manage, Shortcuts), your name and avatar, a dark or light mode switch and log out. One click collapses it to an icon bar, and the choice is remembered.
- On phones and tablets: a top bar with a menu button that slides the full menu in from the side, plus a floating bottom bar with Home, Analytics, Users, Blog and More.

## 3.29.2 (6 December 2026)

- Admin menu: stays a dark sidebar in both light and dark mode (it turned light in dark mode). On phones the menu now wraps into rows, so every link is visible without sideways scrolling.

## 3.29.1 (5 December 2026)

- Contrast fixes in light and dark mode: the sign-PDF toolbar in dark mode, the highlighted sentence in Read aloud, the page number on PDF pages, category colours and the orange headline accent on the home page, shade and colour-name labels in the colour tools, and the image placeholder in the link preview mockup.

## 3.29.0 (5 December 2026)

- 37 more tools, translated into the 8 site languages (546 tools in all).
- Text: reverse word order, word shuffler, syllable counter, find and replace many at once, remove words, Pig Latin, glitch text, leet speak, sort words and keyword combiner.
- Developer: cron builder, ULID generator, security headers checker, semver sorter, IP address converter, Base58, CRC32 checksum, lines of code counter, XML minifier and query string builder.
- Calculators: final exam grade, attendance, gold jewellery price (gram, vori, ana, roti), retirement savings, debt payoff, weighted average, recipe scaler, heart rate zones, hex/binary/octal calculator and screen size and PPI.
- Social: emoji letters, link preview mockup, email signature generator, mailto links, SMS and call links, username rules checker and WhatsApp text formatter.

## 3.28.0 (5 December 2026)

- 32 more image and PDF tools, translated into the 8 site languages (509 tools in all).
- Images: drop shadow, vignette, duotone, tint and colorize, vintage, replace colour, posterize, black and white (1-bit with dithering), photo to sketch, emboss and edges, drawing grid, pattern maker, enlarge, histogram, average colour, photo collage, before-and-after slider, batch resize and convert (ZIP), compress to a set size, and photo frames.
- PDF: odd or even pages, duplicate pages, insert one PDF into another, add margins, booklet maker, remove blank pages, PDF to one long image, add a logo or image, header and footer with page numbers, page counter for many files, compare text between two PDFs, and text to PDF in any language.
- Tool scripts now load their helper files with the current version, so an old cached copy is never mixed with a new one.

## 3.27.1 (4 December 2026)

- Sites that had the old free limit of 10 a day saved in their settings move to 50 a day once, automatically. A different number set in Admin → Settings is left alone.

## 3.27.0 (4 December 2026)

- Plans: Free, Pro and Business all list every tool (now 477). The free plan gives 50 tasks a day (was 10 by default).
- 40 more tools, translated into the 8 site languages.
- Calculators: online calculator (safe sum parser with %, powers, roots, trigonometry), mortgage, SIP, calories (BMR/TDEE), body fat, ovulation, sleep cycles, timesheet hours, speed-distance-time, electricity cost, Ohm's law, quadratic equations, area, volume, right triangles, permutations and combinations, paint, Hijri and Bangla (Bangabda) date converters, decimal hours, logarithms, stopwatch, countdown and Pomodoro timers.
- Data: CSV and JSON to real Excel .xlsx files, Excel to CSV and JSON, CSV to XML and YAML, XML to CSV, CSV filter, splitter, merger and validator, HTML table to CSV, JSON viewer and path query, CSV to vCard contacts and back.

## 3.26.1 (4 December 2026)

- The "Install app" button moved from the top menu to the footer, as a card that explains what installing does. On phones the button runs the full width.

## 3.26.0 (4 December 2026)

- 46 more text and developer tools, translated into the 8 site languages.
- Text: remove line breaks, text wrapper, remove punctuation, accents, numbers or non-ASCII characters, invisible character remover, comma-separated to list and back, filter lines, column extractor, NATO phonetic alphabet, text to braille, anagram and palindrome checkers, readability checker, keyword density, tabs to spaces, text to HTML, random line picker, bullet and numbered lists, character frequency, sentence splitter and a number script converter (0-9, Bangla, Hindi, Arabic, Persian).
- Developer: YAML to JSON, JSON diff, JSON to Go, PHP and Python, JSON Schema generator, Base32, Punycode, Unicode escapes, quoted-printable, Luhn, IBAN and ISBN checkers, robots.txt (with an option to block AI training crawlers), .htaccess redirects, XML sitemap, .gitignore, curl to fetch or Python, MIME type lookup, keyboard event viewer, HTML to JSX and a mock data generator.

## 3.25.0 (4 December 2026)

- 19 new audio and video tools, translated into the 8 site languages: audio trimmer (with fades), audio converter (to WAV, any sample rate, mono), volume changer and normaliser, speed changer, reverse audio, merge audio files, remove silence from the ends, stereo to mono (or left/right/swap), audio info (peak, loudness, bitrate), waveform image, tone generator, white/pink/brown noise generator, voice recorder, screen recorder (with optional microphone), webcam recorder, video screenshot, video contact sheet, extract audio from video and video info.
- The site now lets its own pages use the microphone and screen sharing (needed for the recorders). Other sites still cannot.

## 3.24.0 (4 December 2026)

- 20 new file tools, translated into the 8 site languages: create ZIP (compressed), unzip, ZIP viewer, gzip and un-gzip, split a file and join the parts, bulk file renamer (numbers, find and replace, case, spaces; downloads as a ZIP), file type checker (reads the real type from the contents and warns when the extension is wrong), file info with SHA-256, hex viewer, compare two files, duplicate file finder, file list maker (CSV, text, Markdown), merge text files, text encoding converter (fixes garbled text, saves as UTF-8), line ending converter, Base64 to file, Word (.docx) to text and download time calculator.

## 3.23.0 (4 December 2026)

- 21 new social media tools, translated into the 8 site languages: post length checker (X, Bluesky, Threads, Instagram, LinkedIn, TikTok, YouTube and more), thread splitter, Instagram line breaks, hashtag maker, hashtag counter, emoji remover, YouTube chapters checker, YouTube tag counter, YouTube embed code, YouTube timestamp link, YouTube thumbnail links, WhatsApp and Telegram link generators, share link generator, UTM link builder, Open Graph tag generator, social media image sizes, resize image for social media (13 ready sizes, crop or fit), engagement rate, follower growth and YouTube earnings estimator.
- Long links in copyable result lists now wrap instead of running off the screen.

## 3.22.0 (4 December 2026)

- 24 new business tools, translated into the 8 site languages: profit margin, markup, break-even, ROI, CAGR, freelance hourly rate, overtime pay, pay rise, commission, meeting cost, unit price comparison, inflation, depreciation (straight line and reducing balance), loan repayment schedule (with CSV download), recurring deposit (DPS), fixed deposit, zakat, cash runway, customer lifetime value, conversion rate, CPM/CPC/CTR, A/B test significance, NPS and late payment interest.

## 3.21.1 (4 December 2026)

- Beam: either device can show a QR code and the other scans it. "Scan or type a code" opens the camera and connects as soon as it reads the code (Chrome on Android and other browsers that can read QR codes). Elsewhere, the phone's own camera app works: the link now connects straight away.
- Beam: new "Photos & videos" and "Other files" buttons. The photo picker now shows videos too, picked files are added reliably on phones that only report the pick late, and you get a clear message if the devices are not connected yet.

## 3.21.0 (4 December 2026)

- 23 new design tools, translated into the 8 site languages: colour converter (HEX, RGB, HSL, HSV, CMYK, names), HEX to RGB, RGB to HEX, colour picker, WCAG contrast checker, tints and shades (50 to 950), palette generator (complementary, analogous, triadic, split, square, monochrome), random colours, colour mixer, colour name finder, colour blindness simulator, CSS gradient, box shadow, text shadow, border radius, frosted glass and filter generators, fluid font size (clamp), PX to REM, type scale, golden ratio, SVG optimizer and SVG to CSS background.
- Tool results built from several words (like "AA · normal text") are now translated too, and tools refresh once the translations have loaded.

## 3.20.0 (4 December 2026)

- 21 new PDF tools, all working on the device and translated into the 8 site languages: merge, split (single pages, parts or your own ranges, as a ZIP), extract pages, delete pages, rotate, reverse the page order, combine front and back scans, add blank pages, crop margins, resize to A4/Letter/Legal/A5/A3, 2 or 4 pages per sheet, flatten a form, black and white, header or footer text, PDF info and page count, edit title and author, remove metadata, PDF to text, PDF to PNG, PDF word count and search inside a PDF.
- Shortcuts: /tools/png-to-pdf and /tools/images-to-pdf open JPG to PDF; /tools/add-page-numbers and /tools/watermark-pdf open Page numbers & watermark.
- File tools accept several files at once where it makes sense (Merge PDF).

## 3.19.0 (4 December 2026)

- New home page, built from the mobile redesign and adapted for desktop: "Drop anything" (drop, choose or paste a file and get the right tools, then it opens in the tool you pick without being uploaded), your starred tools, recently used tools, browse by job with live counts, most used tools and today's puzzles.
- Phones get a bottom bar: Home, Tools, Search, Games and Account. The header shows "Nothing uploaded"; language and dark mode moved into the menu.
- A search sheet on every page (the search button, the bottom bar or the / key) with category filters, your tools and recent searches.
- Every tool page has a star (keep it on the home page) and a share button.
- Lab no longer has a Games tab; games live on /games, and old /lab#games links go there.
- Tool search on other languages now shows translated tool names.

## 3.18.0 (4 December 2026)

- 36 new image tools, all working on the device and translated into the 8 site languages: PNG, JPG, WebP, SVG, GIF and BMP converters; a favicon generator (favicon.ico plus app icons, as a ZIP); crop to a shape, rotate, flip, make square (blurred or coloured background), borders, rounded corners and circle crop; text, watermarks and memes; black and white, sepia, invert, brightness/contrast/saturation, blur, pixelate and sharpen; removing a plain background and filling transparency; image info, a colour picker, a colour palette, ASCII art, splitting into a grid (ZIP) and changing the DPI of a JPG or PNG without touching the pixels; a placeholder image maker.
- Pictures can be dropped onto a tool or pasted from the clipboard.
- The Google Analytics question is now a simple cookie notice with an Accept button. Visitors who said no before are still not tracked.
- The header switches to the menu button below 1100 px wide, so longer languages no longer wrap onto two lines.

## 3.17.0 (4 December 2026)

- 129 new tools in the library, all running in the browser and translated into the 8 site languages:
  - Calculators & utilities (56): percentages, discounts, tips, VAT, salary, loans, compound interest, savings goals, fuel cost, age, days between dates, working days, countdowns, week numbers, time zones, BMI, 13 unit converters (including katha and bigha), averages, fractions, primes, number to words (with lakh and crore), Roman numerals, Morse code, random numbers, dice, coin flips and a name picker.
  - Privacy & security (21): password, passphrase, PIN, token and UUID generators, a password strength checker, MD5/SHA hashes, HMAC, file checksums, 2FA (TOTP) codes, file encryption and decryption with a password (AES-256-GCM), an email address protector and classic ciphers.
  - Developer (35): JSON, XML, HTML, CSS and SQL formatters and minifiers, JSON to YAML/XML/TypeScript, XML to JSON, Base64, URL and HTML entity encoding, string escaping, a JWT decoder, Unix timestamps, number bases, binary and hex, a regex tester, a cron explainer, chmod, an IPv4 subnet calculator, a user agent parser and HTTP status codes.
  - Data (17): CSV to JSON, SQL, Markdown and HTML, JSON to CSV, a CSV viewer and summary, column picking, sorting, de-duplication, transposing, separator changes, JSON flattening, list joining and splitting, and comparing two lists.
- The tool engine now supports forms (numbers, dates, times, time zones and files), two-list input, file downloads and live-updating results.

## 3.16.0 (4 December 2026)

- The whole site now switches language, not just the tool library: home, pricing, about, privacy, terms, refund, accessibility, games, lab, the browser extension page, sign-in pages and all 30 main tools, including messages shown while a tool runs. Available in Español, Français, Deutsch, हिन्दी, বাংলা, العربية, 中文 and 日本語.
- Every page has its own address in each language (for example /es/pricing), linked with hreflang for search engines.
- The guides and the changelog stay in English for now and say so.
- Currency names in the invoice maker follow the page language.
- Fixed: the skip link could cause sideways scrolling in right-to-left languages.

## 3.15.0 (4 December 2026)

- New tool library at /tools: 68 text tools (counters, case converters, cleaners, extractors, fancy text, Markdown, compare, redact, encrypt) built on one shared engine. More categories follow in batches.
- Search across every tool, categories, favourites (★) and recently used tools, kept in your browser only.
- The tool library is available in 9 languages: English, Español, Français, Deutsch, हिन्दी, বাংলা, العربية (right to left), 中文 and 日本語, with a language menu in the header, hreflang links and a translated sitemap.
- The small tools are unlimited for everyone and do not count toward the daily free tasks.
- Database v14 (longer tool names in usage stats).

## 3.14.1 (4 December 2026)

- Fixed: the /changelog page was blocked by a security rule meant for the CHANGELOG.md file.
- Cut-out and face models (.tflite) and word lists are cached for 30 days.

## 3.14.0 (4 December 2026)

- Invite friends: every free account has an invite link on its account page. When a friend signs up with it and confirms their email, both get 5 extra free tasks every day (up to 10 friends count). The bonus is set in Admin → Settings → General. Database v13.
- Public changelog page (/changelog), linked in the footer as "What's new".

## 3.13.0 (4 December 2026)

- Accessibility button in the top bar (Alt+A): text size up to 140%, high contrast, underlined links, readable font with WCAG 1.4.12 spacing, stop animations, big focus outline and a reading guide. Saved on the device and applied before the page draws.
- Keyboard: "Skip to content" moves focus into the page; dialogs trap focus and close with Esc; shortcuts (/ search tools, ? shortcut list, Alt+T dark/light, g then h/t/g/p/a to jump). Zip (arrow keys, Backspace), Block drop (Enter to pick a piece, arrows to move, Enter to place) and the background remover (arrows move the point, Enter cuts out) now work without a mouse.
- Tool search box on the home page, announced to screen readers.
- Automated axe-core check of every page and tool in dark and light mode now passes WCAG 2.2 AA rules (fixed colour contrast, missing labels, nested links in drop zones).
- Accessibility statement page (/accessibility).

## 3.12.0 (4 December 2026)

- Dark mode, on by default, with a sun/moon switch in the top bar (and the admin sidebar). The choice is remembered on the device and applied before the page draws, so there is no flash. Every page, tool, game, account and admin screen has dark colours; documents you will print or send (PDF pages, CV, invoice, signature pads, passport photo) stay white. Embedded tools on other websites stay light.

## 3.11.0 (4 December 2026)

- Browser extension for Chrome, Edge, Brave and Opera (/extension, download at /downloads/agints-extension.zip). Right-click an image (remove background, compress, convert, resize, passport photo, OCR, to PDF, strip location data, Beam), a PDF link or open PDF (compress, sign, to Word or JPG, organize, password, hidden data, Beam), a page (QR code) or selected text (read aloud, QR code). The toolbar popup searches all tools. Files go from the page into the Agints tab inside the browser; the extension asks per site before reading files from it, and has no tracking. Source in /extension.
- Any tool can now receive a file or text from the extension (it lands in the tool's own file picker or text box).

## 3.10.2 (4 December 2026)

- Google Analytics 4 property for agints.tech (G-Q71LXWR4Y3) built in. It loads only on public pages and only after a visitor allows it (cookie banner). Can be changed or turned off in Admin → Settings → Analytics.

## 3.10.1 (4 December 2026)

- Google Search Console verification tag for agints.tech built in (can still be changed in Admin → Settings → Analytics).

## 3.10.0 (4 December 2026)

- New tool: Remove background. People are cut out automatically (MediaPipe selfie segmenter); tap any other object to keep it (MediaPipe Magic Touch). Transparent PNG, white or any colour, adjustable edge softness.
- New tool: Passport & visa photo. Finds the face, crops to official sizes (US, UK/EU/Schengen, Australia, Canada, India, China, Bangladesh, generic 35 × 45 mm), can whiten the background, shows head guide lines, and saves a single photo plus a 4×6 in print sheet.
- New tool: Image converter. WebP, PNG, AVIF, GIF, BMP, SVG or ICO to JPG, PNG or WebP, in batches, with optional resizing.
- Admin → Settings → Analytics: Google Search Console verification code (adds the meta tag to every page).
- Tools listen for files handed over by the upcoming browser extension.

## 3.9.0 (4 December 2026)

- New Games page (/games, in the top menu and footer) with 10 games. Four daily puzzles, the same for everyone each day, with streaks and a "Share result" button: Five (guess the 5-letter word), Crowns (one crown per row, column and colour, never touching; boards are checked to have exactly one solution), Zip (one line through every square, numbers in order) and Sun & Moon (balance suns and moons). Each also has a Practice mode. New classics: Block drop (drag blocks, clear rows and columns) and Colour sort (levels, undo, every level checked solvable). 2048, Snake, Memory match and Tic-tac-toe moved here from the Lab.
- Games work offline once visited, run entirely in the browser, and keep scores and streaks on the device.
- Refund policy page (/refund), linked from the footer, pricing and terms.

## 3.8.1 (4 December 2026)

- Log out is easier to find: in the top bar (and phone menu) when signed in, at the bottom of the account sidebar, and in the admin sidebar.

## 3.8.0 (4 December 2026)

- Email can be sent through your mailbox with a login (SMTP, SSL on 465 or STARTTLS on 587), set in Admin → Settings → Email. Fixes hosts that refuse PHP's built-in mail with "Relaying not permitted".
- "Send test email" button, and the last sending error is shown in Admin. A failed email is now reported as failed instead of silently looking sent.

## 3.7.2 (4 December 2026)

- "End my plan now" (after a refund made in Polar) no longer says a refund is on its way.
- Live refund test passed: $0.50 paid, refunded in Polar, plan ended from the account page, subscription ended in Polar.

## 3.7.1 (4 December 2026)

- The service worker (/sw.js) is always checked for updates instead of being cached for a day.

## 3.7.0 (4 December 2026)

- Email confirmation is required before buying a plan. Pressing Upgrade with an unconfirmed address sends a fresh confirmation link and explains what to do.
- Two-step sign-in with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password and others): set up under Account → Security with a QR code, 10 one-time recovery codes, codes can't be reused, 6 tries per 15 minutes, email alerts when it is turned on or off or a recovery code is used. Password reset still asks for the code. Turning it off needs the password and a code. Admins can turn it off for a user who lost their phone. Database v12.
- Caching: public pages for signed-out visitors may be cached by the browser for 5 minutes; account, admin, checkout, login, signup, password reset, webhook, API, team, embed and demo addresses, form posts and every signed-in page are sent as no-store. Pages no longer start a session (cookie) just to check for a message.
- Admin → Settings → Speed and cache: browser cache time for public pages, optional LiteSpeed server cache (signed-out visitors only), and a "Clear all caches" button that refreshes scripts, styles, the installed app and the LiteSpeed cache.
- .htaccess hardening: only index.php can run PHP; blocks TRACE/TRACK and similar methods, common path and script-injection probes, hidden files, source folders and backup/config file types; nosniff and HSTS on static files; Brotli or gzip compression for text, JSON, SVG and engine files; versioned scripts and styles cached for a year, images, fonts and engine files for 30 days.

## 3.6.0 (4 December 2026)

- Self-serve refunds: for 24 hours after a payment, the account page shows "Refund my payment". One tick and one click refund the payment in full through Polar and end the plan straight away. The window is set in Admin → Settings → Payments (0 turns it off).
- If a payment was refunded in Polar but the plan is still running, the account page offers "End my plan now".
- Refunds are made in the amount before tax, as Polar expects (database v11 stores it).
- Polar access token now needs refunds:write and subscriptions:write (README updated).

## 3.5.0 (4 December 2026)

- Refund policy: full refund within 24 hours of a payment, shown on the pricing page and in the terms.
- Refunds from Polar (`order.refunded` webhook) are recorded in Admin as negative amounts, so "Paid, 30 days" and the daily revenue chart are net of refunds. Partial refunds are counted once.
- A full refund ends the subscription straight away (Polar revokes it and the account returns to Free). Can be turned off in Admin → Settings → Payments.
- Database v10: payments remember their Polar order.

## 3.4.2 (4 December 2026)

- Account page: a cancelled plan now reads "Cancelled · ends 4 Jan 2027" instead of "… · renews …".
- Live payment test passed on agints.tech with a single-use 100% code: Upgrade → Polar checkout → back to the account page as Pro (webhook events subscription.created/active/updated and order.paid recorded and linked to the user); Billing and invoices opens the Polar customer portal; cancelling there turns the account to "Cancelled" through the webhook.

## 3.4.1 (4 December 2026)

- **Fix: Upgrade and Billing buttons did nothing in Chrome.** The security policy only allowed forms to lead to agints.tech, and Chrome also applies that rule to the redirect to Polar's checkout and customer portal, so it silently stopped the payment step. Polar's addresses (`https://polar.sh`, `https://*.polar.sh`) are now allowed for form redirects. Found during the first live checkout test.

## 3.4.0 (4 December 2026)

- **Admin → Settings** (`/admin/settings`): change the site without editing `config.php`. Saved values override `config.php`; "Reset" goes back to it. The database login, admin key and base URL stay file-only.
  - **General:** free limits (per device and per network), team seats, demo on/off and limit, sender email, admin emails.
  - **Analytics:** Google Analytics 4 ID, with a consent banner (on by default, so it loads only after "Allow"); Plausible domain. The security policy allows the analytics hosts only when one is set, and never on admin, account, embed or API pages. The privacy page and homepage wording update themselves.
  - **Payments (Polar):** sandbox switch, access token and webhook secret (never shown back, only the last 4 characters), product IDs and shown prices. Tools: test the connection, load products from Polar into the fields, check webhooks, and **Create webhook**, which registers `https://…/webhooks/polar` for the subscription and order events and saves the secret automatically.
  - **Plans:** plan names, descriptions and feature lists.
  - **Beam:** STUN/TURN servers as JSON.
- **Admin → Blog** (`/admin/blog`): write new posts (Markdown), edit any post, schedule with a future date, save drafts, hide and show posts, undo edits on the original posts, delete posts written in admin. Stored in the database (v9 table `posts`), so deploys never overwrite them.
- Demo admin can view these pages but not save; secrets are hidden in the demo.

## 3.3.0 (4 December 2026)

- **Agints Lab** (`/lab`, in the menu and on the homepage): camera effects and games, all on the device.
  - **X-ray camera:** an instant X-ray film look (edges glow like bone on a blue-black background, scanner bar), with a skeleton that follows the body. The skeleton uses MediaPipe Pose (Apache-2.0, `assets/vendor/mediapipe`, about 9.5 MB compressed). It downloads quietly in the background after "Start camera" and fades in when ready; with Data saver or a 2G connection it waits for a "Show bones" tap instead. Clearly labelled "for fun, not a medical image".
  - **Heat vision, night vision, ASCII camera**, front/back camera switch, and photo snapshots saved straight to the device.
  - **Games:** 2048, Snake, Memory match and Tic-tac-toe. Swipe, tap or keyboard; best scores kept on the device.
- Big engine files are compressed on the way out (mod_deflate) and cached for a week.

## 3.2.2 (4 December 2026)

- Removed the Video compressor tool, its Mediabunny library and the "compress a video for email" guide (now 19 guides). `/video-compressor` and the guide's address redirect to the homepage. Beam still sends videos of any size.

## 3.2.1 (4 December 2026)

- **Beam: live speed.** Both devices show the speed (MB/s or GB/s, plus Mbps), amount done, total and time left, then the total time and average speed.
- **Beam: faster transfers.** Files are read as a stream and sent in the largest pieces the other browser accepts (256 KB in Chrome instead of 64 KB), with a bigger send queue that stays under Chrome's 16 MB limit. Measured with 300 MB between two browsers on one computer: 13 s (23 MB/s) before, 10 s (30 MB/s) after, file checked intact.
- **Beam: connection type** shown once connected: same network (fastest), directly over the internet, or through a relay server.

## 3.2.0 (3 December 2026)

- Removed the on-device AI tools (Private translator, Transcribe audio & video, Ask your PDF), the Admin → AI models page and the AI library. The models ran in visitors' browsers and needed a 77–115 MB download first, which was too slow; shared cPanel hosting can't run them on the server instead. They remain in git history (3.0.0) for a future server that can run them.
- `/translate`, `/transcribe` and `/ask-pdf` redirect to the homepage. If any models were installed, delete the `assets/models` folder in cPanel File Manager.
- Microphone permission turned off again (no tool uses it).

## 3.1.0 (3 December 2026)

- **Fill PDF forms:** fill any fillable PDF like a web form (text, checkboxes, dropdowns, radio buttons), optionally lock the answers. "Fill from my profile" matches fields such as first name, surname, email, phone, address, city and postcode; the profile is kept only in the browser (localStorage), never on the server.
- **Business: custom branding** for embedded tools: button colour (text colour picked automatically for contrast), company name under the tool, option to hide "Powered by Agints".
- **Business: embed analytics:** opens, finished tasks and the websites using your embeds, per tool and per day for 30 days (database v8 table `embed_stats`, counts only).
- **Business: team seats:** invite up to 5 people (config `business_seats`) by email; once they accept with that email they get unlimited use while the owner's Business plan is active. Owners can remove members; members can leave. (Table `team_members`.)
- **WordPress plugin** (`/downloads/agints-tools.zip`, built from the current tool list): settings page for the embed key, "Agints tool" block (no build step) and `[agints tool="…" height="…"]` shortcode.
- Fix: finished tasks inside embedded tools were not counted, because the tool name was read as `embed/…`.
- Embed code now allows the microphone (for Transcribe).

## 3.0.0 (3 December 2026)

- **On-device AI**, running in the browser with transformers.js 4.3 and ONNX Runtime Web (WebAssembly). Nothing transcribed, translated or asked is sent to a server.
  - **Transcribe audio & video:** Whisper base, about 100 languages, microphone recording, transcript with timestamps, .txt/.srt/.vtt.
  - **Private translator:** Chrome's built-in on-device translator when its language pack is already on the device; otherwise this site's Marian (opus-mt) models for English with Spanish, French, German, Hindi, Arabic and Chinese (through English for other pairs); otherwise Chrome's downloadable pack.
  - **Ask your PDF:** MiniLM search plus DistilBERT question answering. Answers are quoted from the document with the page number; weak matches say "no clear answer". Best in English.
- **Admin → AI models** (`/admin/ai`): installs models from Hugging Face into `assets/models` one file per request (so hosts don't time out), shows status, and removes them. Models are not in git (`.gitignore`); deploys don't delete them.
- `GET /api/models` lists installed models. Microphone allowed for this site only (Permissions-Policy). The service worker leaves model files to the AI library's own cache.
- Tested here: a 10-second speech clip transcribed in 6 s; English→Spanish medical instructions translated correctly; 5 questions on a 3-page lease answered correctly, including "no clear answer" for a topic not in it.

## 2.9.0 (3 December 2026)

- **Beam:** send files and text directly between two devices over an encrypted WebRTC data channel. Share an 8-character code, a link or a QR code; both screens show the same 4-digit safety number. Files go both ways, any type and number, with progress bars.
- The server only relays the connection offer and answer (`POST /api/beam`, database v7 table `beam_rooms`). A room works once, is deleted as soon as the devices connect, and expires after 15 minutes. Joining is rate-limited per network.
- STUN servers by default; add a TURN server in `beam_ice` (config) for networks that block direct connections.
- Tested in two separate browser sessions: connected in about 1.5 seconds, files checked byte-for-byte in both directions.

## 2.8.0 (3 December 2026)

- **Protect PDF:** 256-bit AES password, optional print/copy/edit restrictions, several PDFs at once. Uses QPDF compiled to WebAssembly (`assets/vendor/qpdf`, Apache-2.0 + ISC).
- **Unlock PDF:** removes the password from your own PDF only after QPDF confirms the typed password is the PDF's real open or permissions password. No guessing or cracking. Tested: wrong password refused, right password unlocks, author-restricted PDFs need the permissions password.
- **Batch mode (Pro):** free plans process up to 3 files at a time; Pro and Business any number, with a ZIP download. In Compress image, Resize image, HEIC to JPG, Protect PDF, Unlock PDF and Page numbers & watermark (which now takes several PDFs). This is checked in the browser, like the daily limit.

## 2.7.0 (3 December 2026)

- **New tools:** Document scanner (finds the page, straightens it, enhanced / black-and-white / greyscale looks, multi-page PDF or JPGs; keyboard-movable corners), Page numbers & watermark, Signature from a photo (see-through PNG, hands straight over to Sign PDF), Hidden data checker (PDF author/app/comments/attachments/scripts, photo GPS/phone/owner, Word/Excel/PowerPoint author, company, editing time, comments, tracked changes, hidden text and sheets; saves a clean copy).
- `zip.js` can now read ZIP files too (Office documents), using the browser's own decompressor.

## 2.6.0 (3 December 2026)

- **New tools:** PDF to Word (.docx with headings, bold, italics, lists and page breaks; scanned pages read with OCR or kept as pictures), PDF to JPG/PNG (page ranges, 96/150/300 DPI), JPG to PDF (reorder, A4/Letter/fit, margins), Compress image (quality or size limit such as "under 200 KB", JPG/WebP), Resize image (pixels, percentage, social-media presets, fit or crop).
- Shared `zip.js`: small in-browser ZIP writer for "Download all as ZIP" and for building Word files.
- Tested: Word output opens in LibreOffice and python-docx; complex tables and columns come out as plain paragraphs (stated on the page).

## 2.5.0 (3 December 2026)

- **Redesign** of the whole site: new header with an accessible mobile menu and skip link, animated homepage (hero animation, tool ticker, filterable tool grid, how-it-works, sensitive-paperwork section), new tool page shell with a live "free tasks left" badge, privacy panel and related tools.
- **Account area:** section navigation, today's task ring, last-7-days chart, plan card, plans with a Monthly/Yearly switch, security section.
- **Admin area:** dark sidebar layout, KPI cards with 30-day sparklines, 30-day chart.
- **Log out everywhere:** ends every other session of an account (database v6 adds `users.session_ver`).
- **Yearly plans:** Pro $44/year (one month free), Business $190/year (two months free). New config keys `polar_product_pro_yearly`, `polar_product_business_yearly`, `price_pro_yearly`, `price_business_yearly`. Estimated MRR counts yearly plans as 1/12.
- All motion respects "reduce motion"; content never stays hidden if JavaScript is off.

## 2.4.0 (3 December 2026)

- **Blog** with 20 guides (Markdown files in `core/blog/`, future-dated posts stay hidden until their date), RSS feed, reading time, table of contents, tool call-to-action and related guides.
- **SEO:** canonical URLs, Open Graph and Twitter cards, JSON-LD (Organization, WebSite, WebApplication, FAQPage, BlogPosting, BreadcrumbList), visible FAQ on every tool page, sitemap with lastmod and priorities.
- **AI search (GEO/LLM):** `/llms.txt` and `/llms-full.txt`, robots.txt that welcomes search and AI crawlers while keeping private areas out.
- **Free limit per network:** 30 tasks a day per network on top of 10 per device or account, using daily-salted IP hashes (no IP stored). IPv6 counted per /64.
- **Admin analytics:** daily page views, tasks, sign-ups and payments; top pages, referrers, countries (Cloudflare), devices, campaigns, crawlers, embeds. Counts only.
- **Blocking:** admins can block and unblock users with a reason; blocked users are logged out and can't log in.
- **Demo accounts** at `/demo`: shared Pro, Business (with a live embed preview) and read-only admin with customer emails masked; all changes disabled; 20 tasks a day per network.
- **Security:** HSTS, X-Frame-Options, COOP/CORP, stricter Permissions-Policy, no X-Powered-By; session idle timeout (2 h admins/demo, 30 days users); per-email login rate limit and constant-time login; CSRF token rotated on login. DB_VERSION 5.
- **Responsive:** every page checked at 320, 390, 820 and 1280 px with no horizontal overflow.

## 2.3.0 (3 December 2026)

- Free plan limited to 10 finished tasks a day (configurable). Guests are counted in their browser, signed-in users per account (`user_usage`, DB_VERSION 4). A dialog offers Pro at the limit; a toast warns when 3 or fewer are left. Saving several files from one tool within a minute counts once.
- Pro is now simply unlimited use. Business is unlimited plus embedding; embedded tools are unlimited for the customer's visitors.
- Removed the Pro brand kit and the support promises. Pricing, About, Privacy and Terms updated.

## 2.2.0 (3 December 2026)

- New tools: **Compress PDF** (target 500 KB to 5 MB, or keep-text mode), **Organize PDF pages** (reorder, rotate, delete, combine, extract, split), **Redact PDF** (draw or find-and-redact; redacted pages rebuilt so covered text is removed, then re-checked).
- Optional accounts: sign up, log in, email confirmation, password reset, profile, delete account. Login rate-limited by hashed IP.
- Plans: Free (every tool, unlimited), Pro (brand kit synced to the Invoice maker and QR codes, invoice numbering across devices), Business (embed tools on up to 5 of your websites with per-site `frame-ancestors`).
- Payments with Polar: checkout sessions, customer portal, signed webhooks (Standard Webhooks, both secret schemes) that set the plan.
- Admin area: users, plans, revenue, payment events, usage; manual plan and role changes, password reset emails.
- Privacy and terms updated for accounts and payments. DB_VERSION 3.

## 2.1.0 (3 December 2026)

- Public usage page `/stats`: anonymous counts of tool page opens and finished tasks (tool name only, no IPs or content). Homepage shows the total once it passes 100.
- About page: who it helps, how it will sustain itself, roadmap, and a "built with" section crediting every library and disclosing AI-assisted development.
- Privacy page updated to describe the finished-task count.

## 2.0.0 (3 December 2026)

Agints is now a set of private, browser-only everyday tools.

- Removed the server-side agents: scam checker, bill splitter, family reminders, warranty keeper, the Telegram bot, `/api/check`, cron and the browser extension. Migration v2 drops their tables.
- Database is now optional and only keeps anonymous daily page counts.
- Service worker is generated from the tool list.
- New tool: **Sign & fill a PDF**. Fill AcroForm fields, type text anywhere, draw a signature (optionally remembered on the device), add the date and ticks, flatten. Non-Latin text is placed as a sharp image so any language works.
- New tool: **CV & resume builder**. Live preview, two styles, five accents, A4 or Letter, real selectable-text PDF, autosave in the browser, JSON backup and restore, print fallback for non-Latin scripts.
- New tool: **Photo privacy cleaner**. Shows hidden GPS location, date, camera, serial and owner tags; re-saves without any metadata; drag to pixelate faces or plates; verifies the saved copy is clean.
- New tool: **Read aloud**. PDF or text, sentence highlighting, tap to jump, voice and speed, large text; flags online voices that send text to a provider.
- New tool: **Invoice & receipt maker**. Invoice, receipt or quote; logo; any currency (falls back to ISO codes in the PDF when a symbol can't be shown); tax, discount and part-payment in whole cents; business details and next number remembered on the device.
- New tool: **Video compressor** (replaces the planned voice-note transcriber, whose 40-150 MB model was too heavy for phones). Target size (10/25/50/100 MB) or quality mode, max resolution, mute; H.264 MP4 via WebCodecs; AAC sound copied unchanged.
- New tool: **HEIC to JPG**. Bulk convert to JPG or PNG with quality control; native decoding on Safari, libheif WebAssembly elsewhere (CSP-safe build, so no `unsafe-eval`). Location data is dropped.
- New tool: **Image to text (OCR)**. Images, screenshots (paste works) and scanned PDFs; 12 languages plus two mixed sets; language data downloads once on first use; confidence hint; copy or .txt.
- New tool: **QR codes that never expire**. Link, Wi-Fi, contact card, text, email, call/SMS/WhatsApp; UTF-8 for any language; colours with contrast warnings; logo with highest error correction; caption; PNG (2000 px) and SVG for print. Every type decoded and verified in tests.
- New tool: **Magnifier & large print**. Rear camera with hardware zoom where available, contrast modes, freeze, torch, photo fallback; large-print OCR view with size control, yellow-on-black and read aloud.
- File tools: size presets for the photo shrinker, including the 240 KB US visa photo limit.

## 1.0.0

First version with six agents.
