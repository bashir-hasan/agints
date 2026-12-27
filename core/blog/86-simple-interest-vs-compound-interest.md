---
title: Simple interest vs compound interest, with worked examples
description: The simple interest formula I = P × R × T, how to find the rate, time or amount, interest for days and months, and when simple and compound interest differ.
date: 2026-12-27
tool: simple-interest-calculator
---
> **Quick answer:** Simple interest = principal × rate × time (I = P × R × T), with the rate as a decimal and time in years. 5,000 at 6% for 2 years earns 5,000 × 0.06 × 2 = **600**. Compound interest adds each period's interest to the balance first, so it earns more: 10,000 at 8% for 10 years earns 8,000 simple but about 11,589 compounded yearly.

Simple interest is the most basic way to charge or pay interest: a fixed percentage of the original amount, for each year the money is lent. It never earns interest on interest. That makes it easy to work out by hand, and it's still used for short loans, some deposits and interest on late payments.

The free [simple interest calculator](/tools/simple-interest-calculator) gives the interest and total as you type, and nothing leaves your browser. This guide covers the formula, how to rearrange it, how to handle months and days, and exactly where simple and compound interest part ways.

## The simple interest formula

**I = P × R × T**

- **I** is the interest.
- **P** is the principal: the amount lent, borrowed or deposited.
- **R** is the yearly rate as a decimal. 6% is 0.06.
- **T** is the time in years.

The total at the end is the principal plus the interest: **A = P + I**, or A = P × (1 + R × T).

**Example.** 5,000 at 6% for 2 years:

1. I = 5,000 × 0.06 × 2 = **600**.
2. Total = 5,000 + 600 = **5,600**.

Each year earns exactly the same 300, because the interest is always worked out on the original 5,000.

## Finding the rate, the time or the principal

Because the formula is a single multiplication, you can rearrange it to find whichever number is missing.

| You want | Formula | Example | Answer |
|---|---|---|---|
| Rate | R = I ÷ (P × T) | 1,200 interest on 10,000 over 3 years | 4% a year |
| Time | T = I ÷ (P × R) | 900 interest on 6,000 at 5% | 3 years |
| Principal | P = I ÷ (R × T) | 450 interest at 6% over 18 months | 5,000 |

These are handy for checking a quote. If someone says a 10,000 loan will cost 1,200 in interest over 3 years, the rearranged formula tells you that's a simple rate of 4% a year, which you can then compare with other offers.

## Interest for months and days

The rate is almost always quoted per year, so time must be in years too.

- **Months:** divide by 12. Nine months is 9 ÷ 12 = 0.75 years. 20,000 at 7% for nine months earns 20,000 × 0.07 × 0.75 = **1,050**.
- **Days:** divide the number of days by the days in a year. 50,000 at 7% for 90 days earns 50,000 × 0.07 × 90 ÷ 365 ≈ **863.01**.

Which number of days to divide by is called the **day count convention**, and it isn't the same everywhere. The Association of Corporate Treasurers lists *actual/365* as common for sterling interest rates and *actual/360* (the "money market basis") as common for most other currencies in the money markets. Dividing by 360 gives slightly more interest: the same 90 days works out at **875.00**. For a home calculation the difference is small, but if you are checking a bank statement to the last cent, find out which convention your bank uses.

The calculator accepts decimal years, so type 0.75 for nine months, or 90 ÷ 365 ≈ 0.2466 for 90 days.

## Where simple interest is used

Simple interest is less common for long-term savings, but you'll still meet it:

