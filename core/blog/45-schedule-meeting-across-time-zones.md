---
title: How to schedule a meeting across time zones without mistakes
description: A step-by-step way to pick a meeting time across time zones, avoid the daylight saving gaps in March and October, and send an invite nobody misreads.
date: 2026-12-19
tool: time-zone-converter
---
> **Quick answer:** Choose the time in one person's zone and convert it into everyone else's. Check the date as well as the hour, because the meeting may already be "tomorrow" for some people. Then send a calendar invite, so each person's calendar shows their own local time. Take extra care in March, April, October and November, when countries change their clocks on different dates.

A meeting across time zones goes wrong in predictable ways. Someone joins an hour early because their clocks changed last weekend and yours didn't. Someone misses it because "Thursday 9am" was Wednesday evening for them. Someone reads "IST" and wonders whether you meant India, Ireland or Israel. None of these come from bad maths. They come from leaving a step out.

This guide gives a routine that avoids them, with real 2027 dates. To do the conversions, use the free [time zone converter](/tools/time-zone-converter). It uses your browser's built-in time zone database, the same rules your phone and computer use, and nothing you enter leaves your device.

## Why time zone maths goes wrong

Converting a time looks like simple arithmetic: London is 5 hours ahead of New York, so 9:00 in New York is 14:00 in London. That is true for most of the year, but not all of it. Four things break the simple version:

1. **Clocks change on different dates.** The US, Europe and Australia all use daylight saving time, but they switch on different weekends. Many countries, including India, Bangladesh and Japan, don't change at all.
2. **Not every offset is a whole hour.** India is UTC+5:30 and Nepal is UTC+5:45, so a 9:00 meeting elsewhere can land at half past or quarter to the hour.
3. **The date can change.** A Wednesday afternoon in New York is already Thursday in Sydney.
4. **Abbreviations are ambiguous.** IST is used for India Standard Time (UTC+5:30), Irish Standard Time (UTC+1) and Israel Standard Time (UTC+2). CST can mean US Central Standard Time or China Standard Time.

## The 2027 clock changes to watch

These are the changes most likely to affect international meetings in 2027. The rules were checked against published sources, and the exact dates were worked out from the time zone database:

| Place | Clocks go forward | Clocks go back |
|---|---|---|
| United States (most states) | Sunday 14 March, 2:00 local | Sunday 7 November, 2:00 local |
| UK and EU | Sunday 28 March, 01:00 UTC | Sunday 31 October, 01:00 UTC |
| New South Wales, Australia (Sydney) | Sunday 3 October | Sunday 4 April, 3:00 local |
| India, Bangladesh, Japan, UAE | No change | No change |

The US switches on the second Sunday of March and the first Sunday of November. Arizona (apart from the Navajo Nation) and Hawaii stay on standard time all year. The EU and UK switch at the same instant, 01:00 UTC on the last Sunday of March and of October.

Because the US moves two weeks before Europe in spring and one week after it in autumn, there are gaps of a few weeks where the usual difference is wrong.

## What that does to a weekly meeting

Take a weekly call fixed at 9:00 New York time, with colleagues in London, Kolkata and Sydney. Converted for each week in 2027:

| New York (9:00) | London | Kolkata | Sydney |
|---|---|---|---|
| Wed 10 March | 14:00 | 19:30 | Thu 01:00 |
| Wed 17 March | **13:00** | **18:30** | **Thu 00:00** |
| Wed 24 March | **13:00** | 18:30 | Thu 00:00 |
| Wed 31 March | 14:00 | 18:30 | Thu 00:00 |
| Wed 7 April | 14:00 | 18:30 | **Wed 23:00** |
| Wed 27 October | 14:00 | 18:30 | Thu 00:00 |
| Wed 3 November | **13:00** | 18:30 | Thu 00:00 |
| Wed 10 November | 14:00 | **19:30** | **Thu 01:00** |

