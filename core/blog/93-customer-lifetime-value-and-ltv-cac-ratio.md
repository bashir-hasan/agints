---
title: How to calculate customer lifetime value and the LTV to CAC ratio
description: Work out customer lifetime value (LTV) from order value, frequency, lifespan and margin, compare it with acquisition cost (CAC), and find the payback period.
date: 2026-12-28
tool: customer-lifetime-value
---
> **Quick answer:** Customer lifetime value is the gross profit one customer brings in while they stay: average order value × orders per year × years they stay × gross margin. A customer spending 40 four times a year for 3 years at a 50% margin is worth **240**. If winning that customer costs 60, the LTV to CAC ratio is **4 : 1** and you earn the 60 back in **9 months**.

Every business pays something to win a customer: ads, discounts, sales time, referral rewards. Whether that spending makes sense depends on what the customer is worth after they've arrived. Customer lifetime value (LTV, sometimes CLV) is the number that answers it. Set beside customer acquisition cost (CAC), it tells you whether growth is making money or quietly losing it.

The free [customer lifetime value calculator](/tools/customer-lifetime-value) works out LTV, lifetime revenue, the LTV : CAC ratio and the months to win back CAC. This guide shows the maths, the shortcuts for subscriptions, and the mistakes that make LTV look better than it is.

## The four numbers behind LTV

The simple version needs four inputs, all of which you can usually get from your sales records:

- **Average order value:** total sales ÷ number of orders over a period.
- **Orders per year:** how often a typical customer buys. Orders in a year ÷ customers who bought that year.
- **Years a customer stays:** how long a typical customer keeps buying before they drift away.
- **Gross margin:** what's left of each sale after the direct cost of providing it, as a percentage. The guide to [profit margin vs markup](/blog/profit-margin-vs-markup) explains how to work it out.

**LTV = average order value × orders per year × years × gross margin**

Using gross margin rather than revenue is the important part. A customer who spends 480 with you isn't worth 480 if half of that goes on stock, packaging and delivery.

## A worked example

A small online shop finds that customers spend 40 per order, order 4 times a year, stay for about 3 years, and the gross margin is 50%.

1. Revenue per year: 40 × 4 = 160.
2. Lifetime revenue: 160 × 3 = **480**.
3. Lifetime value (gross profit): 480 × 50% = **240**.

So each new customer is worth about 240 of gross profit over their lifetime. That's the most the shop could spend to win one and still break even on them, before any other overheads.

## Customer acquisition cost (CAC)

**CAC = total spent on winning customers ÷ number of new customers won**

Count everything that goes into winning new customers over a period: advertising, sales staff time, sign-up discounts, referral payments and agency fees. If the shop spent 3,000 last quarter and gained 50 new customers, CAC is 3,000 ÷ 50 = **60**.

Only count *new* customers. Spending on keeping existing customers is a cost too, but mixing it in makes CAC look higher and harder to act on. If you run paid ads, the [CPM, CPC and CTR calculator](/tools/ad-cost-calculator) works out cost per conversion for a single campaign, which is a good starting point.

## The LTV to CAC ratio

**LTV : CAC = lifetime value ÷ acquisition cost**

For the shop: 240 ÷ 60 = **4 : 1**. Each customer brings in four times what it cost to win them.

A common rule of thumb treats **3 : 1 or better** as healthy, and the calculator uses that line in its note. It's a guide, not a law:

- **Around 1 : 1 or below:** you're spending about as much to win customers as they bring in, or more. Growth loses money once overheads are counted.
- **Around 3 : 1:** each customer covers their own cost and leaves room for overheads and profit.
- **Far above 3 : 1:** good, but it can mean you're under-spending on growth and could afford to win more customers.

Here's how each input moves the ratio from the example's 4 : 1:

| Change | Lifetime value | LTV : CAC | Months to win back CAC |
|---|---|---|---|
| The example: 40 × 4 a year × 3 years, 50% margin, CAC 60 | 240 | 4.0 : 1 | 9.0 |
| Customers stay 2 years, not 3 | 160 | 2.7 : 1 | 9.0 |
| Margin falls to 30% | 144 | 2.4 : 1 | 15.0 |
| CAC rises to 100 | 240 | 2.4 : 1 | 15.0 |
| 5 orders a year, not 4 | 300 | 5.0 : 1 | 7.2 |
| Average order 45, not 40 | 270 | 4.5 : 1 | 8.0 |

