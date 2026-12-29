/* 404: пустой поиск не отправляем */
(function () {
  var s = document.getElementById('nfS'), q = document.getElementById('nfQ');
  if (s) s.addEventListener('submit', function (e) { if (!q.value.trim()) { e.preventDefault(); q.focus(); } });
})();
