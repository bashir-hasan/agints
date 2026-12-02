<div class="row">
  <div class="field"><label for="product">Product</label><input id="product" name="product" maxlength="120" required placeholder="Washing machine"></div>
  <div class="field"><label for="store">Shop</label><input id="store" name="store" maxlength="120" placeholder="Where you bought it"></div>
</div>
<div class="row3">
  <div class="field"><label for="bought_on">Bought on</label><input id="bought_on" name="bought_on" type="date" required data-today></div>
  <div class="field"><label for="return_days">Return window</label><select id="return_days" name="return_days"><option value="0">None</option><option value="14">14 days</option><option value="30" selected>30 days</option><option value="60">60 days</option><option value="90">90 days</option></select></div>
  <div class="field"><label for="warranty_months">Warranty</label><select id="warranty_months" name="warranty_months"><option value="0">None</option><option value="6">6 months</option><option value="12" selected>1 year</option><option value="24">2 years</option><option value="36">3 years</option><option value="60">5 years</option></select></div>
</div>
<div class="row">
  <div class="field"><label for="price">Price</label><input id="price" name="price" maxlength="30" placeholder="$499"></div>
  <div class="field"><label for="notes">Notes</label><input id="notes" name="notes" maxlength="500" placeholder="Order number, serial number…"></div>
</div>
