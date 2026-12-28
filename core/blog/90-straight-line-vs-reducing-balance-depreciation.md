---
title: Straight-line vs reducing-balance depreciation explained
description: How straight-line and reducing-balance (declining) depreciation work, with year-by-year tables, the formulas and how to choose the right method.
date: 2026-12-28
tool: depreciation-calculator
---
> **Quick answer:** Straight-line depreciation spreads an asset's cost evenly: (cost − value at the end) ÷ useful life, the same every year. Reducing-balance depreciation takes a fixed percentage of whatever value is left, so it's large in the first years and small later. A 10,000 machine worth 1,000 after 5 years loses 1,800 a year on straight line, but 4,000 in year one on double reducing balance.

When a business buys something it will use for years, such as a van, a laptop or a machine, it doesn't count the whole price as a cost in the year it pays. It spreads the cost over the years the asset is used. That spreading is depreciation. It doesn't move any money; it decides how much of the asset's cost lands in each year's accounts, and what the asset is shown as worth on the balance sheet.

The two methods people meet most are straight line and reducing balance. The free [depreciation calculator](/tools/depreciation-calculator) builds a year-by-year table for either one. This guide explains how each works and when each makes sense.

## The three numbers you need

Every depreciation method starts with the same inputs:

- **Cost:** what you paid for the asset, including delivery and set-up costs needed to get it working.
- **Residual value** (also called salvage or scrap value): what you expect it to be worth when you stop using it. The calculator calls this **Value at the end**.
- **Useful life:** how many years you expect to use it.

The amount to spread is the **depreciable amount**: cost minus residual value. The international accounting standard for fixed assets, IAS 16, defines it this way, and it lists straight line, diminishing (reducing) balance and units of production as example methods. It says a business should pick the method that best matches how the asset's benefit is used up, and review that choice at least at each financial year-end.

## Straight-line depreciation

**Yearly depreciation = (cost − residual value) ÷ useful life**

For a 10,000 machine expected to be worth 1,000 after 5 years:

(10,000 − 1,000) ÷ 5 = **1,800 a year**.

| Year | Depreciation | Value at year end |
|---|---|---|
| 1 | 1,800 | 8,200 |
| 2 | 1,800 | 6,400 |
| 3 | 1,800 | 4,600 |
| 4 | 1,800 | 2,800 |
| 5 | 1,800 | 1,000 |

The value falls by the same amount every year and lands exactly on the residual value. It's simple to work out, simple to explain, and it suits assets that give roughly the same use every year, like office furniture, a building fit-out or a piece of software used steadily.

## Reducing-balance depreciation

Reducing balance (also called declining balance or diminishing balance) charges a fixed **percentage** of the value still left at the start of each year. Because the value shrinks, so does each year's charge.

A common version is **double declining balance**: take the straight-line percentage and double it. With a 5-year life, straight line writes off 1/5 = 20% a year, so double declining uses 40% a year. This is the version the calculator uses, shown as **Reducing balance (double)**.

**Yearly depreciation = value at the start of the year × (2 ÷ useful life)**

Same machine, 40% a year:

| Year | Depreciation | Value at year end |
|---|---|---|
| 1 | 4,000 | 6,000 |
| 2 | 2,400 | 3,600 |
| 3 | 1,440 | 2,160 |
| 4 | 864 | 1,296 |
| 5 | 296 | 1,000 |

Two details matter here:

1. **The residual value isn't taken off first.** The 40% is applied to the full value left, not to cost minus residual value.
2. **The value never drops below the residual value.** On its own, 40% a year would never reach exactly 1,000, so the last year is just whatever brings the value down to it: 1,296 − 1,000 = 296. The calculator also stops early if the value hits the residual value before the last year.

Reducing balance suits assets that lose most of their usefulness or market value early: vehicles, computers and phones, and machines that get less reliable with age.

## The two side by side

| Year | Straight-line charge | Reducing-balance charge | Straight-line value | Reducing-balance value |
|---|---|---|---|---|
| 1 | 1,800 | 4,000 | 8,200 | 6,000 |
| 2 | 1,800 | 2,400 | 6,400 | 3,600 |
| 3 | 1,800 | 1,440 | 4,600 | 2,160 |
| 4 | 1,800 | 864 | 2,800 | 1,296 |
| 5 | 1,800 | 296 | 1,000 | 1,000 |
| **Total** | **9,000** | **9,000** | | |

Both methods write off the same 9,000 in total. The difference is timing: reducing balance puts 6,400 of it into the first two years, against 3,600 for straight line. That means lower reported profit early on and higher later, but no difference over the whole life.

## What changes when the residual value is high or zero

The residual value affects the two methods differently.

**Residual value of zero.** Straight line becomes 10,000 ÷ 5 = 2,000 a year. Double declining still runs 4,000, 2,400, 1,440, 864, but the last year has to write off everything left, 1,296, which is larger than year four. That's normal for the double method when nothing is expected at the end.

**High residual value.** With 3,000 at the end, double declining charges 4,000 and 2,400, then only 600 in year three to land on 3,000, and nothing after that. The asset is fully depreciated two years early. If that doesn't reflect how you'll really use it, straight line is the better fit.

## Another way to set the percentage

Some accountants pick a reducing-balance rate that lands exactly on the residual value at the end of the life instead of doubling the straight-line rate:

**Rate = 1 − (residual value ÷ cost)^(1 ÷ useful life)**

For 10,000 down to 1,000 over 5 years, that's 1 − 0.1^0.2 ≈ **36.9% a year**, giving charges of about 3,690, 2,329, 1,469, 927 and 585. The calculator uses the double rate, so use this formula by hand if your accountant or your tax rules call for a different percentage.

## Accounts and tax can use different rules

The depreciation in your accounts and the deduction your tax authority allows are often not the same. Many countries set their own tax rates, pools or allowances for different kinds of asset, which can differ from the method you use in your books. Use the calculator to plan and to understand the pattern, and check the tax treatment with your accountant or your tax authority's guidance.

## How to use the depreciation calculator

1. Open the [depreciation calculator](/tools/depreciation-calculator).
2. Enter the **Cost of the asset**.
3. Enter the **Value at the end** you expect. Enter 0 if you expect nothing.
4. Enter the **Useful life (years)**, as a whole number.
5. Choose the **Method**: Straight line or Reducing balance (double).
6. Read the table: depreciation and value at the end of each year.

It works in your browser; nothing is sent anywhere. If you're weighing whether the asset pays for itself, the [ROI calculator](/tools/roi-calculator) and the guide on the [break-even point](/blog/break-even-point-explained) are useful next steps.

## Frequently asked questions

### What is the formula for straight-line depreciation?
(Cost − residual value) ÷ useful life. A 10,000 asset worth 1,000 after 5 years depreciates by 1,800 a year.

### How is reducing-balance depreciation calculated?
Multiply the value left at the start of each year by a fixed rate. In double declining balance the rate is 2 ÷ useful life, so 40% for a 5-year life. The value is never taken below the residual value.

### Which depreciation method is better?
Neither is better in general. Straight line suits assets used evenly over their life; reducing balance suits assets that lose value or usefulness fastest when new, like vehicles and computers. Both write off the same total.

### Why is my last year's reducing-balance charge different?
A percentage of a shrinking amount never lands exactly on the residual value, so the final year is set to whatever brings the value down to it. That can be smaller or larger than the year before.

### Does depreciation affect cash?
No. The cash goes out when you buy the asset. Depreciation only decides how that cost is spread across the years in your accounts.

### Can I use the calculator for tax depreciation?
You can use it to see the pattern, but tax rules often set their own rates and methods. Check with your accountant or tax authority.
