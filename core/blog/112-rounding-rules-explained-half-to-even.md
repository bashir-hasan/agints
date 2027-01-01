---
title: Rounding rules explained, including rounding half to even
description: How to round to decimal places and significant figures, what happens with an exact half, and why banking, science and software often round half to even.
date: 2027-01-01
tool: rounding-calculator
---
> **Quick answer:** Look at the first digit you are dropping. If it is 4 or less, leave the last kept digit alone; if it is 6 or more, add one to it. An exact 5 is the only tricky case: the school rule rounds it up (2.5 becomes 3), while "round half to even" picks the even neighbour (2.5 becomes 2, 3.5 becomes 4), so halves go up and down equally often and totals don't drift.

Rounding feels like something you learned once and never need to think about again. Then a spreadsheet and a calculator give different answers for the same number, or a column of rounded prices doesn't add up to the rounded total, and the details suddenly matter.

This guide covers the basic rule, the different ways of handling an exact half, rounding up and down, significant figures, and why computers sometimes seem to round wrongly. The free [rounding calculator](/tools/rounding-calculator) shows a number rounded normally, rounded up, rounded down and to significant figures side by side.

## The basic rule

To round to a number of decimal places:

1. Find the last digit you want to keep.
2. Look at the digit straight after it.
3. If that digit is 0–4, keep the last digit as it is and drop everything after it.
4. If it is 5–9, add one to the last digit and drop everything after it.

**Examples**

- 3.14159 to 2 decimal places: the kept digits are 3.14, the next digit is 1, so the answer is 3.14.
- 1234.5678 to 2 decimal places: the next digit after 1234.56 is 7, so it becomes 1234.57.
- 1234.5678 to 0 decimal places (a whole number): the next digit is 5, so it becomes 1235.

Only the first dropped digit matters. 2.449 to one decimal place is 2.4, not 2.5: you don't round the 9 first and let it ripple back. Rounding in several steps like that is called double rounding, and it can give a different answer from rounding once.

## The problem with exact halves

Digits 1–4 round down and 6–9 round up: four each way. The digit 5 sits exactly in the middle, so any rule for it is a choice. Here are the common choices:

