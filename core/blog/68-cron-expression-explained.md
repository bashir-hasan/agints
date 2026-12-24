---
title: Cron expressions explained: the five fields, with examples you can copy
description: How to read a cron schedule like */15 9-17 * * 1-5: what each of the five fields means, how steps, ranges and lists work, and the traps to avoid.
date: 2026-12-24
tool: cron-explainer
---
> **Quick answer:** A cron expression has five fields separated by spaces: **minute, hour, day of month, month, day of week**. `*` means "every", `1-5` is a range, `1,15` is a list and `*/15` means "every 15th". So `0 9 * * 1-5` runs at 09:00 Monday to Friday, and `*/15 9-17 * * 1-5` runs every 15 minutes from 09:00 to 17:45 on weekdays.

Cron is the scheduler built into Linux and other Unix systems. The same five-field format is used by many hosting control panels, CI services and cloud schedulers to run a task at set times. The format is compact, which is handy but easy to misread. One wrong character can mean a backup that runs every minute, or one that never runs.

This guide goes through the five fields one at a time and then the special characters. Then it covers the two rules that catch most people out. To check an expression as you read, paste it into the free [cron expression explainer](/tools/cron-explainer). It spells out each field in plain words and lists the next five times it would run. It all runs in your browser.

## The five fields

Reading left to right:

| Position | Field | Allowed values |
|---|---|---|
| 1 | Minute | 0–59 |
| 2 | Hour | 0–23 (24-hour clock) |
| 3 | Day of month | 1–31 |
| 4 | Month | 1–12, or jan–dec |
| 5 | Day of week | 0–7, or sun–sat (0 and 7 are both Sunday) |

A task runs at every minute where all the fields match the current time. The one exception, covered below, is when both day fields are restricted.

The explainer expects exactly five fields. With more or fewer, it says "A cron expression has 5 parts: minute, hour, day of month, month, day of week." Some systems, such as Quartz in Java, add a seconds field at the start. Those six- or seven-field expressions follow a different format and won't parse here.

## The special characters

**`*` (asterisk)** means every value. `*` in the hour field means every hour.

**`,` (comma)** makes a list. `1,15` in the day-of-month field means the 1st and the 15th.

**`-` (hyphen)** makes a range, including both ends. `9-17` in the hour field means every hour from 9 to 17.

**`/` (slash)** sets a step. `*/15` in the minute field means every 15th minute starting from 0: minutes 0, 15, 30 and 45. A step can follow a range too, so `0-23/2` in the hour field means every other hour.

**Names** work in the month and day-of-week fields: the first three letters in English, in any case. `mon,wed,fri` and `jan-mar` are both valid. The explainer accepts them as well.

## Common schedules you can copy

| Expression | What it means |
|---|---|
| `* * * * *` | Every minute |
| `*/5 * * * *` | Every 5 minutes |
| `0 * * * *` | At the start of every hour |
| `0 */6 * * *` | At 00:00, 06:00, 12:00 and 18:00 |
| `30 2 * * *` | Every day at 02:30 |
| `0 9 * * 1-5` | 09:00, Monday to Friday |
| `0 9 * * mon,wed,fri` | 09:00 on Monday, Wednesday and Friday |
| `0 0 1 * *` | Midnight on the 1st of every month |
| `0 0 1 1 *` | Midnight on 1 January |
| `*/15 9-17 * * 1-5` | Every 15 minutes, 09:00 to 17:45, on weekdays |

The last one is the explainer's default example. It runs 4 times an hour for 9 hours (9 through 17), which is 36 runs on each weekday. The last run is at **17:45**, not 17:00. The hour field says which hours are allowed, and the minute field fills each of those hours. To stop at 17:00, you'd need a second line, `0 18 * * 1-5`, or a narrower hour range.

## Trap 1: steps reset every hour

A step only counts within its own field. It doesn't carry over from one hour to the next. The Linux crontab manual gives the example `*/35` in the minute field. It doesn't mean every 35 minutes. It means minutes **0 and 35** of each hour, so the gaps are 35 minutes, then 25, then 35 again.

For an even spacing, use a step that divides exactly into 60 for minutes (1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30) or into 24 for hours (1, 2, 3, 4, 6, 8, 12). For anything else, such as every 90 minutes, you need two lines or a check inside the task itself.

## Trap 2: the two day fields combine with "or"

This rule surprises almost everyone. If **both** the day-of-month and day-of-week fields are restricted, that is neither one is `*`, cron runs the task when **either** of them matches, not when both do.

The crontab manual's example is `30 4 1,15 * 5`. It runs at 04:30 on the 1st and 15th of every month **and also every Friday**, not only on Fridays that fall on the 1st or 15th.

The explainer follows the same rule, so its list of next runs shows exactly what cron would do. If you meant "the first Monday of the month", standard cron can't express it in one line. The usual workaround is `0 9 1-7 * *` with a check inside the script that today is Monday.

## Time zones and what "next run" means

Cron uses the clock of the machine it runs on. Many servers are set to UTC, so `0 9 * * *` on a UTC server runs at 09:00 UTC. That might be early afternoon in Dhaka or the middle of the night in California. Some versions of cron accept a `CRON_TZ=` line to set the time zone for a crontab. Check your system's documentation before relying on it.

The explainer shows its next runs in **your device's** time zone, labelled "Next runs (your time)". If your server uses a different zone, convert the times. The [time zone guide](/blog/schedule-meeting-across-time-zones) explains how, and the [Unix timestamp guide](/blog/what-is-a-unix-timestamp) covers why servers prefer UTC in the first place.

## Shortcuts like @daily

Many cron versions accept nicknames in place of the five fields: `@hourly`, `@daily` (the same as `0 0 * * *`), `@weekly`, `@monthly`, `@yearly` and `@reboot`, which runs once at start-up. They're easy to read, but the explainer only reads the five-field form. Use the five-field version to check one.

## How to check a cron expression with Agints

1. Open the [cron expression explainer](/tools/cron-explainer).
2. Paste your expression into **Cron expression**, such as `0 9 * * 1-5`.
3. Read each line: **Minutes**, **Hours**, **Days of the month**, **Months** and **Days of the week**. "Every minute" or "Every day" means that field is unrestricted.
4. Check **Next runs (your time)** to see the next five times it would fire.
5. If a part is wrong, the explainer names it: "This part is not valid" followed by the field. Fix it and the results update.

To build an expression from plain choices instead, such as "every weekday at 9:00", use the [cron schedule generator](/tools/cron-generator), then paste the result back into the explainer to double-check it.

## Frequently asked questions

### Is Sunday 0 or 7?

Both work in standard cron. In the explainer, it's safest to write Sunday as `0` or `sun`, especially inside a range: write `0-6` or `sun-sat` rather than ranges that end in 7.

### What does `0 0 * * 0` mean?

Midnight every Sunday. The first `0` is minute 0, the second is hour 0, and the last is Sunday in the day-of-week field.

### How do I run something every 30 seconds?

Standard cron can't. Its smallest step is one minute. People usually run a task every minute that does its work, waits 30 seconds and does it again, or they use a scheduler that supports seconds.

### Why didn't my cron job run at the time I expected?

The usual causes are the server's time zone, the day-of-month and day-of-week "or" rule, and a step that resets every hour. Paste the expression into the explainer and compare its next runs with what you expected. Then check the time zone the server uses.

### Does a cron expression include the year?

No, standard cron has no year field. `0 0 1 1 *` runs every 1 January. To run something once on a specific date, use a one-off tool such as `at`, or have the script check the year.
