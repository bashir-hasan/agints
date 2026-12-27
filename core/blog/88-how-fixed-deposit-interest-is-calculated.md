---
title: How fixed deposit interest is worked out (monthly, quarterly or yearly)
description: How fixed deposit (FD) interest is calculated, quarterly vs monthly or yearly compounding, payout vs cumulative FDs, tax and breaking a deposit early.
date: 2026-12-27
tool: fixed-deposit-calculator
---
> **Quick answer:** A cumulative fixed deposit grows by A = P × (1 + r/n)^(n × t), where P is the deposit, r the yearly rate as a decimal, n how many times a year interest is added and t the years. 1,00,000 at 9% for 3 years with interest added quarterly matures at about **1,30,605**, so the interest is about **30,605** before tax.

A fixed deposit (FD), also called a term deposit, time deposit or FDR, is money you leave with a bank for a set time at a set rate. The rate is fixed when you open it, which is the main attraction: you know in advance what you'll get back. What's less obvious is that two deposits with the same headline rate can pay different amounts, depending on how often the bank adds interest and whether it pays the interest out or keeps it in the deposit.

The free [fixed deposit calculator](/tools/fixed-deposit-calculator) works out the maturity amount, the interest and the effective yearly rate for any deposit. It runs in your browser and keeps nothing. This guide explains how the bank gets to its figure, so you can check it.

## The maturity formula

For a cumulative FD, where interest stays in the deposit until the end:

**A = P × (1 + r ÷ n)^(n × t)**

- **A** is the amount at maturity.
- **P** is the amount you deposit.
- **r** is the yearly interest rate as a decimal (9% = 0.09).
- **n** is how many times a year interest is added: 1 for yearly, 4 for quarterly, 12 for monthly.
- **t** is the term in years.

**Worked example: 1,00,000 at 9% for 3 years, quarterly.**

1. Rate per quarter: 0.09 ÷ 4 = 0.0225.
2. Number of quarters: 4 × 3 = 12.
3. 1.0225¹² ≈ 1.30605.
4. Maturity: 1,00,000 × 1.30605 ≈ **1,30,605**.
5. Interest: 1,30,605 − 1,00,000 = **30,605**.

Every quarter, the bank works out 2.25% of the current balance and adds it on. The next quarter's 2.25% is taken on the bigger amount, so the interest grows a little each time.

## Quarterly, monthly or yearly: how much difference?

Many banks in India add FD interest quarterly; State Bank of India, for example, describes its reinvestment deposits as compounded quarterly and paid at maturity. Other banks and countries use monthly or yearly. Here's the same 1,00,000 at 9% for 3 years:

| Interest added | Amount at maturity | Interest earned | Effective yearly rate |
|---|---|---|---|
| Yearly | 1,29,502.90 | 29,502.90 | 9.00% |
| Quarterly | 1,30,605.00 | 30,605.00 | 9.31% |
| Monthly | 1,30,864.54 | 30,864.54 | 9.38% |

The *effective yearly rate* is the rate that would give the same result if interest were added only once a year: (1 + r/n)ⁿ − 1. It's the fairest way to compare two deposits, because it takes the frequency into account. A deposit at 9.1% added yearly (effective 9.10%) pays less than one at 9% added quarterly (effective 9.31%).

The gap between quarterly and monthly is small, about 260 over three years here. The rate and the term matter far more than the frequency.

## Cumulative vs payout deposits

Most banks let you choose what happens to the interest.

- **Cumulative (reinvestment):** interest is added to the deposit and paid at the end, so it earns interest itself. This is what the calculator works out.
- **Payout (non-cumulative):** interest is paid into your savings account every month or quarter. The deposit stays at the same size, so it earns **simple interest**.

For 1,00,000 at 9% for 3 years:

| Type | What you receive | Total interest |
|---|---|---|
| Cumulative, quarterly | 1,30,605 at the end | 30,605 |
| Quarterly payout | 2,250 every quarter | 27,000 |
| Monthly payout | 750 every month | 27,000 |

