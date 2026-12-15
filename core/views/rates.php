<?php
$d = $rates; $names = rates_names(lang()); $fiat = $d['fiat'];
$order = array_values(array_unique(array_merge(['USD'], RATES_MAIN, array_keys($fiat))));
$order = array_values(array_filter($order, fn($k) => isset($fiat[$k])));
$usdt = 1.0; foreach ($d['coins'] as $c) if ($c['sym'] === 'USDT') $usdt = $c['usd'];
$when = fn(int $t) => $t ? gmdate('j M Y, H:i', $t) . ' UTC' : '';
?>
<section class="page rx" data-rates>
<div class="wrap stack">
  <header class="rx-head">
    <span class="rx-pill"><span class="rt-dot" data-livedot aria-hidden="true"></span> <span>Updated by our server · no tracking</span></span>
    <h1>Exchange rates, <em>one place.</em></h1>
    <p class="muted rx-sub">Bitcoin and the biggest stablecoins, plus <?= count($fiat) ?> world currencies, with a converter. Turn on Live for prices that tick every second.</p>
  </header>

  <div class="rx-status">
    <span><span aria-hidden="true">🪙</span> <span>Crypto updated</span> <time data-ago="<?= (int)$d['coinAt'] ?>" datetime="<?= e(gmdate('c', $d['coinAt'] ?: time())) ?>"><?= e($when($d['coinAt'])) ?></time></span>
    <span><span aria-hidden="true">💱</span> <span>Currencies updated</span> <time data-ago="<?= (int)$d['fiatAt'] ?>" datetime="<?= e(gmdate('c', $d['fiatAt'] ?: time())) ?>"><?= e($when($d['fiatAt'])) ?></time></span>
    <button type="button" class="rx-live" data-live aria-pressed="false"><span class="rx-sw" aria-hidden="true"><i></i></span><span aria-hidden="true">⚡</span> <span>Live crypto</span></button>
  </div>
  <p class="small muted rx-livenote" data-livenote hidden>Live prices come straight from Binance's public price feed, so your browser connects to Binance while Live is on. Your files are never sent anywhere.</p>

  <div class="rx-conv panel" data-conv>
    <div class="rx-cv-row">
      <label class="rx-f"><span>Amount</span><input type="number" inputmode="decimal" min="0" step="any" value="100" data-amt></label>
      <label class="rx-f"><span>From</span><select data-from></select></label>
      <button type="button" class="rx-swap" data-swap aria-label="Swap the two currencies" title="Swap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg></button>
      <label class="rx-f"><span>To</span><select data-to></select></label>
    </div>
    <output class="rx-out" data-out aria-live="polite"></output>
  </div>

  <div class="rx-tools">
    <label class="rx-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Search a currency or coin" aria-label="Search a currency or coin" data-q></label>
    <label class="rx-f rx-base"><span>Show prices in</span><select data-base></select></label>
  </div>

  <section class="panel rx-sec" aria-labelledby="rx-c">
    <h2 id="rx-c">Bitcoin and stablecoins</h2>
    <div class="tbl-wrap"><table class="tbl rx-tbl" data-ctable>
      <thead><tr><th scope="col">Coin</th><th scope="col" class="num">Price</th><th scope="col" class="num">24h</th><th scope="col" class="num rx-cap">Market cap</th></tr></thead>
      <tbody>
      <?php foreach ($d['coins'] as $c): ?>
        <tr data-row="<?= e($c['sym']) ?>"><td><span class="rt-b rt-c<?= $c['sym'] === 'BTC' ? ' btc' : '' ?>" aria-hidden="true"><?= e(mb_substr($c['sym'], 0, 1)) ?></span> <b><?= e($c['sym']) ?></b> <span class="muted"><?= e($c['name']) ?></span></td>
          <td class="num">$<?= e(rates_fmt($c['usd'])) ?></td><td class="num"><?php if ($c['ch'] !== null): ?><span class="rt-ch <?= $c['ch'] >= 0 ? 'up' : 'dn' ?>"><?= $c['ch'] >= 0 ? '▲' : '▼' ?> <?= e(number_format(abs($c['ch']), 2)) ?>%</span><?php endif; ?></td>
          <td class="num rx-cap"><?= $c['cap'] ? '$' . e(number_format($c['cap'] / 1e9, 2)) . 'B' : '' ?></td></tr>
      <?php endforeach; ?>
      <?php if (!$d['coins']): ?><tr><td colspan="4" class="muted">Crypto prices are not available right now. Please try again in a few minutes.</td></tr><?php endif; ?>
      </tbody>
    </table></div>
  </section>

  <section class="panel rx-sec" aria-labelledby="rx-f">
    <h2 id="rx-f">World currencies</h2>
    <p class="small muted" data-fnote>How much 1 US dollar buys. The change is since the previous daily update.</p>
    <div class="tbl-wrap"><table class="tbl rx-tbl" data-ftable>
      <thead><tr><th scope="col">Currency</th><th scope="col" class="num">Rate</th><th scope="col" class="num">Change</th></tr></thead>
      <tbody>
      <?php foreach ($order as $k): if ($k === 'USD') continue; $ch = $d['fiatCh'][$k] ?? null; ?>
        <tr data-row="<?= e($k) ?>"><td><span class="rt-b" aria-hidden="true"><?= rates_flag($k) ?: '¤' ?></span> <b><?= e($k) ?></b> <span class="muted"><?= e($names[$k] ?? '') ?></span></td>
          <td class="num"><?= e(rates_fmt($fiat[$k])) ?></td><td class="num"><?php if ($ch !== null && abs($ch) >= 0.005): ?><span class="rt-ch <?= $ch >= 0 ? 'up' : 'dn' ?>"><?= $ch >= 0 ? '▲' : '▼' ?> <?= e(number_format(abs($ch), 2)) ?>%</span><?php endif; ?></td></tr>
      <?php endforeach; ?>
      <?php if (count($fiat) < 2): ?><tr><td colspan="3" class="muted">Currency rates are not available right now. Please try again later.</td></tr><?php endif; ?>
      </tbody>
    </table></div>
  </section>

  <div class="rx-src small muted">
    <p><strong>For information only, not financial advice.</strong> Banks and exchange shops use their own rates and fees.</p>
    <p>Crypto prices by <a href="https://www.coingecko.com" rel="noopener">CoinGecko</a>, refreshed every 10 minutes. Live prices from <a href="https://www.binance.com" rel="noopener">Binance</a>. <a href="https://www.exchangerate-api.com" rel="noopener">Rates By Exchange Rate API</a>, updated once a day.</p>
  </div>
  <div hidden data-ratesfull="<?= e(json_encode(['fiat' => $fiat, 'fiatCh' => $d['fiatCh'], 'coins' => $d['coins'], 'usdt' => $usdt, 'live' => RATES_LIVE, 'main' => RATES_MAIN])) ?>"></div>
</div>
</section>
