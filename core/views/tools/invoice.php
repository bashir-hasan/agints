<section class="page"><div class="wrap">
  <div class="page-head narrow"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>Professional invoices and receipts, free.</h1>
    <p class="muted">For freelancers, market stalls, tutors, tradespeople and small shops. Add your logo, items and tax, pick any currency, and download a PDF to send. Your business details are remembered on this device, and the invoice number goes up by itself. <strong>Nothing is uploaded, and there is no account.</strong></p>
  </div>
  <div class="cv">
    <form class="cvform stack" data-inv novalidate>
      <div class="card">
        <div class="row3">
          <div class="field"><label for="iv-kind">Type</label><select id="iv-kind" data-k="kind"><option>Invoice</option><option>Receipt</option><option>Quote</option></select></div>
          <div class="field"><label for="iv-no">Number</label><input id="iv-no" data-k="number"></div>
          <div class="field"><label for="iv-cur">Currency</label><select id="iv-cur" data-k="currency" data-currencies></select></div>
        </div>
        <div class="row">
          <div class="field"><label for="iv-date">Date</label><input id="iv-date" type="date" data-k="date"></div>
          <div class="field"><label for="iv-due" data-duelabel>Due date</label><input id="iv-due" type="date" data-k="due"></div>
        </div>
      </div>
      <div class="card">
        <h3>From (you)</h3>
        <div class="row"><div class="field"><label for="iv-bn">Business or your name</label><input id="iv-bn" data-k="from_name" autocomplete="organization"></div>
          <div class="field"><label for="iv-be">Email or phone</label><input id="iv-be" data-k="from_contact"></div></div>
        <div class="field"><label for="iv-ba">Address</label><textarea id="iv-ba" data-k="from_addr" style="min-height:64px"></textarea></div>
        <div class="row"><div class="field"><label for="iv-tax">Tax or VAT number (optional)</label><input id="iv-tax" data-k="from_tax"></div>
          <div class="field"><label>Logo (optional)</label><div class="sbtns"><button class="btn sm ghost" type="button" data-logo>Choose logo<input type="file" accept="image/png,image/jpeg" hidden></button><button class="btn link small" type="button" data-nologo hidden>Remove</button></div></div></div>
      </div>
      <div class="card">
        <h3 data-tolabel>Bill to</h3>
        <div class="row"><div class="field"><label for="iv-cn">Client name</label><input id="iv-cn" data-k="to_name"></div>
          <div class="field"><label for="iv-ce">Client email or phone</label><input id="iv-ce" data-k="to_contact"></div></div>
        <div class="field"><label for="iv-ca">Client address</label><textarea id="iv-ca" data-k="to_addr" style="min-height:64px"></textarea></div>
      </div>
      <div class="card">
        <h3>Items</h3>
        <div data-items></div>
        <button class="btn sm ghost" type="button" data-additem>+ Add item</button>
        <div class="row" style="margin-top:16px">
          <div class="field"><label for="iv-taxr">Tax %</label><input id="iv-taxr" type="number" min="0" max="100" step="0.01" data-k="tax_rate" placeholder="0"></div>
          <div class="field"><label for="iv-disc">Discount</label><input id="iv-disc" type="number" min="0" step="0.01" data-k="discount" placeholder="0"></div>
        </div>
        <div class="row"><div class="field"><label for="iv-taxn">Tax name</label><input id="iv-taxn" data-k="tax_name" placeholder="Tax, VAT, GST…"></div>
          <div class="field"><label for="iv-paid">Already paid</label><input id="iv-paid" type="number" min="0" step="0.01" data-k="paid" placeholder="0"></div></div>
      </div>
      <div class="card">
        <div class="field"><label for="iv-pay">Payment details</label><textarea id="iv-pay" data-k="payment" style="min-height:64px" placeholder="Bank transfer, PayPal, Wise, or mobile payment details"></textarea></div>
        <div class="field"><label for="iv-notes">Notes</label><textarea id="iv-notes" data-k="notes" style="min-height:64px" placeholder="Thank you for your business!"></textarea></div>
        <div class="sbtns">
          <button class="btn coral" type="button" data-pdf>Download PDF</button>
          <button class="btn ghost sm" type="button" data-new>New invoice</button>
          <button class="btn ghost sm" type="button" data-sample>Fill with an example</button>
        </div>
        <div class="out" data-out></div>
        <p class="hint">Your business details, logo and next number are saved in this browser only.</p>
      </div>
    </form>
    <div class="cvprev"><div class="sheet inv" data-sheet aria-label="Preview"></div></div>
  </div>
</div></section>
