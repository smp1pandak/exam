/* Pemilih kelas: tiap kelas (7/8/9) memakai proyek Firebase sendiri. Dimuat sebagai skrip biasa di <head>. */
(function () {
  var k = null;
  try {
    var m = /[?&]k=([789])(?:&|$)/.exec(location.search);
    if (m) { k = m[1]; localStorage.setItem('pansaKelas', k); }
    else k = localStorage.getItem('pansaKelas');
  } catch (e) { /* penyimpanan diblokir */ }
  var page = (location.pathname.split('/').pop() || 'index.html');
  if (k !== '7' && k !== '8' && k !== '9') {
    location.replace('pilih-kelas.html?next=' + encodeURIComponent(page));
    window.PANSA_KELAS = null;
    return;
  }
  window.PANSA_KELAS = k;
  window.gantiKelas = function () {
    try { localStorage.removeItem('pansaKelas'); } catch (e) { /* abaikan */ }
    location.replace('pilih-kelas.html?next=' + encodeURIComponent(page));
  };
  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-kelas-text]'), function (el) { el.textContent = 'Kelas ' + k; });
  });
})();
