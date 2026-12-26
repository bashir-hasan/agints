---
title: What CAGR is and how to calculate compound annual growth
description: CAGR explained in plain words, with the formula, worked examples, why it differs from the average yearly return, and the rule of 72 for doubling time.
date: 2026-12-26
tool: cagr-calculator
---
> **Quick answer:** CAGR (compound annual growth rate) = (end value ÷ start value)^(1 ÷ years) − 1. Something that grows from 10,000 to 18,000 in 5 years has a CAGR of (1.8)^(0.2) − 1 = **12.47% a year**. It's the steady yearly rate that would get you from the start to the end, even if the real path went up and down.

CAGR turns a messy story of good years and bad years into one number. Companies use it to describe revenue growth, fund managers to describe returns, and analysts to compare cities, markets or user numbers over different periods. Once you know how it works, you can check the growth figures you read in reports and adverts, and spot when an "average return" is hiding a loss.

This guide covers the formula, a worked example, the difference between CAGR and an average, and how to estimate doubling time. The free [CAGR calculator](/tools/cagr-calculator) does all of it as you type, in your browser, with nothing sent anywhere.

## What "compound annual growth" means

Imagine your savings grew from 10,000 to 18,000 over five years. Some years were great and one was bad. CAGR asks a simpler question: *if the money had grown by exactly the same percentage every year, what percentage would that be?*

The word "compound" matters. Each year's growth is applied to the new, bigger total, not to the original amount. That's how real investments, prices and populations grow, and it's why you can't just divide the total growth by the number of years.

## The CAGR formula

**CAGR = (end value ÷ start value)^(1 ÷ years) − 1**

- **End value ÷ start value** is the growth factor: how many times bigger the end is than the start.
- **^(1 ÷ years)** takes the yearly root of that factor. For 5 years, it's the fifth root.
- **− 1** turns the factor back into a growth rate.

Multiply by 100 for a percentage.

## Worked example: 10,000 to 18,000 in 5 years

1. Growth factor: 18,000 ÷ 10,000 = **1.8**. Total growth is 80%.
2. Power: 1 ÷ 5 = **0.2**.
3. 1.8^0.2 = **1.12475**.
4. Subtract 1: **0.12475**, or **12.47% a year**.

Check it by growing 10,000 at 12.47% five times: 10,000 → 11,247 → 12,651 → 14,229 → 16,004 → 18,000. Each step is 12.47% of a bigger number, which is why 5 × 12.47% (about 62%) is less than the 80% total growth.

You can also run it forwards. If the same 12.47% carried on for 3 more years, 18,000 would grow to about **25,612**. That's a projection, not a promise: CAGR describes the past, and the future can be different.

## Why CAGR isn't the same as the average return

This is where CAGR earns its keep. Here's a portfolio over five years with returns of +20%, −10%, +30%, −5% and +15%:

| Year | Return | Value at end of year |
|---|---|---|
| Start | — | 10,000 |
| 1 | +20% | 12,000 |
| 2 | −10% | 10,800 |
| 3 | +30% | 14,040 |
| 4 | −5% | 13,338 |
| 5 | +15% | 15,339 |

The **simple average** of the five returns is (20 − 10 + 30 − 5 + 15) ÷ 5 = **10% a year**. But 10,000 growing at 10% a year for five years would reach 16,105, not 15,339.

The **CAGR** is (15,339 ÷ 10,000)^(1/5) − 1 = **8.93% a year**, and that's the rate that actually matches the money in the account.

The gap comes from losses. A 50% fall followed by a 50% rise doesn't get you back to where you started: 10,000 × 0.5 × 1.5 = **7,500**. The average of −50% and +50% is 0%, yet you lost a quarter of your money. CAGR over those two years is −13.4% a year, which tells the true story. When a fund or scheme advertises an "average annual return", ask for the CAGR too.

## Doubling time and the rule of 72

The Agints calculator also shows a **doubling time**: how many years it would take to double at the CAGR you've worked out. It uses the exact formula:

**Doubling time = ln(2) ÷ ln(1 + CAGR)**

