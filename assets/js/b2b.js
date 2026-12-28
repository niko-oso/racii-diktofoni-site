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

/* ===== Реквизиты: анимированное окно (сценарий как у демо кабинета на главной) =====
   копирование ИНН → скачивание PDF → подпись и печать → адрес бухгалтера → тост «Реквизиты отправлены» */
(function () {
  var rq = document.getElementById('rqDemo'); if (!rq) return;
  var win = rq.querySelector('.rq__win'), cur = rq.querySelector('.rq__cur'), mail = document.getElementById('rqMail');
  var MAIL = 'buh@stroymontazh.ru';
  var CLS = ['s1', 's2', 's2b', 's3', 's3b', 's4', 's4b', 's5', 's6', 'is-cur', 'is-click', 'is-out'];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { rq.classList.add('s1', 's3', 's3b', 's4', 's4b'); mail.textContent = MAIL; return; }
  var aim = function (el) {
    var w = win.getBoundingClientRect(), x, y;
    if (!el) { x = w.width * .86; y = w.height * 1.02; }
    else { var c = el.getBoundingClientRect(); x = c.left - w.left + c.width * .5; y = c.top - w.top + c.height * .55; }
    cur.style.setProperty('--cx', x + 'px'); cur.style.setProperty('--cy', y + 'px');
  };
  var timers = [], running = false;
  var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var on = function (c) { rq.classList.add(c); }, off = function (c) { rq.classList.remove(c); };
  var click = function (ms, fn) { at(ms, function () { on('is-click'); }); at(ms + 150, function () { off('is-click'); fn(); }); };
  var run = function () {
    timers.forEach(clearTimeout); timers = [];
    rq.classList.remove.apply(rq.classList, CLS); mail.textContent = ''; aim(null);
    at(300, function () { on('s1'); });
    at(1400, function () { on('is-cur'); aim(rq.querySelector('#rqCp button')); });
    click(2500, function () { on('s2'); });
    at(3700, function () { on('s2b'); aim(document.getElementById('rqDl')); });
    click(4700, function () { on('s3'); });
    at(6000, function () { on('s3b'); });
    at(6400, function () { on('s4'); aim(document.getElementById('rqIn')); });
    at(7400, function () { on('s4b'); });
    click(8000, function () {
      on('s5');
      MAIL.split('').forEach(function (ch, i) { at(8150 + i * 55, function () { mail.textContent += ch; }); });
    });
    at(9500, function () { off('is-cur'); on('s6'); });
    at(12800, function () { on('is-out'); });
    at(13400, run);
  };
  var stop = function () { timers.forEach(clearTimeout); timers = []; };
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && !running) { running = true; run(); } else if (!e.isIntersecting && running) { running = false; stop(); } });
  }, { threshold: .3 }).observe(rq);
})();
