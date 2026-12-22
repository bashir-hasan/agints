---
title: How to calculate percentage increase and decrease
description: The percentage change formula with worked examples, plus how to reverse a change, combine several, find a yearly average and handle negative numbers.
date: 2026-12-22
tool: percentage-change-calculator
---
> **Quick answer:** Percentage change = (new value − old value) ÷ old value × 100. A positive result is an increase and a negative one is a decrease: going from 40 to 52 is (52 − 40) ÷ 40 × 100 = a 30% increase, and going from 52 back to 40 is a 23.08% decrease. Always divide by the value you started from.

Percentage change answers one question: compared with where it started, how much did something grow or shrink? It's how pay rises, price rises, test score improvements, website traffic and sales figures are usually reported, because a percentage lets you compare changes of very different sizes. A rise of 50 means a lot on a price of 100 and very little on a price of 10,000; as percentages, the difference is obvious.

The basic formula is short. The mistakes happen in the situations around it: working backwards, stacking changes, averaging over years and dealing with negative numbers. This guide covers each of those with numbers you can check.

## The formula, step by step

1. **Find the difference:** new value − old value.
2. **Divide by the old value.**
3. **Multiply by 100** to turn the result into a percentage.

If the answer is positive, it's an increase. If it's negative, it's a decrease, and you can drop the minus sign and say "a decrease of".

### Worked examples

| Situation | Old | New | Working | Result |
|---|---|---|---|---|
| Monthly rent | 1,200 | 1,500 | (1,500 − 1,200) ÷ 1,200 × 100 | 25% increase |
| Hourly pay | 40 | 52 | (52 − 40) ÷ 40 × 100 | 30% increase |
| Concert ticket price | 250 | 310 | (310 − 250) ÷ 250 × 100 | 24% increase |
| Weekly visitors | 52 | 40 | (40 − 52) ÷ 52 × 100 | 23.08% decrease |
| Test score | 20 | 80 | (80 − 20) ÷ 20 × 100 | 300% increase |

The last row often surprises people. Going from 20 to 80 is a **300% increase**, not 400%, even though 80 is four times 20. The increase is the extra 60, and 60 is three times the starting 20. A useful rule: an increase of X% means the new value is (100 + X)% of the old one, so a 300% increase means "four times as much" and a 100% increase means "double".

## Decreases can never go past 100%

A value can grow by any percentage, but it can only fall by 100% at most, because a 100% decrease takes it to zero. If you ever calculate a decrease of more than 100% on something that can't go below zero, like a price, a count of people or a weight, recheck which number you divided by.

## Working backwards: the original value before a change

Suppose you know the value *after* a change and the percentage, and want the value before. It's tempting to reverse the percentage, but that gives the wrong answer.

A salary is 52,000 after a 30% rise. Taking 30% off 52,000 gives 36,400, which is wrong. The 30% was worked out on the old salary, so 52,000 is 130% of it.

**Original = new value ÷ (1 + change as a decimal)**

- After a 30% increase: 52,000 ÷ 1.30 = **40,000**.
- After a 15% decrease: 68 ÷ 0.85 = **80**. (A 15% decrease leaves 85% of the original.)

The same idea is behind taking tax out of a price; our [VAT and GST guide](/blog/add-or-remove-vat-gst-from-price) covers that case in detail.

## Several changes in a row multiply, they don't add

When one change follows another, each new percentage is worked out on the result of the last one. That means you multiply the factors together.

A price rises 10% and then falls 10%:

- Start at 100.
- Up 10%: 100 × 1.10 = 110.
- Down 10%: 110 × 0.90 = **99**.

The overall change is 1.10 × 0.90 = 0.99, a 1% decrease, not zero.

Three rises of 20% in a row: 1.2 × 1.2 × 1.2 = 1.728, an overall **72.8% increase**, not 60%.

A mix of changes, say +10%, −5% and +20%: 1.10 × 0.95 × 1.20 = 1.254, an overall **25.4% increase**.

To combine any list of changes: turn each into a factor (a 7% rise is 1.07, a 7% fall is 0.93), multiply them together, subtract 1 and multiply by 100.

## Average yearly change: why you can't just divide

Rent went from 1,200 to 1,500 over three years. That's a 25% increase overall. Is it about 8.33% a year? Not quite.

