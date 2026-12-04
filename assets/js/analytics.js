// Google Analytics, only when the site owner turned it on. It starts with the page; a short cookie notice
// is shown until the visitor presses Accept. A visitor who said no under the old banner is still respected.
(function () {
  var me = document.currentScript, id = me && me.getAttribute('data-ga'), notice = me && me.getAttribute('data-consent') === '1';
  if (!id) return;
  var KEY = 'agints.analytics';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  if (get() === 'no') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date()); window.gtag('config', id, { anonymize_ip: true });
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id); document.head.appendChild(s);
  if (!notice || get() === 'yes') return;
  function banner() {
    var b = document.createElement('div'); b.className = 'consent'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Cookies');
    var p = document.createElement('p'); p.textContent = 'We use cookies to count visits and improve Agints. Your files are never part of this. ';
    var a = document.createElement('a'); a.href = '/privacy#analytics'; a.textContent = 'Privacy'; p.append(a);
    var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn sm coral'; ok.textContent = 'Accept';
    ok.addEventListener('click', function () { set('yes'); b.remove(); });
    var row = document.createElement('div'); row.className = 'sbtns'; row.append(ok); b.append(p, row); document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner); else banner();
})();
