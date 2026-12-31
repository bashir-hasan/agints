---
title: How leap years work, and why 1900 was not one
description: The three-part leap year rule, why century years like 1900 and 2100 are skipped but 2000 was not, and how to check any year in seconds.
date: 2026-12-31
tool: leap-year-checker
---
> **Quick answer:** A year is a leap year if it divides evenly by 4, except century years (like 1900 or 2100), which are leap years only if they also divide evenly by 400. So 2024 and 2028 are leap years, 1900 and 2100 are not, and 2000 was. The rule keeps the calendar in step with the seasons by adding 97 extra days every 400 years.

Most people learn "every four years" at school, and for most of a lifetime that is all you need. But the full rule has two exceptions, and they matter as soon as you deal with old records, long date ranges, or software that has to be right for every year. This guide explains the rule, the reason behind each part of it, and the places where people and programs still get it wrong.

If you just want an answer, the free [leap year checker](/tools/leap-year-checker) tells you whether any year is a leap year, how many days it has, and the next three leap years after it.

## The rule in three steps

Ask these questions in order and stop at the first one that gives an answer:

1. **Does the year divide evenly by 400?** Then it is a leap year. (1600, 2000, 2400)
2. **Does it divide evenly by 100?** Then it is *not* a leap year. (1700, 1800, 1900, 2100)
3. **Does it divide evenly by 4?** Then it is a leap year. (2020, 2024, 2028)

Anything else is an ordinary year of 365 days.

The order matters. If you start with "divisible by 4", 1900 looks like a leap year, because 1900 ÷ 4 = 475. It is the century exception that rules it out, and only the 400 test brings years like 2000 back in.

| Year | ÷ 4? | ÷ 100? | ÷ 400? | Leap year? |
|---|---|---|---|---|
| 1600 | Yes | Yes | Yes | Yes |
| 1900 | Yes | Yes | No | **No** |
| 2000 | Yes | Yes | Yes | Yes |
| 2026 | No | No | No | No |
| 2028 | Yes | No | No | Yes |
| 2100 | Yes | Yes | No | **No** |

## Why we need leap years at all

A calendar year is meant to match the solar year: the time from one spring equinox to the next. The US Naval Observatory gives that *tropical year* as about **365.2422 days**. A calendar of exactly 365 days falls behind by about 0.2422 of a day every year. That sounds tiny, but it adds up to roughly 24 days a century. Without a fix, the first day of spring would slowly move through March and into April, and the seasons would drift through the months.

Adding one day every fourth year makes the average calendar year 365.25 days. That was the Julian calendar, introduced in 46 BC. It is close, but still too long by about 0.0078 of a day a year. Worked out, that is one whole day roughly every 128 years.

## Why century years are skipped

By the 1500s, that small Julian error had built up to about ten days. Church holidays tied to the spring equinox, Easter above all, were moving away from their intended dates.

Pope Gregory XIII's reform, set out in the papal bull *Inter gravissimas* of 24 February 1582, fixed both problems:

- **The backlog:** ten days were removed, so Thursday 4 October 1582 was followed directly by Friday 15 October 1582.
- **The future drift:** century years would no longer be leap years unless they divide by 400.

Dropping three leap days every 400 years gives 97 leap years in each 400-year cycle instead of 100. The average year becomes:

(400 × 365 + 97) ÷ 400 = 146,097 ÷ 400 = **365.2425 days**

That is only about 0.0003 of a day longer than the tropical year, so the Gregorian calendar takes about 3,300 years to drift by one day.

A neat side effect: 146,097 days is exactly 20,871 weeks. The Gregorian calendar repeats itself, weekdays included, every 400 years.

## Not every country changed in 1582

Catholic countries adopted the new calendar first. Others took much longer. Great Britain and its colonies switched in 1752 under the Calendar (New Style) Act 1750. By then the gap had grown to eleven days, so Wednesday 2 September 1752 was followed by Thursday 14 September. The same act moved the start of the legal year in England from 25 March to 1 January.

This is why historians mark some dates "Old Style" or "New Style", and why a date in an old letter or parish register may not mean what it seems. If you are working with records from before a country's switch, check which calendar they used before counting days between them.

