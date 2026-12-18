---
title: How compound interest works, with real numbers
description: Compound interest is interest on interest. See the formula, a year-by-year example, how compounding frequency and time change the result, and the rule of 72.
date: 2026-12-18
tool: compound-interest-calculator
---
> **Quick answer:** Compound interest means each period's interest is added to your balance, so the next period's interest is worked out on a bigger amount. The formula is A = P × (1 + r/n)^(n×t). 10,000 at 7% a year, compounded monthly, grows to about 20,097 in 10 years, compared with 17,000 under simple interest.

Simple interest pays the same amount every year because it's always worked out on what you first put in. Compound interest pays a little more each year because it's worked out on what you have now, including interest already earned. The difference is small at first and large later, and that change over time is the whole story of compounding.

The free [compound interest calculator](/tools/compound-interest-calculator) shows the final amount, how much you put in and how much is interest, for any rate, length, compounding frequency and monthly addition. Everything runs in your browser. The rest of this guide explains what the numbers mean.

## Interest on interest, year by year

Put 1,000 into an account paying 10% a year, added once a year, and leave it alone:

| Year | Interest that year | Balance at the end |
|---|---|---|
| 1 | 100.00 | 1,100.00 |
| 2 | 110.00 | 1,210.00 |
| 3 | 121.00 | 1,331.00 |
| 4 | 133.10 | 1,464.10 |
| 5 | 146.41 | 1,610.51 |

With simple interest you'd get 100 every year and have 1,500 after five years. Compounding adds an extra 110.51, because each year's 10% is taken on a slightly larger balance. The interest column keeps climbing; that climb is what people mean by "interest on interest".

## The formula

For a single amount with no additions:

**A = P × (1 + r/n)^(n × t)**

- **A** is the final amount.
- **P** is what you start with.
- **r** is the yearly rate as a decimal (7% = 0.07).
- **n** is how many times a year interest is added (1 yearly, 4 quarterly, 12 monthly, 365 daily).
- **t** is the number of years.

Example: 10,000 at 7%, monthly, for 10 years.
r/n = 0.07 ÷ 12 ≈ 0.005833, and n × t = 120.
A = 10,000 × 1.005833^120 ≈ **20,097**.

## Does daily compounding make a big difference?

Less than most people expect. Here is 10,000 at 7% for 10 years with nothing added:

| Interest added | Final amount | Interest earned |
|---|---|---|
| Simple (no compounding) | 17,000.00 | 7,000.00 |
| Yearly | 19,671.51 | 9,671.51 |
| Quarterly | 20,015.97 | 10,015.97 |
| Monthly | 20,096.61 | 10,096.61 |
| Daily | 20,136.18 | 10,136.18 |

The big jump is from simple to yearly compounding. After that, adding interest more often gives a little more each step: daily beats monthly by under 40 here. The rate itself and the number of years matter far more than the frequency.

## The effective rate: AER and APY

Because frequency changes the result, banks often quote an *effective* yearly rate as well as the headline rate. In the UK this is called AER (annual equivalent rate); in the US it's APY (annual percentage yield). It answers: "if interest were added once a year, what rate would give the same result?"

The formula is (1 + r/n)^n − 1. For 7% compounded monthly that's about **7.23%**; for 7% compounded daily, about **7.25%**. When you compare savings accounts, compare the effective rates, not the headline ones.

## Time is the strongest ingredient

Here's what saving 100 a month at 7% (compounded monthly) turns into over different lengths of time, starting from nothing:

| Years | You put in | Final amount | Interest earned |
|---|---|---|---|
| 10 | 12,000 | 17,409 | 5,409 |
| 20 | 24,000 | 52,397 | 28,397 |
| 30 | 36,000 | 122,709 | 86,709 |
| 40 | 48,000 | 264,012 | 216,012 |

Doubling from 20 to 40 years doubles what you put in but multiplies the final amount by about five. In the 40-year row, interest makes up over 80% of the total. That's why starting a few years earlier often matters more than saving a little more each month later.

These figures assume a steady 7% every year, which real investments don't deliver. Savings accounts pay a known rate that can change; shares and funds go up and down. Use the numbers to understand the shape of compounding, not to predict a particular result.

## The rule of 72

To estimate how long it takes money to double, divide 72 by the yearly rate in percent.

| Yearly rate | Rule of 72 estimate | Exact (yearly compounding) |
|---|---|---|
| 4% | 18.0 years | 17.7 years |
| 7% | 10.3 years | 10.2 years |
| 10% | 7.2 years | 7.3 years |

It's a mental shortcut, close enough for rates between a few percent and the low teens. It also works in reverse for prices: at 6% inflation, prices roughly double in 12 years. The [inflation calculator](/tools/inflation-calculator) does that calculation exactly.

## Compounding works against you on debt

The same maths runs the other way on loans and credit cards. Unpaid interest is added to what you owe, and next month's interest is charged on the larger balance. A card at 24% a year that you don't pay down can grow quickly. If you're paying something off, the [debt payoff calculator](/tools/debt-payoff-calculator) shows how long it will take at a given monthly payment, and the guide on [how to calculate EMI](/blog/how-to-calculate-emi) explains how fixed loan payments are worked out.

## How to use the calculator

1. Open the [compound interest calculator](/tools/compound-interest-calculator).
2. Enter the **Starting amount**, the **Interest rate (% a year)** and the number of **Years**.
3. Choose how often **Interest added** happens: yearly, quarterly, monthly or daily.
4. Enter an amount **Added each month**, or 0 if you won't add anything.
5. Read the **Final amount**, **You put in** and **Interest earned**.

The calculator works month by month: it adds your monthly amount, then applies interest at the frequency you chose. With its default settings (1,000 to start, 7%, 10 years, monthly, 100 added each month) the final amount is about 19,419, of which 13,000 is money you put in and about 6,419 is interest.

To compare with no compounding at all, try the [simple interest calculator](/tools/simple-interest-calculator) with the same numbers.

## Frequently asked questions

### What is the difference between simple and compound interest?
Simple interest is worked out only on the original amount, so it's the same every year. Compound interest is worked out on the balance including earlier interest, so it grows each year.

### What is the formula for compound interest?
A = P × (1 + r/n)^(n×t), where P is the starting amount, r the yearly rate as a decimal, n the number of times interest is added each year, and t the number of years.

### Is monthly or daily compounding better?
Daily gives slightly more, but the difference is small. On 10,000 at 7% for 10 years, daily compounding beats monthly by about 40. Compare effective rates (AER or APY) to see the real difference between accounts.

### How long does it take to double my money?
Divide 72 by the yearly rate. At 7% that's about 10 years; at 4%, about 18. The exact figure at 7% with yearly compounding is 10.2 years.

### Does the calculator include tax or inflation?
No. It shows growth before any tax on interest and in money of the future, not today's value. Use the inflation calculator to see what a future amount is worth in today's money.

### Is my data private?
Yes. The calculator runs in your browser and nothing you type is uploaded or saved on a server.
