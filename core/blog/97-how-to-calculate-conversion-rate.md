---
title: How to calculate conversion rate and what changes it
description: The conversion rate formula with worked examples, what to count as a visitor and a conversion, the sales a target rate needs, and what moves the number.
date: 2026-12-29
tool: conversion-rate-calculator
---
> **Quick answer:** **Conversion rate = conversions ÷ visitors × 100.** A shop with 4,000 visitors and 92 orders converts at **2.3%**, or one order for about every 43 visitors. To reach a 3% rate with the same traffic, it would need 120 orders.

A conversion is whatever you most want a visitor to do: buy something, book a call, sign up, download a brochure. The conversion rate is simply the share of visitors who do it. It's the number that connects how many people find you with how much business you actually get, and small changes to it can matter as much as big jumps in traffic.

The free [conversion rate calculator](/tools/conversion-rate-calculator) works out your rate, how many conversions a target rate would take, and how many visitors you need per conversion. This guide covers the maths, the counting decisions that change the answer, and what tends to move the rate up or down.

## The formula and a worked example

**Conversion rate = conversions ÷ visitors × 100**

An online shop had 4,000 visitors last month and took 92 orders.

1. 92 ÷ 4,000 = 0.023
2. 0.023 × 100 = **2.3%**

Two other ways of looking at the same numbers are often more useful:

- **Visitors per conversion = visitors ÷ conversions.** 4,000 ÷ 92 ≈ **43.5**. Roughly every 43rd or 44th visitor buys. This is handy when you're planning traffic: if you want 10 more orders, you'll need around 435 more visitors at today's rate.
- **Conversions needed for a target = visitors × target rate.** At 3%, 4,000 × 0.03 = **120** orders. The shop is 28 orders short of that goal. The calculator rounds this up to a whole conversion, since you can't make part of a sale.

## Decide what you're counting before you calculate

The formula is simple; the counting isn't. Two people can look at the same website and get different conversion rates because they made different choices about what goes on top and underneath.

**What counts as a visitor?**

- **Sessions (visits):** each separate visit counts. Someone who comes three times before buying is three visits and one conversion. This gives a lower rate.
- **Users (people):** each person counts once, however many times they visit. The same buyer is one user and one conversion. This gives a higher rate.
- **Clicks from an ad:** if you're judging a campaign, the visitors might be the people who clicked that ad, not everyone on the site.

**What counts as a conversion?**

- Only completed purchases, or also sign-ups and enquiries?
- Is a customer who buys twice in one visit one conversion or two?
- Do cancelled and refunded orders still count?

None of these is wrong, but mixing them is. If January's figure used sessions and February's used users, the rate will appear to jump without anything changing. Write down your definitions and use them every time.

Analytics tools have their own terms here. Google Analytics 4, for example, now calls the actions you mark as important **key events**, and keeps the word "conversion" for actions used to measure ad campaigns in Google Ads. If your report says "key events", that's the number to use as conversions.

## Small numbers jump around

A conversion rate from a small number of visitors is much less certain than it looks. Here's a rough 95% range for the true rate behind a few results:

| Visitors | Conversions | Rate you see | The true rate could plausibly be |
|---|---|---|---|
| 50 | 2 | 4% | about 1.1% to 13.5% |
| 50 | 5 | 10% | about 4.3% to 21.4% |
| 2,000 | 46 | 2.3% | about 1.7% to 3.1% |
| 4,000 | 92 | 2.3% | about 1.9% to 2.8% |

With 50 visitors, one extra sale changes the rate by two whole percentage points, and the range of believable true rates is huge. With 4,000 the picture is much steadier. So before celebrating a jump from 2% to 4% on a quiet landing page, check how many visitors it's based on. If you're comparing two versions of a page, the [A/B test significance calculator](/tools/ab-test-calculator) tells you whether the gap is likely to be real, and the guide on [whether an A/B test result is significant](/blog/is-ab-test-result-significant) explains how to read it.

## Why a small rate change is worth a lot

Revenue is visitors × conversion rate × average order value. Raising any one of them by the same proportion has the same effect on revenue. For a shop with an average order of 30:

