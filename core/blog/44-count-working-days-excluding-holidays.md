---
title: How to count working days between two dates, without weekends and holidays
description: Count business days between two dates, leaving out weekends and public holidays, with worked examples for the UK and for Friday–Saturday weekends.
date: 2026-12-19
tool: working-days-calculator
---
> **Quick answer:** List every date from the start to the end, remove the weekend days, then remove any public holidays that fall on a weekday. What's left is the number of working days. For example, Monday 21 December 2026 to Friday 8 January 2027 has 15 weekdays. In England and Wales, three of them are bank holidays (25 December, 28 December and 1 January), which leaves 12 working days.

Working days, also called business days, decide a lot of everyday deadlines. Delivery estimates, notice periods, invoice terms, how much leave a holiday really uses, and how long a project will take are all counted in them. The idea is simple, but three details trip people up. Do the start and end dates count? Which days are the weekend? Which holidays apply?

This guide walks through each one with real examples. If you only need the number, the free [working days calculator](/tools/working-days-calculator) counts it in your browser. You choose your weekend and paste your own holiday dates.

## Step 1: decide whether the start and end dates count

For working days, the usual convention is to include both ends. Monday to Friday of the same week is 5 working days, not 4. If you book leave from Monday to Friday, you're away for five working days.

That differs from counting calendar days between two dates, where most tools count the gap. (The guide to [counting the days between two dates](/blog/count-days-between-two-dates) explains that difference.) The Agints working days calculator always counts both the start and the end date, and says so under the result.

If a contract says "within 10 working days of" a date, read it carefully. The day of the event itself usually does not count, so day 1 is the next working day. When money or legal rights depend on it, check the wording or ask.

## Step 2: know which days are the weekend

Most of the world takes Saturday and Sunday off, but not everywhere. Saudi Arabia, Oman, Bahrain, Kuwait, Qatar, Egypt, Iraq, Algeria, Libya and Israel are among the countries with a Friday–Saturday weekend. Some countries change: the United Arab Emirates moved its public sector from Friday–Saturday to a Saturday–Sunday weekend in January 2022.

The weekend changes the answer even when the dates don't. Here is January 2027 (31 days, starting on a Friday), with no holidays taken off:

| Weekend | Working days in January 2027 | Weekend days |
|---|---|---|
| Saturday and Sunday | 21 | 10 |
| Friday and Saturday | 21 | 10 |

The totals match only by coincidence: January 2027 has five Fridays, five Saturdays and five Sundays. Over the whole of 2027, which starts and ends on a Friday, the difference shows:

| Weekend | Working days in 2027 (before holidays) | Weekend days |
|---|---|---|
| Saturday and Sunday | 261 | 104 |
| Friday and Saturday | 260 | 105 |

2027 has 53 Fridays but only 52 Sundays, so a Friday–Saturday weekend loses one more day. All these figures were counted in code, day by day.

The calculator offers four weekend patterns: Saturday and Sunday, Friday and Saturday, Friday only, and Sunday only.

## Step 3: take out public holidays

Public holidays are set by each country, and often by region within a country. England and Wales, Scotland and Northern Ireland each have their own lists, for example. There is no single list that works everywhere, so the calculator does not guess. You paste in the dates that apply to you.

For England and Wales, the official GOV.UK list gives these bank holidays for the rest of 2026 and for 2027:

| Date | Holiday |
|---|---|
| Friday 25 December 2026 | Christmas Day |
| Monday 28 December 2026 | Boxing Day (substitute day) |
| Friday 1 January 2027 | New Year's Day |
| Friday 26 March 2027 | Good Friday |
| Monday 29 March 2027 | Easter Monday |
| Monday 3 May 2027 | Early May bank holiday |
| Monday 31 May 2027 | Spring bank holiday |
| Monday 30 August 2027 | Summer bank holiday |
| Monday 27 December 2027 | Christmas Day (substitute day) |
| Tuesday 28 December 2027 | Boxing Day (substitute day) |

Look at the **substitute days**. Boxing Day 2026 falls on a Saturday, so the day off moves to Monday 28 December. In 2027 Christmas Day falls on a Saturday and Boxing Day on a Sunday, so both move, to Monday 27 and Tuesday 28 December. When you count working days, enter the substitute date, because that is the weekday people actually have off.

With those eight 2027 holidays removed, a Monday-to-Friday worker in England and Wales has 261 − 8 = **253 working days** in 2027.

## Worked example: a deadline over Easter

Say a job starts on Monday 22 March 2027 and must finish by Friday 2 April 2027.

1. Calendar days, counting both ends: **12**.
2. Weekend days in that span (27 and 28 March): **2**. That leaves 10 weekdays.
3. Bank holidays on weekdays: Good Friday (26 March) and Easter Monday (29 March): **2**.
4. Working days: 10 − 2 = **8**.

Without the holidays you might plan for two full working weeks. In England and Wales you really have eight days.

## How to use the working days calculator

1. Open the [working days calculator](/tools/working-days-calculator).
2. Set the **Start date** (today is filled in) and the **End date**. If you enter them the wrong way round, the calculator swaps them for you.
3. Choose your **Weekend**.
4. Under **Holidays to skip**, paste your holiday dates, one per line, in the form YYYY-MM-DD, such as `2027-03-26`. The calculator picks out anything in that format, so you can paste a list with names next to the dates.
5. Read the four results:
   - **Working days**, the answer
   - **Weekend days** in the period
   - **Holidays skipped**, the holidays that fell on working days
   - **Calendar days**, the total, counting both ends

A holiday that falls on a weekend is counted once, as a weekend day, never twice. So if you paste 26 December 2026 (a Saturday) alongside the substitute day, the answer for 21 December 2026 to 8 January 2027 is still 12 working days.

The calculator counts the working days between two dates you choose. To go the other way and find the date that is a number of days away, start with [add or subtract days from a date](/tools/date-calculator). Then check the span with the working days calculator, and move the end date until the count is right.

## Where working-day counts are used

- **Annual leave.** A week off over a bank holiday uses fewer days of your allowance. Count the working days in your holiday to see how many leave days you need to book.
- **Payment terms.** Invoices are often due within a set number of days. Check whether the terms say calendar days or working days, as they give different due dates. The [invoice generator](/invoice) lets you set the due date on the invoice itself.
- **Project planning.** Count working days, not calendar days, when estimating how long something will take. Then add a buffer.
- **Delivery and processing times.** "3 to 5 working days" ordered on a Thursday before a holiday weekend can mean the following Thursday or later.

## Frequently asked questions

### Do working days include the start date?

Usually yes. Monday to Friday of one week is normally counted as 5 working days. The Agints calculator counts both the start and end dates. For legal or contractual deadlines, check the wording, because "within 10 working days of" a date often starts counting the next day.

### How many working days are there in a year?

It depends on the year, the weekend and the holidays. In 2027 there are 261 weekdays (Monday to Friday). After the eight bank holidays in England and Wales, that leaves 253 working days.

### Is Saturday a working day?

In countries with a Saturday–Sunday weekend, no. In countries with a Friday–Saturday weekend, Saturday is also a day off, and Sunday is a working day. Some businesses also work Saturdays, so choose the weekend that matches the people involved.

### What happens when a public holiday falls on a weekend?

In many places the day off moves to the next weekday, called a substitute day. In England and Wales, Boxing Day 2026 falls on a Saturday, so the bank holiday is Monday 28 December 2026. Enter the substitute date in the calculator.

### Does the calculator know my country's holidays?

No. Holidays differ by country and region and change every year, so you paste the dates that apply to you. Your government's official holiday page is the most reliable source.
