---
title: How to convert CSV to JSON (and back) without losing data
description: How CSV rows become JSON objects, the traps that change your data (leading zeros, empty cells, nested fields), and how to convert both ways.
date: 2026-12-21
tool: csv-to-json
---
> **Quick answer:** To convert CSV to JSON, the first row of the CSV becomes the names (keys), and every other row becomes one JSON object with those keys, all inside a list. Watch three things: codes like postcodes or phone numbers can lose their leading zeros if they are turned into numbers, empty cells usually become `null`, and nested JSON has to be flattened to go back to CSV. The free [CSV to JSON](/tools/csv-to-json) tool does this in your browser.

CSV and JSON are the two formats you meet most when moving data between programs. Spreadsheets, bank exports and contact lists speak CSV. Websites, apps and APIs speak JSON. Converting between them is usually a few seconds' work, but a careless conversion can quietly change values, and you may not notice until a customer's postcode is wrong.

This guide shows what a correct conversion looks like, where data gets changed on the way, and how to do it in both directions.

## The two formats in one minute

**CSV** (comma-separated values) is a table written as text. Each line is a row, and commas separate the cells. It has no types: every cell is just text, and it is up to the program reading it to decide that `12` is a number. The closest thing to a standard is RFC 4180, published in 2005, which describes the common rules: an optional header line, commas between fields, and double quotes around any field that contains a comma, a double quote or a line break. A double quote inside a quoted field is written twice.

**JSON** (JavaScript Object Notation) is defined by RFC 8259. It has real types: text in double quotes, numbers, `true`, `false`, `null`, lists in square brackets and objects in curly braces. Objects can sit inside other objects, so JSON can describe data that is not a flat table. If you are new to JSON itself, see [what JSON is and how to check it](/blog/what-is-json-format-and-validate).

## What a conversion looks like

Take this small CSV export:

`name,email,postcode,orders,city`

`"Rahman, Ada",ada@example.com,01234,12,Dhaka`

`Ben Ito,,90210,3,Seoul`

The name in the second line contains a comma, so it is wrapped in double quotes. Ben's email cell is empty.

With the header row used as names, each data row becomes one object:

`[ { "name": "Rahman, Ada", "email": "ada@example.com", "postcode": "01234", "orders": "12", "city": "Dhaka" }, { "name": "Ben Ito", "email": null, "postcode": "90210", "orders": "3", "city": "Seoul" } ]`

That result is exactly what the Agints tool produces with **Turn numbers into numbers** switched off. Notice how the comma inside the quotes stayed part of the name, and the quotes themselves were removed.

## The traps that change your data

### Leading zeros and codes that look like numbers

Run the same file with **Turn numbers into numbers** switched on and the output changes: `"orders": "12"` becomes `"orders": 12`, which is usually what you want, but `"postcode": "01234"` becomes `"postcode": 1234`. The zero is gone, and it will not come back.

The tool treats a cell as a number when it is made only of digits, with an optional minus sign, decimal point or exponent. That rule cannot tell a quantity from a code. Postcodes, ZIP codes, product codes, employee IDs and account numbers often start with zero.

There is a second limit. JSON numbers are usually read as 64-bit floating-point values, and RFC 8259 says only whole numbers between −(2⁵³ − 1) and 2⁵³ − 1, which is 9,007,199,254,740,991, are guaranteed to be read the same way everywhere. A 17-digit ID such as 12345678901234567 is read back in JavaScript as 12345678901234568.

**Rule of thumb:** if a column is an identifier rather than an amount you would add up, keep it as text. Switch the number option off, or convert and then check those columns.

Phone numbers that start with `+` and amounts written with thousands separators, such as `1,000`, are not turned into numbers by the tool, because they don't match the pattern. They stay as text.

### Empty cells

An empty cell has no single right meaning in JSON. It could be an empty string, `null`, or a key that is missing altogether. The Agints tool writes `null`, which most programs understand as "no value". If the program receiving your JSON expects empty strings instead, you will need to adjust it.

### The header row

If your CSV has no header, untick **First row is the header**. Each row then becomes a plain list of values, like `["Ben Ito", null, "90210"]`, instead of an object with names. If a header cell is blank, the tool names that column `column1`, `column2` and so on by its position, so no data is dropped.

