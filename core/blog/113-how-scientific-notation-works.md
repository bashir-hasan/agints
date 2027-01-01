---
title: How scientific notation works
description: How to write very large and very small numbers as a × 10ⁿ, convert them back, read E notation like 6.02E+23, and multiply or divide them by hand.
date: 2027-01-01
tool: scientific-notation-converter
---
> **Quick answer:** Scientific notation writes a number as a value from 1 to just under 10, multiplied by a power of 10. 602,000,000,000,000,000,000,000 becomes 6.02 × 10²³, and 0.00042 becomes 4.2 × 10⁻⁴. The power tells you how many places the decimal point moved: a positive power for big numbers, a negative power for small ones.

Some numbers are too long to read comfortably. The number of particles in a mole has 24 digits. The charge on a single electron, in coulombs, starts with 18 zeros after the decimal point. Written in full, they are easy to miscount and hard to compare. Scientific notation fixes that by separating the digits that matter from the size of the number.

The free [scientific notation converter](/tools/scientific-notation-converter) turns any number into scientific notation, E notation and an ordinary number, all at once.

## The two parts

A number in scientific notation has the form **a × 10ⁿ**.

- **a** is the coefficient (also called the significand or mantissa). It is at least 1 and less than 10: 6.02, 4.2 or 1, but not 0.6 or 12.
- **n** is the exponent, a whole number. It says how many times to multiply (or divide) by 10.

10² is 100, 10³ is 1,000 and 10⁶ is a million. Negative powers go the other way: 10⁻¹ is 0.1, 10⁻³ is 0.001 and 10⁻⁶ is one millionth. 10⁰ is 1.

So 6.02 × 10²³ means 6.02 multiplied by 10 twenty-three times, and 4.2 × 10⁻⁴ means 4.2 divided by 10 four times.

## Writing a big number in scientific notation

1. Move the decimal point left until only one non-zero digit is in front of it.
2. Count how many places you moved it. That is the exponent, and it is positive.
3. Drop the trailing zeros after the last meaningful digit.

**Example: 299,792,458** (the speed of light in metres per second, an exact value fixed by the SI)

Move the point 8 places left: 2.99792458. So the number is 2.99792458 × 10⁸.

**Example: 45,000**

Move the point 4 places: 4.5 × 10⁴.

## Writing a small number in scientific notation

1. Move the decimal point right until one non-zero digit is in front of it.
2. Count the places. That is the exponent, and it is negative.

**Example: 0.00042**

Move the point 4 places right to get 4.2. So the number is 4.2 × 10⁻⁴.

**Example: 0.000000001** (one billionth)

Move the point 9 places: 1 × 10⁻⁹.

A quick check: big numbers get positive exponents, numbers between 0 and 1 get negative exponents, and numbers from 1 to just under 10 get an exponent of 0.

## Turning scientific notation back into an ordinary number

Do the opposite: move the decimal point right by a positive exponent, or left by a negative one, filling gaps with zeros.

- 3.7 × 10⁵: move right 5 places → 370,000
- 1.6 × 10⁻¹⁹: move left 19 places → 0.00000000000000000016
- 6.02 × 10²³: move right 23 places → 602,000,000,000,000,000,000,000

## Some real numbers in both forms

These values come from NIST's list of the constants that define the SI units.

| Quantity | Scientific notation | Written out |
|---|---|---|
| Speed of light (metres per second) | 2.99792458 × 10⁸ | 299,792,458 |
| Avogadro constant (particles per mole) | 6.02214076 × 10²³ | 602,214,076,000,000,000,000,000 |
| Elementary charge (coulombs) | 1.602176634 × 10⁻¹⁹ | 0.0000000000000000001602176634 |
| Planck constant (joule seconds) | 6.62607015 × 10⁻³⁴ | 0.000000000000000000000000000000000662607015 |

The right-hand column shows why scientists don't write numbers out. Counting the zeros in the Planck constant is slow and easy to get wrong; reading "10⁻³⁴" is instant.

## E notation: how calculators and spreadsheets show it

Keyboards can't easily type a raised exponent, so computers use **E notation**. The E stands for "times ten to the power of".

- 6.02E+23 = 6.02 × 10²³
- 4.2E-4 = 4.2 × 10⁻⁴
- 1.5e6 = 1.5 × 10⁶ = 1,500,000

Microsoft's Excel help gives the example of 12345678901 shown in Scientific format with two decimals as 1.23E+10, and notes that the General format switches to exponential notation for numbers of 12 or more digits. That is why a long phone number or ID pasted into a spreadsheet can suddenly turn into something like 4.47E+11. Excel also keeps at most 15 significant digits, so digits after the fifteenth in a long ID can be lost for good. Format such columns as text before you paste.

