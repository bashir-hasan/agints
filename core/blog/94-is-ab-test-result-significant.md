---
title: How to tell if an A/B test result is significant or just chance
description: Check whether version B really beat A: the two-proportion z-test in plain words, what a p-value means, how many visitors you need, and why peeking misleads.
date: 2026-12-29
tool: ab-test-calculator
---
> **Quick answer:** Compare the two conversion rates with a two-proportion z-test and look at the p-value. If p is below 0.05, a gap that big would turn up less than 5% of the time if A and B were really the same, so it's usually called significant. 200 sales from 5,000 visitors on A (4%) against 245 from 5,000 on B (4.9%) gives p ≈ 0.029: significant at the 95% level.

You changed a button, a headline or a price, split your visitors between the old version and the new one, and the new one came out ahead. The question every A/B test ends with is whether that lead is real or whether you got lucky with who happened to land on each page. Flip a coin 100 times and you'll rarely get exactly 50 heads. Conversion rates wobble in the same way, and a test needs to tell the wobble apart from a genuine difference.

The free [A/B test significance calculator](/tools/ab-test-calculator) does the sum for you from four numbers. This guide explains what it's doing, how to read the answer, and the habits that make a "winning" test fall apart later.

## What "significant" actually means

Start by imagining that A and B are, in truth, exactly as good as each other. Even then, the two pages won't show the same conversion rate, because visitors arrive at random. Some days the keener buyers land on A, some days on B.

A significance test asks: *if there were no real difference, how often would random chance alone produce a gap at least as big as the one I saw?* That probability is the **p-value**.

- A **small p-value** (say 0.01) means a gap that size would be rare if nothing had changed. That's evidence that something did change.
- A **large p-value** (say 0.4) means gaps like yours turn up all the time by chance. The test hasn't shown anything yet.

The usual line is **p < 0.05**, often described as "95% confidence". It's a convention, not a law of nature. The American Statistical Association's 2016 statement on p-values warns that decisions shouldn't rest only on whether a p-value passes a threshold, and that "a p-value, or statistical significance, does not measure the size of an effect or the importance of a result." Treat 0.05 as a sensible default, not a magic door.

## The test the calculator uses

For conversion rates, the standard tool is the **two-proportion z-test**. It works in four steps.

1. **Each version's rate.** Conversions ÷ visitors. A: 200 ÷ 5,000 = 4%. B: 245 ÷ 5,000 = 4.9%.
2. **The pooled rate.** If A and B were the same, the best guess at their shared rate is all conversions ÷ all visitors: 445 ÷ 10,000 = 4.45%.
3. **The standard error.** How much the gap between two rates would normally wobble with these sample sizes: √(pooled × (1 − pooled) × (1/visitors A + 1/visitors B)). Here that's about 0.41 percentage points.
4. **The z-score and p-value.** z = (rate B − rate A) ÷ standard error = 0.9 ÷ 0.41 ≈ 2.18. A z-score of 2.18 means the gap is about 2.2 times bigger than the usual wobble. Converting that to a two-sided p-value gives about **0.029**.

The calculator shows this as: A converts 4%, B converts 4.9%, change +22.5%, p 0.0291, confidence 97.1%, result *B is better*. It uses a **two-sided** test, meaning it asks whether the versions differ in either direction, not only whether B is better. That's the cautious choice, because a new version can also make things worse.

## Same lift, different verdict: why visitor numbers matter

The single most common mistake is judging a test by the percentage lift alone. A 22.5% lift sounds convincing, but whether it's believable depends on how many people saw each version. Here is exactly the same pair of rates, 4% against 4.9%, at different sample sizes:

| Visitors per version | Conversions A | Conversions B | z-score | p-value | Confidence |
|---|---|---|---|---|---|
| 1,000 | 40 | 49 | 0.98 | 0.33 | 67.1% |
| 2,000 | 80 | 98 | 1.38 | 0.17 | 83.2% |
| 5,000 | 200 | 245 | 2.18 | 0.029 | 97.1% |
| 10,000 | 400 | 490 | 3.09 | 0.002 | 99.8% |
| 20,000 | 800 | 980 | 4.36 | below 0.0001 | over 99.9% |

At 1,000 visitors each, a gap of 9 conversions is easily explained by luck, so the calculator would say *Not sure yet*. At 5,000 the same rates clear the 95% line. Nothing about the pages changed, only the amount of evidence.

## How many visitors you need before you start

Rather than running a test until it looks good, work out roughly how big it needs to be first. The standard sample size formula for two proportions depends on three things: your current conversion rate, the smallest improvement you'd care about, and how sure you want to be of spotting it. With the usual settings (95% confidence, and an 80% chance of detecting the change if it's real), it gives these sizes:

| Current rate | Lift you want to detect | New rate | Visitors needed per version |
|---|---|---|---|
| 2% | 20% | 2.4% | about 21,100 |
| 4% | 10% | 4.4% | about 39,500 |
| 4% | 20% | 4.8% | about 10,300 |
| 4% | 25% | 5% | about 6,700 |
| 4% | 50% | 6% | about 1,900 |
| 10% | 10% | 11% | about 14,800 |
| 10% | 20% | 12% | about 3,800 |

Two patterns stand out. Small improvements need far more traffic than big ones: halving the lift you're looking for roughly quadruples the visitors needed. And low conversion rates need more traffic than high ones. If your site gets 500 visitors a week, a test hunting for a 10% lift on a 4% rate would take years. Test bolder changes instead, or test something earlier in the funnel where the rate is higher.

The calculator doesn't do this planning step; it judges results you already have. The table above is the sum to do before you begin.

## The peeking problem

Here's a trap that catches almost everyone. You start a test, check the result every morning, and stop as soon as it shows significant. It feels efficient. It quietly breaks the maths.

The 5% false-alarm rate only holds if you look **once**, at a sample size you chose in advance. Every extra look is another chance for random noise to cross the line. To show how much this matters, we simulated 10,000 A/A tests, where both versions were identical with a true 4% rate, running each to 10,000 visitors per version:

- **Checked once at the end:** about **5%** of tests wrongly showed a significant difference, as the maths promises.
- **Checked every 500 visitors (20 looks) and stopped at the first significant result:** about **25%** of tests wrongly declared a winner.

So a team that peeks daily and stops early can ship a "winner" that is no better than the original about one time in four. The fix is simple: decide the sample size before you start, and judge the test when it gets there. If you must monitor along the way, watch for something broken (a page that isn't loading, tracking that stopped), not for the verdict.

## Other things that fool a test

- **Stopping on a weekday pattern.** Shoppers on Saturday behave differently from those on Tuesday. Run tests for whole weeks so each version sees every day.
- **Counting the wrong thing.** Make sure a "conversion" means the same on both versions and that each visitor is counted once. The guide to [calculating conversion rate](/blog/how-to-calculate-conversion-rate) covers the common counting choices.
- **Testing many things at once.** Compare five versions, or check ten different goals, and one of them will probably cross p < 0.05 by luck. Pick one main measure before you start.
- **Uneven splits caused by a bug.** If you meant to send half your visitors to each version and got 5,000 against 4,200, something in the setup may be favouring one side. Find out why before trusting the result.
- **Confusing significant with important.** With huge traffic, a lift of 0.5% can be highly significant and still not worth the effort of the change. Look at the size of the difference as well as the p-value.

## How to use the A/B test calculator

1. Open the [A/B test significance calculator](/tools/ab-test-calculator).
2. Enter **Visitors to A** and **Conversions on A** for your original version.
3. Enter **Visitors to B** and **Conversions on B** for the new version.
4. Read the results: each version's conversion rate, the **Change** from A to B, the **p** value, the **Confidence** (1 − p) and the **Result**.
5. If the result says *B is better* or *A is better*, the gap is unlikely to be chance at 95% confidence. If it says *Not sure yet*, the difference could still be luck and the note suggests keeping the test running, ideally until the sample size you planned.

The calculator refuses inputs where conversions are more than visitors, and everything runs in your browser, so your test figures never leave your device. To turn a winning lift into money, the [ROI calculator](/tools/roi-calculator) helps you weigh the gain against the cost of the change.

## Frequently asked questions

### What p-value counts as significant in an A/B test?
Below 0.05 is the common convention, often described as 95% confidence. Some teams use 0.01 for big or costly decisions. It's a chosen threshold, so set it before the test, not after seeing the numbers.

### Does 95% confidence mean there's a 95% chance B is better?
Not exactly. It means that if A and B were truly the same, a gap this large would show up less than 5% of the time. That's evidence against "no difference", not a direct probability that B wins.

### How long should I run an A/B test?
Until it reaches the sample size you worked out before starting, and for at least one full week so every day of the week is included. Stopping the moment it looks significant inflates false winners.

### Why does my test say "not sure yet" when B has a big lift?
Because there isn't enough data. A 22.5% lift is not significant with 1,000 visitors per version but is with 5,000. More visitors shrink the random wobble.

### What is a one-sided vs two-sided test?
A two-sided test asks whether the versions differ in either direction; a one-sided test only asks whether B is better. The calculator uses two-sided, which is stricter and catches changes that made things worse.

### Can I test more than two versions with this?
The calculator compares two at a time. If you compare several versions against the original, each extra comparison raises the chance of a false winner, so use a stricter threshold or test fewer versions.
