---
title: How to add or subtract days, weeks or months from a date
description: How to find the date 30, 60 or 90 days from today, why "1 month" and "30 days" give different answers, and what happens when you add a month to 31 January.
date: 2026-12-31
tool: date-calculator
---
> **Quick answer:** For days and weeks, count forward or back on the calendar: 30 days after Thursday 31 December 2026 is Saturday 30 January 2027. For months and years, move the month or year and keep the same day number, using the last day of the month when that day does not exist: one month after 31 January 2027 is 28 February 2027. "30 days" and "1 month" are not the same thing, so use whichever unit your deadline is written in.

"Payment due within 45 days." "Notice period: three months." "Follow-up appointment in six weeks." Deadlines like these come with a starting date and a length, and the job is to turn them into a day on the calendar. Days and weeks are simple. Months and years have a few traps that catch people every year, especially at the end of a month.

The free [date calculator](/tools/date-calculator) does the counting for you: pick a start date, choose add or subtract, and enter a number of days, weeks, months or years. This guide explains how it gets its answer, so you can check it and choose the right unit.

## Days and weeks: plain counting

A day is always a day and a week is always seven days, so adding them is just counting squares on a calendar. Leap days and month lengths are handled automatically because you are counting real days.

Here is what common lengths give from today, Thursday 31 December 2026:

| Add | Date | Weekday |
|---|---|---|
| 30 days | 30 January 2027 | Saturday |
| 6 weeks (42 days) | 11 February 2027 | Thursday |
| 60 days | 1 March 2027 | Monday |
| 90 days | 31 March 2027 | Wednesday |
| 100 days | 10 April 2027 | Saturday |
| 180 days | 29 June 2027 | Tuesday |
| 365 days | 31 December 2027 | Friday |

Subtracting works the same way in reverse: 30 days before 31 December 2026 is Tuesday 1 December 2026.

Notice that adding a whole number of weeks always lands on the same weekday you started on. That makes weeks a handy unit for anything that has to fall on, say, a Thursday.

### Does the start date count as day one?

This is the most common source of off-by-one mistakes. The calculator treats the start date as day zero, so "30 days after 31 December" is the date 30 days later, 30 January. If your rule says the start day itself is day one, the deadline is one day earlier, 29 January.

Contracts, courts and government offices each have their own counting rules, and some also move a deadline that lands on a weekend or public holiday. When the stakes are real, read the exact wording of the rule you are following rather than relying on any calculator's default.

## Months: same day number, different lengths

Months are 28, 29, 30 or 31 days long, so "add one month" cannot mean a fixed number of days. The usual approach, and the one the date calculator uses, is:

1. Move the month forward or back by the number you asked for.
2. Keep the same day of the month.
3. If that day does not exist in the new month, use the last day of the month instead.

So one month after 15 January 2027 is 15 February 2027, which is 31 days later. One month after 15 February 2027 is 15 March 2027, which is only 28 days later. Both are "one month".

The end-of-month rule only matters for the 29th, 30th and 31st:

| Start date | Change | Result |
|---|---|---|
| 31 January 2027 | + 1 month | 28 February 2027 |
| 31 January 2027 | + 2 months | 31 March 2027 |
| 31 March 2027 | + 1 month | 30 April 2027 |
| 31 August 2027 | − 6 months | 28 February 2027 |
| 31 December 2026 | + 6 months | 30 June 2027 |

The spreadsheet function `EDATE` follows the same last-day rule: in LibreOffice Calc, `=EDATE(DATE(2027;1;31);1)` returns 28 February 2027.

### Don't add months one at a time

Look at the first two rows again. Adding two months to 31 January gives 31 March. But if you add one month (28 February) and then add another month to *that* date, you get 28 March, because the calculation now starts from the 28th.

For a monthly schedule, such as rent due on the 31st or a subscription that renews at month end, always count each date from the original start date: start + 1 month, start + 2 months, start + 3 months. Chaining one month on top of the last result slowly pulls the date earlier.

## Years: almost always simple

Adding a year keeps the same day and month, so 31 December 2026 plus one year is 31 December 2027. The only special case is 29 February, which exists only in [leap years](/blog/how-leap-years-work-why-1900-was-not-one). One year after 29 February 2028 is 28 February 2029, and four years after it is 29 February 2032.

## "30 days" or "1 month"? "12 weeks" or "3 months"?

These pairs sound interchangeable, but they rarely land on the same date. From Friday 1 January 2027:

- 12 weeks later is **Friday 26 March 2027**.
- 3 months later is **Thursday 1 April 2027**.

That is almost a week's difference. A 90-day return window and a three-month return window are different promises, and so are a "four-week" and a "one-month" notice period. Always use the unit the rule is written in. If a document says days, count days, even if it feels like a month.

## When you need working days instead

Plain date arithmetic counts every calendar day, weekends and public holidays included. Many business deadlines are written in working days or business days instead, and those skip Saturdays, Sundays and holidays.

The date calculator does not skip weekends. For that, use the [working days calculator](/tools/working-days-calculator), which counts business days between two dates and lets you list your own holidays. The guide to [counting working days](/blog/count-working-days-excluding-holidays) explains the details.

## How to add or subtract time with the date calculator

1. Open the [date calculator](/tools/date-calculator). The **start date** is set to today.
2. Change the start date if you need to count from a different day.
3. Under **Do**, choose **Add** or **Subtract**.
4. Enter **how many**: a whole number, such as 30. The tool rounds anything else to the nearest whole number.
5. Under **Of**, choose **Days**, **Weeks**, **Months** or **Years**.
6. Read the resulting date, with its weekday, as soon as you change any field.

Everything is worked out in your browser. The tool remembers your last choice of add or subtract, the number and the unit on your device only, and always opens on today's date.

To go the other way, from two dates to the gap between them, use the [days between dates calculator](/tools/date-difference-calculator). To find the weekday of a single date, use [what day of the week was it?](/tools/day-of-week).

## A quick way to check by hand

If you want to sanity-check an answer for days without a calculator, break the count into whole months using their real lengths. For 90 days from 31 December 2026:

1. To 31 January 2027 is 31 days. 59 days left.
2. To 28 February 2027 is 28 more days (2027 is not a leap year). 31 days left.
3. 31 more days takes you to 31 March 2027.

That matches the table above. The trick is to use each month's real number of days, never an average of 30.

## Frequently asked questions

### What is the date 90 days from today?

From Thursday 31 December 2026, it is Wednesday 31 March 2027. For any other start date, enter it in the date calculator, choose Add, 90 and Days.

### How do I add months to a date in Excel?

Use `=EDATE(start_date, months)`, for example `=EDATE(A1, 3)` for three months later, and format the cell as a date. Use a negative number to go back. To add days, simply type `=A1+30`.

### What is one month after 31 January?

28 February, or 29 February in a leap year. The month moves forward and, because February has no 31st, the date falls on the last day of February.

### Is 4 weeks the same as 1 month?

No. Four weeks is always 28 days, while a month is 28 to 31 days. Only February in a non-leap year is exactly four weeks long.

### Does the calculator skip weekends and holidays?

No, it counts calendar days. For deadlines in business days, use the working days calculator, which skips weekends and any holidays you list.

### Can I count backwards from a date?

Yes. Choose Subtract instead of Add. This is useful for working back from an event, for example finding the date six weeks before a wedding or 30 days before a contract ends.
