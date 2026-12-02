<div class="wrap narrow" style="padding:40px 20px">
  <div class="noprint" style="margin-bottom:24px;display:flex;gap:10px"><button class="btn sm" type="button" data-print>Print or save as PDF</button><button class="btn sm ghost" type="button" data-copy-el="letter">Copy text</button><a class="btn link" href="javascript:history.back()">Back</a></div>
  <p class="noprint small muted">Fill in the parts in [brackets], then send it to the shop or the maker by email or post.</p>
  <div id="letter" class="card" style="white-space:pre-line;font-size:1rem;line-height:1.7">[Your name]
[Your address]
[Your email or phone]

<?= e(date('j F Y')) ?>


To: <?= e($i['store'] ?: '[Shop or manufacturer]') ?>


Subject: Warranty claim for <?= e($i['product']) ?>


Dear Sir or Madam,

I bought a <?= e($i['product']) ?> from you on <?= e(date('j F Y', strtotime($i['bought_on']))) ?><?= $i['price'] ? ' for ' . e($i['price']) : '' ?>.<?= $i['notes'] ? ' Reference: ' . e($i['notes']) . '.' : '' ?> It is covered by a warranty that runs until <?= e($war->format('j F Y')) ?>.

The product has developed the following fault: [describe the problem and when it started].

I am asking you to repair or replace it free of charge under the warranty. A copy of my proof of purchase is attached.

Please reply within 14 days to tell me how you will put this right.

Yours faithfully,

[Your name]</div>
</div>
