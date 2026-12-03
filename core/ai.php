<?php
// On-device AI models. They are downloaded once by an admin from Hugging Face into /assets/models and then
// served from this site only. Browsers run them locally; nothing users transcribe, translate or ask reaches the server.

const AI_DIR = '/assets/models';

function ai_models(): array
{
    $mt = fn($p, $label) => ['repo' => 'Xenova/opus-mt-' . $p, 'label' => $label, 'tool' => 'translate', 'mb' => 115,
        'files' => ['config.json', 'generation_config.json', 'tokenizer.json', 'tokenizer_config.json', 'special_tokens_map.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx']];
    $m = [
        'whisper' => ['repo' => 'onnx-community/whisper-base', 'label' => 'Speech to text (Whisper base, ~100 languages)', 'tool' => 'transcribe', 'mb' => 77,
            'files' => ['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json', 'special_tokens_map.json', 'normalizer.json', 'added_tokens.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx']],
        'embed' => ['repo' => 'Xenova/all-MiniLM-L6-v2', 'label' => 'Search inside documents (MiniLM)', 'tool' => 'ask-pdf', 'mb' => 23,
            'files' => ['config.json', 'tokenizer.json', 'tokenizer_config.json', 'special_tokens_map.json', 'onnx/model_quantized.onnx']],
        'qa' => ['repo' => 'Xenova/distilbert-base-cased-distilled-squad', 'label' => 'Find answers in documents (DistilBERT, English)', 'tool' => 'ask-pdf', 'mb' => 65,
            'files' => ['config.json', 'tokenizer.json', 'tokenizer_config.json', 'special_tokens_map.json', 'onnx/model_quantized.onnx']],
    ];
    foreach (['en-es' => 'English → Spanish', 'es-en' => 'Spanish → English', 'en-fr' => 'English → French', 'fr-en' => 'French → English', 'en-de' => 'English → German', 'de-en' => 'German → English',
        'en-hi' => 'English → Hindi', 'hi-en' => 'Hindi → English', 'en-ar' => 'English → Arabic', 'ar-en' => 'Arabic → English', 'en-zh' => 'English → Chinese', 'zh-en' => 'Chinese → English'] as $p => $l)
        $m['mt-' . $p] = $mt($p, 'Translation ' . $l);
    return $m;
}
function ai_path(string $repo, string $file = ''): string { return ROOT . AI_DIR . '/' . $repo . ($file !== '' ? '/' . $file : ''); }
function ai_installed(array $m): bool
{
    foreach ($m['files'] as $f) if (str_ends_with($f, '.onnx') || $f === 'config.json') if (!is_file(ai_path($m['repo'], $f)) || filesize(ai_path($m['repo'], $f)) < 10) return false;
    return true;
}
function api_models(): void
{
    header('Cache-Control: public, max-age=300');
    $out = []; foreach (ai_models() as $m) if (ai_installed($m)) $out[] = $m['repo'];
    json_out(['installed' => $out]);
}
function page_admin_ai(): void
{
    require_admin();
    $rows = []; foreach (ai_models() as $k => $m) $rows[$k] = $m + ['installed' => ai_installed($m)];
    render('admin/ai', ['title' => 'AI models · Admin', 'robots' => 'noindex', 'models' => $rows, 'scripts' => [['/assets/js/admin-ai.js', false]], 'writable' => is_dir(ROOT . AI_DIR) ? is_writable(ROOT . AI_DIR) : is_writable(ROOT . '/assets')]);
}
// Downloads ONE file of one model per request, so slow hosts don't time out.
function admin_ai_fetch(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $models = ai_models(); $key = (string)input('model'); $file = (string)input('file');
    if (!isset($models[$key]) || !in_array($file, $models[$key]['files'], true)) json_out(['error' => 'bad'], 400);
    $repo = $models[$key]['repo']; $dest = ai_path($repo, $file);
    if (!is_dir(dirname($dest)) && !@mkdir(dirname($dest), 0755, true)) json_out(['error' => 'Cannot create ' . AI_DIR . ' (check folder permissions)'], 500);
    @set_time_limit(600);
    $tmp = $dest . '.part'; $fh = @fopen($tmp, 'wb'); if (!$fh) json_out(['error' => 'Cannot write to ' . AI_DIR], 500);
    $ch = curl_init('https://huggingface.co/' . $repo . '/resolve/main/' . $file);
    curl_setopt_array($ch, [CURLOPT_FILE => $fh, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 5, CURLOPT_CONNECTTIMEOUT => 20, CURLOPT_TIMEOUT => 580, CURLOPT_FAILONERROR => true, CURLOPT_USERAGENT => 'Agints model installer']);
    $ok = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE); $err = curl_error($ch); curl_close($ch); fclose($fh);
    if (!$ok) {
        @unlink($tmp);
        // A few optional small files don't exist for every model.
        if ($code === 404 && in_array($file, ['normalizer.json', 'added_tokens.json', 'preprocessor_config.json', 'special_tokens_map.json', 'generation_config.json'], true)) json_out(['ok' => true, 'skipped' => true]);
        json_out(['error' => 'Download failed (' . ($code ?: $err) . ')'], 502);
    }
    rename($tmp, $dest);
    json_out(['ok' => true, 'bytes' => filesize($dest)]);
}
function admin_ai_remove(): void
{
    $u = require_admin(); check_csrf(); demo_guard($u);
    $models = ai_models(); $key = (string)input('model'); if (!isset($models[$key])) redirect('/admin/ai');
    foreach ($models[$key]['files'] as $f) @unlink(ai_path($models[$key]['repo'], $f));
    @rmdir(ai_path($models[$key]['repo'], 'onnx')); @rmdir(ai_path($models[$key]['repo']));
    flash('Removed.'); redirect('/admin/ai');
}
