// Agints extension: right-click menus that open the right Agints tool with your file or text.
// The file is fetched by your browser straight from the page you are on and handed to agints.tech inside your browser.
// Nothing is uploaded to Agints or anyone else.
importScripts('tools.js');
const MAX = 40 * 1024 * 1024;

const MENUS = [
  ['image', 'remove-background', 'Remove background'], ['image', 'compress-image', 'Compress image'], ['image', 'image-converter', 'Convert to JPG / PNG / WebP'],
  ['image', 'resize-image', 'Resize image'], ['image', 'passport-photo', 'Make a passport photo'], ['image', 'ocr', 'Copy text from image (OCR)'],
  ['image', 'jpg-to-pdf', 'Turn into a PDF'], ['image', 'photo-privacy', 'Remove hidden location data'], ['image', 'beam', 'Send to another device (Beam)'],
  ['pdf', 'compress-pdf', 'Compress PDF'], ['pdf', 'sign-pdf', 'Sign or fill this PDF'], ['pdf', 'pdf-to-word', 'PDF to Word'], ['pdf', 'organize-pdf', 'Organize or split pages'],
  ['pdf', 'protect-pdf', 'Add a password'], ['pdf', 'hidden-data', 'Check for hidden data'], ['pdf', 'pdf-to-jpg', 'PDF to JPG'], ['pdf', 'beam', 'Send to another device (Beam)'],
  ['page', 'qr-code', 'QR code for this page'], ['selection', 'read-aloud', 'Read aloud with Agints'], ['selection', 'qr-code', 'QR code from this text'],
];
const PDF_LINKS = ['*://*/*.pdf', '*://*/*.PDF', '*://*/*.pdf?*', '*://*/*.PDF?*'];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'root-image', title: 'Agints', contexts: ['image'] });
    chrome.contextMenus.create({ id: 'root-pdf', title: 'Agints (PDF)', contexts: ['link'], targetUrlPatterns: PDF_LINKS });
    chrome.contextMenus.create({ id: 'root-pdfpage', title: 'Agints (this PDF)', contexts: ['page'], documentUrlPatterns: PDF_LINKS });
    chrome.contextMenus.create({ id: 'root-page', title: 'Agints', contexts: ['page'] });
    chrome.contextMenus.create({ id: 'root-selection', title: 'Agints', contexts: ['selection'] });
    MENUS.forEach(([kind, slug, title], i) => {
      if (kind === 'pdf') { chrome.contextMenus.create({ id: 'pdf|' + slug + '|' + i, parentId: 'root-pdf', title, contexts: ['link'], targetUrlPatterns: PDF_LINKS }); chrome.contextMenus.create({ id: 'pdfpage|' + slug + '|' + i, parentId: 'root-pdfpage', title, contexts: ['page'], documentUrlPatterns: PDF_LINKS }); }
      else chrome.contextMenus.create({ id: kind + '|' + slug + '|' + i, parentId: 'root-' + kind, title, contexts: [kind] });
    });
  });
});

const nameFrom = (url, type) => { let n = 'file'; try { n = decodeURIComponent(new URL(url).pathname.split('/').pop()) || 'file'; } catch (e) {} if (!/\.[a-z0-9]{2,5}$/i.test(n)) n += type === 'application/pdf' ? '.pdf' : type.startsWith('image/') ? '.' + (type.split('/')[1] || 'jpg').replace('jpeg', 'jpg').replace('svg+xml', 'svg') : ''; return n.slice(0, 120); };
const b64 = (buf) => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };

async function openWithFile(slug, url) {
  const tab = await chrome.tabs.create({ url: AGINTS + '/' + slug + '?from=extension' });
  try {
    let data;
    if (url.startsWith('data:')) { const r = await fetch(url); data = await r.blob(); }
    else { const r = await fetch(url, { credentials: 'include' }); if (!r.ok) throw new Error('http ' + r.status); data = await r.blob(); }
    if (data.size > MAX) throw new Error('too big');
    const type = data.type || (url.toLowerCase().includes('.pdf') ? 'application/pdf' : 'application/octet-stream');
    await chrome.storage.session.set({ ['file:' + tab.id]: { name: nameFrom(url, type), type, data: b64(await data.arrayBuffer()) } });
  } catch (e) {
    await chrome.storage.session.set({ ['file:' + tab.id]: { error: e.message === 'too big' ? 'That file is over 40 MB. Save it to your device and open it here instead.' : 'The browser could not fetch that file from the page. Save it to your device, then drop it here.' } });
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const [kind, slug] = String(info.menuItemId).split('|'); if (!slug) return;
  if (kind === 'page' || kind === 'selection') {
    const text = kind === 'selection' ? (info.selectionText || '') : (info.pageUrl || tab.url || '');
    chrome.tabs.create({ url: AGINTS + '/' + slug + '?from=extension#agints-text=' + encodeURIComponent(text.slice(0, 4000)) }); return;
  }
  const url = kind === 'image' ? info.srcUrl : kind === 'pdf' ? info.linkUrl : (info.frameUrl || info.pageUrl);
  if (!url) return;
  let origin = null; try { const u = new URL(url); if (u.protocol === 'https:' || u.protocol === 'http:') origin = u.origin + '/*'; } catch (e) {}
  // Ask once per site for permission to read files from it (needed to fetch the image or PDF you right-clicked).
  const go = () => openWithFile(slug, url);
  if (!origin) { go(); return; }
  chrome.permissions.contains({ origins: [origin] }, (has) => { if (has) go(); else chrome.permissions.request({ origins: [origin] }, () => go()); });
});

// The helper on agints.tech asks for the file meant for its tab.
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg && msg.type === 'agints-take' && sender.tab) {
    const key = 'file:' + sender.tab.id;
    chrome.storage.session.get(key, (r) => { reply(r[key] || null); chrome.storage.session.remove(key); });
    return true;
  }
});
chrome.tabs.onRemoved.addListener((id) => chrome.storage.session.remove('file:' + id));
