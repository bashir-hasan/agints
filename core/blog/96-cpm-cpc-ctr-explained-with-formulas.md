---
title: CPM, CPC and CTR explained, with the formulas
description: What CPM, CPC and CTR mean in online advertising, the formula for each, how they link together, and why the cheapest clicks aren't always the best deal.
date: 2026-12-29
tool: ad-cost-calculator
---
> **Quick answer:** **CPM** (cost per thousand impressions) = spend ÷ impressions × 1,000. **CPC** (cost per click) = spend ÷ clicks. **CTR** (click-through rate) = clicks ÷ impressions × 100. Spend 500 for 120,000 impressions and 1,800 clicks, and CPM is **4.17**, CPC is **0.28** and CTR is **1.5%**.

Open any ad dashboard, whether it's for search ads, social ads or a banner on a news site, and you'll meet a wall of three- and four-letter abbreviations. Most of them come down to dividing what you spent by something you got: views, clicks or sales. Once you know which number goes on top and which goes underneath, you can check the dashboard's maths yourself and compare campaigns that were bought in different ways.

The free [CPM, CPC and CTR calculator](/tools/ad-cost-calculator) works out all of these from four numbers. Below is what each one means, how they fit together, and how to use them to judge a campaign.

## The four numbers you start with

Every metric in this guide comes from some mix of:

- **Amount spent:** what the campaign cost.
- **Impressions:** how many times the ad was shown. One person seeing it three times counts as three impressions.
- **Clicks:** how many times someone clicked it.
- **Conversions:** how many of those clicks went on to do what you wanted, such as buy, sign up or call.

The example used throughout: a campaign that spent **500**, got **120,000** impressions, **1,800** clicks and **45** conversions.

## CPM: cost per thousand impressions

**CPM = amount spent ÷ impressions × 1,000**

500 ÷ 120,000 × 1,000 = **4.17**. Every thousand times the ad was shown cost about 4.17.

The M comes from *mille*, Latin for thousand, which is why it's sometimes written "cost per mille". Prices are quoted per thousand because a single impression costs a fraction of a penny or cent, which would be awkward to read. Google Ads describes CPM bidding as paying "per one thousand views (impressions)".

CPM tells you how expensive it is to be seen. It's the natural measure for campaigns where the goal is awareness, such as launching a brand or promoting an event, rather than immediate clicks.

## CPC: cost per click

**CPC = amount spent ÷ clicks**

500 ÷ 1,800 = **0.28** per click.

CPC tells you how much it costs to get one person to your website or app. It's the measure for campaigns meant to bring visitors in. On many platforms you can choose to pay per click instead of per impression, in which case CPC is roughly what you bid; even when you pay per impression, you can still work out CPC afterwards to compare.

## CTR: click-through rate

**CTR = clicks ÷ impressions × 100**

1,800 ÷ 120,000 × 100 = **1.5%**. Out of every 100 times the ad was shown, it was clicked one and a half times.

Google's own definition is "clicks ÷ impressions = CTR", with the example that 5 clicks from 100 impressions is a CTR of 5%. CTR isn't a cost at all. It measures how well the ad itself works: whether the picture, headline and offer make people want to know more, and whether it's being shown to the right people.

## How the three link together

These metrics aren't independent. Any two of them give you the third:

**CPC = CPM ÷ (1,000 × CTR)**, with CTR written as a decimal

For the example: 4.17 ÷ (1,000 × 0.015) = 0.28. Same answer as dividing spend by clicks.

This is the most useful relationship in ad buying. It means that if you pay by the thousand, a better ad lowers your cost per click without the price of impressions changing at all. At a CPM of 5, here's what each click costs as CTR changes:

| CTR | Clicks per 1,000 impressions | CPC at a CPM of 5 |
|---|---|---|
| 0.5% | 5 | 1.00 |
| 1% | 10 | 0.50 |
| 1.5% | 15 | 0.33 |
| 2% | 20 | 0.25 |
| 3% | 30 | 0.17 |

Going from a 1% to a 2% CTR halves the cost of each visitor. Improving the ad is often cheaper than finding cheaper places to show it.

## Going further: cost per conversion

Clicks are a means to an end. If the campaign is meant to sell, the number that matters most is what each sale cost.

**Cost per conversion = amount spent ÷ conversions**

