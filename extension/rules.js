// Local checks for the page you are on. Runs in the browser; nothing is sent anywhere.
const AGINTS_BRANDS = {paypal:['paypal.com','paypal.me'],apple:['apple.com','icloud.com'],icloud:['icloud.com','apple.com'],amazon:['amazon.com','amazon.co.uk','amazon.de','amazon.in','amazon.ca','amazon.com.au','amazon.fr','amazon.es','amazon.it','amazon.co.jp','amazon.ae','amazon.sa','amazonaws.com'],
  netflix:['netflix.com'],microsoft:['microsoft.com','live.com','office.com','outlook.com','microsoftonline.com','bing.com'],google:['google.com','gmail.com','youtube.com','googleusercontent.com','gstatic.com'],
  facebook:['facebook.com','fb.com','meta.com'],instagram:['instagram.com'],whatsapp:['whatsapp.com','whatsapp.net','wa.me'],fedex:['fedex.com'],usps:['usps.com'],royalmail:['royalmail.com'],
  chase:['chase.com'],wellsfargo:['wellsfargo.com'],bankofamerica:['bankofamerica.com'],hsbc:['hsbc.com','hsbc.co.uk'],barclays:['barclays.co.uk','barclays.com'],coinbase:['coinbase.com'],
  binance:['binance.com'],metamask:['metamask.io'],steam:['steampowered.com','steamcommunity.com'],spotify:['spotify.com'],linkedin:['linkedin.com'],ebay:['ebay.com','ebay.co.uk'],
  walmart:['walmart.com'],docusign:['docusign.com','docusign.net'],dropbox:['dropbox.com'],adobe:['adobe.com'],tiktok:['tiktok.com'],roblox:['roblox.com']};
const AGINTS_SL = ['co.uk','org.uk','gov.uk','ac.uk','com.au','net.au','co.nz','co.jp','co.in','com.br','com.mx','co.za','com.sg','com.my','com.ph','com.pk','com.bd','com.ng','com.tr','com.sa','co.id','co.kr','com.hk','com.tw'];
function agintsReg(host) { const p = host.split('.'); if (p.length <= 2) return host; const two = p.slice(-2).join('.'); return AGINTS_SL.includes(two) ? p.slice(-3).join('.') : two; }
function agintsLev(a, b) { const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; for (let j = 1; j <= b.length; j++) m[i][j] = i ? Math.min(m[i-1][j] + 1, m[i][j-1] + 1, m[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)) : j; } return m[a.length][b.length]; }
function agintsCheckUrl(url) {
  let u; try { u = new URL(url); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.toLowerCase(), reg = agintsReg(host), label = reg.split('.')[0], flags = [];
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) flags.push('This site uses a bare number address.');
  if (host.includes('xn--')) flags.push('This address uses look-alike letters from other alphabets.');
  for (const [b, off] of Object.entries(AGINTS_BRANDS)) {
    if (off.includes(reg)) return { host, flags: [], official: b };
    if (host.includes(b)) { flags.push('Uses the name ' + b + ' but is not an official ' + b + ' website.'); break; }
    const bl = off[0].split('.')[0];
    if ([label, ...label.split(/[-_]/)].some(t => t.length >= 5 && t !== bl && agintsLev(t, bl) === 1)) { flags.push(reg + ' is one letter away from ' + off[0] + '.'); break; }
  }
  if (/\.(top|xyz|icu|cyou|click|buzz|rest|monster|sbs|cfd|zip|mov|gq|tk|ml|cf|ga)$/.test(reg) && flags.length) flags.push('Addresses like this are often used by scammers.');
  return { host, flags };
}