## Multiplying and dividing in scientific notation

This is where scientific notation really pays off.

**Multiplying:** multiply the coefficients and add the exponents.

(3 × 10⁸) × (2 × 10⁻³) = (3 × 2) × 10⁸⁻³ = 6 × 10⁵ = 600,000

**Dividing:** divide the coefficients and subtract the exponents.

(6.02 × 10²³) ÷ (2 × 10³) = 3.01 × 10²⁰

**Tidy up if the coefficient goes out of range.** (4 × 10⁵) × (5 × 10⁷) = 20 × 10¹². 20 is not below 10, so move the point one place and add one to the exponent: 2 × 10¹³.

A worked example with real constants: how far does light travel in an hour? 2.99792458 × 10⁸ metres per second × 3.6 × 10³ seconds = (2.99792458 × 3.6) × 10⁸⁺³ = 10.792528488 × 10¹¹ = 1.0792528488 × 10¹² metres, a little over a million million metres.

Another: multiply the elementary charge by the Avogadro constant to get the charge on a mole of electrons. 1.602176634 × 6.02214076 = 9.6485332…, and −19 + 23 = 4, so the answer is about 9.6485 × 10⁴ coulombs, or roughly 96,485.

## Adding and subtracting

Adding needs the same exponent first, just like fractions need the same denominator.

3.2 × 10⁴ + 5 × 10³: rewrite 5 × 10³ as 0.5 × 10⁴, then add: 3.7 × 10⁴ = 37,000.

When the exponents are very different, the smaller number hardly matters: 6.02 × 10²³ + 1,000 is still 6.02 × 10²³ to three significant figures.

## Scientific notation and significant figures

Scientific notation also shows how precise a number is. "1500" is ambiguous: it might be measured to the nearest hundred or the nearest unit. 1.5 × 10³ says two significant figures; 1.500 × 10³ says four.

The converter writes the shortest form of the number you type, so 6.020e23 comes out as 6.02 × 10²³ and the trailing zero is dropped. If that zero matters for precision, add it back when you copy the result. The [rounding calculator](/tools/rounding-calculator) rounds to a chosen number of significant figures first, and the guide to [rounding rules](/blog/rounding-rules-explained-half-to-even) explains how.

## How to use the scientific notation converter

1. Open the [scientific notation converter](/tools/scientific-notation-converter).
2. Type a number in any of these forms: an ordinary number (`0.00042`, `602000000000000000000000`), with thousands commas or spaces (`1,500,000`), in E notation (`6.02e23`) or with times ten (`1.6 x 10^-19`).
3. Read three results, which update as you type:
   - **Scientific notation**, such as 6.02 × 10²³
   - **E notation**, such as 6.02e+23
   - **Ordinary number**, written out in full with no exponent
4. Copy whichever form you need.

It runs in your browser with ordinary computer numbers, which hold about 15–17 significant digits and go up to about 1.8 × 10³⁰⁸. A 20-digit number such as 12345678901234567890 keeps its first 17 digits, so it is written out as 12345678901234567000, and anything beyond 10³⁰⁸ shows an error. For everyday science and maths that is far more than enough. For powers and logarithms, use the [powers and roots calculator](/tools/power-calculator) or the [logarithm calculator](/tools/logarithm-calculator).

## Frequently asked questions

### What is 6.02 × 10²³ written out?
602,000,000,000,000,000,000,000: 602 followed by 21 zeros. Move the decimal point 23 places to the right.

### What does a negative exponent mean in scientific notation?
It means the number is smaller than 1. The exponent tells you how many places to move the decimal point to the left. 4.2 × 10⁻⁴ is 0.00042.

### What does E mean in a number like 1.5E+06?
E stands for "times ten to the power of". 1.5E+06 is 1.5 × 10⁶, which is 1,500,000. A minus sign after the E means a small number: 2E-3 is 0.002.

### Why must the first number be between 1 and 10?
So that every number has exactly one way to be written. 45,000 could be 45 × 10³ or 0.45 × 10⁵, but only 4.5 × 10⁴ is standard scientific notation. It also makes comparing sizes easy: the bigger exponent is the bigger number.

### What is the difference between scientific and engineering notation?
Engineering notation only uses exponents that are multiples of 3 (10³, 10⁶, 10⁻⁹), so they line up with kilo, mega and nano. The coefficient can then be from 1 up to 999. 45,000 is 4.5 × 10⁴ in scientific notation and 45 × 10³ in engineering notation. The converter shows scientific notation only.

### How do I stop Excel turning long numbers into E notation?
Format the column as Text before you type or paste, or use the Number format for real numbers. For long IDs and card-style numbers, Text is safer, because Excel keeps only 15 significant digits of a number.
