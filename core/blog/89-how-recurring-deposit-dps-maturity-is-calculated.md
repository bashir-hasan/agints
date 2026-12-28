---
title: How recurring deposit (DPS) maturity is calculated
description: How a recurring deposit or DPS grows: the quarterly formula banks use, a worked example, why the interest looks small, and how to check your bank's figure.
date: 2026-12-28
tool: recurring-deposit-calculator
---
> **Quick answer:** In a recurring deposit, each monthly instalment earns compound interest from the day it goes in until the scheme ends, so the first instalment earns the most and the last earns almost nothing. With interest added quarterly, 2,000 a month at 8% for 5 years matures at about **1,47,724**: 1,20,000 you paid in plus about **27,724** interest.

A recurring deposit (RD) is a savings scheme where you pay the same amount every month for a fixed term and get it all back, with interest, at the end. In Bangladesh the same idea is usually called a DPS (deposit pension scheme), and other countries have their own names for monthly savings plans. The rate is fixed when you open the account, but the maturity figure is harder to work out in your head than a fixed deposit's, because the money goes in a little at a time.

The free [recurring deposit (DPS) calculator](/tools/recurring-deposit-calculator) does the sum for you. This guide shows how that number is built, so you can check a bank's maturity table or compare two schemes.

## Why an RD is not just "deposit × rate × years"

The mistake most people make is to multiply the total they'll pay in by the rate and the term. On 2,000 a month at 8% for 5 years, that would be 1,20,000 × 8% × 5 = 48,000 of interest. The real figure is about 27,724, a little over half.

The reason is time. Your first instalment sits in the account for all 60 months. Your last one sits there for one month. On average, your money is only in the scheme for about half the term, so it earns roughly half the interest you might expect.

Here is what three of the 60 instalments in that example grow to by the end:

| Instalment | Months until maturity | Value at maturity |
|---|---|---|
| 1st (month 1) | 60 | 2,971.89 |
| 31st (month 31) | 30 | 2,437.99 |
| 60th (month 60) | 1 | 2,013.25 |

Add up all 60 of these and you get the maturity amount.

## The formula banks use

Banks in India usually add RD interest quarterly, and the formula you'll see on many bank and comparison sites is:

**M = R × [(1 + i)ⁿ − 1] ÷ [1 − (1 + i)^(−1/3)]**

- **M** is the maturity amount.
- **R** is the monthly instalment.
- **i** is the rate per quarter: the yearly rate ÷ 400 (8% gives 0.02).
- **n** is the number of quarters in the term (5 years = 20).

The odd-looking −1/3 is there because a month is a third of a quarter. The formula is a short way of adding up every instalment, each grown by (1 + i) raised to the number of quarters it stays in the account, including part-quarters.

**Worked example: 2,000 a month at 8% for 5 years.**

1. i = 8 ÷ 400 = 0.02, and n = 20.
2. (1.02)²⁰ ≈ 1.48595, so the top part is 2,000 × 0.48595 ≈ 971.89.
3. (1.02)^(−1/3) ≈ 0.99342, so the bottom part is 1 − 0.99342 ≈ 0.006579.
4. M ≈ 971.89 ÷ 0.006579 ≈ **1,47,724**.
5. Interest = 1,47,724 − 1,20,000 = **27,724**.

The calculator does exactly this, instalment by instalment, so it gives the same 1,47,723.73.

## How the rate and the term change the result

Small changes in the rate matter, but the term matters more, because a longer scheme gives the early instalments more time to grow.

| Monthly deposit | Rate | Term | You pay in | At maturity | Interest |
|---|---|---|---|---|---|
| 1,000 | 7% | 1 year | 12,000 | 12,462.13 | 462.13 |
| 1,000 | 7% | 3 years | 36,000 | 40,137.30 | 4,137.30 |
| 1,000 | 7% | 5 years | 60,000 | 71,932.79 | 11,932.79 |
| 2,000 | 6% | 5 years | 1,20,000 | 1,40,127.13 | 20,127.13 |
| 2,000 | 8% | 5 years | 1,20,000 | 1,47,723.73 | 27,723.73 |
| 2,000 | 10% | 5 years | 1,20,000 | 1,55,815.40 | 35,815.40 |

