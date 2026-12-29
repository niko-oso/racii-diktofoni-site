/* «Лев Радио» — акции (ТЗ 2.5.15): список /actions/ (вкладки «Действующие / Завершённые»),
   страница акции /actions/{akciya}/ (таймер, промокод, плашка «Акция завершена», «Другие акции»). Демо-данные концепта. */
(function () {
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var TYPES = { sale: 'Скидка', gift: 'Подарок', code: 'Промокод', bonus: 'Бонусы' };
  var DAY = 864e5;
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  function nb(s) { return s.replace(/ (и|в|во|с|со|к|ко|на|за|до|от|по|для|без|при|из|или|а) /gi, ' $1' + NB).replace(/ —/g, NB + '—').replace(/(\d) (₽|шт|мА·ч|%)/g, '$1' + NB + '$2'); }
  /* окончание акции — конец дня по Москве */
  function endOf(s) { return new Date(s + 'T23:59:59+03:00').getTime(); }
  function dm(t) { var d = new Date(t + 3 * 36e5); return d.getUTCDate() + NB + MON[d.getUTCMonth()]; }
  function dmy(t) { var d = new Date(t + 3 * 36e5); return dm(t) + ' ' + d.getUTCFullYear(); }

  /* демо: у промокода срок всегда «осталось 3 дня», чтобы было видно это состояние карточки */
  var soon = new Date(Date.now() + 2 * DAY + 3 * 36e5).toISOString().slice(0, 10);
  /* slug | тип | название | анонс | картинка | вписать товар (не фото) | начало | окончание ('' — постоянная) */
  var A = [
    ['dr1801', 'sale', 'Baofeng DR-1801UV со скидкой 13%', 'Цифровая DMR-рация за 6 900 ₽ вместо 7 900 ₽, а аксессуары к ней — ещё −10% по промокоду.', 'lpromo-baofeng.jpg', 0, '2026-12-01', '2027-01-31'],
    ['first500', 'code', '−500 ₽ на первый заказ', 'Промокод ЛЕВ500 для первого заказа на сайте от 5 000 ₽. Действует на рации и аксессуары.', 'range-city.jpg', 0, '2026-12-15', soon],
    ['headset', 'gift', 'Гарнитура в подарок к двум рациям', 'Купите две рации Baofeng UV-5R — скрытая гарнитура с разъёмом 2-pin в подарок.', 'bnd-headset.png', 1, '2026-12-10', '2027-02-15'],
    ['bonus3', 'bonus', '3% бонусами с каждой покупки', 'Бонусы приходят после получения заказа: 1 бонус = 1 ₽ скидки на следующую покупку.', 'gift.webp', 1, '2026-01-01', ''],
    ['object', 'sale', 'Комплект раций для объекта — скидка 7%', 'От 6 раций: настроим каналы за 1 день и выставим счёт для юрлица.', 'promo-b2b.jpg', 0, '2026-12-01', '2027-03-31'],
    ['midland', 'sale', 'Чёрная пятница: −20% на рации Midland', 'Рации без регистрации для семьи, туризма и рыбалки.', 'range-forest.jpg', 0, '2026-11-27', '2026-12-01'],
    ['battery', 'gift', 'Аккумулятор 3800 мА·ч за полцены', 'Увеличенный аккумулятор Baofeng BL-5L со скидкой 50% при покупке рации UV-5R.', 'kit-battery.png', 1, '2026-11-01', '2026-12-20'],
    ['antenna', 'bonus', 'Двойные бонусы на антенны', '6% бонусами вместо 3% за покупку любой антенны.', 'bnd-antenna.png', 1, '2026-10-01', '2026-10-31']
  ].map(function (a) {
    return { id: a[0], type: a[1], t: a[2], d: a[3], img: a[4], obj: !!a[5], start: a[6], end: a[7] ? endOf(a[7]) : 0 };
  });
  var now = Date.now();
  A.forEach(function (a) { a.over = !!a.end && a.end < now; });
  var LIVE = A.filter(function (a) { return !a.over; }), OVER = A.filter(function (a) { return a.over; }).sort(function (x, y) { return y.end - x.end; });

  /* срок на карточке: «до 31 января», за 7 дней — «осталось 3 дня», после — «завершена 1 декабря» */
  function term(a) {
    if (a.over) return ['end', 'Завершена ' + dm(a.end)];
    if (!a.end) return ['', 'Постоянная акция'];
    var left = Math.ceil((a.end - now) / DAY);
    if (left <= 1) return ['hot', 'Последний день'];
    if (left <= 7) return ['hot', 'Осталось ' + left + NB + plural(left, 'день', 'дня', 'дней')];
    return ['', 'до ' + dm(a.end)];
  }
  function card(a, big) {
    var tm = term(a);
    return '<a class="pa' + (big ? ' pa--big' : '') + (a.over ? ' is-over' : '') + '" href="action.html' + (a.over ? '?ended=1' : '') + '">' +
      '<span class="pa__ph' + (a.obj ? ' pa__ph--obj' : '') + '"><img src="assets/img/' + a.img + '" alt="" loading="lazy"><span class="pa__tp pa__tp--' + a.type + '"><i></i>' + TYPES[a.type] + '</span></span>' +
      '<span class="pa__b"><span class="pa__tm' + (tm[0] ? ' is-' + tm[0] : '') + '"><svg class="ico"><use href="#i-clock"/></svg>' + tm[1] + '</span>' +
      '<b>' + nb(a.t) + '</b><span class="pa__d">' + nb(a.d) + '</span>' +
      '<span class="pa__go">' + (a.over ? 'Условия акции' : 'Подробнее') + ' <svg class="ico"><use href="#i-arr"/></svg></span></span></a>';
  }

  /* ---------- список акций ---------- */
  var grid = $('#paGrid');
  if (grid) {
    var tabs = $('#paTabs'), cnt = $('#paCnt'), empty = $('#paEmpty');
    $('[data-t="live"] small', tabs).textContent = LIVE.length;
    $('[data-t="over"] small', tabs).textContent = OVER.length;
    var draw = function (t) {
      var L = t === 'over' ? OVER : LIVE;
      $$('[data-t]', tabs).forEach(function (b) { var on = b.dataset.t === t; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      grid.classList.toggle('is-over', t === 'over');
      grid.innerHTML = L.map(function (a, i) { return card(a, t === 'live' && i === 0 && L.length % 3 === 2); }).join('');
      empty.hidden = !!L.length;
      cnt.textContent = L.length + NB + plural(L.length, 'акция', 'акции', 'акций');
      $('#paNote').hidden = t !== 'over';
    };
    var t0 = new URLSearchParams(location.search).get('t') === 'over' ? 'over' : 'live';
    draw(t0);
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      draw(b.dataset.t);
      history.replaceState(null, '', b.dataset.t === 'over' ? '?t=over' : location.pathname);
    });
  }

  /* ---------- страница акции ---------- */
  var hero = $('#paHero');
  if (hero) {
    var me = A[0];
    /* ?ended=1 — показать, как страница выглядит после окончания акции */
    var over = me.over || new URLSearchParams(location.search).get('ended') === '1';
    $('#paDates').textContent = dmy(new Date(me.start + 'T12:00:00+03:00').getTime()) + ' — ' + dmy(me.end);
    if (over) {
      hero.classList.add('is-over');
      $('#paTimer').hidden = true;
      $('#paEnded').hidden = false;
      $('#paEndDate').textContent = dmy(me.end);
      var code = $('.pa-code'); if (code) code.classList.add('is-over');
    } else {
      var cells = $$('#paTimer b');
      var tick = function () {
        var s = Math.max(0, Math.floor((me.end - Date.now()) / 1000));
        var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60)];
        cells.forEach(function (c, i) { c.textContent = i ? String(v[i]).padStart(2, '0') : v[i]; });
        var u = $$('#paTimer small');
        u[0].textContent = plural(v[0], 'день', 'дня', 'дней'); u[1].textContent = plural(v[1], 'час', 'часа', 'часов'); u[2].textContent = plural(v[2], 'минута', 'минуты', 'минут');
        if (!s) location.reload();
      };
      tick(); setInterval(tick, 15000);
    }
    var cp = $('#paCopy');
    if (cp) cp.addEventListener('click', function () {
      try { navigator.clipboard.writeText($('#paCode').textContent); } catch (e) {}
      cp.classList.add('is-done'); $('span', cp).textContent = 'Скопировано';
      setTimeout(function () { cp.classList.remove('is-done'); $('span', cp).textContent = 'Скопировать'; }, 2000);
    });
    var more = $('#paMore');
    if (more) more.innerHTML = LIVE.filter(function (a) { return a !== me; }).slice(0, 3).map(function (a) { return card(a); }).join('');
  }
})();
