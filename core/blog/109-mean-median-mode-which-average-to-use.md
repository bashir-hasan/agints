---
title: "Mean, median and mode: which average to use"
description: How the mean, median and mode are worked out, why they give different answers for the same list, and which one to use for prices, pay, scores and sizes.
date: 2027-01-01
tool: average-calculator
---
> **Quick answer:** The mean adds everything up and divides by how many there are. The median is the middle value once the list is sorted. The mode is the value that comes up most often. Use the mean when the numbers are fairly even, the median when a few very big or very small values would pull the mean off, and the mode for the most common choice, such as a shoe size.

"Average" sounds like one number, but it is really a family of three. For some lists they all agree. For others they disagree by a lot, and picking the wrong one paints a misleading picture. This guide shows how each one is worked out, when they split apart, and how to choose.

The free [average calculator](/tools/average-calculator) gives all three at once, along with the sum, count, smallest, largest, range and standard deviation, so you can see how your numbers behave before you pick one.

## The three averages in one example

Take the test scores 72, 85, 90, 66, 85 and 78.

**Mean.** Add them up and divide by the count: 72 + 85 + 90 + 66 + 85 + 78 = 476, and 476 ÷ 6 = 79.33.

**Median.** Sort the list: 66, 72, 78, 85, 85, 90. With six values there is no single middle one, so take the two in the middle (78 and 85) and find the halfway point: (78 + 85) ÷ 2 = 81.5. With an odd number of values, the median is simply the one in the middle.

**Mode.** 85 appears twice and every other score once, so the mode is 85.

| Average | How it is found | Answer for this list |
|---|---|---|
| Mean | Sum ÷ count | 79.33 |
| Median | Middle value of the sorted list | 81.5 |
| Mode | Most frequent value | 85 |

Three honest answers to "what was the average score?", and they differ by almost six points. None of them is wrong. They answer slightly different questions.

## Why one big number moves the mean but not the median

Here is where the choice really matters. Imagine seven people on a small team, with yearly pay in thousands: 28, 30, 31, 33, 35, 38 and 150. The last one is the owner.

- Mean: 345 ÷ 7 = 49.29 thousand
- Median: the fourth of seven sorted values, 33 thousand

Six of the seven people earn 38 thousand or less, yet the mean says "about 49 thousand". That is because the mean uses every value's size, so one very large value drags it upwards. The median only cares about position, so the owner's pay counts as "one value at the top" and nothing more.

Remove the owner and the two averages almost meet: the mean of the other six is 32.5 and the median is 32. The gap between mean and median is itself a useful signal. When they are far apart, a few extreme values are shaping the mean.

This is why pay and house prices are usually described with the median. A handful of very high salaries or mansions would make the mean look better than what a typical person sees.

## When the mode is the right answer

The mode is the only one of the three that works for things you can't add up. You can't take the mean of "red, blue, blue, green", but you can say blue is the most common.

With numbers, the mode helps when you need an actual value that people pick, not a point between values. A shop ordering shoes wants to know which size sells most, not that the mean size was 8.75. For the sizes 7, 8, 8, 8, 9, 9, 10 and 11 the mode is 8, the mean is 8.75 and the median is 8.5. Nobody wears an 8.75.

Two things to know about the mode:

- A list can have more than one. In 2, 3, 3, 5, 7, 7 and 40, both 3 and 7 appear twice. The calculator lists every tied value, so it shows "3, 7".
- A list can have none. If every value appears once, there is no mode, and the calculator shows a dash.

## Which average to use

| Situation | Best choice | Why |
|---|---|---|
| Test marks, heights, daily temperatures | Mean | Values are spread fairly evenly, and the mean uses all of them |
| Pay, house prices, time spent on a website | Median | A few very large values would pull the mean up |
| Shoe or clothing sizes, most popular product | Mode | You need a value people actually choose |
| Answers that are words or categories | Mode | Words can't be added or sorted into a middle |
| Small list with one odd reading, like a faulty sensor | Median | One bad value barely moves it |
| Totals matter, like average spend per order to plan revenue | Mean | Mean × count gives back the total; the median doesn't |

That last row is easy to overlook. If 200 orders have a mean of 31.50, the total is 200 × 31.50 = 6,300. You can't get a total back from a median, so for budgeting and forecasting the mean is usually what you need, even when the data is lopsided.

## What the other numbers tell you

The calculator shows a few extra figures that help you decide.

**Range** is the largest value minus the smallest. For the team's pay it is 150 − 28 = 122 thousand, a quick sign that the spread is wide.

**Standard deviation** measures how far values typically sit from the mean. Small means the values bunch together; large means they are spread out. For the test scores above it is 8.28. For the team's pay it is 41.23, which, next to a mean of about 49, warns that the mean is not a good summary.

There are two versions of standard deviation. The calculator divides by the count (the "population" version), which describes exactly the numbers you typed. If your list is a sample standing in for a larger group, statisticians divide by the count minus one instead, which gives a slightly larger answer: for 4, 8, 15, 16, 23 and 42 it is 13.49 rather than the 12.32 the calculator shows. For long lists the two are nearly the same.

## How to use the average calculator

1. Open the [average calculator](/tools/average-calculator).
2. Paste or type your numbers into the box. Separate them with spaces or new lines. If you use commas, put a space after each one ("4, 8, 15"), because a comma between two digits with no space, as in "4,8", is read as a decimal comma.
3. Read the mean, median and mode, plus the sum, count, smallest, largest, range and standard deviation. They update as you type.
4. Compare the mean with the median. If they are close, either is fine. If they are far apart, look at the largest and smallest values to see what is pulling the mean.

Negative numbers and decimals work. Your numbers stay in your browser: nothing is uploaded or saved.

## Common mistakes

**Averaging averages.** If one class of 10 has a mean of 80 and another class of 30 has a mean of 60, the overall mean is not 70. It is (10 × 80 + 30 × 60) ÷ 40 = 65, because the bigger class counts for more. For values that carry different weights, use the [weighted average calculator](/tools/weighted-average-calculator).

**Averaging percentages.** The same trap applies to rates. A 50% pass rate in a group of 4 and a 90% rate in a group of 100 don't average to 70%. Go back to the counts. The guide on [how to calculate a percentage](/blog/how-to-calculate-a-percentage) shows how.

**Forgetting to sort before finding the median.** The median is the middle of the sorted list, not the middle of the list as typed.

**Reporting one number without the others.** If you quote an average for pay or prices, saying which one you used ("median pay") helps readers read it correctly.

## Frequently asked questions

### Is the average the same as the mean?
In everyday speech, yes: "average" almost always means the mean, the sum divided by the count. In statistics, "average" can mean any measure of the centre, so the median and mode count too. If the difference matters, name the one you used.

### How do you find the median of an even number of values?
Sort the list and take the two values in the middle, then find the number halfway between them by adding them and dividing by 2. For 66, 72, 78, 85, 85, 90 the middle two are 78 and 85, so the median is 81.5.

### Can there be more than one mode?
Yes. If two or more values share the highest count, each of them is a mode. A list with two is called bimodal. If every value appears only once, there is no mode at all.

### Why is median income used instead of mean income?
Because pay is lopsided: a small number of very high earners pull the mean up, so it sits above what most people earn. The median is the middle earner, which is closer to a typical person's experience.

### Which average is affected by outliers?
The mean is, because it uses the size of every value. The median and mode are hardly affected by one extreme value, which is why they are preferred for skewed data such as prices and pay.

### Does the calculator give the sample or population standard deviation?
The population version, which divides by the count. For a sample, divide by the count minus one instead; the answer will be a little larger, and the difference shrinks as the list gets longer.