Two columns with the same header name are a problem in any converter, because a JSON object cannot hold the same key twice: the later column overwrites the earlier one. Rename duplicates before converting.

### Separators other than commas

Not every "CSV" uses commas. In many countries where the comma is the decimal mark, spreadsheet programs save files with semicolons. Exports from databases often use tabs. The tool's **Separator** setting detects the separator by looking at the first few lines, or you can choose comma, semicolon, tab or pipe yourself. To change a file's separator without converting it, use [Change CSV separator](/tools/csv-delimiter-converter).

### Line breaks inside cells

Addresses and notes sometimes contain line breaks. In a correct CSV those cells are wrapped in quotes, and the line break is part of the cell, not the end of the row. The tool's reader follows the quotes, so a two-line address stays in one field and appears in JSON as `"New\nYork"`, where `\n` is JSON's way of writing a line break.

## Going back: JSON to CSV

Turning JSON into CSV is the harder direction, because JSON can hold things a flat table can't. Here is how the [JSON to CSV](/tools/json-to-csv) tool handles each case:

| In the JSON | In the CSV |
|---|---|
| A list of objects | One row per object, with the keys as the header |
| Objects with different keys | Every key found becomes a column; missing values are left empty |
| A nested object, such as `"address": {"city": "Dhaka"}` | A column named with a dot: `address.city` |
| A list inside an object, such as `"tags": ["vip","new"]` | The list written as JSON text in one cell |
| A single object, not a list | One row |
| An object whose first value is a list, such as `{"items": [ ... ]}` | The rows of that inner list |

Cells that contain a comma, a quote or a line break are quoted, following the same rules as above. You can choose a comma, semicolon or tab as the separator. If the JSON can't be read, the tool shows the parser's error message instead of a half-finished file; [JSON formatter](/tools/json-formatter) helps you find the mistake.

When you open the CSV in a spreadsheet, the spreadsheet can make its own changes. Microsoft's support pages note that Excel removes leading zeros and keeps only 15 significant digits of long numbers. To keep codes intact, import the file and set those columns to Text, or open the data with [CSV to Excel](/tools/csv-to-excel), which builds a real .xlsx file for you.

## How to convert CSV to JSON with Agints

1. Open the free [CSV to JSON](/tools/csv-to-json) tool.
2. Paste your CSV into the box, or drag a .csv file onto it. The file is read by your browser and is not uploaded.
3. Leave **Separator** on **Detect**, or pick the separator your file uses.
4. Keep **First row is the header** ticked if the first line holds column names.
5. Decide on **Turn numbers into numbers**. Leave it on for quantities and prices. Turn it off if any column holds codes with leading zeros or very long IDs.
6. The JSON appears as you change things. Press **Copy**, or **Download** to save a `.json` file.
7. Check one or two rows by eye, especially any code-like columns.

To go the other way, paste the JSON into [JSON to CSV](/tools/json-to-csv) and download the `.csv`. To look at a CSV as a readable table before converting, open it in the [CSV viewer](/tools/csv-viewer).

## Frequently asked questions

### Why did my postcodes or IDs lose their first zero?

They were converted to numbers, and numbers don't keep leading zeros. Turn off **Turn numbers into numbers** and convert again, so those values stay as text in quotes.

### What happens to empty cells?

The Agints tool writes them as `null`. A missing value at the end of a short row is treated the same way.

### My CSV uses semicolons. Will it work?

Yes. The separator is detected automatically from the first lines, or you can choose semicolon, tab, comma or pipe yourself.

### Can I convert nested JSON to CSV?

Yes. Nested objects become columns with dotted names, like `address.city`, and lists are written as JSON text inside a single cell. To turn the dotted names of a single object back into nested objects, paste that object into [Flatten JSON](/tools/json-flatten) and choose **Unflatten**.

### Is there a file size limit?

There is no fixed limit, because the work is done by your browser. Very large files depend on your device's memory and may take a moment.

### Is my data uploaded?

No. The conversion runs in your browser on your own device, and nothing you paste is sent to a server.