Going from 3 years to 5 years on 1,000 a month adds 24,000 of deposits but nearly triples the interest, from about 4,137 to about 11,933.

## Quarterly, monthly or no compounding

Not every bank or scheme adds interest the same way. Some add it monthly, and a few simple savings plans pay flat interest that never compounds. Here is the same 2,000 a month at 8% for 5 years three ways:

| How interest is added | At maturity | Interest |
|---|---|---|
| Monthly | 1,47,933.40 | 27,933.40 |
| Quarterly | 1,47,723.73 | 27,723.73 |
| Simple interest only | 1,44,400.00 | 24,400.00 |

Monthly and quarterly are close: about 210 apart over five years. The bigger gap is between compounding and simple interest. If a scheme's maturity table looks low for its rate, ask whether interest is compounded at all.

The calculator uses quarterly compounding, which is the most common for bank RDs in South Asia. If your DPS or savings plan adds interest monthly, your bank's figure will be slightly higher; if it pays simple interest, it will be lower.

## RD or fixed deposit?

If you already have the whole sum, a fixed deposit usually earns more, because all the money is working from day one. 1,20,000 placed in a fixed deposit at 8%, added quarterly, for 5 years would grow to about 1,78,314, against about 1,47,724 from paying the same 1,20,000 into an RD over the five years.

That isn't a fair contest, though. An RD is for people who don't have the lump sum and want to build one from income. It turns saving into a fixed monthly bill, which is the point. For a lump sum, the [fixed deposit calculator](/tools/fixed-deposit-calculator) and the guide on [how fixed deposit interest is worked out](/blog/how-fixed-deposit-interest-is-calculated) cover the other side.

If you're saving towards a target rather than a fixed instalment, the [savings goal calculator](/tools/savings-goal-calculator) works backwards from the amount you want to how much to put away each month.

## Things that change what you actually get

- **Missed instalments.** Many banks charge a small penalty for a late or missed instalment, and several missed instalments can lead to the account being closed. The rules are in your scheme's terms.
- **Closing early.** Most banks let you close an RD before maturity, usually at a lower rate than the one you signed up for. The interest already earned is recalculated, so you'll get less than the calculator shows.
- **Tax.** RD interest is usually taxable like other bank interest, and some countries deduct tax at source. The calculator shows interest before tax.
- **Rounding and day counts.** Banks may count interest by exact days or round at each step, so their figure can differ by a small amount from any calculator.
- **Deposit insurance.** As with any bank deposit, check how much your country's deposit insurance covers and whether that limit includes interest.

## How to use the recurring deposit calculator

1. Open the [recurring deposit (DPS) calculator](/tools/recurring-deposit-calculator).
2. Enter your **Monthly deposit**.
3. Enter the **Interest rate (% a year)** the bank quotes for your term.
4. Enter the term in **Years**. For a scheme in months, use a decimal: 18 months is 1.5. The calculator rounds to whole months.
5. Read **At maturity**, **You deposit** and **Interest earned**.

The result assumes you pay every instalment on time, interest is added quarterly, and no tax is taken off. It runs in your browser, so nothing you type is sent anywhere.

## Frequently asked questions

### How is recurring deposit interest calculated?
Each monthly instalment earns compound interest from the day it is paid until maturity. Banks usually add it quarterly and use M = R × [(1 + i)ⁿ − 1] ÷ [1 − (1 + i)^(−1/3)], where i is the yearly rate ÷ 400 and n is the number of quarters.

### Why is my RD interest less than deposit × rate × years?
Because the money goes in gradually. The last instalment only earns one month of interest, so on average your money is in the scheme for about half the term.

### What will 2,000 a month at 8% for 5 years give me?
About 1,47,724 at maturity with quarterly compounding: 1,20,000 paid in and about 27,724 interest, before tax.

### Is a DPS the same as a recurring deposit?
They work the same way: a fixed amount every month for a fixed term, paid back with interest at the end. The name and the exact compounding rules depend on the bank, so check the scheme's maturity table.

### Is an RD better than a fixed deposit?
For the same total and rate, a fixed deposit earns more because all the money is invested from the start. An RD suits you if you're saving from monthly income and don't have the lump sum yet.

### Does the calculator include tax or penalties?
No. It shows the result before tax, assuming every instalment is paid on time and the account runs to maturity.
