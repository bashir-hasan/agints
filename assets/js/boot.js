// Runs before paint: marks that JavaScript works, so scroll animations may hide content until it is in view,
// and applies the saved colour theme (dark unless the visitor chose light) so the page never flashes.
document.documentElement.classList.add('js');
(function () {
  var t = 'dark'; try { t = localStorage.getItem('agints.theme') || 'dark'; } catch (e) {}
  if (t !== 'light') t = 'dark';
  document.documentElement.dataset.theme = t;
  var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#0f0e15' : '#f7f4ee');
})();
// Accessibility choices, applied before paint as well.
(function () {
  var a = {}; try { a = JSON.parse(localStorage.getItem('agints.a11y') || '{}') || {}; } catch (e) {}
  var h = document.documentElement;
  if (a.size) h.classList.add('a11y-size-' + a.size);
  ['contrast', 'links', 'readable', 'still', 'focus', 'guide'].forEach(function (k) { if (a[k]) h.classList.add('a11y-' + k); });
})();

// Admin menu collapsed or not, before paint.
try { if (localStorage.getItem('agints.admmini')) document.documentElement.classList.add('adm-mini'); } catch (e) {}
