// Writes an incoming Beam file straight to the browser's private disk space (origin private file system),
// so big files never have to fit in memory. Phones, especially iPhones, close a tab that uses too much memory.
let h = null, off = 0, chain = Promise.resolve();
async function handle(m) {
  try {
    if (m.t === 'init') {
      // remove files left over from earlier visits
      const root = await navigator.storage.getDirectory();
      for await (const [n] of root.entries()) if (n.startsWith('beam-')) { try { await root.removeEntry(n); } catch (e) {} }
      // check that writing to disk works here (some browsers or private modes block it)
      let ok = false; try { const fh = await root.getFileHandle('beam-probe', { create: true }), x = await fh.createSyncAccessHandle(); x.close(); await root.removeEntry('beam-probe'); ok = true; } catch (e) {}
      postMessage({ t: 'probe', ok });
    } else if (m.t === 'open') {
      const root = await navigator.storage.getDirectory(), fh = await root.getFileHandle(m.name, { create: true });
      h = await fh.createSyncAccessHandle(); h.truncate(0); off = 0;
    } else if (m.t === 'chunk') {
      if (!h) return; off += h.write(new Uint8Array(m.buf), { at: off });
    } else if (m.t === 'close') {
      if (h) { h.flush(); h.close(); h = null; } postMessage({ t: 'closed', size: off, name: m.name });
    } else if (m.t === 'abort') {
      if (h) { h.close(); h = null; }
      if (m.name) { const root = await navigator.storage.getDirectory(); try { await root.removeEntry(m.name); } catch (e) {} }
    }
  } catch (err) { if (h) { try { h.close(); } catch (e) {} h = null; } postMessage({ t: 'error', msg: (err && err.name) || String(err) }); }
}
onmessage = (e) => { chain = chain.then(() => handle(e.data)); };