Every row was calculated in code from the time zone database. Between 14 and 27 March, the London colleague's meeting is an hour earlier than usual. Kolkata's time shifts once in March and back once in November, even though India never changes its clocks, because New York does. Sydney moves three times in a few weeks.

The lesson: a recurring meeting is fixed in one zone, the organiser's, and moves for everyone else. Say which zone it is anchored to, and warn people before the change weeks.

## Finding a time that works for everyone

Write down each person's reasonable working hours, convert a few candidate times, and look for overlap. Here is one candidate, 15:00 London time on Wednesday 20 January 2027:

| City | Local time | Comfortable? |
|---|---|---|
| Los Angeles | Wed 07:00 | Early |
| New York | Wed 10:00 | Yes |
| London | Wed 15:00 | Yes |
| Kolkata | Wed 20:30 | Evening |
| Dhaka | Wed 21:00 | Late |
| Tokyo | Thu 00:00 | No |
| Sydney | Thu 02:00 | No |

When a team spans this many zones, there is often no hour that suits everyone. Fair options are to rotate the meeting time so the late slot is shared, split it into two regional meetings, or record it and collect questions in writing.

## How to convert a meeting time step by step

1. Open the [time zone converter](/tools/time-zone-converter).
2. Enter the **Date and time** of the meeting. The real date matters, not just the time, because daylight saving depends on it.
3. Set **From time zone**. It starts as your own zone, as reported by your browser.
4. Set **To time zone** to one attendee's location. Zones are listed by region and city, such as "Asia/Kolkata" or "America/New York". These names avoid the confusion of abbreviations. If your city isn't listed, pick the nearest big city in the same country and region.
5. Read the result. It shows the time in both zones, with the weekday and date, and the **Difference** between them in hours and minutes.
6. Change **To time zone** for each other attendee and note the results. Check the weekday on each one.

## Sending the invite so nobody misreads it

- **Use a calendar invite.** Calendar apps store the meeting as a fixed moment and show it in each person's own time zone, including after clock changes.
- **In writing, give the zone by city or as UTC.** "15:00 London time (15:00 UTC)" is clear. "3pm GMT" in July is not, because London is on BST, one hour ahead of GMT, in summer.
- **Use the 24-hour clock** or write "am" and "pm" every time. "9:00" alone is ambiguous across a 12-hour gap.
- **Add the date for the other side** when it differs: "Wednesday 20 January, 15:00 London / Thursday 21 January, 02:00 Sydney".
- **Re-send or remind before the change weeks** in March, April, October and November.

To set a timer that tells you when the meeting starts, see the [countdown timer](/tools/countdown-timer). If the meeting is a regular one, the [meeting cost calculator](/tools/meeting-cost-calculator) shows what it costs in people's time, which can help decide whether everyone really needs to be there. For timestamps in logs and code, the [Unix timestamp converter](/tools/unix-timestamp-converter) turns them into readable dates.

## Frequently asked questions

### What is the best way to write a meeting time for people in different countries?

Give the time with a city or UTC, not a bare abbreviation, for example "14:00 UTC" or "9:00 New York time". Better still, send a calendar invite, which shows each person the time in their own zone.

### Why is my meeting an hour off in March?

Because the US and Europe change their clocks on different dates. In 2027 the US moves forward on 14 March and the UK and EU on 28 March. For those two weeks, the gap between New York and London is 4 hours instead of the usual 5.

### What does UTC mean?

UTC is Coordinated Universal Time, the reference time that other time zones are measured from. It never changes for daylight saving, which makes it a safe way to state a time for an international group. London uses UTC in winter and UTC+1 in summer.

### Which countries don't use daylight saving time?

Many, including India, Bangladesh, Japan, China and the UAE. In the US, Arizona (apart from the Navajo Nation) and Hawaii don't change their clocks either. Their offset from places that do change shifts twice a year.

### Does the time zone converter work offline or send my data anywhere?

The conversion runs in your browser using its built-in time zone rules, so nothing you enter is sent to a server.
