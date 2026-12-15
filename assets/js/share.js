// Share bar: copy link, and the phone's own share sheet where the browser has one.
(() => {
  const tr = (s) => (window.agintsT ? window.agintsT(s) : s);
  document.querySelectorAll('[data-share-bar]').forEach((bar) => {
    const url = bar.dataset.url, title = bar.dataset.title, msg = bar.querySelector('[data-share-msg]');
    const say = (s) => { msg.textContent = tr(s); clearTimeout(bar._t); bar._t = setTimeout(() => { msg.textContent = ''; }, 2200); };
    const nat = bar.querySelector('[data-share-native]');
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { nat.hidden = false; nat.addEventListener('click', () => navigator.share({ title, url }).catch(() => {})); }
    const cp = bar.querySelector('[data-share-copy]');
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(url); } catch (e) { const ta = document.createElement('textarea'); ta.value = url; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
      cp.classList.add('ok'); say('Link copied'); setTimeout(() => cp.classList.remove('ok'), 1600);
    });
  });
})();
