// On-device AI worker. Models load only from this site (/assets/models) and run in your browser with WebAssembly.
// Nothing you transcribe, translate or ask is sent anywhere.
import { env, pipeline } from '/assets/vendor/transformers/transformers.min.js';
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = '/assets/models/';
env.useBrowserCache = true;
env.backends.onnx.wasm.wasmPaths = '/assets/vendor/transformers/';

const MODELS = {
  asr: ['automatic-speech-recognition', 'onnx-community/whisper-base', { encoder_model: 'q8', decoder_model_merged: 'q8' }],
  embed: ['feature-extraction', 'Xenova/all-MiniLM-L6-v2', 'q8'],
  qa: ['question-answering', 'Xenova/distilbert-base-cased-distilled-squad', 'q8'],
};
const cache = {};
function get(kind, model) {
  const [task, repo, dtype] = kind === 'translate' ? ['translation', model, { encoder_model: 'q8', decoder_model_merged: 'q8' }] : MODELS[kind];
  const key = task + '|' + repo;
  if (!cache[key]) cache[key] = pipeline(task, repo, { dtype, device: 'wasm', progress_callback: (p) => { if (p.status === 'progress' || p.status === 'done') postMessage({ type: 'load', file: p.file, progress: p.progress ?? 100, loaded: p.loaded, total: p.total }); } })
    .catch((e) => { delete cache[key]; throw e; });
  return cache[key];
}

self.onmessage = async ({ data: m }) => {
  try {
    let result;
    if (m.kind === 'asr') {
      const p = await get('asr'); postMessage({ id: m.id, type: 'ready' });
      result = await p(m.audio, { language: m.language || null, task: 'transcribe', chunk_length_s: 30, stride_length_s: 5, return_timestamps: true });
    } else if (m.kind === 'embed') {
      const p = await get('embed'); const out = [];
      for (let i = 0; i < m.texts.length; i += 16) { const t = await p(m.texts.slice(i, i + 16), { pooling: 'mean', normalize: true }); out.push(...t.tolist()); postMessage({ id: m.id, type: 'step', done: Math.min(i + 16, m.texts.length), total: m.texts.length }); }
      result = out;
    } else if (m.kind === 'qa') {
      const p = await get('qa'); result = [];
      for (const c of m.contexts) result.push(await p(m.question, c));
    } else if (m.kind === 'translate') {
      const p = await get('translate', m.model); result = [];
      for (let i = 0; i < m.texts.length; i++) { const r = await p(m.texts[i], { max_new_tokens: 512 }); result.push(r[0].translation_text); postMessage({ id: m.id, type: 'step', done: i + 1, total: m.texts.length }); }
    } else throw new Error('unknown task');
    postMessage({ id: m.id, type: 'result', result });
  } catch (e) { postMessage({ id: m.id, type: 'error', error: String(e && e.message || e) }); }
};
