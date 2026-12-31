---
title: How to work out hours worked between two times, with breaks and night shifts
description: Work out the hours between a start and end time, take off an unpaid break, handle shifts past midnight and turn the result into decimal hours for pay.
date: 2026-12-31
tool: time-duration-calculator
---
> **Quick answer:** Turn both times into minutes after midnight, subtract the start from the end, add 24 hours (1,440 minutes) if the shift ends after midnight, then take off any unpaid break. A shift from 08:45 to 17:10 with a 45-minute break is 7 hours 40 minutes, which is 7.67 decimal hours, not 7.40. Divide the minutes by 60 to get decimal hours for pay.

Filling in a timesheet sounds simple until a shift starts at 08:45, ends at 17:10 and has a 45-minute lunch in the middle. Clock times do not subtract like ordinary numbers, because an hour has 60 minutes, not 100. Add a night shift that crosses midnight and a payroll system that wants decimal hours, and it is easy to be out by a few minutes a day, which becomes real money over a month.

The free [hours between two times calculator](/tools/time-duration-calculator) takes a start time, an end time and a break, and gives the result in hours and minutes, decimal hours and total minutes. Here is the method behind it, so you can check any shift yourself.

## The method in four steps

1. **Convert each time to minutes after midnight.** Multiply the hours by 60 and add the minutes. 08:45 is 8 × 60 + 45 = 525. 17:10 is 17 × 60 + 10 = 1,030.
2. **Subtract the start from the end.** 1,030 − 525 = 505 minutes.
3. **If the answer is negative, add 1,440.** That only happens when the shift crosses midnight (more on this below).
4. **Take off the unpaid break.** 505 − 45 = 460 minutes.

To turn 460 minutes back into hours and minutes, divide by 60: 460 ÷ 60 = 7 with 40 left over, so **7 hours 40 minutes**. In decimal hours it is 460 ÷ 60 = **7.67**.

Working in minutes avoids the usual mistake of subtracting hours and minutes separately and then having to "borrow" an hour when the minutes go negative.

## Worked examples

| Start | End | Break | Hours and minutes | Decimal hours |
|---|---|---|---|---|
| 09:00 | 17:30 | 30 min | 8:00 | 8.00 |
| 08:45 | 17:10 | 45 min | 7:40 | 7.67 |
| 07:15 | 15:50 | 20 min | 8:15 | 8.25 |
| 06:00 | 18:00 | 60 min | 11:00 | 11.00 |
| 22:00 | 06:30 | 30 min | 8:00 | 8.00 |
| 19:30 | 03:15 | none | 7:45 | 7.75 |

## Shifts that cross midnight

A night shift from 22:00 to 06:30 gives a negative number at step 2: 390 − 1,320 = −930 minutes. Since nobody works negative hours, the shift must have ended the next day. Adding a full day, 1,440 minutes, gives 510 minutes, or 8 hours 30 minutes. Take off a 30-minute break and you get 8 hours.

The calculator does this automatically: whenever the end time is earlier than the start time, it assumes the shift finished the following day. Two limits follow from that:

- **A shift can't be longer than 24 hours.** The tool only knows clock times, not dates, so 08:00 to 09:00 always means one hour, never 25.
- **The same start and end time gives zero**, not 24 hours.

One more thing to watch: on the night the clocks go forward or back for daylight saving time, a night shift is really an hour shorter or longer than the clock times suggest. The calculator does plain clock arithmetic and does not know about clock changes, so adjust that one shift by hand.

## Which breaks to take off

Only subtract breaks that are **unpaid**. Whether a break is paid depends on the law where you work and on your contract, and the rules differ more than many people expect.

**United States.** The Department of Labor says federal law does not require lunch or coffee breaks. If an employer does give short breaks, typically about 5 to 20 minutes, they count as paid hours worked, including for overtime. Genuine meal periods, typically 30 minutes or more, where the worker is fully relieved of duty, are not work time. Some states have their own break rules on top of this.

**United Kingdom.** GOV.UK says workers who work more than 6 hours a day have the right to one uninterrupted 20-minute rest break during the working day. That break does not have to be paid; it depends on the employment contract.