| Rule | 2.5 | 3.5 | −2.5 | −3.5 | Where it is used |
|---|---|---|---|---|---|
| Half up (towards the bigger number) | 3 | 4 | −2 | −3 | JavaScript's Math.round |
| Half away from zero | 3 | 4 | −3 | −4 | What most people learn at school; Excel's ROUND |
| Half to even (banker's rounding) | 2 | 4 | −2 | −4 | IEEE 754 default; Python's round(); often used in statistics and finance |
| Half down (towards zero) | 2 | 3 | −2 | −3 | Rare |

For positive numbers, half up and half away from zero agree. They only split on negatives, which is why different programs can disagree about −2.5. Microsoft's examples show Excel's ROUND turning −1.475 into −1.48, away from zero, while Mozilla's JavaScript reference says Math.round sends an exact half towards positive infinity, so −2.5 becomes −2.

## Why round half to even?

Always rounding halves up nudges results upwards on average. One rounding doesn't matter, but thousands do.

Here is a small demonstration. Take the ten numbers 0.5, 1.5, 2.5 and so on up to 9.5. Their exact total is 50.

- Round each one half up first, then add: 1 + 2 + 3 + … + 10 = **55**.
- Round each one half to even first, then add: 0 + 2 + 2 + 4 + 4 + 6 + 6 + 8 + 8 + 10 = **50**.

Half up added 5 to the total because every half went the same way. Half to even sent five halves up and five down, so the errors cancelled. That is why it is the default rounding mode in IEEE 754, the standard most computers follow for floating-point (decimal point) arithmetic, and why it is sometimes called banker's rounding or statistician's rounding.

Python uses it too: in Python 3, round(2.5) gives 2 and round(3.5) gives 4. If you expected 3 and got 2, that is the reason.

Half to even only applies to an exact half. 2.51 still rounds to 3, and 2.49 still rounds to 2.

## Rounding up and rounding down

Sometimes you don't want the nearest value; you want a guaranteed direction.

- **Round up (ceiling)**: go to the next value up whatever the dropped digits are. 3.141 to 2 decimal places rounds up to 3.15. Useful when you can't have too little: tins of paint, buses for a school trip, boxes to ship an order.
- **Round down (floor)**: go to the next value down. 3.149 rounds down to 3.14. Useful when you can't exceed a limit, such as how many whole items fit in a budget.
- **Truncate**: simply chop off the extra digits. For positive numbers this is the same as rounding down. For negative numbers it differs: truncating −2.7 gives −2, while the floor of −2.7 is −3.

On negative numbers, "up" means towards positive infinity. Rounding −2.5 up gives −2 and rounding it down gives −3. Excel's ROUNDUP and ROUNDDOWN work differently: they mean away from zero and towards zero.

## Significant figures

Decimal places count digits after the point. Significant figures count meaningful digits from the first non-zero one, wherever the point is.

| Number | 2 significant figures | 3 significant figures |
|---|---|---|
| 1234.5678 | 1200 | 1230 |
| 3.14159 | 3.1 | 3.14 |
| 0.0004567 | 0.00046 | 0.000457 |
| 0.125 | 0.13 (0.12 with half to even) | 0.125 |

Significant figures are useful when numbers are very different sizes. Rounding 0.0004567 to 3 decimal places gives 0.000, which throws away everything, while 3 significant figures keeps 0.000457. Science and engineering use significant figures to show how precise a measurement is. For very large or very small numbers, writing them in scientific notation, like 4.57 × 10⁻⁴, makes the significant figures obvious; the [scientific notation converter](/tools/scientific-notation-converter) does that.

## Why computers sometimes round "wrongly"

Type 1.005 into many programs, round it to 2 decimal places, and you get 1.00 instead of 1.01. It looks like a bug, but the cause is how computers store numbers. Most decimal fractions can't be stored exactly in binary, so 1.005 is actually held as 1.00499999999999989… That is just below the halfway point, so it rounds down.

This only affects numbers that end exactly in 5 at the rounding position, and the error is always in the last place. For money, where exact halves matter, accounting software usually stores amounts as whole cents or uses decimal arithmetic to avoid it.

## How to use the rounding calculator

1. Open the [rounding calculator](/tools/rounding-calculator).
2. Type your number.
3. Type the number of decimal places, from 0 (whole number) to 15.
4. Read four results, which update as you type:
   - **Rounded**: to the nearest value. An exact half goes to the bigger number, so 2.5 becomes 3 and −2.5 becomes −2.
   - **Rounded up**: the next value up (towards positive infinity).
   - **Rounded down**: the next value down (towards negative infinity).
   - **Significant figures**: the number rounded to as many significant figures as the decimal places you typed (1 when you choose 0). Here an exact half goes away from zero, so −2.5 to 1 significant figure is −3.

The calculator uses your browser's normal number arithmetic, so it shows the 1.005 effect described above. It doesn't have a half-to-even option: for that, use the table and rule in this guide, or a tool that offers banker's rounding, such as Python's round().

## Rounding and percentages that don't add up

If you round each part of a total separately, the rounded parts may not add up to the rounded total. Three equal shares of 100% are 33.33…% each; rounded to whole numbers they show 33% + 33% + 33% = 99%. This is normal and not an error. Reports often add a note such as "figures may not sum due to rounding". The guide on [how to calculate a percentage](/blog/how-to-calculate-a-percentage) covers the percentage side.

## Frequently asked questions

### Does 0.5 round up or down?
Under the school rule, it rounds up to 1. Under round half to even, it rounds to 0, because 0 is the even neighbour. Both are legitimate; check which one your teacher, exam board, company or software expects.

### What is banker's rounding?
Another name for round half to even: an exact half goes to whichever neighbour is even. 2.5 becomes 2, 3.5 becomes 4 and 4.5 becomes 4. It stops repeated rounding from pushing totals upwards.

### Why does Python round 2.5 to 2?
Python 3's built-in round() uses round half to even. 2 is the even neighbour of 2.5, so that is the answer. round(3.5) gives 4 for the same reason.

### What is the difference between decimal places and significant figures?
Decimal places count digits after the decimal point. Significant figures count meaningful digits starting from the first non-zero digit. 0.0004567 to 2 decimal places is 0.00, but to 2 significant figures it is 0.00046.

### How do you round a negative number?
Round the size of the number the usual way and keep the minus sign: −3.46 to one decimal place is −3.5. The only cases that differ between methods are exact halves, such as −2.5, which becomes −3 with half away from zero, −2 with half up, and −2 with half to even.

### Why does rounding 1.005 give 1.00?
Because 1.005 can't be stored exactly in binary. The computer holds a value a tiny bit smaller, which is below the halfway point, so it rounds down. Numbers that end in 5 at the rounding position are the ones affected.
