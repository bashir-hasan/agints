importScripts('rules.js');
const SITE = 'https://agints.tech';
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: 'link', title: 'Check this link with Agints', contexts: ['link'] });
  chrome.contextMenus.create({ id: 'text', title: 'Check "%s" with Agints', contexts: ['selection'] });
});
chrome.contextMenus.onClicked.addListener((info) => {
  const text = info.menuItemId === 'link' ? info.linkUrl : info.selectionText;
  if (text) chrome.tabs.create({ url: SITE + '/scam?text=' + encodeURIComponent(text.slice(0, 1800)) });
});
function mark(tabId, url) {
  const r = agintsCheckUrl(url || '');
  if (r && r.flags.length) {
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#c22727' });
    chrome.action.setBadgeText({ tabId, text: '!' });
    chrome.action.setTitle({ tabId, title: 'Warning: ' + r.flags[0] });
  } else {
    chrome.action.setBadgeText({ tabId, text: '' });
    chrome.action.setTitle({ tabId, title: 'Check with Agints' });
  }
}
chrome.tabs.onUpdated.addListener((tabId, ch, tab) => { if (ch.url || ch.status === 'complete') mark(tabId, tab.url); });
chrome.tabs.onActivated.addListener(({ tabId }) => chrome.tabs.get(tabId, t => mark(tabId, t && t.url)));