The payout option gives you a regular income, which is why it's popular with retired people. The cost is the interest-on-interest you give up: 3,605 over three years in this example. If you don't need the income, the cumulative option grows faster. The guide on [simple interest vs compound interest](/blog/simple-interest-vs-compound-interest) explains the difference in more detail.

## Breaking a deposit early

You can usually close an FD before the end, but you'll earn less. A common rule is that the bank pays the rate for the time the money actually stayed, minus a penalty. State Bank of India, for example, cuts the rate by 0.50% on deposits up to ₹5 lakh and by 1% on larger deposits, and pays no interest on deposits held for under 7 days. Rules differ from bank to bank, so check yours before you open the deposit.

**Example (rates are illustrative):** you open 1,00,000 for 3 years at 9%, quarterly, but need the money after 2 years. If the bank's 2-year rate was 8.5% and the penalty is 0.5%, you're paid 8.0% for 2 years: about **1,17,166**, compared with about 1,18,320 at 8.5% and the 1,30,605 you'd have had at maturity.

If you might need part of the money, splitting it into two or three smaller deposits means you only break the one you need.

## Tax on FD interest

FD interest is usually taxable, and the calculator shows it before tax. How it's taxed depends on your country and income. In India, for example, banks deduct tax at source (TDS) once a year's interest from one bank passes a threshold; from April 2025 that threshold is ₹50,000, or ₹1,00,000 for senior citizens. TDS is an advance payment, not always your final tax.

To see what you keep, take your tax rate off the interest. If you pay 30% on the 30,605 in the main example, you keep about **21,424**. Comparing an FD with other savings is fairer on after-tax figures, and against inflation too: the guide on [how inflation shrinks the value of money](/blog/how-inflation-reduces-value-of-money) shows how to find the real return.

## How safe is a fixed deposit?

An FD's rate is fixed, but your money is only as safe as the bank and any deposit insurance behind it. In India, the DICGC insures up to ₹5,00,000 per depositor per bank, and that limit covers **principal and interest together**. A ₹5 lakh deposit at 9% grows to about ₹6,53,025 after 3 years, so part of it would sit above the cover. Many countries have a similar scheme with their own limit; check yours, and spread larger sums across banks if needed.

## How to use the fixed deposit calculator

1. Open the [fixed deposit calculator](/tools/fixed-deposit-calculator).
2. Enter the **Deposit** amount.
3. Enter the **Interest rate (% a year)** the bank offers.
4. Enter the term in **Years**. For months, use a decimal: 18 months is 1.5.
5. Choose how often **Interest added**: yearly, quarterly or monthly. Your bank's deposit terms will say which.
6. Read **At maturity**, **Interest earned** and the **Effective yearly rate**.

The result is for a cumulative deposit, before tax. For a deposit that pays monthly instalments into a scheme instead, use the [recurring deposit (DPS) calculator](/tools/recurring-deposit-calculator). Everything runs on your device.

## Frequently asked questions

### How is FD interest calculated?
For a cumulative deposit, maturity = P × (1 + r/n)^(n × t). 1,00,000 at 9% for 3 years, added quarterly, matures at about 1,30,605, so the interest is about 30,605.

### Is quarterly compounding better than monthly?
No, monthly is slightly better at the same rate, because interest starts earning interest sooner. The difference is small: on 1,00,000 at 9% for 3 years it's about 260.

### What is the effective yearly rate on an FD?
It's the rate that gives the same result with interest added once a year: (1 + r/n)ⁿ − 1. 9% added quarterly is an effective 9.31% a year.

### Why does my bank's maturity figure differ slightly?
Banks may count interest by the exact number of days, use a slightly different term, or round at each step. Tax deducted at source also lowers what's credited. The calculator's figure should be very close.

### Should I choose a payout or cumulative FD?
Choose payout if you need regular income from the interest. Choose cumulative if you don't, because the interest is reinvested and earns more by the end.

### Does the calculator include tax?
No. It shows interest before tax. Take your own tax rate off the interest earned to see what you keep.