500 ÷ 45 = **11.11** per conversion. This is often called CPA, cost per acquisition or cost per action.

**Conversion rate (of clicks) = conversions ÷ clicks × 100**

45 ÷ 1,800 × 100 = **2.5%**. Out of every 40 people who clicked, one converted. The guide to [calculating conversion rate](/blog/how-to-calculate-conversion-rate) explains what moves this number once visitors land on your site.

Cost per conversion is the figure to compare with what a customer is worth to you. If each sale brings in 30 of profit and costs 11.11 to win, the campaign pays. The guide to [customer lifetime value and the LTV to CAC ratio](/blog/customer-lifetime-value-and-ltv-cac-ratio) shows how to work out what a customer is worth over time, not just on their first order.

## Why the cheapest metric can be the wrong one

Here are two campaigns with the same budget of 300. Which is better?

| | Campaign A | Campaign B |
|---|---|---|
| Impressions | 100,000 | 40,000 |
| Clicks | 800 | 1,000 |
| Conversions | 20 | 30 |
| CPM | 3.00 | 7.50 |
| CTR | 0.8% | 2.5% |
| CPC | 0.38 | 0.30 |
| Conversion rate | 2.5% | 3% |
| Cost per conversion | 15.00 | 10.00 |

Judged by CPM, Campaign A looks far better: its impressions cost less than half as much. But B's audience was much more interested. It clicked three times as often, those clicks converted better, and each sale cost 10 instead of 15. If the goal is sales, B wins clearly.

The lesson: judge a campaign by the metric that matches its goal.

- **Goal is being seen:** compare CPM, and check the ad reached the right audience.
- **Goal is visits:** compare CPC, and keep an eye on CTR.
- **Goal is sales or sign-ups:** compare cost per conversion, and treat the others as clues to where to improve.

## Things that make these numbers misleading

- **Different definitions of a click or impression.** Platforms count things slightly differently, for instance whether a click on the advertiser's name or profile counts, or how much of an ad must be on screen to count as shown. Compare campaigns within one platform where you can.
- **Tiny numbers.** A CTR of 4% from 50 impressions is two clicks. Wait for a few thousand impressions before reading much into CTR, and for a few dozen conversions before trusting cost per conversion.
- **Conversions counted in two places.** Your ad platform and your website analytics may disagree, because they track different things and give credit differently. Pick one source for decisions and stick with it. Tagging links with [UTM parameters](/blog/what-are-utm-parameters) helps your analytics see exactly which ad a visitor came from.
- **Ignoring what happens after the sale.** A campaign that brings cheap first orders but customers who never come back may be worse than one with dearer, loyal customers.

## How to use the CPM, CPC and CTR calculator

1. Open the [CPM, CPC and CTR calculator](/tools/ad-cost-calculator).
2. Enter the **Amount spent** on the campaign, in any currency.
3. Enter **Impressions** and **Clicks** from your ad dashboard.
4. Optionally, enter **Conversions** to see cost per conversion and conversion rate.
5. Read **CPM**, **CPC**, **CTR**, **Cost per conversion** and **Conversion rate**. Any figure that can't be worked out from what you entered shows a dash.

Run it once per campaign or ad to compare them side by side. It all happens in your browser, so your spend and results stay on your device. To see whether the whole campaign paid for itself, put the spend and the profit it brought into the [ROI calculator](/tools/roi-calculator).

## Frequently asked questions

### How do you calculate CPM?
Divide the amount spent by the number of impressions, then multiply by 1,000. 500 spent on 120,000 impressions is a CPM of about 4.17.

### What does CPM stand for?
Cost per mille, where mille is Latin for thousand. In plain words, cost per thousand impressions.

### How do you calculate CTR?
Divide clicks by impressions and multiply by 100. 1,800 clicks from 120,000 impressions is a CTR of 1.5%.

### What is the difference between CPC and CPM?
CPC is what you pay, on average, for each click. CPM is what you pay for every thousand times the ad is shown, whether anyone clicks or not. CPC = CPM ÷ (1,000 × CTR).

### What is a good CTR?
It varies widely by platform, ad format, industry and audience, so there's no single good figure. Compare an ad with your other ads on the same platform, and aim to improve it over time.

### Is a lower CPC always better?
No. Cheap clicks from people who don't buy can cost more per sale than dearer clicks from interested people. If you're selling, compare cost per conversion instead.
