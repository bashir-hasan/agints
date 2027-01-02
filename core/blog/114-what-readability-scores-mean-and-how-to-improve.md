---
title: What readability scores mean and how to improve them
description: What Flesch reading ease, Flesch-Kincaid grade and the fog index measure, what a good score is, and the edits that raise it without dumbing your writing down.
date: 2027-01-02
tool: readability-checker
---
> **Quick answer:** Readability scores estimate how hard a text is to read from two things only: how long the sentences are and how long the words are. On the Flesch reading ease scale, higher is easier, and 60–70 counts as plain English; grade-level scores like Flesch-Kincaid and the fog index give a school year instead, where lower is easier. To improve a score, split long sentences and swap long words for short, common ones.

A readability score looks precise. It gives you a number to one decimal place and a label like "Fairly hard". But behind the number is a simple formula that counts words, sentences and syllables, and nothing else. Knowing what the formula actually measures helps you use the score well and ignore it when it is wrong.

This guide explains the three scores the free [readability checker](/tools/readability-checker) shows, what counts as a good result, and which edits really move the number.

## What a readability formula measures

Every classic readability formula is built from the same two ideas:

- **Long sentences are harder to follow.** The reader has to hold more in their head before the sentence ends.
- **Long words are harder to read.** Words with many syllables tend to be rarer and more abstract.

So the formulas count:

- the number of words,
- the number of sentences,
- the number of syllables (or the number of words with three or more syllables).

From those counts they work out the average sentence length and the average word length, and plug them into an equation. They don't read meaning, check grammar, or know whether your reader is an expert. A sentence of short nonsense words scores as "very easy".

## The three scores

### Flesch reading ease

Rudolf Flesch published this formula in 1948:

**Reading ease = 206.835 − 1.015 × (words ÷ sentences) − 84.6 × (syllables ÷ words)**

The result usually falls between 0 and 100. Higher means easier. Long sentences and long words both pull it down.

| Score | Label | Roughly readable by |
|---|---|---|
| 90–100 | Very easy | 11-year-olds (US grade 5) |
| 80–90 | Easy | US grade 6 |
| 70–80 | Fairly easy | US grade 7 |
| 60–70 | Plain English | US grades 8–9, ages 13–15 |
| 50–60 | Fairly hard | US grades 10–12 |
| 30–50 | Hard | University students |
| 0–30 | Very hard | University graduates |

Some laws use this score. Florida, for example, requires insurance policy forms to reach a Flesch reading ease of at least 45, with some exceptions set out in the statute.

### Flesch-Kincaid grade level

In 1975, J. Peter Kincaid and his team reworked Flesch's formula for the US Navy, testing it on enlisted personnel and Navy training manuals. Instead of a 0–100 score, it gives a US school grade:

**Grade = 0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59**

A result of 8 means a typical 13- to 14-year-old (US grade 8) should manage the text. Here lower is easier.

### Gunning fog index

Robert Gunning, who worked in newspaper and textbook publishing, introduced the fog index in 1952:

**Fog = 0.4 × (average sentence length + percentage of words with three or more syllables)**

It also gives a school grade. A common rule of thumb is that text for a wide audience should stay below 12, and text almost everyone must understand below 8.

Gunning's original rules leave some long words out of the "complex" count: names, familiar jargon, compound words, and words that only reach three syllables because of an ending like -ed or -ing. The Agints checker counts every word its syllable estimate puts at three or more, which is simpler but can make the fog index slightly higher than a hand count.

## A worked example

Here is a typical sentence from an official letter:

> In the event that the applicant fails to provide the requisite documentation within the specified period, the application will be considered incomplete and may subsequently be rejected without further notification.

And the same message rewritten:

> Send us your documents within 30 days. If you don't, we may turn down your application. We won't write to you again first.

The readability checker gives these results:

| | Original | Rewrite |
|---|---|---|
| Words | 30 | 23 |
| Sentences | 1 | 3 |
| Words per sentence | 30 | 7.7 |
| Long words (3+ syllables) | 9 of 30 | 2 of 23 |
| Flesch reading ease | 4 | 92 |
| Flesch-Kincaid grade | 20.1 | 2.3 |
| Fog index | 24.0 | 6.5 |

The rewrite says the same thing, but splits one sentence into three and swaps words like "requisite documentation" for "documents" and "notification" for "write to you". The reading ease score jumps from "very hard" to "very easy".

Notice that it also becomes more direct: "we may turn down your application" names who acts. Readability formulas don't measure that, but the edits that raise the score often bring it along.

## What is a good score?

It depends on who is reading. A useful default for web pages, emails and instructions meant for the public is:

- **Flesch reading ease of 60 or more**,
- **a grade level of about 8 or lower**.

