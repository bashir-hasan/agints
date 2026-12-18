---
title: How to add or remove VAT or GST from a price (and the mistake almost everyone makes)
description: Add VAT or GST by multiplying by 1 plus the rate. Remove it by dividing, not subtracting. Worked examples at 5%, 10%, 15%, 18% and 20%.
date: 2026-12-18
tool: vat-calculator
---
> **Quick answer:** To add VAT or GST, multiply the price by 1 plus the rate: at 20%, 100 × 1.20 = 120. To remove it from a price that already includes tax, divide by the same number: 120 ÷ 1.20 = 100. Don't take 20% off 120; that gives 96, which is wrong.

VAT (value added tax) and GST (goods and services tax) work the same way at the till: a percentage is added on top of the price before tax. The name changes from country to country, and so does the rate, but the arithmetic never does. That makes it easy once you know the two moves: multiply to add, divide to remove.

If you just want the answer, the free [VAT and sales tax calculator](/tools/vat-calculator) does both. Type the amount and the rate, choose whether the amount is before or including tax, and it shows the price before tax, the tax and the total. It runs in your browser, so nothing you type is sent anywhere.

## Adding tax: multiply by 1 plus the rate

Turn the rate into a decimal and add 1. A 15% rate becomes 1.15; 5% becomes 1.05; 18% becomes 1.18. Multiply the net price (the price before tax) by that number.

- 1,000 at 15% → 1,000 × 1.15 = **1,150**. The tax is 150.
- 2,000 at 18% → 2,000 × 1.18 = **2,360**. The tax is 360.
- 100 at 10% → 100 × 1.10 = **110**. The tax is 10.

You can also work out the tax first (1,000 × 0.15 = 150) and add it. Both give the same answer; multiplying by 1.15 is just one step instead of two.

## Removing tax: divide, don't subtract

This is where most mistakes happen. Suppose a receipt says 1,150 including 15% VAT, and you want the price before tax. It is tempting to take 15% off 1,150:

1,150 × 0.85 = 977.50 ✗

But 977.50 plus 15% is only 1,124.13, not 1,150. The answer is out by 22.50. The problem is that the 15% was worked out on the *net* price, not on the total, so you can't take 15% of the total and expect to land back where you started.

Divide by 1.15 instead:

1,150 ÷ 1.15 = **1,000** ✓, and the tax is 1,150 − 1,000 = **150**.

The same rule works at any rate: divide the gross price (the price including tax) by 1 plus the rate.

## The tax fraction: a shortcut for receipts

If you only need the tax inside a total, there's a fixed fraction for each rate. At 20%, the tax is always one sixth of the gross price, because 20 ÷ 120 = 1/6. So a 120 bill includes 20 of VAT, and a 99.99 bill includes about 16.66.

| Rate | To add tax, multiply by | To remove tax, divide by | Share of the gross price that is tax |
|---|---|---|---|
| 5% | 1.05 | 1.05 | 1/21 (about 4.76%) |
| 10% | 1.10 | 1.10 | 1/11 (about 9.09%) |
| 15% | 1.15 | 1.15 | 3/23 (about 13.04%) |
| 18% | 1.18 | 1.18 | 9/59 (about 15.25%) |
| 20% | 1.20 | 1.20 | 1/6 (about 16.67%) |

Notice that the share in the last column is always smaller than the rate. That gap is exactly why "take 20% off" gives the wrong net price.

## What rate should you use?

Rates are set by each government and change from time to time, so check the official source for the place and the product. As of December 2026, these are the main rates in some countries Agints visitors often ask about:

| Country | Tax | Main rate | Notes |
|---|---|---|---|
| United Kingdom | VAT | 20% | 5% reduced rate (for example home energy) and 0% for most food and children's clothes |
| Bangladesh | VAT | 15% | Several lower rates apply to specified goods and services |
| India | GST | 5% or 18% | Two main slabs since 22 September 2025, plus a 40% rate on some luxury and "sin" goods |
| Australia | GST | 10% | On most goods and services |
| New Zealand | GST | 15% | On most goods and services |
| Canada | GST or HST | 5% to 15% | 5% GST nationally; provinces with HST charge 13%, 14% or 15% combined |
| European Union | VAT | At least 15% | EU law sets 15% as the minimum standard rate; each country sets its own above that |

The United States has no national VAT or GST. Sales tax there is set by states and local areas, and it is usually added at the till rather than shown in the price tag. The maths is the same: multiply by 1 plus the combined rate.

## Rounding: why your total can be off by a cent

Tax is usually rounded to the nearest cent, paisa or penny. When an invoice rounds the tax on each line and then adds the lines up, the result can differ slightly from working out the tax on the total.

For example, three items at 0.99 each with 20% VAT:

- Tax on each line: 0.99 × 0.20 = 0.198, rounded to 0.20. Three lines give **0.60**.
- Tax on the total: 2.97 × 0.20 = 0.594, rounded to **0.59**.

Neither is a mistake; they're two accepted methods. If you're preparing invoices for a tax authority, check which method it expects and use it consistently. The calculator shows results to two decimal places.

## How to use the VAT calculator

1. Open the [VAT and sales tax calculator](/tools/vat-calculator).
2. Type the **Amount**.
3. Type the **Tax rate (%)**, for example 15 or 20.
4. Under **The amount is**, choose *Before tax (add tax)* if the price doesn't include tax yet, or *Including tax (remove tax)* if it does.
5. Read **Before tax**, **Tax** and **Including tax**. They update as you type.

Because it accepts any rate, it works for VAT, GST, HST or a US sales tax rate alike.

## Common situations

**You're a freelancer quoting a client.** Quote your net price, then add tax on the invoice. If you need a proper invoice, the free [invoice generator](/invoice) lets you set a tax rate and builds the document in your browser.

**You're claiming back VAT on a receipt.** Use the divide method or the fraction table to find the VAT inside the total. A 360 receipt at 20% VAT contains 60 of VAT.

**A shop shows prices including tax and gives a discount.** Take the discount off the shelf price first; the tax inside the price goes down by the same percentage. If you're checking a sale price, the [discount calculator](/tools/discount-calculator) helps.

**You need a markup before tax.** Work out your selling price first with the [markup calculator](/tools/markup-calculator), then add tax on top.

For general percentage questions beyond tax, the guide on [how to calculate a percentage](/blog/how-to-calculate-a-percentage) walks through the common cases.

## Frequently asked questions

### How do I add 20% VAT to a price?
Multiply by 1.2. A price of 250 becomes 250 × 1.2 = 300, so the VAT is 50.

### How do I remove 15% VAT from a total?
Divide by 1.15. A total of 1,150 becomes 1,150 ÷ 1.15 = 1,000, so the VAT inside it is 150. Taking 15% off the total gives the wrong answer.

### Why is VAT one sixth of the price at 20%?
Because the tax is 20 for every 100 before tax, so it is 20 out of a total of 120, which is one sixth. This only works for prices that already include VAT.

### Is GST worked out the same way as VAT?
Yes. Both are percentages added to the price before tax. Only the rate and the name change, so the same multiply and divide steps work.

### Does the calculator know my country's rate?
No. You type the rate, so it works for any country and any product, including reduced rates. Check the current rate with your tax authority.

### Is the VAT calculator private?
Yes. It runs entirely in your browser. Nothing you type is uploaded or stored on a server.
