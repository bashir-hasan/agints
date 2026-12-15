// Phone chat in full-screen "app" mode, like Messenger: the chat box always fills exactly the visible screen,
// shrinks above the on-screen keyboard, keeps the newest message in view and never lets the page behind it scroll.
(() => {
  const mq = matchMedia('(max-width: 900px)');
  let box = null, log = null, raf = 0;
  const vv = window.visualViewport;
  function fit() {
    raf = 0; if (!box) return;
    const h = vv ? vv.height : innerHeight, top = vv ? vv.offsetTop : 0;
    const stick = log && log.scrollHeight - log.scrollTop - log.clientHeight < 140;
    document.documentElement.style.setProperty('--chat-h', Math.round(h) + 'px');
    document.documentElement.style.setProperty('--chat-top', Math.round(top) + 'px');
    if (stick && log) log.scrollTop = log.scrollHeight;
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(fit); };
  window.agintsChatFit = {
    on(el, logEl) {
      if (!mq.matches) {
        // Big screens: bring the whole chat box into view under the header, so nothing is cut off.
        requestAnimationFrame(() => { const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
        return;
      }
      box = el; log = logEl; document.documentElement.classList.add('chat-full'); fit();
      vv && vv.addEventListener('resize', queue); vv && vv.addEventListener('scroll', queue); addEventListener('resize', queue);
    },
    off() {
      document.documentElement.classList.remove('chat-full'); box = null;
      vv && vv.removeEventListener('resize', queue); vv && vv.removeEventListener('scroll', queue); removeEventListener('resize', queue);
    },
    active: () => !!box,
  };
  // Keep the page itself from scrolling under the chat (iOS rubber-band, focus jumps).
  addEventListener('scroll', () => { if (box && (scrollY || scrollX)) scrollTo(0, 0); }, { passive: true });
  mq.addEventListener && mq.addEventListener('change', () => { if (!mq.matches && box) window.agintsChatFit.off(); });
})();