**Everywhere.** Check your contract or ask your employer which breaks are paid. If your 15-minute morning break is paid but your 30-minute lunch is not, enter 30 as the break, not 45.

## Hours and minutes vs decimal hours

Payroll and invoicing systems usually want **decimal hours**, where 7.5 means seven and a half hours. Timesheets and clocks show **hours and minutes**, where 7:30 means the same thing. Mixing them up is the single most common timesheet error.

To convert minutes to a decimal, divide by 60:

| Minutes | Decimal | Minutes | Decimal |
|---|---|---|---|
| 5 | 0.08 | 30 | 0.50 |
| 10 | 0.17 | 40 | 0.67 |
| 15 | 0.25 | 45 | 0.75 |
| 20 | 0.33 | 50 | 0.83 |
| 25 | 0.42 | 55 | 0.92 |

So 7 hours 40 minutes is 7.67 hours, not 7.40. At an hourly rate of 15.50, that difference is 118.83 against 114.70: 4.13 lost on a single shift by writing the minutes as if they were a decimal. The calculator shows both forms side by side, so copy the one your system asks for.

Some decimals in the table are rounded. Twenty minutes is exactly one third of an hour, 0.333…, which shows as 0.33. When working out pay for a whole week, add up the minutes first and convert once at the end, so small rounding differences don't build up.

## Adding up a whole week

The hours between two times calculator handles one shift at a time. For a weekly timesheet, work out each day, then add the totals:

| Day | Start | End | Break | Worked |
|---|---|---|---|---|
| Monday | 08:30 | 17:00 | 30 min | 8:00 |
| Tuesday | 08:30 | 17:15 | 30 min | 8:15 |
| Wednesday | 09:00 | 17:30 | 45 min | 7:45 |
| Thursday | 08:15 | 16:45 | 30 min | 8:00 |
| Friday | 08:30 | 13:00 | none | 4:30 |
| **Week** | | | | **36:30 (36.50 hours)** |

To add the daily totals, paste them into the [add up hours and minutes calculator](/tools/time-calculator), one per line, and it gives the week's total in both forms. If the week runs over your contracted hours, the [overtime calculator](/tools/overtime-calculator) and the guide to [how overtime pay is calculated](/blog/how-overtime-pay-is-calculated) cover the next step.

## How to use the hours between two times calculator

1. Open the [hours between two times calculator](/tools/time-duration-calculator).
2. Enter the **start** time. It begins at 09:00.
3. Enter the **end** time. If it is earlier than the start, the tool treats it as the next day.
4. Enter the unpaid **break** in minutes, or 0 if there was none. It begins at 30.
5. Read the result as you type: **hours and minutes**, **decimal hours** and total **minutes**.

Whether the time boxes show a 24-hour clock or AM and PM depends on your browser and device settings; the calculation is the same either way. The tool runs entirely in your browser and remembers your last entries only on your own device. If the break is longer than the time between start and end, the result shows as a negative number, which is a sign that one of the entries is wrong.

## Frequently asked questions

### How do I calculate hours worked between two times?

Convert both times to minutes after midnight, subtract the start from the end, add 1,440 if the shift crossed midnight, then subtract any unpaid break. Divide the result by 60 for hours.

### How many hours is 9 to 5 with a 30-minute lunch?

7 hours 30 minutes, or 7.5 decimal hours. From 09:00 to 17:00 is 8 hours, and taking off a 30-minute unpaid lunch leaves 7.5.

### How do I convert 7 hours 45 minutes to decimal?

Divide the minutes by 60 and add them to the hours: 45 ÷ 60 = 0.75, so 7 hours 45 minutes is 7.75 hours.

### How do I calculate a night shift that goes past midnight?

Subtract as normal, and if the answer is negative, add 24 hours. From 22:00 to 06:00 is 6 − 22 = −16 hours, plus 24 gives 8 hours. The calculator does this for you.

### Should I subtract my lunch break from my hours?

Only if it is unpaid. In the US, short rest breaks that an employer gives are paid work time, while true meal breaks of 30 minutes or more usually are not. In the UK, whether the break is paid depends on your contract. Check yours.

### Can the calculator add up several shifts?

It works out one shift at a time. To total a week or a month, put each day's result into the add up hours and minutes calculator, which adds a list of times.