There's a well-known mental shortcut called the **rule of 72**: divide 72 by the growth rate in percent. Here's how close it gets:

| Yearly growth | Rule of 72 | Exact doubling time |
|---|---|---|
| 4% | 18.0 years | 17.7 years |
| 6% | 12.0 years | 11.9 years |
| 8% | 9.0 years | 9.0 years |
| 10% | 7.2 years | 7.3 years |
| 12% | 6.0 years | 6.1 years |
| 15% | 4.8 years | 5.0 years |
| 20% | 3.6 years | 3.8 years |

The rule is very close between about 6% and 10% and drifts at higher rates. For our 12.47% example, the exact doubling time is **5.9 years**.

## Negative CAGR

CAGR works for shrinking values too. If 10,000 falls to 7,000 over 3 years, the CAGR is (0.7)^(1/3) − 1 = **−11.21% a year**. The calculator shows that as a negative percentage, and shows a dash for the doubling time, because a shrinking value never doubles.

The start and end values must both be above zero. A business that went from a loss to a profit, for instance, can't be described with CAGR, because the formula can't take the root of a negative number in a meaningful way.

## Where CAGR is used

- **Business growth.** If revenue grew from 2.4 million to 3.1 million over 4 years, the CAGR is **6.61% a year**. That's easier to compare with a competitor than two pairs of revenue figures.
- **Investments.** CAGR is the yearly return you actually got, so you can compare a share, a fund and a property held for different lengths of time. For money you put in yourself, including fees, the [ROI calculator](/tools/roi-calculator) gives both the total and the yearly figure.
- **Prices and salaries.** You can work out how fast rent, school fees or your pay has grown per year. The [inflation calculator](/tools/inflation-calculator) shows the opposite side: how rising prices shrink what money buys.
- **Users, followers or visitors.** Growth from 120,000 to 150,000 over two and a half years is a CAGR of **9.34%**. The calculator accepts decimal years.

## What CAGR hides

CAGR is a summary, so it leaves things out:

- **The bumps along the way.** Two investments can have the same CAGR, one smooth and one wild. CAGR says nothing about risk.
- **Money added or taken out.** CAGR only looks at a start and an end value. If you added savings every month, the end value includes your own deposits, and CAGR will overstate the growth. For regular deposits, use a [SIP calculator](/tools/sip-calculator) or the [compound interest calculator](/tools/compound-interest-calculator) instead.
- **Cherry-picked dates.** Starting from the bottom of a crash or ending at a peak makes any CAGR look impressive. Check which years were chosen.

For a one-off change rather than a yearly rate, the [percentage increase and decrease guide](/blog/percentage-increase-and-decrease) explains the simpler sum.

## How to calculate CAGR with Agints

1. Open the [CAGR calculator](/tools/cagr-calculator).
2. Enter the **Start value**, such as the first year's revenue or the amount at the start.
3. Enter the **End value**.
4. Enter the number of **Years** between them. Decimals work, so 2.5 means two and a half years.
5. Read **CAGR**, **Total growth** (the whole change as a percentage) and **Doubling time**.

If you see "Use values above zero.", one of the three boxes is empty, zero or negative.

## Frequently asked questions

### How do I count the years for CAGR?

Count the time between the two values, not the number of years named. From the end of 2021 to the end of 2026 is 5 years, even though six calendar years are mentioned.

### Is CAGR the same as annualised return?

For a single amount at the start and a single value at the end, with nothing added or taken out, yes. Both use the same formula.

### Can I calculate CAGR in Excel or Google Sheets?

Yes. With the start value in A1, the end value in B1 and the years in C1, use =(B1/A1)^(1/C1)-1 and format the cell as a percentage.

### What is a good CAGR?

There's no universal figure. Compare it with something relevant: inflation for prices and salaries, a market index for investments, or competitors for business revenue.

### Why is CAGR lower than the average of my yearly returns?

Because losses hurt more than equal gains help. After a fall, you need a bigger percentage rise to get back to where you were. The simple average ignores that, while CAGR follows the real money.
