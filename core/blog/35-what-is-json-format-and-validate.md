---
title: What is JSON, and how to format and check it
description: JSON explained in plain words with a real example, the strict rules that trip people up, how to read error messages, and how to format and validate JSON free.
date: 2026-12-17
tool: json-formatter
---
> **Quick answer:** JSON is a plain-text way of writing data as named values, lists and nested groups, used by almost every website, app and API to pass information around. To make it readable, paste it into the free [JSON formatter](/tools/json-formatter), which indents it neatly and, if the JSON is broken, tells you the line and column where it goes wrong. Nothing you paste leaves your browser.

If you have ever looked at a settings file, an app export or the response from a web service, you have probably seen JSON: a wall of curly brackets, quotation marks and colons, often squashed onto one enormous line. It looks technical, but the format is small and the rules fit on one page. Once you know them, you can read JSON, fix it and spot why a program is rejecting it.

## What JSON is

JSON stands for *JavaScript Object Notation*. It started as a subset of JavaScript and was popularised in the early 2000s by Douglas Crockford, but today it is independent of any programming language. It is defined by two matching standards: RFC 8259 from the Internet Engineering Task Force (December 2017) and ECMA-404 from Ecma International.

JSON describes data using just six kinds of value:

| Type | Example | Notes |
|---|---|---|
| String | `"Dhaka"` | Text, always in double quotes |
| Number | `42`, `-3.5`, `1.2e6` | No quotes, no thousands separators |
| Boolean | `true`, `false` | Lowercase only |
| Null | `null` | Means "no value"; lowercase only |
| Object | `{"name": "Ada"}` | Named values in curly brackets |
| Array | `[1, 2, 3]` | An ordered list in square brackets |

Objects and arrays can contain each other to any depth, which is how JSON describes anything from a single setting to an entire online order.

## A small example

Here is a small online order written as JSON, squashed onto one line the way a web service usually sends it:

`{"order":1042,"paid":true,"customer":{"name":"Ada Rahman","email":null},"items":[{"sku":"MUG-01","qty":2,"price":7.5},{"sku":"TEA-20","qty":1,"price":4.25}]}`

It is valid, but hard to read. A formatter puts each value on its own line and indents everything inside an object or array by one more step, so the structure shows at a glance. Broken down, the same data says:

| Where in the data | Value | Type |
|---|---|---|
| order | 1042 | Number |
| paid | true | Boolean |
| customer → name | "Ada Rahman" | String |
| customer → email | null | Null: no email given |
| items | a list of 2 objects | Array |
| items → first → sku, qty, price | "MUG-01", 2, 7.5 | String, number, number |
| items → second → sku, qty, price | "TEA-20", 1, 4.25 | String, number, number |

So the order number is 1042, it has been paid, the customer has a name but no email address, and there are two items, each a small object of its own. Nothing about the data changes when it is formatted; only the spacing does.

## The rules that trip people up

JSON looks like JavaScript, and people often write it the way they would write code. But JSON is stricter. These are the rules behind most "invalid JSON" errors:

1. **Names need double quotes.** `{"name": "Ada"}` is valid; `{name: "Ada"}` is not.
2. **Strings need double quotes too.** Single quotes, as in `'Ada'`, are not allowed.
3. **No trailing commas.** `[1, 2, 3,]` and `{"a": 1,}` are invalid. A comma must be followed by another value.
4. **No comments.** The grammar has no `//` or `/* */`. Some programs accept comments in their own config files, but that is an extension, not JSON.
5. **`true`, `false` and `null` are lowercase.** `True`, `NULL` and Python's `None` are invalid.
6. **Commas between items.** Forgetting one between two values is one of the most common mistakes, especially after copying lines around.
7. **Brackets must match.** Every `{` needs a `}` and every `[` needs a `]`, in the right order.

The standard also says that JSON passed between different systems must be encoded as UTF-8, and that names inside one object *should* be unique. If a name appears twice, the standard says the behaviour of the receiving program is unpredictable. JavaScript, and so this formatter, keeps the last value and silently drops the first.

## How to read a JSON error message

When JSON is broken, the formatter shows **Invalid JSON**, the line and column where your browser's parser gave up, and the parser's own message. The exact wording depends on your browser. In Chrome, for example, you might see:

