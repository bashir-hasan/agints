<?php
// Rates ticker: Bitcoin, the largest stablecoins and the main currencies against the US dollar. Rendered from our cached data.
$tk = $tk ?? rates_data();
if (!$tk['coins'] && count($tk['fiat']) < 2) return;
$items = '';
foreach (array_slice($tk['coins'], 0, 8) as $c) {
    $up = ($c['ch'] ?? 0) >= 0;
    $items .= '<li data-cx="' . e($c['sym']) . '"><span class="rt-b rt-c' . ($c['sym'] === 'BTC' ? ' btc' : '') . '" aria-hidden="true">' . e(mb_substr($c['sym'], 0, 1)) . '</span><b>' . e($c['sym']) . '</b> <span class="rt-v" data-v>$' . e(rates_fmt($c['usd'])) . '</span>'
        . ($c['ch'] !== null ? ' <span class="rt-ch ' . ($up ? 'up' : 'dn') . '" data-ch>' . ($up ? '▲' : '▼') . ' ' . e(number_format(abs($c['ch']), 2)) . '%</span>' : '') . '</li>';
}
foreach (RATES_MAIN as $k) {
    if (!isset($tk['fiat'][$k])) continue; $ch = $tk['fiatCh'][$k] ?? null;
    $items .= '<li><span class="rt-b" aria-hidden="true">' . (rates_flag($k) ?: '¤') . '</span><b>USD/' . e($k) . '</b> <span class="rt-v">' . e(rates_fmt($tk['fiat'][$k])) . '</span>'
        . ($ch !== null && abs($ch) >= 0.005 ? ' <span class="rt-ch ' . ($ch >= 0 ? 'up' : 'dn') . '">' . ($ch >= 0 ? '▲' : '▼') . ' ' . e(number_format(abs($ch), 2)) . '%</span>' : '') . '</li>';
}
?>
<section class="rt-band" data-ticker aria-label="Exchange rates">
  <div class="wrap rt-wrap">
    <a class="rt-tag" href="<?= e(lurl('/rates')) ?>"><span class="rt-dot" data-livedot aria-hidden="true"></span><span>Rates</span></a>
    <div class="rt-view" data-tview><ul class="rt-list" data-tlist><?= $items ?></ul></div>
    <button type="button" class="rt-btn" data-tpause aria-pressed="false" aria-label="Pause the moving rates" title="Pause"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button>
    <a class="rt-all" href="<?= e(lurl('/rates')) ?>"><span>All rates</span> <span aria-hidden="true">→</span></a>
  </div>
  <div hidden data-ratesjson="<?= e(json_encode(['coins' => array_map(fn($c) => ['sym' => $c['sym'], 'usd' => $c['usd'], 'ch' => $c['ch']], $tk['coins']), 'usdt' => (function ($cs) { foreach ($cs as $c) if ($c['sym'] === 'USDT') return $c['usd']; return 1; })($tk['coins']), 'live' => RATES_LIVE])) ?>"></div>
</section>
