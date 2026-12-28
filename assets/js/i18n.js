// Translates text that the tools add to the page after it loads (messages, dialogs, results).
// The page itself arrives already translated; this covers what JavaScript writes later.
(() => {
  const L = document.documentElement.lang;
  if (!L || L === 'en') return;
  const SKIP = 'script,style,textarea,pre,code,svg,[translate=no],[contenteditable]';
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const LANGS = /^\/(es|fr|de|hi|bn|ar|zh|ja)(\/|$)/;
  const NOPREFIX = /^\/(assets|api|admin|webhooks|sw\.js|sitemap|robots|llms|downloads|blog\/feed|favicon|manifest|checkout|setup|embed|r\/|tools\/index\.json|i18n\/)/;
  let D = null;
  const num = /(?<![\p{L}\d#])\d(?:[\d,.]*\d)?(?![\p{L}\d])/gu;
  const tr = (s) => {
    if (!D || !s || !/\p{L}/u.test(s)) return null;
    const t = s.replace(/\s+/g, ' ').trim(); const nums = [];
    const key = t.replace(num, (m) => { nums.push(m); return '#'; });
    const v = D[key] ?? D[t];
    if (v == null) return null;
    let i = 0; const out = D[key] != null ? v.replace(/#/g, () => nums[i++] ?? '#') : v;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + out + trail;
  };
  const fixLink = (a) => { const h = a.getAttribute('href'); if (h && h[0] === '/' && h[1] !== '/' && !LANGS.test(h) && !NOPREFIX.test(h)) a.setAttribute('href', '/' + L + (h === '/' ? '' : h)); };
  function walk(root) {
    if (root.nodeType === 3) { const p = root.parentElement; if (p && !p.closest(SKIP)) { const v = tr(root.nodeValue); if (v != null) root.nodeValue = v; } return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const els = [root, ...root.querySelectorAll('*')];
    for (const el of els) {
      if (el.closest(SKIP)) continue;
      for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t != null) el.setAttribute(a, t); } }
      if (el.tagName === 'A') fixLink(el);
      if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) { const t = tr(el.value); if (t != null) el.value = t; }
      for (const n of el.childNodes) if (n.nodeType === 3) { const v = tr(n.nodeValue); if (v != null) n.nodeValue = v; }
    }
  }
  for (const f of ['alert', 'confirm', 'prompt']) { const o = window[f]; window[f] = function (m, ...r) { return o.call(window, tr(String(m ?? '')) ?? m, ...r); }; }
  window.agintsT = (s) => tr(s) ?? s;
  const v = document.currentScript ? (document.currentScript.src.split('v=')[1] || '') : '';
  fetch('/i18n/' + L + '.json?v=' + v).then(r => r.ok ? r.json() : {}).then((d) => {
    D = d; walk(document.body); window.dispatchEvent(new Event('agints-i18n'));
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'characterData') { const p = m.target.parentElement; if (p && !p.closest(SKIP)) { const t = tr(m.target.nodeValue); if (t != null && t !== m.target.nodeValue) m.target.nodeValue = t; } }
        else if (m.type === 'attributes') { const el = m.target; if (el.closest(SKIP)) continue; if (m.attributeName === 'href') { if (el.tagName === 'A') fixLink(el); continue; } const val = el.getAttribute(m.attributeName); const t = val && tr(val); if (t != null && t !== val) el.setAttribute(m.attributeName, t); }
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, 'href'] });
  }).catch(() => {});
})();