Losing a year of customer lifespan drops the ratio below 3 : 1 without changing the payback time. That's why keeping customers is often as valuable as winning them.

## Payback period: how long until a customer pays for themselves

The ratio says whether a customer is worth it eventually. The payback period says how long you wait for the money.

**Months to win back CAC = CAC ÷ monthly gross profit per customer**

For the shop, monthly gross profit is 40 × 4 × 50% ÷ 12 ≈ 6.67, so the payback is 60 ÷ 6.67 = **9 months**.

A long payback ties up cash. Even with a healthy ratio, if it takes two years to earn back CAC, you need the money to fund that gap, which matters a lot for a small business. If cash is tight, the [cash runway calculator](/tools/runway-calculator) shows how long your current money lasts.

## The subscription shortcut: churn

For subscriptions and memberships, you often know the monthly **churn rate** (the share of customers who cancel each month) better than the average lifespan. The two are linked: average lifetime in months ≈ 1 ÷ monthly churn.

**LTV ≈ monthly revenue per customer × gross margin ÷ monthly churn**

A subscription of 20 a month, with a 70% margin and 5% of customers cancelling each month:

- Average lifetime: 1 ÷ 0.05 = 20 months
- LTV: 20 × 70% ÷ 0.05 = **280**

| Monthly churn | Average lifetime | LTV |
|---|---|---|
| 3% | about 33 months | about 467 |
| 5% | 20 months | 280 |
| 8% | 12.5 months | 175 |

To enter this in the calculator, use the monthly price as the order value, 12 orders a year, and the lifetime in years (20 months is about 1.67 years). The shortcut assumes churn stays the same every month, which is rarely exactly true, so treat it as an estimate.

## Mistakes that make LTV look too good

- **Using revenue instead of profit.** In the example, revenue-based LTV is 480 and the ratio would look like 8 : 1. Profit-based it's 240 and 4 : 1. Always say which one you mean.
- **Guessing the lifespan.** New businesses don't have years of history. Use what you've actually seen, and be cautious. Assuming customers stay 5 years when the data shows 2 more than doubles LTV.
- **Averaging very different customers.** If a few big buyers make up most of your sales, the average hides them. Work out LTV separately for each type of customer or each way you win them.
- **Ignoring discounts and refunds.** Take sign-up discounts, returns and refunds out of the average order value.
- **Leaving costs out of CAC.** Free trials, sales salaries and tools all count.

This simple model also doesn't discount future profit to today's money, so profit far in the future counts the same as profit now. For long lifespans, that makes LTV look a little higher than it really is.

## How to use the customer lifetime value calculator

1. Open the [customer lifetime value calculator](/tools/customer-lifetime-value).
2. Enter the **Average order value**.
3. Enter **Orders per year** for a typical customer.
4. Enter **Years a customer stays**. Decimals work, so 18 months is 1.5.
5. Enter your **Gross margin (%)**.
6. Enter your **Cost to win a customer (CAC)**.
7. Read **Lifetime value (profit)**, **Lifetime revenue**, **LTV : CAC** and **Months to win back CAC**. A short note says whether the ratio is above or below 3 : 1.

It all runs in your browser, so your business figures stay on your device. To see whether the whole business covers its costs, the [break-even calculator](/tools/break-even-calculator) is the natural next step.

## Frequently asked questions

### How do you calculate customer lifetime value?
Multiply average order value by orders per year, years a customer stays and gross margin. 40 × 4 × 3 × 50% = 240.

### What is a good LTV to CAC ratio?
A common rule of thumb is 3 : 1 or better. Below about 1 : 1 you're paying more to win customers than they bring in. Well above 3 : 1 may mean you could spend more on growth.

### How do I work out CAC?
Divide everything you spent on winning new customers in a period by the number of new customers you won in that period. 3,000 spent for 50 new customers is a CAC of 60.

### Should LTV use revenue or profit?
Profit is the safer choice, using gross margin. Revenue-based LTV ignores the cost of what you sell and can make the ratio look twice as good as it is.

### How do I calculate LTV for a subscription?
Divide monthly revenue per customer × gross margin by the monthly churn rate. 20 a month at 70% margin with 5% churn gives about 280.

### What is the CAC payback period?
How many months of gross profit from a customer it takes to cover what you spent to win them: CAC ÷ monthly gross profit per customer.
