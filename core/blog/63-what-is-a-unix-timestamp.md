---
title: What a Unix timestamp is and how to convert it
description: A Unix timestamp counts seconds since 1 January 1970 UTC. Learn how to read one, tell seconds from milliseconds, and why 2038 matters.
date: 2026-12-23
tool: unix-timestamp-converter
---
> **Quick answer:** A Unix timestamp is the number of seconds that have passed since 00:00:00 UTC on 1 January 1970, a moment called the Unix epoch. For example, 1797984000 is 00:00 UTC on 23 December 2026. To convert one, paste it into a timestamp converter, or in code multiply by 1,000 and pass it to a date function if that function expects milliseconds.

If you have seen a number like `1700000000` in a log file, a database column, an API response or a URL, you have met a Unix timestamp. It looks meaningless, but it is one of the simplest ways computers have to record a moment in time: a single count that is the same everywhere in the world.

The free [Unix timestamp converter](/tools/unix-timestamp-converter) turns timestamps into readable dates and dates into timestamps, one per line, and shows the current timestamp ticking every second. This guide explains what the number means and the handful of traps that cause most timestamp bugs.

## What the number counts

The Unix epoch is 1 January 1970 at midnight, Coordinated Universal Time (UTC). A Unix timestamp is how many seconds after that moment something happened. Times before 1970 are negative, so −1 is 23:59:59 UTC on 31 December 1969.

Because the count starts from a fixed moment in UTC, a timestamp has no time zone. The same number means the same instant in Dhaka, London and New York. Only when you *display* it do you choose a time zone. That is the main reason systems store timestamps rather than local dates: there is no confusion about daylight saving time, no ambiguity about which "9 am" was meant, and sorting by time is just sorting numbers.

A few landmarks help you get a feel for the scale:

| Timestamp | Date and time (UTC) |
|---|---|
| 0 | 1 January 1970, 00:00:00 |
| 1,000,000,000 | 9 September 2001, 01:46:40 |
| 1,234,567,890 | 13 February 2009, 23:31:30 |
| 1,500,000,000 | 14 July 2017, 02:40:00 |
| 1,700,000,000 | 14 November 2023, 22:13:20 |
| 2,000,000,000 | 18 May 2033, 03:33:20 |
| 2,147,483,647 | 19 January 2038, 03:14:07 |

A useful rule of thumb: timestamps from the mid-2020s are ten-digit numbers starting with 17 or 18.

## Seconds or milliseconds?

The original Unix convention counts seconds. Many newer systems count milliseconds instead. JavaScript's `Date.now()` and Java's `System.currentTimeMillis()` both return milliseconds, so a web app's timestamps often have 13 digits rather than 10. Some databases and tracing tools go further and use microseconds (16 digits) or nanoseconds (19 digits).

Mixing them up is the most common timestamp bug. Read a millisecond value as seconds and you land tens of thousands of years in the future; read seconds as milliseconds and you land in January 1970. If a date shows up as 1970, that is almost always the cause.

| Digits (for a current date) | Unit | Example for 00:00 UTC, 23 December 2026 |
|---|---|---|
| 10 | Seconds | 1797984000 |
| 13 | Milliseconds | 1797984000000 |
| 16 | Microseconds | 1797984000000000 |

The Agints converter guesses the unit from the size of the number. Anything below 100,000,000,000 is read as seconds, which covers every date up to the year 5138. Numbers from there up to 100,000,000,000,000 are read as milliseconds, which covers any date after early March 1973. Larger numbers are read as microseconds. Each result shows both the seconds and the milliseconds value, so you can see which one you need. A millisecond timestamp from before March 1973 is too small for this rule to spot, so divide it by 1,000 yourself first.

## Leap seconds: why a Unix day is always 86,400 seconds

Strictly, Unix time is not a count of every second that has passed. The POSIX standard defines it so that every day has exactly 86,400 seconds. Leap seconds, the occasional extra second added to UTC to keep it in step with the Earth's rotation, are simply not counted.

For almost every purpose this is a feature. It means you can find the date from a timestamp with plain arithmetic, and that "add 86,400" always moves you to the same time the next day. The cost is that around a leap second, two real seconds share one timestamp, or systems smear the extra second across several hours. If you measure intervals to the second across a leap second, you can be off by one.

