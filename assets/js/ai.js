// Talks to the on-device AI worker and checks which models this site has installed.
let worker = null, seq = 0;
const waiting = new Map();
export function ai(msg, onEvent) {
  if (!worker) {
    worker = new Worker('/assets/js/ai-worker.js?v=' + (document.querySelector('script[src*="app.js"]')?.src.split('v=')[1] || '1'), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.type === 'load') { waiting.forEach(w => w.on && w.on(data)); return; }
      const w = waiting.get(data.id); if (!w) return;
      if (data.type === 'result') { waiting.delete(data.id); w.ok(data.result); }
      else if (data.type === 'error') { waiting.delete(data.id); w.no(new Error(data.error)); }
      else w.on && w.on(data);
    };
    worker.onerror = (e) => { waiting.forEach(w => w.no(new Error('worker'))); waiting.clear(); worker = null; };
  }
  const id = ++seq;
  return new Promise((ok, no) => { waiting.set(id, { ok, no, on: onEvent }); worker.postMessage({ ...msg, id }, msg.audio ? [msg.audio.buffer] : []); });
}
let list = null;
export async function installed(repo) {
  if (!list) list = fetch('/api/models', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : { installed: [] }).then(j => j.installed || []).catch(() => []);
  return (await list).includes(repo);
}
// Model download progress, summed across files.
export function loadMeter(el) {
  const files = {};
  return (d) => {
    if (d.type !== 'load' || !d.file) return;
    files[d.file] = { loaded: d.loaded || 0, total: d.total || 0, done: d.progress >= 100 };
    const t = Object.values(files).reduce((s, f) => s + f.total, 0), l = Object.values(files).reduce((s, f) => s + (f.done ? f.total : f.loaded), 0);
    if (t > 2e6) el.textContent = `Getting the AI model ready on this device (only the first time): ${Math.round(l / 1048576)} of ${Math.round(t / 1048576)} MB`;
  };
}