| Visitors | Conversion rate | Orders | Revenue |
|---|---|---|---|
| 4,000 | 2.3% | 92 | 2,760 |
| 4,400 (10% more traffic) | 2.3% | about 101 | about 3,036 |
| 4,000 | 2.53% (10% higher rate) | about 101 | about 3,036 |
| 4,000 | 3% | 120 | 3,600 |

A 10% rise in the conversion rate, from 2.3% to 2.53%, brings in exactly as much as 10% more visitors. But extra traffic usually costs money every month, through ads or content, while a better checkout keeps paying off. Raising the rate to 3% would add 840 a month without a single extra visitor.

Note that "10% higher" here means relative: 2.3% × 1.1 = 2.53%. A rise of 10 percentage points would be 2.3% to 12.3%, which is something else entirely. The guide to [percentage increase and decrease](/blog/percentage-increase-and-decrease) covers this difference in more detail.

## What actually changes a conversion rate

There's no universal "good" conversion rate. It depends heavily on what you sell, how much it costs, how people find you and what you count as a conversion. A free newsletter sign-up and a 2,000 sofa will never convert alike. Comparing yourself with last month is more useful than comparing with someone else's average.

What you can do is look at the things that most often get in a visitor's way:

- **Who arrives.** Visitors from a search for exactly what you sell convert better than people who clicked a vague ad. A falling rate after a new campaign may just mean the new visitors are less interested, not that your site got worse.
- **Speed.** Slow pages lose people before they've seen anything. Large images are a common cause; compressing them is one of the easiest fixes.
- **Clarity.** Can a newcomer tell within a few seconds what you offer, what it costs and what to do next? One obvious next step usually beats several competing ones.
- **Friction at the end.** Forced account creation, long forms, surprise delivery charges and missing payment options all stop people at the last step. Count how many fields your checkout or contact form has, and ask whether each one is really needed.
- **Trust.** A clear returns policy, real contact details and secure payment reassure people who don't know you yet.
- **Mobile.** Many visitors arrive on a phone. Try your own checkout on one, start to finish.

Change one thing at a time, and measure the rate before and after over a similar period, so you know which change did the work.

## Look at the steps, not just the end

A single overall rate hides where people leave. Break the journey into steps and work out a rate for each:

1. Visitors who view a product: say 2,400 of 4,000 (60%).
2. Of those, who add to basket: 300 of 2,400 (12.5%).
3. Of those, who complete the order: 92 of 300 (about 31%).

Multiply the step rates together and you get back to the overall rate: 60% × 12.5% × 30.7% ≈ 2.3%. Now you can see that most baskets are abandoned, which points straight at the checkout. Each step is a smaller conversion rate in its own right, worked out with the same formula.

## How to use the conversion rate calculator

1. Open the [conversion rate calculator](/tools/conversion-rate-calculator).
2. Enter **Visitors** for the period, using whichever definition (sessions or users) you've chosen.
3. Enter **Conversions** for the same period.
4. Enter a **Target rate (%)** if you have a goal.
5. Read the **Conversion rate**, the **Conversions for the target**, and **Visitors per conversion**.

Run it for each step of your funnel, each month, or each traffic source to see where things are working. Everything stays in your browser. If the visitors come from paid ads, the [CPM, CPC and CTR calculator](/tools/ad-cost-calculator) adds the cost side: what each click and each conversion cost you.

## Frequently asked questions

### How do you calculate conversion rate?
Divide the number of conversions by the number of visitors and multiply by 100. 92 orders from 4,000 visitors is a 2.3% conversion rate.

### Should I use sessions or users for conversion rate?
Either, as long as you're consistent. Sessions give a lower rate because repeat visits count separately; users give a higher one. Pick one and use it every time you compare.

### How many conversions do I need to hit a target rate?
Multiply your visitors by the target rate. At 4,000 visitors, a 3% target needs 4,000 × 0.03 = 120 conversions.

### What is a good conversion rate?
It depends on what you sell, its price, where visitors come from and what counts as a conversion, so there's no single good figure. Track your own rate over time and work on improving it.

### Why did my conversion rate drop when traffic went up?
Often because the new visitors are less ready to buy, for example from a broad ad campaign. Check the rate for each traffic source separately before assuming the site got worse.

### Can a conversion rate be over 100%?
Only if you count more than one conversion per visitor, such as several orders in one visit, or mix sessions and users. With one conversion per visitor at most, it tops out at 100%.