This matters less in future. In 2022 the General Conference on Weights and Measures decided that the maximum allowed difference between UTC and the Earth's rotation time will be increased in, or before, 2035, which in practice ends the regular insertion of leap seconds.

## The year 2038 problem

Many older systems stored timestamps as a signed 32-bit integer. The largest value that type can hold is 2,147,483,647, which is 03:14:07 UTC on 19 January 2038. One second later the number overflows and, on affected systems, wraps around to −2,147,483,648, which reads as 13 December 1901.

This is sometimes called the Y2038 problem. Modern operating systems, databases and languages mostly use 64-bit timestamps, which will not overflow for billions of years. The risk is in old embedded devices, file formats and database columns that still use 32 bits. If you design a table or a binary format today, use a 64-bit integer or a proper date-time type. Software that schedules things far in advance, such as 15-year loans or long certificates, meets 2038 dates well before 2038 itself.

## Converting by hand and in code

You rarely need to convert by hand, but it helps to know what the tools do.

**In JavaScript**, dates count milliseconds, so multiply by 1,000 first: `new Date(1797984000 * 1000).toISOString()` gives `2026-12-23T00:00:00.000Z`, and `Math.floor(Date.now() / 1000)` gives the current Unix time in seconds.

**In Python**, `datetime.fromtimestamp(1797984000, tz=timezone.utc)` gives the UTC date, and `int(time.time())` gives the current timestamp.

**On a Linux command line**, `date -u -d @1797984000` prints the date, and `date +%s` prints the current timestamp. (macOS uses `date -u -r 1797984000`.)

**In a spreadsheet**, a Unix timestamp in seconds becomes a date with `=A1/86400 + DATE(1970,1,1)`, formatted as a date and time. The result is in UTC.

Two habits prevent most errors: always say which unit a field uses (name it `created_at_ms` or `created_at_s`), and always treat a timestamp as UTC until the moment you show it to a person.

## How to convert timestamps with the Agints converter

1. Open the [Unix timestamp converter](/tools/unix-timestamp-converter).
2. The first row, **Now**, shows the current timestamp in seconds, updating every second, with the same moment in ISO 8601 and your local time.
3. Paste one or more timestamps into the box, one per line. Seconds, milliseconds and microseconds are all recognised by their size.
4. To go the other way, type a date instead, such as `2027-01-01` or `2027-01-01T09:00:00Z`. A date with a time but no `Z` or offset is read as your local time.
5. For each line, read the **Unix seconds / ms** column, the **ISO 8601 (UTC)** date and **Your local time**.
6. Lines that are neither a number nor a date show "Not a date or timestamp", so you can spot typos in a long list.

Everything runs in your browser. To turn the UTC result into another city's time, use the [time zone converter](/tools/time-zone-converter); to count the days between two dates, use [days between dates](/tools/date-difference-calculator). If you are reading a server schedule rather than a timestamp, the [cron expression explainer](/tools/cron-explainer) describes it in plain words.

## Frequently asked questions

### Why does Unix time start in 1970?

It was a convenient recent round date when Unix was being developed around the start of the 1970s. There is nothing special about the moment itself; any fixed starting point would work, and other systems use different ones.

### Is a Unix timestamp in UTC or local time?

Neither, strictly: it is a count of seconds from a moment defined in UTC, so it is the same everywhere. When you convert it to a date you choose a time zone. The ISO 8601 form ending in `Z` is UTC.

### How do I know if a timestamp is in seconds or milliseconds?

Count the digits. For dates from 2001 to 2286, seconds have 10 digits and milliseconds have 13. If a converted date lands in January 1970, a seconds value was probably read as milliseconds; if it lands tens of thousands of years ahead, it was the other way round. Multiply or divide by 1,000 and try again.

### What happens in 2038?

Systems that store Unix time in a signed 32-bit integer run out of room after 03:14:07 UTC on 19 January 2038 and may wrap to 1901. Systems using 64-bit time, which includes most modern ones, are not affected.

### Can a Unix timestamp be negative?

Yes. Negative values are dates before 1970. For example, −86,400 is 31 December 1969 at 00:00 UTC. Some older software rejects negative values, so test before relying on them.

### Does Unix time count leap seconds?

No. POSIX defines every day as exactly 86,400 seconds, so leap seconds are left out. This keeps date arithmetic simple at the cost of a one-second ambiguity around each leap second.
