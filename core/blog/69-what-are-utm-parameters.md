---
title: What are UTM parameters? How to tag links so you know which post worked
description: What utm_source, utm_medium, utm_campaign, utm_content and utm_term mean, how to name them consistently, and how to build a tagged link.
date: 2026-12-24
tool: utm-builder
---
> **Quick answer:** UTM parameters are tags you add to the end of a link, such as `?utm_source=facebook&utm_medium=social&utm_campaign=winter_sale`, so your analytics can tell which post, email or ad sent each visitor. Google Analytics says to always set `utm_source`, `utm_medium` and `utm_campaign`. `utm_content` and `utm_term` are optional. Values are case sensitive, so stick to lowercase.

You share the same link in a newsletter, on Instagram and in a paid ad. A week later, analytics shows a jump in visitors, but not which of the three caused it. UTM parameters fix that. They're plain text added to the address, and nothing changes on the page itself. Analytics tools read the tags when someone arrives and file the visit under the source and campaign you named.

The free [UTM link builder](/tools/utm-builder) adds the tags for you and gives you a finished link to copy. It runs in your browser, so your links and campaign names stay on your device.

## What a tagged link looks like

Here's a plain link and the same link with tags:

`https://example.com/offer`

`https://example.com/offer?utm_source=facebook&utm_medium=social&utm_campaign=winter_sale`

Everything after the `?` is the query string. Each tag is a name, an `=` and a value, and the tags are joined with `&`. They can come in any order. A visitor who clicks the second link lands on exactly the same page. The only difference is what your analytics records.

## The five standard tags

| Tag | What it answers | Example values |
|---|---|---|
| `utm_source` | Where the visit came from | facebook, newsletter, google |
| `utm_medium` | What kind of channel it was | social, email, cpc, banner |
| `utm_campaign` | Which campaign or promotion | winter_sale, launch_2027 |
| `utm_content` | Which link, post or ad in particular | header_button, video_ad |
| `utm_term` | Which paid keyword | running+shoes |

Google Analytics' help page describes these and a few newer ones. `utm_id` is a campaign ID used when you import campaign data. `utm_source_platform`, `utm_creative_format` and `utm_marketing_tactic` are mostly for large ad platforms. Google notes that the last two aren't currently reported in Analytics properties. For most people, the five above are all you need. Those five are the ones the Agints builder fills in.

## Source vs medium: the most common mix-up

**Source** is the specific place, and **medium** is the type of channel. Think of it as "who" and "how":

- An Instagram post: source `instagram`, medium `social`.
- A paid Instagram ad: source `instagram`, medium `paid_social` or `cpc`. Be consistent.
- Your weekly email: source `newsletter`, medium `email`.
- A QR code on a printed flyer: source `flyer`, medium `print` or `qr`.

Google Analytics uses the medium, together with the source, to sort visits into its default channel groups, such as Email or Organic Social. If you invent unusual medium names, those visits may land in "Unassigned". It's worth using common values like `email`, `social` and `cpc` unless you have a reason not to.

## Name things consistently, or the reports split

Google's documentation is explicit that UTM values are **case sensitive**. `utm_source=Facebook` and `utm_source=facebook` show up as two different sources, and `SpringSale` and `Spring_Sale` as two campaigns. Over a few months, inconsistent naming can scatter one campaign across many rows.

A few habits keep reports clean:

1. **Use lowercase for everything.** The builder's **Make tags lowercase** option is on by default. It lowercases every value and turns spaces into underscores, so "Winter Sale" becomes `winter_sale`.
2. **Pick one separator.** Underscores or hyphens are both fine, but don't mix them.
3. **Keep a list.** A shared note or spreadsheet of the sources, mediums and campaign names your team uses saves a lot of cleanup.
4. **Describe, don't date-stamp everything.** `winter_sale` is easier to group than `winter_sale_12_24_v2`. Use `utm_content` for versions instead.

## What happens to the link

The builder uses your browser's own link handling, so the output is a correctly formed address:

- If the link **already has a query string**, such as `?ref=home`, your tags are added after it, and `ref=home` is kept.
- If a UTM tag is **already in the link**, the new value replaces it. Leaving a field empty removes that tag.
- Spaces and special characters in values are **encoded** for you, so the link won't break when someone pastes it.
- The page link must be a **full address** starting with `https://` or `http://`. If it isn't, the builder asks for one: "Enter a full link starting with https://".
- At least a **source** is required, because a tagged link with no source tells you very little.

## Where to use tags, and where not to

Use them on links you place **outside your own site**: social posts and bios, emails, newsletters, partner websites, paid ads, PDFs and QR codes on printed material.

Don't use them on links **between pages of your own site**. A visitor who arrived from Google and then clicks an internal link with UTM tags can end up credited to your made-up campaign instead of Google, which distorts the very reports you're trying to improve.

Ad platforms such as Google Ads can tag links automatically with their own click IDs. If you use auto-tagging, check the platform's guidance before adding manual UTMs on top.

## Long links and QR codes

Tagged links are long and look messy in a post. You have a few options:

- In emails and on web pages, put the link behind text or a button, so nobody sees the address.
- For print, turn the tagged link into a QR code with the [QR code generator](/qr-code). People scan it rather than type it, so length doesn't matter. The [guide to QR codes that stop working](/blog/why-free-qr-codes-stop-working) explains why a direct, static code is the safer choice.
- To check what a long link contains, paste it into the [URL parser](/tools/url-parser), which splits out every tag.

## How to build a UTM link with Agints

1. Open the [UTM link builder](/tools/utm-builder).
2. Paste your **Page link**, the full address starting with `https://`.
3. Fill in **Source** (where: facebook, newsletter), **Medium** (how: social, email, cpc) and **Campaign name**.
4. Add **Content** and **Term** if you need them, such as `video_ad` to tell two ads apart.
5. Leave **Make tags lowercase** ticked, then copy the finished link and use it in your post, email or ad.

When visits come in, look in your analytics tool's traffic or acquisition reports for your source, medium and campaign. If you track conversions there too, the [conversion rate calculator](/tools/conversion-rate-calculator) turns visits and sales into a rate you can compare across campaigns.

## Frequently asked questions

### Do UTM parameters affect SEO?

They don't change the page, and search engines generally treat a tagged link as the same page. Many sites add a canonical tag pointing to the clean address as a safeguard. Keep UTMs off internal links and sitemaps, and they won't cause problems.

### Which UTM parameters are required?

None are technically required, but Google Analytics recommends always setting `utm_source`, `utm_medium` and `utm_campaign`. Missing values show as "(not set)" in reports. The Agints builder needs at least a source.

### Are UTM values case sensitive?

Yes. `Email` and `email` are counted separately, so use lowercase every time. The builder's lowercase option does this for you.

### Can visitors see or change UTM tags?

Yes, they're visible in the address bar and anyone can edit or remove them. They're for counting visits, not for security, so never put private information in a tag.

### Do UTM tags work with tools other than Google Analytics?

Yes. Most analytics tools read the same `utm_` tags, because the format became a common convention. Check your tool's documentation for which tags it reports.
