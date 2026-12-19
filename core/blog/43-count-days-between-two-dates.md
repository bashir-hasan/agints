---
title: How to count the days between two dates (and when to add one)
description: Count the days between two dates by hand, in a spreadsheet or with a calculator, and know when to include the last day. Worked examples and leap years.
date: 2026-12-19
tool: date-difference-calculator
---
> **Quick answer:** Subtract the earlier date from the later one. From 19 December 2026 to 1 January 2027 is 13 days. That figure counts the gap between the dates. If both the first and the last day should count, as with the days of an event or a leave request, add one: 14 days. Months of different lengths and leap years are why a calculator is safer than mental arithmetic.

"How many days until…?" is one of the most common questions people type into a search box. The answer is easy to get roughly right and surprisingly easy to get exactly wrong. People are off by one because they're unsure whether to count the first day. They're off by two or three because they assumed every month has 30 days. Or they forget that February sometimes has 29.

This guide shows how to count properly, by hand and in a spreadsheet, and how to decide whether the end day belongs in the count. For an instant answer, the free [days between dates calculator](/tools/date-difference-calculator) gives the number of days, weeks, months and hours between any two dates. It works in your browser, with nothing sent to a server.

## The one decision that changes the answer: include the last day or not

Most date calculators, spreadsheets and programming languages count the *gap* between two dates. Monday to Wednesday is 2 days, because you cross two midnights. That is called an exclusive count.

But sometimes you mean the days themselves. A conference that runs Monday to Wednesday lasts 3 days. That is an inclusive count, and it is always the exclusive count plus one.

| Question | Count to use | Monday → Wednesday |
|---|---|---|
| How many nights in a hotel? | Gap (exclusive) | 2 |
| How many days until a deadline? | Gap (exclusive) | 2 |
| How old is something, in days? | Gap (exclusive) | 2 |
| How many days does an event or course run? | Both days included | 3 |
| How many days of leave am I taking? | Both days included | 3 |
| How many days is a prescription or rental "from" one date "to" another? | Check the terms; often both days | 3 |

A quick test: if the first day is "day 1" for whatever you're counting, include both ends. If the first day is "day 0", the starting line, count the gap.

The calculator counts the gap by default. Tick **Count the end day too** to include the last day.

## Why you can't just multiply months by 30

Months have 28, 29, 30 or 31 days, so the same "one month" can mean different numbers of days:

| From | To | Days |
|---|---|---|
| 1 February 2027 | 1 March 2027 | 28 |
| 1 February 2028 | 1 March 2028 | 29 |
| 1 January 2026 | 1 January 2027 | 365 |
| 1 January 2028 | 1 January 2029 | 366 |

All four rows were worked out in code. The difference between 2027 and 2028 is the leap day. Under the Gregorian calendar, a year divisible by 4 is a leap year. The exception is a century year, which must also be divisible by 400. So 2028 is a leap year, 2000 was one, and 1900 was not.

## How to count by hand

When you have no calculator to hand, count in three pieces: what's left of the first month, the full months in between, and the days into the last month.

Example: **10 March 2027 to 18 June 2027.**

1. Days left in March after the 10th: 31 − 10 = **21**.
2. Full months in between: April (**30**) and May (**31**).
3. Days into June: **18**.
4. Add them: 21 + 30 + 31 + 18 = **100 days**.

That's the gap. Including both 10 March and 18 June, it is 101 days. To turn days into weeks, divide by 7: 100 days is 14 weeks and 2 days.

The knuckle trick helps with step 2. Make a fist and count the months across your knuckles and the dips between them. Months that land on a knuckle have 31 days, and months that land in a dip have 30, apart from February. After July, start again on the first knuckle with August.

## How to count in a spreadsheet

Spreadsheets store dates as numbers, so you can subtract them directly. With the start date in A1 and the end date in B1:

- `=B1-A1` gives the days between them (the gap).
- `=DAYS(B1,A1)` does the same in Excel. Note the order: end date first. Microsoft's own example gives 364 days from 1 January 2021 to 31 December 2021.
- `=B1-A1+1` includes both the first and last day.

Format the answer cell as a number, not a date. Otherwise a result like 100 may show up as a date in 1900.

Spreadsheets have the same trouble as everyone else with "months and days" answers. Microsoft's documentation for the DATEDIF function warns that its "MD" option (days left over after whole months) "may result in a negative number, a zero, or an inaccurate result", and recommends against using it.

## Years, months and days: useful but slippery

Sometimes you want "3 months and 8 days" rather than "100 days". The calculator shows this too, as **Years, months, days**. For 10 March to 18 June 2027 it shows 0 · 3 · 8.

Be aware that this kind of answer has no single correct form when the start date is near the end of a month. What is one month after 31 January? There is no 31 February, so different tools and people give different answers. If your start date is the 29th, 30th or 31st, trust the total number of days, and treat the months-and-days figure as a rough guide.

## How to use the days between dates calculator

1. Open the [days between dates calculator](/tools/date-difference-calculator).
2. The **Start date** is filled in with today. Change it if you need to.
3. Pick the **End date**.
4. Tick **Count the end day too** if both dates should be included.
5. Read the results:
   - **Days**, the main answer. If the end date is before the start date, it shows as a negative number, so you can count backwards too.
   - **Weeks**, as whole weeks plus the days left over, such as "14 + 2".
   - **Years, months, days**.
   - **Hours**, which is simply the days multiplied by 24. It doesn't adjust for clocks going forward or back.

Related tools cover nearby questions. To find the date that is a certain number of days away, use [add or subtract days from a date](/tools/date-calculator). To leave out weekends and public holidays, use the [working days calculator](/tools/working-days-calculator). To count down to a birthday or trip, use [days until a date](/tools/days-until). For someone's exact age in years, months and days, the guide to [working out an exact age](/blog/work-out-exact-age) goes into more detail.

## Common mistakes

- **Counting the start day by habit.** If you count "today, tomorrow, the day after" on your fingers, you are counting days inclusively. Decide first which kind of count you need.
- **Assuming a year is 52 weeks.** A year is 52 weeks and 1 day, or 52 weeks and 2 days in a leap year. That's why your birthday moves one weekday later each year, and two after 29 February.
- **Forgetting the time zone.** If one date is local time in Sydney and the other is local time in New York, "the same day" may already be different. For calendar dates this rarely matters. For deadlines set to the hour, check the time zone.

## Frequently asked questions

### How many days are there between two dates if I include both?

Count the gap between them, then add one. From 1 to 10 March is 9 days apart, and 10 days if you include both 1 and 10 March.

### How do I count days between dates in Excel?

Put the dates in two cells and subtract the earlier from the later, for example `=B1-A1`, or use `=DAYS(B1,A1)`. Add 1 to include both days. Format the result as a number.

### How many days are in a year?

365, or 366 in a leap year. A year is a leap year if it is divisible by 4, except century years, which must also be divisible by 400. So 2028 is a leap year and 2100 will not be.

### Can I count backwards to a date in the past?

Yes. Put the later date first, or simply enter a past end date. The calculator shows the number of days as a negative number when the end date comes before the start date.

### Why does "3 months" give a different number of days each time?

Because months have 28 to 31 days. Three months from 1 January is 90 days in a normal year, and three months from 1 June is 92 days. When the exact length matters, count in days.
