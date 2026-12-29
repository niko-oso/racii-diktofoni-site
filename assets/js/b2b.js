/* Для организаций (ТЗ 2.5.14): форма «Получить КП» (2.6.1.3) — ИНН с автозаполнением наименования (демо),
   контактное лицо, телефон, e-mail, задача, количество, файл спецификации до 10 МБ; экран «Запрос отправлен». */
(function () {
  'use strict';
  var F = document.getElementById('bzForm'); if (!F) return;
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var org = $('#bzOrg'), file = $('#bzFile'), fileL = $('#bzFileL'), fileE = $('#bzFileE');
  function err(inp, msg) {
    var f = inp.closest('.fld'); if (!f) return;
    f.classList.toggle('is-err', !!msg); var e = $('.fld__err', f); if (e) e.textContent = msg || '';
  }
  /* ИНН: 10 цифр — организация, 12 — ИП (на сайте — сервис DaData по ИНН) */
  F.inn.addEventListener('input', function () {
    var v = F.inn.value.replace(/\D/g, '').slice(0, 12); F.inn.value = v; err(F.inn, '');
    var n = v.length === 10 ? 'ООО «СтройСвязь», г.' + NB + 'Ростов-на-Дону' : v.length === 12 ? 'ИП Смирнов Алексей Викторович' : '';
    org.hidden = !n; org.innerHTML = n ? '<svg class="ico"><use href="#i-check"/></svg>' + n : '';
  });
  file.addEventListener('change', function () {
    var f = file.files[0]; fileE.textContent = ''; file.closest('.fld').classList.remove('is-err');
    if (!f) { fileL.textContent = 'Прикрепить файл'; return; }
    if (f.size > 10 * 1024 * 1024) { file.value = ''; fileL.textContent = 'Прикрепить файл'; file.closest('.fld').classList.add('is-err'); fileE.textContent = 'Файл больше 10' + NB + 'МБ'; return; }
    fileL.textContent = f.name;
  });
  F.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    [F.inn, F.person, F.phone, F.email].forEach(function (i) {
      var v = i.value.trim(), m = !v ? 'Заполните это поле'
        : i.name === 'inn' && v.length !== 10 && v.length !== 12 ? 'ИНН — 10 цифр для организации или 12 для ИП'
        : i.type === 'tel' && v.replace(/\D/g, '').length < 11 ? 'Введите номер полностью'
        : i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Проверьте e-mail' : '';
      err(i, m); if (m && !bad) bad = i;
    });
    if (bad) { bad.focus(); return; }
    $('#bzOkS').innerHTML = 'КП для&nbsp;' + (org.textContent ? org.textContent.split(',')[0] : 'вашей компании') + ' пришлём на&nbsp;' + F.email.value.trim() + ' в&nbsp;течение 1&nbsp;рабочего дня. Менеджер позвонит, если понадобится уточнить детали.';
    F.hidden = true; $('#bzOk').hidden = false;
    var k = document.getElementById('kp'), y = k.getBoundingClientRect().top + pageYOffset - (document.getElementById('hdr').offsetHeight + 20);
    if (k.getBoundingClientRect().top < 0) scrollTo({ top: y, behavior: 'smooth' });
  });
  $('#bzAgain').addEventListener('click', function () {
    F.reset(); org.hidden = true; fileL.textContent = 'Прикрепить файл'; F.hidden = false; $('#bzOk').hidden = true; F.inn.focus();
  });
})();

