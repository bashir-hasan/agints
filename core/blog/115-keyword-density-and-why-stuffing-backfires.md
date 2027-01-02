---
title: "Keyword density: what it is and why stuffing backfires"
description: How keyword density is calculated, why there is no magic percentage, what Google counts as keyword stuffing, and how to use a density check the useful way.
date: 2027-01-02
tool: keyword-density-checker
---
> **Quick answer:** Keyword density is how often a word or phrase appears, as a share of all the words on a page: 6 uses in 300 words is 2%. There is no ideal percentage to aim for. Repeating a phrase unnaturally to rank for it is what Google calls keyword stuffing, which its spam policies say can hurt a page, so use a density check to spot overuse and missing topics rather than to hit a target.

Keyword density is one of the oldest ideas in search engine optimisation. Early search engines leaned heavily on how often a word appeared, so pages repeated their target phrase over and over. Search has moved on a long way since then, but the number is still easy to measure and still widely misunderstood.

This guide explains how density is worked out, what it can and can't tell you, and why forcing it upwards tends to backfire. The free [keyword density checker](/tools/keyword-density-checker) shows the most used words and phrases in any text, with their counts and percentages.

## How keyword density is calculated

For a single word:

**Density = (times the word appears ÷ total words) × 100**

A 500-word article that uses "mortgage" 10 times has a density of 10 ÷ 500 × 100 = 2% for that word.

For a phrase of two or three words, tools usually count every run of that many words in the text (these runs are called n-grams). A 500-word text has 499 two-word runs and 498 three-word runs, so the Agints checker divides by those numbers instead. The difference is tiny on a long text and only shows on very short ones.

Stop words change the picture too. "The", "and", "of" and "to" are usually the most common words in any English text, so most checkers, including this one, can skip them. On Agints, a phrase is skipped if it starts or ends with one of these common words, so "price of gold" still counts but "of gold" doesn't. The skipped words still count in the total, which keeps the percentages honest.

## Two versions of the same page

Here is a short shop description written to "hit" a keyword:

> Looking for cheap running shoes? Our cheap running shoes are the best cheap running shoes online. Buy cheap running shoes today, because cheap running shoes from us are cheap running shoes you can trust.

And one written for a buyer:

> Good running shoes don't have to cost much. Last season's models are often half price, and the cushioning barely changes from year to year. Try a pair on in the afternoon, when your feet are slightly larger, and leave a thumb's width at the toe. If you run mostly on roads, pick a lighter shoe; for trails, look for deeper grip on the sole.

The keyword density checker gives:

| | Stuffed version | Natural version |
|---|---|---|
| Words | 34 | 64 |
| "cheap running shoes" | 6 times, 18.75% | 0 times |
| "running shoes" | 6 times, 18.18% | 1 time, 1.59% |
| Top single word | "cheap", "running", "shoes": 17.65% each | "year": 3.13% |

The first version is almost one-fifth target phrase. It reads like a robot wrote it, and it tells the buyer nothing. The second barely mentions the phrase, yet it answers the real questions someone searching for cheap running shoes has: how to find them for less, and how to choose a pair.

## Why there is no ideal keyword density

You will still see advice to aim for 1–2%, or 2–3%, or some other range. No search engine publishes a target like that, and there are good reasons why such a number can't exist:

- **Length changes everything.** Two mentions in a 100-word product blurb is 2%. Two mentions in a 2,000-word guide is 0.1%. Both can be exactly right.
- **Natural writing varies.** A page about "tax" will naturally use that word far more often than a page about "how to prepare for an accountant meeting" uses its title phrase.
- **Search engines understand related words.** Modern search systems connect a page about "running shoes" with "trainers", "sneakers", "cushioning" and "trail grip". Repeating one exact phrase isn't how relevance is judged.

If you write clearly about a topic, the main words will appear about as often as they should. Counting them afterwards is a check, not a recipe.

## What Google says about keyword stuffing

Google's [spam policies for web search](https://developers.google.com/search/docs/essentials/spam-policies) describe keyword stuffing as filling a web page with keywords or numbers to try to manipulate rankings, often in lists or groups, unnaturally or out of context. Its examples include:

- lists of phone numbers without real added value,
- blocks of text listing cities and regions a page is trying to rank for,
- repeating the same words or phrases so often that it sounds unnatural.

Google says pages that break its spam policies may rank lower or not appear in results at all. So stuffing isn't only pointless; it can actively work against you.

Notice that the policy is about intent and naturalness, not a number. A recipe page that says "flour" twenty times isn't stuffing if the recipe needs it. A page that lists forty town names in a block at the bottom is, whatever its density.

## Why stuffing backfires with people, too

Even setting search engines aside, stuffed text costs you readers:

- **It reads badly.** People notice the repetition within a sentence or two, and it makes a business look careless or untrustworthy.
- **It crowds out useful information.** Every repeated phrase takes the place of a detail that could have answered the reader's question.
- **It hurts other measures of quality.** Stuffed text often scores worse on readability, and people leave pages that don't help them quickly.

The natural shoe description above is more useful, more convincing and easier to read. It is also far more likely to earn links, shares and repeat visits, which no density tweak can buy.

## How to use a density checker well

Used the right way, a density check is a quick editing aid.

**Find accidental repetition.** Writers often lean on a favourite word without noticing. If "solution" or "really" is at the top of the single-word list, vary it or cut it.

**Check your topic is actually covered.** If your article is about "home insurance" and the phrase barely appears, or related words like "cover", "claim" and "excess" are missing, the page may not be answering what people expect. Adding a section on the missing part is the fix, not repeating the title phrase.

**Look at two- and three-word phrases.** Single words can mislead. The phrase view shows what the page is really about: "running shoes", "half price", "trail grip".

**Compare against the page's purpose, not a number.** Ask: would a reader notice this phrase repeating? If yes, rewrite. If no, leave it.

**Don't copy competitors' percentages.** Matching another page's density won't copy what makes it useful.

One limit to know: the checker reads the text as one continuous stream of words, so a few phrases that cross sentence boundaries appear in the list, such as "shoes online buy" in the stuffed example above. They show up once and are easy to ignore.

## How to check keyword density

1. Open the [keyword density checker](/tools/keyword-density-checker).
2. Paste the text of your page or draft. The results update as you type.
3. Choose the **phrase length**: one word, two words or three words.
4. Leave **Skip common words (the, and, of)** ticked to hide filler words, or untick it to see everything.
5. Set **How many to show** if you want a longer or shorter list.
6. Read the table: each phrase, how many times it appears, and its density. The total number of words is shown underneath.

The text stays in your browser. Nothing is uploaded or stored.

Related tools look at the same text from other angles. The [word frequency counter](/tools/word-frequency) lists every word with its count, the [repeated phrase finder](/tools/repeated-phrase-finder) catches phrases of up to five words you have used more than once, and the [readability checker](/tools/readability-checker) shows whether the page is easy to read. To see how much space your title and description have in search results, see [character limits for posts, bios and titles](/blog/character-limits-posts-bios-titles).

## Frequently asked questions

### What is the best keyword density for SEO?
There isn't one. Search engines don't publish a target percentage, and the right number depends on the length and topic of the page. Write naturally for the reader, then use a density check only to catch phrases repeated so often that they sound odd.

### How do you calculate keyword density?
Divide the number of times the word or phrase appears by the total number of words, then multiply by 100. Ten uses in a 500-word page is 2%. For phrases, some tools divide by the number of word runs of that length, which gives almost the same result on long texts.

### Can keyword stuffing get a page penalised?
Google's spam policies list keyword stuffing as spam and say pages that break those policies can rank lower or be left out of results. Repeating a phrase unnaturally is a risk with no real upside.

### Is it bad to use my keyword in the title and headings?
No. Using the words people search for in your title and a heading or two helps both readers and search engines understand the page. The problem is forcing the phrase in far more often than a person would naturally write it.

### Why does the checker skip words like "the" and "of"?
They are the most common words in almost every English text, so they would fill the top of the list and hide the words that matter. You can untick the option to include them. They still count towards the total number of words either way.

### Does the checker work in other languages?
Yes, it counts words in any language your browser can split into words. The list of common words it skips is English only, so in other languages untick that option or expect filler words near the top.