- **Late payments.** In the UK, the government's guidance on late commercial payments lets a business charge "statutory interest" of 8% plus the Bank of England base rate. Its own example works it out as simple interest per day: on £1,000 with a base rate of 0.5%, interest is £85 a year, about 23p a day. The [late payment interest calculator](/tools/late-payment-calculator) does this for any invoice.
- **Short loans and deposits.** For terms under a year, interest is often worked out on the days the money is held.
- **Deposits that pay interest out.** If a fixed deposit pays its interest into your current account each month or quarter instead of adding it to the deposit, the deposit itself earns simple interest. The guide on [how fixed deposit interest is worked out](/blog/how-fixed-deposit-interest-is-calculated) compares this with keeping the interest in.
- **Flat-rate loans.** Some lenders charge a "flat" rate on the full amount borrowed for the whole term. That's simple interest, and it hides a much higher real cost (see below).

## Simple vs compound interest, side by side

Compound interest adds each year's interest to the balance, so next year's interest is worked out on a bigger amount. Here is 10,000 at 8% a year, with compound interest added yearly:

| Years | Simple interest total | Compound interest total | Extra from compounding |
|---|---|---|---|
| 1 | 10,800.00 | 10,800.00 | 0.00 |
| 2 | 11,600.00 | 11,664.00 | 64.00 |
| 5 | 14,000.00 | 14,693.28 | 693.28 |
| 10 | 18,000.00 | 21,589.25 | 3,589.25 |
| 20 | 26,000.00 | 46,609.57 | 20,609.57 |

Three things stand out:

1. **For one year, they're identical** when compound interest is added yearly. The difference only starts in year two.
2. **Simple interest grows in a straight line**, the same 800 each year. Compound interest grows faster every year.
3. **Over long periods the gap is huge.** After 20 years, compounding earns more than twice as much interest.

So when you save, compound interest is your friend; when you borrow over a long time, it costs you more. The full story, including how often interest is added, is in the guide on [how compound interest works](/blog/how-compound-interest-works), and the [compound interest calculator](/tools/compound-interest-calculator) does that side of the comparison.

## The flat-rate loan trap

A flat rate looks cheap because it's applied simply to the original loan. But you repay the loan month by month, so you are paying interest on money you've already given back.

Take 100,000 borrowed at a 10% flat rate for 2 years:

1. Interest = 100,000 × 0.10 × 2 = **20,000**.
2. Total to repay = 120,000, which is 24 payments of **5,000**.

A normal reducing-balance loan with the same 24 payments of 5,000 would have a yearly rate of about **18.2%**. The "10%" headline is less than half the true cost. If a loan is quoted with a flat rate, ask for the reducing-balance rate or APR, or put the payment into the [loan and EMI calculator](/tools/loan-calculator) to compare like with like.

## How to use the simple interest calculator

1. Open the [simple interest calculator](/tools/simple-interest-calculator).
2. Enter the **Amount** (the principal).
3. Enter the **Interest rate (% a year)**, for example 6 for 6%.
4. Enter the number of **Years**. Use decimals for parts of a year: 0.5 for six months, 0.25 for three.
5. Read the **Interest** and the **Total** (amount plus interest).

The calculation runs on your device. No numbers are sent or saved.

## Frequently asked questions

### What is the formula for simple interest?
I = P × R × T: principal times the yearly rate (as a decimal) times the time in years. The total to repay or receive is P + I.

### How do I calculate simple interest for months?
Divide the months by 12 to get years. Six months at 8% on 10,000 is 10,000 × 0.08 × 0.5 = 400.

### Is simple interest better than compound interest?
At the same rate and term, simple interest costs a borrower less, unless it is a flat rate on a loan repaid monthly. For a saver, compound interest earns more. For a single year with interest added once, the two give the same answer.

### What is the difference between simple and compound interest?
Simple interest is always worked out on the original amount. Compound interest is worked out on the original amount plus interest already earned, so it grows faster over time.

### Why is a flat interest rate more expensive than it looks?
It charges interest on the full original loan for the whole term, even though you repay part of it every month. A 10% flat rate over two years costs about the same as an 18.2% reducing-balance rate.

### Does the calculator include tax?
No. It shows the interest before any tax. If tax is taken from interest where you live, the amount you receive will be lower.