The readability checker shows the same 60-or-more suggestion under its results. Writing for specialists can reasonably score lower: a legal contract or a research paper will never read like a children's book, and shouldn't try to. But even expert readers read faster and make fewer mistakes with shorter sentences. Plain writing isn't only for beginners.

Don't chase 100. A score in the 90s usually means very short sentences one after another, which can feel choppy for adults. Mixing short and medium sentences reads better than making every sentence tiny.

## How to improve a readability score

These edits move the number, and they also make the text better for people.

**Split long sentences.** This has the biggest effect. Look for "and", "which", "because" and semicolons: each is a place where one sentence could become two. Aim for an average of 15–20 words, with some shorter and the odd longer one.

**Use the short, common word.** "Use" instead of "utilise", "help" instead of "facilitate", "start" instead of "commence", "about" instead of "approximately". Keep a technical word when it is the right word and your reader knows it.

**Cut filler phrases.** "In the event that" is "if". "At this point in time" is "now". "Due to the fact that" is "because". Each swap removes words and syllables.

**Say who does what.** "The form must be completed by the applicant" becomes "Fill in the form". Active sentences are usually shorter.

**Use lists for steps and options.** A list breaks one long sentence into several short items. The readability checker treats each line as its own sentence, so a list of steps pasted one per line is scored as the short items it really is.

**Check one section at a time.** Paste a single paragraph to find which part drags the score down, then fix that part rather than rewriting everything.

## Where readability scores go wrong

The formulas are useful, but they are estimates, and it helps to know their blind spots.

**Syllables are guessed, not looked up.** Like most online checkers, Agints counts syllables with rules (groups of vowels, a silent final e, common endings), not a dictionary. The rules are right for most words but miss some. In the checker's own counting, "created" and "rhythm" come out as one syllable, and "beautiful" as four. Over a few hundred words these errors mostly even out; on a single sentence they can shift the score by several points.

**Short words aren't always easy.** "The cat sat on the mat" and "The writ was void ab initio" both use short words. The formula can't tell which one your reader will understand.

**Meaning and order don't count.** Shuffle the sentences of a clear paragraph into nonsense, and the score stays exactly the same.

**They were made for English.** The Flesch formulas were built and tested on English text. Other languages have different typical word and syllable lengths, and some have their own versions of the formula. The checker's note under the results says so too. For other languages, treat the scores as a rough hint at most.

**Very short texts are unreliable.** One sentence gives one data point. Check at least a paragraph or two, ideally 100 words or more, before trusting the number.

Use the score as a smoke alarm, not a judge. If it says "very hard" for a page meant for the public, look at it again. If it says "plain English" but a real reader is confused, believe the reader.

## How to check the readability of your text

1. Open the [readability checker](/tools/readability-checker).
2. Paste or type your text. English works best.
3. Read the results, which update as you type: reading ease (0–100), the level label, the Flesch-Kincaid school grade, the fog index, the average words per sentence and the share of long words.
4. Edit the text in the box and watch the numbers change. Start with the longest sentences.
5. When you are happy, copy the text back to where it came from.

Everything runs in your browser. The text you paste isn't uploaded or saved anywhere.

For other views of the same text, the [word counter](/tools/word-counter) counts words and sentences, the [syllable counter](/tools/syllable-counter) shows the syllable estimate for each word, and the [text analyzer](/tools/text-analyzer) puts counts, top words and a readability score in one view. If you are writing to a length, see [how many words is a page](/blog/how-many-words-is-a-page) and [how reading time is estimated](/blog/how-reading-time-is-estimated).

## Frequently asked questions

### What is a good Flesch reading ease score?
For text aimed at the general public, 60 or higher, which Flesch's scale calls plain English. Scores from 50 to 60 are fairly hard, and below 30 very hard. Specialist writing often scores lower, and that can be fine for its readers.

### Is a lower Flesch-Kincaid grade better?
Lower means easier. A grade of 8 means a typical 13- to 14-year-old should follow the text, which is a sensible target for most public writing. It doesn't mean the text is childish: short, clear sentences help every reader.

### Why do different readability checkers give different scores for the same text?
Each tool counts syllables and sentences in its own way. One might treat a number or an abbreviation differently, or split sentences at other punctuation. The formulas are the same, but small differences in counting change the result by a few points.

### Does readability affect SEO?
Google doesn't publish a readability score that it uses for ranking. Clear writing helps readers find what they need and stay on the page, which is the point of a page, but raising a Flesch number alone isn't a ranking trick.

### Can I use a readability checker for languages other than English?
The Flesch and fog formulas were built for English, so their numbers don't mean much for other languages. You can still use the words-per-sentence figure as a rough guide to sentence length in any language.

### How many words do I need for an accurate score?
The more the better. One sentence can swing a lot because of a single long word. A sample of 100 words or more, taken from the middle of the text, gives a more stable result.
