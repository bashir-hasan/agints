<div class="stack">
  <div class="rise"><span class="eyebrow2">Admin</span><h1 style="font-size:clamp(2rem,4vw,3rem);margin:6px 0 0">AI models</h1></div>
  <?php require APP . '/views/admin/_nav.php'; ?>
  <p class="muted" style="margin:0">These models power Transcribe, Private translator and Ask your PDF. Installing downloads them once from Hugging Face to this server (<code>/assets/models</code>). Visitors' browsers then load them from this site only and run them on their own devices.</p>
  <?php if (!$writable): ?><div class="flash">The folder <code>assets/models</code> can't be created or written. In cPanel File Manager, create it and set its permissions to 755.</div><?php endif; ?>
  <div class="panel"><div class="tbl-wrap"><table class="tbl">
    <tr><th>Model</th><th>Used by</th><th class="num">Size</th><th>Status</th><th></th></tr>
    <?php foreach ($models as $k => $m): ?>
    <tr data-model="<?= e($k) ?>" data-files="<?= e(json_encode($m['files'])) ?>">
      <td><?= e($m['label']) ?><br><span class="small muted"><?= e($m['repo']) ?></span></td>
      <td><a href="/<?= e($m['tool']) ?>"><?= e(tools()[$m['tool']][0] ?? $m['tool']) ?></a></td>
      <td class="num"><?= (int)$m['mb'] ?> MB</td>
      <td data-state><?= $m['installed'] ? '<span class="pill pro">Installed</span>' : '<span class="small muted">Not installed</span>' ?></td>
      <td><?php if ($m['installed']): ?><form method="post" action="/admin/ai/remove"><?= csrf_field() ?><input type="hidden" name="model" value="<?= e($k) ?>"><button class="btn sm ghost" type="submit">Remove</button></form>
        <?php else: ?><button class="btn sm coral" type="button" data-install>Install</button><?php endif; ?></td>
    </tr>
    <?php endforeach; ?>
  </table></div></div>
  <p class="small muted">Suggested: install Speech to text, both document models, and the translation pairs your visitors need. Chrome on computers also has its own built-in on-device translator, used automatically when it is ready.</p>
  <input type="hidden" data-csrf value="<?= e(csrf()) ?>">
</div>
