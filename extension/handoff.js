// Runs only on agints.tech. Collects the file you right-clicked from the extension and gives it to the open tool.
(() => {
  if (!/[?&]from=extension\b/.test(location.search)) return;
  let tries = 0;
  const ask = () => chrome.runtime.sendMessage({ type: 'agints-take' }, (f) => {
    if (chrome.runtime.lastError) return;
    if (!f) { if (++tries < 40) setTimeout(ask, 250); return; } // the file may still be downloading
    if (f.error) { const d = document.createElement('div'); d.className = 'flash'; d.textContent = f.error; d.style.margin = '12px auto'; d.style.maxWidth = '760px'; (document.querySelector('main') || document.body).prepend(d); return; }
    const bin = atob(f.data), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    const file = new File([a], f.name, { type: f.type });
    let acked = false; const onAck = (e) => { if (e.source === window && e.data && e.data.type === 'agints-ext-ack') { acked = true; window.removeEventListener('message', onAck); } };
    window.addEventListener('message', onAck);
    const send = (n) => { if (acked || n > 20) return; window.postMessage({ type: 'agints-ext-file', file }, location.origin); setTimeout(() => send(n + 1), 300); };
    send(0);
  });
  ask();
})();