## How the 1900 rule still trips up software

Because ordinary life only meets a skipped century year once in a few generations, the exception is easy to forget in code. The classic shortcut `year % 4 == 0` is right for every year from 1901 to 2099, which is exactly why it survives in so many programs. It will give the wrong answer in 2100.

The best-known case runs the other way. Microsoft documents that Excel treats 1900 as a leap year and accepts 29 February 1900 as a real date. It did this on purpose, to match Lotus 1-2-3 and keep the same date serial numbers. Microsoft says it only affects weekdays for dates before 1 March 1900, and that fixing it would shift almost every stored date by one day, so it has been left in place.

If you write your own check, test it with 1900, 2000 and 2100. A correct version, in any language, looks like this:

`leap = (y % 4 == 0 and y % 100 != 0) or y % 400 == 0`

This is the same test the Agints leap year checker uses.

## Leap years in this century and the next

The next leap days are:

| Leap day | Weekday |
|---|---|
| 29 February 2028 | Tuesday |
| 29 February 2032 | Sunday |
| 29 February 2036 | Friday |

After that the pattern continues every four years, 2040, 2044, 2048 and so on, until 2096. Then comes a gap of eight years: 2100 is a century year that does not divide by 400, so the next leap year after 2096 is 2104. 2000 was the last century leap year and 2400 will be the next.

## What a leap year changes in practice

An extra day touches more everyday calculations than you might expect:

- **Counting days.** Any range that crosses 29 February in a leap year has one more day. A year from 1 March 2027 to 1 March 2028 is 366 days, not 365. The [days between dates calculator](/tools/date-difference-calculator) counts this automatically.
- **Daily interest and pay.** Some contracts divide a yearly amount by 365, others by the real number of days in the year. In a leap year those give slightly different daily figures.
- **Birthdays on 29 February.** People born on a leap day have a real birthday only once every four years. Which date counts in other years depends on the country and the purpose; the guide to [working out an exact age](/blog/work-out-exact-age) covers this.
- **Week numbers.** A leap year that starts on a Wednesday has 53 ISO weeks, as does any year starting on a Thursday. The guide to [ISO week numbers](/blog/iso-week-numbers-what-week-is-it) explains why.

## How to check a year with the leap year checker

1. Open the [leap year checker](/tools/leap-year-checker).
2. Type a **year** into the box. It starts at 2028, and any whole number works, past or future.
3. Read the answer as you type: whether the year is a leap year, whether it has 365 or 366 days, and the next three leap years after it.

The check happens in your browser. Nothing is sent anywhere, and the tool remembers the last year you typed only on your own device.

The tool applies today's Gregorian rule to every year. For dates before a country switched calendars, such as England before 1752, remember that the people at the time may have been using the Julian "every four years" rule instead.

## Frequently asked questions

### Is 2100 a leap year?

No. 2100 divides by 4 and by 100 but not by 400, so it has 365 days. The years 2096 and 2104 are leap years, so there will be an eight-year gap between leap days.

### Why was 2000 a leap year if 1900 was not?

Both are century years, but 2000 divides evenly by 400 and 1900 does not. The 400 rule brings back one leap year in every four centuries, which keeps the calendar's average year at 365.2425 days.

### How many leap years are there in 400 years?

97. There would be 100 if every fourth year counted, but three century years in each 400-year cycle are skipped. In the current cycle those are 2100, 2200 and 2300.

### Why is the extra day added to February?

February was already the shortest month, and it is where the leap day has been placed since the Julian calendar. The Gregorian reform kept that placement and changed only which years get the extra day.

### Is a leap year the same as a leap second?

No. A leap year adds a whole day to the calendar to match the Earth's orbit around the Sun. A leap second is a separate adjustment to clock time that keeps atomic time close to the Earth's rotation, and it is not tied to the calendar rule at all.

### Does the leap year checker work for years before 1582?

It gives the answer under today's Gregorian rule for any year, including years before 1582. That is called the proleptic Gregorian calendar. Records from that time were written in the Julian calendar, where every fourth year, including 1500, was a leap year.
