---
title: "ISO week numbers explained: what week is it?"
description: How ISO 8601 week numbers work, why 1 January can fall in week 53, which years have 53 weeks, and how ISO weeks differ from US and Excel week numbers.
date: 2026-12-30
tool: week-number
---
> **Quick answer:** Under the ISO 8601 standard, weeks start on Monday and week 1 is the week that contains the year's first Thursday (which is always the week containing 4 January). Most years have 52 weeks; some have 53. Today, Wednesday 30 December 2026, is in ISO week 53 of 2026, and so is Friday 1 January 2027. Week 1 of 2027 starts on Monday 4 January.

"Can we meet in week 14?" is a normal question in much of Europe and in many businesses that plan production, shipping or school terms by week. It is a confusing one if you have never used week numbers, and even people who use them every day get caught out at the turn of the year, when 1 January can belong to week 53 of the year before. This guide explains the rules, why they are built that way, and the other week-numbering systems that give different answers.

The free [week number tool](/tools/week-number) shows the ISO week, the day of the year, the quarter and the weekday for any date. It opens on today's date.

## The ISO 8601 rules in three lines

ISO 8601 is the international standard for writing dates and times. Its week rules are:

1. **Weeks run Monday to Sunday.** Monday is day 1 and Sunday is day 7.
2. **Week 1 is the week with the year's first Thursday in it.** Put another way, it is the first week with at least four of its days in January, or the week that contains 4 January. All three rules always pick the same week.
3. **Every week belongs to exactly one year.** A week is never split between two years, so a few days at the start or end of the calendar year can belong to the neighbouring week-numbering year.

The result is that every week has a full seven days and a clean label, such as **2026-W53**. A single day can be written with its weekday as well: Wednesday 30 December 2026 is **2026-W53-3**.

## Why the first Thursday?

Thursday is the middle of a Monday-to-Sunday week. If the first Thursday of January is in a week, then at least four of that week's seven days are in January, so it is fair to call it the year's first week. The rule avoids a "week 1" made mostly of December days, or a tiny week of one or two days.

The trade-off is that the ISO year and the calendar year do not start on the same day. The ISO year always starts on a Monday, somewhere between 29 December and 4 January.

## When the calendar year and the ISO year disagree

Here are real dates around recent and coming new years, worked out with code:

| Date | Weekday | ISO week |
|---|---|---|
| 30 December 2024 | Monday | 2025-W01 |
| 29 December 2025 | Monday | 2026-W01 |
| 1 January 2026 | Thursday | 2026-W01 |
| 30 December 2026 | Wednesday | 2026-W53 |
| 1 January 2027 | Friday | 2026-W53 |
| 3 January 2027 | Sunday | 2026-W53 |
| 4 January 2027 | Monday | 2027-W01 |
| 1 January 2028 | Saturday | 2027-W52 |

So 29 December 2025 was already in week 1 of 2026, while 1 to 3 January 2027 still belong to 2026. If you write week numbers in a spreadsheet or a report, always pair the week with its ISO year, not the calendar year of the date, or week 1 of next year and week 1 of this year will end up in the same row.

## Which years have 53 weeks?

A year has 53 ISO weeks when it starts on a Thursday, or when it is a leap year that starts on a Wednesday. Every other year has 52. An easy check: 28 December is always in the last week of its ISO year, so the week number of 28 December tells you how many weeks the year has.

Years with 53 weeks between 2015 and 2044 are:

**2015, 2020, 2026, 2032, 2037 and 2043**

They come round every five or six years. Over the full 400-year cycle of the Gregorian calendar there are 71 such years. If you plan by week, a 53-week year matters: a weekly payroll, a weekly subscription or a sales report compared week by week with last year will have one extra week to deal with.

## US, Excel and other week numbers

ISO weeks are not the only system, and that is the main reason two calendars can show different week numbers for the same date.

| System | Week starts on | Week 1 is | Used by |
|---|---|---|---|
| ISO 8601 | Monday | The week with the first Thursday | Common in Europe and in business planning |
| US-style (Excel's default) | Sunday | The week containing 1 January | Many US calendars, Excel's WEEKNUM with no second argument |

Under the US-style system, 1 January is always in week 1, and the year can have a short first and last week. For 1 January 2027, a Friday, the ISO answer is week 53 of 2026, while the US-style answer is week 1 of 2027.

In Microsoft Excel, WEEKNUM(date) uses the US-style system by default, with weeks starting on Sunday. To get ISO weeks, use **WEEKNUM(date, 21)** or the **ISOWEEKNUM(date)** function. Microsoft's own documentation calls the ISO method "System 2". When someone sends you a week number, it is worth asking which system they use if dates near the new year are involved.

## Day of the year and quarters

Two other numbers often travel with week numbers:

- **Day of the year** counts from 1 on 1 January to 365, or 366 in a leap year. 30 December 2026 is day 364. It is handy for counting progress through the year or for date codes on products.
- **Quarter** splits the calendar year into four three-month blocks: Q1 is January to March, Q2 April to June, Q3 July to September and Q4 October to December. Many companies use a different financial year, so check before you assume Q1 means January.

## How to find the week number for any date

1. Open the [week number tool](/tools/week-number). It shows today's date to start with.
2. Pick any **date**, past or future.
3. Read the **ISO week** with its year, for example "53 / 2026". The year shown is the ISO year, which can differ from the calendar year in late December and early January.
4. The tool also shows the **day of the year**, the **quarter** and the **weekday** for that date.

The tool follows the ISO 8601 rule described above: it finds the Thursday of the date's week and counts weeks from the start of that Thursday's year. It runs in your browser, so nothing you enter is sent anywhere.

For other date questions, the [date calculator](/tools/date-calculator) adds or subtracts days, weeks or months, and [how to count the days between two dates](/blog/count-days-between-two-dates) explains date differences.

## Frequently asked questions

### What week of the year is it?

Open the [week number tool](/tools/week-number), which shows the ISO week for today's date. On 30 December 2026 it is ISO week 53 of 2026.

### When does week 1 start?

Week 1 starts on the Monday of the week that contains 4 January. That Monday falls between 29 December and 4 January. In 2027, week 1 starts on Monday 4 January.

### Why is 1 January in week 53?

Because, under ISO 8601, a week belongs to the year that holds its Thursday. If 1 January falls on a Friday, Saturday or Sunday, its week's Thursday was in December, so it is part of the last week of the previous year.

### Does every year have 52 weeks?

No. 52 weeks is 364 days, one or two short of a year, so the extra days add up. Years that start on a Thursday, and leap years that start on a Wednesday, have 53 ISO weeks. 2026 is one; the next is 2032.

### Why does my calendar show a different week number?

It may use the US-style system, where weeks start on Sunday and the week containing 1 January is week 1. Many calendar apps let you switch to ISO weeks or Monday starts in their settings.

### How do I get the ISO week number in Excel?

Use =ISOWEEKNUM(A1) or =WEEKNUM(A1, 21). Plain =WEEKNUM(A1) uses weeks starting on Sunday with 1 January always in week 1, so it can differ from ISO near the start and end of the year.
