---
title: "KB vs KiB, GB vs GiB: why a 1 TB drive shows about 931 GB"
description: Why a new 1 TB drive shows about 931 GB in Windows. Decimal and binary units explained, with a conversion table and how to convert file sizes.
date: 2026-12-26
tool: data-size-converter
---
> **Quick answer:** Drive makers count in powers of 1000, so 1 TB is 1,000,000,000,000 bytes. Windows counts in powers of 1024 but still writes "GB", so it divides those bytes by 1,073,741,824 and shows about **931 GB**. Nothing is missing. It's the same number of bytes in a different unit, properly called **931 GiB** (gibibytes).

You plug in a new 1 TB drive and Windows reports 931 GB. A 256 GB phone or laptop seems to arrive with less space than the box promised. It looks like a scam, or a fault, but it's neither. Two different ways of counting bytes have been sharing the same names for decades, and the gap grows with every step up from kilobytes to terabytes.

This guide explains both systems, shows exactly where the "missing" space goes, and gives a table for common drive sizes. The free [file size converter](/tools/data-size-converter) shows any size in both systems at once, and it runs entirely in your browser.

## Two ways to count a kilobyte

In ordinary science, *kilo* means 1000, *mega* a million and *giga* a billion. A kilometre is 1000 metres and nobody argues about it.

Computers work in binary, and early programmers noticed that 2¹⁰ = 1024 is close to 1000. So "kilobyte" came to mean 1024 bytes in many places, "megabyte" 1024 × 1024 bytes, and so on. For small sizes the difference hardly mattered.

To end the confusion, the International Electrotechnical Commission (IEC) approved separate names for the binary units in December 1998, published as an amendment to its standard IEC 60027-2. The US National Institute of Standards and Technology (NIST) lists them as the official binary prefixes:

| Decimal (SI) unit | Bytes | Binary (IEC) unit | Bytes |
|---|---|---|---|
| kilobyte (KB or kB) | 1,000 | kibibyte (KiB) | 1,024 |
| megabyte (MB) | 1,000,000 | mebibyte (MiB) | 1,048,576 |
| gigabyte (GB) | 1,000,000,000 | gibibyte (GiB) | 1,073,741,824 |
| terabyte (TB) | 1,000,000,000,000 | tebibyte (TiB) | 1,099,511,627,776 |

So strictly, **GB means 10⁹ bytes and GiB means 2³⁰ bytes**. The trouble is that the new names never fully caught on, and plenty of software still writes "GB" when it means GiB.

## Who uses which

- **Drive and memory card makers** label capacity in decimal units. Apple's support page on storage puts it plainly: "1GB = 1 billion bytes, and 1TB = 1 trillion bytes".
- **Windows File Explorer** counts in powers of 1024 but labels the result KB, MB and GB. Microsoft's Raymond Chen has explained that Explorer keeps the familiar labels because almost nobody uses terms like "kibibyte", and switching would confuse more people than it helped.
- **macOS and iOS** report storage in decimal units on current versions. Apple says OS X Leopard and earlier, and iOS 10 and earlier, used the binary method, so a drive shows a different size on an old Mac than on a new one.
- **RAM** is the odd one out: memory sold as "16 GB" really holds 16 GiB, because memory chips come in powers of two.
- **Internet speeds** are decimal and in **bits**, not bytes: 100 Mbps means 100 million bits a second.

So when you buy a drive (decimal) and look at it in Windows (binary with decimal labels), the two numbers don't match.

## Where the 1 TB drive's space goes

Here's the sum, step by step:

1. The drive holds 1 TB = **1,000,000,000,000 bytes**.
2. One gibibyte is 1024 × 1024 × 1024 = **1,073,741,824 bytes**.
3. 1,000,000,000,000 ÷ 1,073,741,824 = **931.32**.
4. Windows shows that as "931 GB".

Not a single byte has gone. It's like measuring the same road in kilometres and then in miles: the number changes, the road doesn't.

A formatted drive will show slightly less again, because the file system reserves some room for its own records, and many computers come with a recovery partition. Those are real uses of space. The 1000-versus-1024 gap isn't.

## How big is the gap at each size?

The gap isn't fixed. Each step multiplies by 1024 instead of 1000, so the difference compounds:

| Unit | Binary unit is bigger by | A decimal size looks smaller in binary by |
|---|---|---|
| Kilo | 2.40% | 2.34% |
| Mega | 4.86% | 4.63% |
| Giga | 7.37% | 6.87% |
| Tera | 9.95% | 9.05% |
| Peta | 12.59% | 11.18% |

At the kilobyte level, nobody notices 2%. At the terabyte level, a drive looks about **9% smaller**, which is why the complaint is far more common now that drives are measured in terabytes.

## What common sizes show in Windows

These figures are worked out from the decimal capacity on the box, before formatting:

| On the box | Bytes | Shown in Windows (GiB) |
|---|---|---|
| 64 GB | 64,000,000,000 | 59.6 GB |
| 128 GB | 128,000,000,000 | 119.2 GB |
| 256 GB | 256,000,000,000 | 238.4 GB |
| 500 GB | 500,000,000,000 | 465.7 GB |
| 1 TB | 1,000,000,000,000 | 931.3 GB |
| 2 TB | 2,000,000,000,000 | 1.82 TB (1,862.6 GB) |
| 4 TB | 4,000,000,000,000 | 3.64 TB (3,725.3 GB) |

If your new drive shows roughly these numbers, it's working as it should. If it shows much less, such as 32 GB on a "1 TB" USB stick, that's a different problem: fake high-capacity flash drives and memory cards do exist, and the gap will be far bigger than this table explains.

## Bits and bytes: the other common mix-up

A byte is 8 bits. Network speeds are quoted in bits per second (Mbps), while file sizes are in bytes (MB). So a 100 Mbps connection moves at most 100 ÷ 8 = **12.5 MB a second**, or about 11.9 MiB a second as many download windows show it.

That means a 1 GB file takes at least 8 × 1,000,000,000 ÷ 100,000,000 = **80 seconds** on a 100 Mbps line, and in practice a little longer. The [download time calculator](/tools/download-time-calculator) works this out for any file size and speed.

The data size converter includes **bits** as a unit, so you can turn a file size into bits and back.

## How to convert file sizes with Agints

1. Open the [file size converter](/tools/data-size-converter).
2. Type the number in **Value**, for example 1.
3. In **From**, pick the unit, such as **Terabytes (1000)** for a drive label or **Gibibytes (1024³)** for a number Windows showed you.
4. Read the results. The converter lists the value in every other unit: bits, bytes, the four decimal units (marked 1000) and the four binary units (marked 1024). For 1 TB it shows 931.322575 gibibytes and 0.909495 tebibytes.

Results show up to six decimal places, so you can copy an exact figure into a spreadsheet or a support ticket.

If you're trying to fit files into a size limit, the decimal-or-binary question matters too. An email attachment limit of "25 MB" might be counted either way, so leave some headroom. To get files under a limit, try [compressing a PDF](/compress-pdf) or [compressing an image to a set size](/tools/compress-image-to-size), and see [how to compress images for a website](/blog/compress-images-for-website-without-quality-loss) for the trade-offs.

## Frequently asked questions

### Is my 1 TB drive faulty if it shows 931 GB?

No. 931 GiB is exactly what 1,000,000,000,000 bytes looks like when counted in powers of 1024. Windows writes "GB" for that unit, which is what makes it look short.

### Is 1 KB 1000 or 1024 bytes?

By the international standard, 1 KB (or kB) is 1000 bytes and 1 KiB is 1024 bytes. In everyday use, though, "KB" is still often used for 1024 bytes, especially in Windows, so check which system a program uses when the exact number matters.

### Why don't drive makers just use 1024?

Decimal units are the international standard for the prefixes kilo, mega, giga and tera, and drives have no technical need to come in powers of two the way memory chips do. The labels say how the capacity is counted, often in small print on the box.

### Why does the same file show a different size on a Mac and a PC?

Current versions of macOS count in powers of 1000 and Windows counts in powers of 1024, so a 5,000,000-byte file shows as 5 MB on a Mac and about 4.77 MB in Windows. The file itself is identical.

### How many bytes are in a gigabyte?

A gigabyte (GB) is 1,000,000,000 bytes. A gibibyte (GiB) is 1,073,741,824 bytes, which is 1024 × 1024 × 1024.

### Is internet speed measured in MB or Mb?

Usually in megabits (Mb), written Mbps. Divide by 8 to get megabytes per second, so 80 Mbps is at most 10 MB a second.