Because each year's rise is built on the year before, the yearly rate that gets you from 1,200 to 1,500 in three steps is:

**Yearly rate = (new ÷ old)^(1 ÷ years) − 1**

(1,500 ÷ 1,200)^(1/3) − 1 = 1.25^(1/3) − 1 ≈ 0.0772, or **7.72% a year**.

Check it: 1,200 × 1.0772 × 1.0772 × 1.0772 ≈ 1,500. Using 8.33% each year would overshoot to about 1,526.

This is called the compound annual growth rate. The [CAGR calculator](/tools/cagr-calculator) works it out from a start value, an end value and a number of years.

## Comparing with inflation: is a pay rise really a rise?

If your pay rises 5% in a year when prices rise 3%, your buying power doesn't rise by 2%. You divide, rather than subtract:

1.05 ÷ 1.03 − 1 ≈ 0.0194, a **real rise of about 1.94%**.

Subtracting gives a close answer when both numbers are small, but the gap grows when inflation is high. The [inflation calculator](/tools/inflation-calculator) shows what an amount will be worth after a number of years at a given rate.

## Percentage change vs percentage difference

Percentage change has a direction: there's an old value and a new value. Sometimes you just want to compare two numbers with no "before" and "after", such as two shop prices or two people's results. For that, some people use the **percentage difference**, which divides by the average of the two:

**Percentage difference = |A − B| ÷ ((A + B) ÷ 2) × 100**

For 40 and 52 that's 12 ÷ 46 × 100 ≈ **26.09%**, the same whichever number you put first. Compare that with the percentage change: 30% going up from 40, 23.08% going down from 52. Use the change when time or order matters, and say which one you're using when it doesn't.

## Negative and zero starting values

**Zero:** You can't divide by zero, so there's no percentage change from a starting value of 0. Going from 0 to 25 sign-ups is best reported as "from 0 to 25".

**Negative numbers:** Profit and temperature can be negative, and the plain formula then gives a misleading sign. A loss of 200 turning into a profit of 50 is clearly an improvement, but (50 − (−200)) ÷ (−200) gives −125%. The usual fix is to divide by the *size* of the old value, ignoring its sign:

(50 − (−200)) ÷ |−200| × 100 = **125% increase**.

That's what the Agints calculator does. Even so, percentage changes across zero are hard for readers to picture, so it's often clearer to give the two numbers alongside the percentage.

## How to use the percentage change calculator

1. Open the free [percentage change calculator](/tools/percentage-change-calculator).
2. Type the starting figure in **Old value**.
3. Type the later figure in **New value**.
4. Read the result as you type. It's labelled **Increase** or **Decrease**, shown to two decimal places, along with the **Difference** between the two values.

If the old value is 0, the calculator tells you it can't be zero rather than showing a meaningless number. It runs in your browser and remembers your last numbers on your device. For other percentage questions, such as finding 15% of a number, use the [percentage calculator](/tools/percentage-calculator) or read [how to calculate a percentage](/blog/how-to-calculate-a-percentage).

## Frequently asked questions

### What is the formula for percentage increase?
Subtract the old value from the new one, divide by the old value and multiply by 100. From 1,200 to 1,500 is (1,500 − 1,200) ÷ 1,200 × 100 = 25%.

### How do I calculate a percentage decrease?
Use the same formula. The answer comes out negative, which means a decrease. From 52 to 40 is (40 − 52) ÷ 52 × 100 = −23.08%, a decrease of 23.08%.

### Why is going up 30% and down 30% not the same amount?
Because each percentage is worked out on a different starting value. 40 up 30% is 52, but 52 down 30% is 36.4. To get from 52 back to 40, you need a 23.08% decrease.

### Is a 100% increase the same as doubling?
Yes. A 100% increase adds the whole original amount again, so the result is twice the start. A 200% increase is three times the start.

### How do I find the original number before a percentage increase?
Divide the new number by 1 plus the increase as a decimal. If 52,000 is after a 30% rise, the original is 52,000 ÷ 1.30 = 40,000.

### Can I add up percentage changes from several years?
No, because each change is worked out on the previous year's value. Multiply the factors instead: +10% then −10% is 1.10 × 0.90 = 0.99, an overall 1% decrease.