| You wrote | Example message | The fix |
|---|---|---|
| `{"name": "Ada",}` | Expected double-quoted property name | Remove the trailing comma |
| `{name: "Ada"}` | Expected property name or '}' | Put the name in double quotes |
| `{"a": 1 "b": 2}` | Expected ',' or '}' after property value | Add the missing comma |
| `[1, 2, 3` | Expected ',' or ']' after array element | Add the closing bracket |
| `{"a": True}` | Unexpected token 'T' | Use lowercase `true` |

One thing to know: the position points to where the parser *noticed* the problem, which is sometimes just after the real mistake. With a trailing comma, the error lands on the closing bracket, because that is where a value was expected. If the reported spot looks fine, look at the character just before it.

## How to format JSON, step by step

1. Open the [JSON formatter](/tools/json-formatter).
2. Paste your JSON into the box, drop a .json file onto it, or press **Upload a file**.
3. Choose the **Indent**: 2 spaces, 4 spaces or a tab.
4. Tick **Sort keys A to Z** if you want every object's names in alphabetical order, which makes two versions of the same data easier to compare.
5. The formatted result appears as you type. If the JSON is broken, you see the error with its line and column instead.
6. Press **Copy** to copy the result, or **Download** to save it as a .json file.

The formatter uses your browser's built-in JSON parser, the same one websites use. Your data is never sent anywhere, which matters because JSON often contains things you shouldn't paste into a random website: API keys, customer records, tokens and settings.

## Things the formatter changes, and why

Formatting reads your JSON into memory and writes it out again neatly. For almost all data the result is identical apart from spacing, but a few details are worth knowing:

- **Number style is normalised.** `1.0` becomes `1` and `1e3` becomes `1000`. They are the same number, written the standard way.
- **Very large whole numbers can change.** Browsers store numbers in the standard double-precision format, which holds whole numbers exactly only up to 9,007,199,254,740,991 (2⁵³ − 1). RFC 8259 itself warns that numbers beyond that range may not be handled the same everywhere. A 16-digit ID such as `9007199254740993` comes back as `9007199254740992`. If your data has IDs that long, keep them as strings, or check the output carefully.
- **Escaped characters are written out.** `"caf\u00e9"` becomes `"café"`. It is the same text.
- **Duplicate names collapse.** If a name appears twice in one object, only the last value is kept.
- **Number-like names come first.** Browsers put names that look like whole numbers, such as `"9"` and `"10"`, at the start of an object in numeric order. Everything else keeps your order, or alphabetical order if you ticked Sort keys.

## Related JSON tools

The formatter is one of several JSON tools that work the same private way:

- [JSON validator](/tools/json-validator) checks whether JSON is valid and, if it is, shows the top-level type, number of keys, how deeply it is nested and its minified size.
- [JSON minifier](/tools/json-minifier) does the opposite of formatting: it removes every unneeded space and line break to make the file as small as possible.
- [JSON to CSV](/tools/json-to-csv) turns a list of objects into a spreadsheet you can open in Excel or Google Sheets, and [CSV to JSON](/tools/csv-to-json) goes the other way.

## Frequently asked questions

### What is JSON used for?

JSON is used to store and send structured data as plain text. Websites and apps use it to exchange information with servers and APIs, programs use it for settings files, and many services use it to export your data.

### How do I check if my JSON is valid?

Paste it into the JSON formatter or JSON validator. If it is valid, you see it neatly formatted or a "Valid JSON" status. If not, you get the line and column of the problem and the parser's message.

### Can JSON have comments?

No. Standard JSON has no comment syntax, so `//` and `/* */` make it invalid. Some programs accept comments in their own config files as an extension, but other JSON tools will reject them.

### Why is my JSON invalid?

The most common causes are a trailing comma after the last item, names or text in single quotes instead of double quotes, a missing comma between items, a missing closing bracket, or True, False or None instead of lowercase true, false and null.

### What is the difference between formatting and minifying JSON?

Formatting adds line breaks and indentation so people can read it. Minifying removes all unneeded spaces so the file is as small as possible. Both hold exactly the same data.

### Is it safe to paste JSON into an online formatter?

Only if it runs in your browser. The Agints JSON formatter uses your browser's own parser and never sends your data anywhere. Be careful with tools that send what you paste to a server, especially if it contains passwords, keys or personal details.
