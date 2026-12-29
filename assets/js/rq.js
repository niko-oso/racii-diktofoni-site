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
