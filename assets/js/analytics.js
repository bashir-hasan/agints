// Google Analytics, only when the site owner turned it on. With consent on (default), it loads only after the visitor taps Allow.
(function () {
  var me = document.currentScript, id = me && me.getAttribute('data-ga'), ask = me && me.getAttribute('data-consent') === '1';
  if (!id) return;
  var KEY = 'agints.analytics';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', id, { anonymize_ip: true });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id); document.head.appendChild(s);
  }
  if (!ask || get() === 'yes') { load(); return; }
  if (get() === 'no') return;
  function banner() {
    var b = document.createElement('div'); b.className = 'consent'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Cookie choice');
    var p = document.createElement('p'); p.textContent = 'Can we use Google Analytics cookies to count visits? Your files are never part of this. ';
    var a = document.createElement('a'); a.href = '/privacy#analytics'; a.textContent = 'Privacy'; p.append(a);
    var yes = document.createElement('button'); yes.type = 'button'; yes.className = 'btn sm coral'; yes.textContent = 'Allow';
    var no = document.createElement('button'); no.type = 'button'; no.className = 'btn sm ghost'; no.textContent = 'No thanks';
    yes.addEventListener('click', function () { set('yes'); b.remove(); load(); });
    no.addEventListener('click', function () { set('no'); b.remove(); });
    var row = document.createElement('div'); row.className = 'sbtns'; row.append(yes, no); b.append(p, row); document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner); else banner();
})();
