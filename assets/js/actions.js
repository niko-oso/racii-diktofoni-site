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
    ['dr1801', 'sale', 'Baofeng DR-1801UV со скидкой 13%', 'Цифровая DMR-рация за 6 900 ₽ вместо 7 900 ₽, а аксессуары к ней — ещё −10% по промокоду.', 'pa-dr1801.jpg', 0, '2026-12-01', '2027-01-31'],
    ['first500', 'code', '−500 ₽ на первый заказ', 'Промокод ЛЕВ500 для первого заказа на сайте от 5 000 ₽. Действует на рации и аксессуары.', 'pa-lev500.jpg', 0, '2026-12-15', soon],
    ['headset', 'gift', 'Гарнитура в подарок к двум рациям', 'Купите две рации Baofeng UV-5R — скрытая гарнитура с разъёмом 2-pin в подарок.', 'pa-headset.jpg', 0, '2026-12-10', '2027-02-15'],
    ['bonus3', 'bonus', '3% бонусами с каждой покупки', 'Бонусы приходят после получения заказа: 1 бонус = 1 ₽ скидки на следующую покупку.', 'pa-bonus.jpg', 0, '2026-01-01', ''],
    ['object', 'sale', 'Комплект раций для объекта — скидка 7%', 'От 6 раций: настроим каналы за 1 день и выставим счёт для юрлица.', 'pa-object.jpg', 0, '2026-12-01', '2027-03-31'],
    ['hunt', 'sale', 'Набор охотника: рация и гарнитура −10%', 'Влагозащищённая рация с гарнитурой для охоты и рыбалки — комплектом дешевле на 10%.', 'pa-hunt.jpg', 0, '2026-12-20', '2027-02-28'],
    ['midland', 'sale', 'Чёрная пятница: −20% на рации Midland', 'Рации без регистрации для семьи, туризма и рыбалки.', 'pa-midland.jpg', 0, '2026-11-27', '2026-12-01'],
    ['battery', 'gift', 'Аккумулятор 3800 мА·ч за полцены', 'Увеличенный аккумулятор Baofeng BL-5L со скидкой 50% при покупке рации UV-5R.', 'pa-battery.jpg', 0, '2026-11-01', '2026-12-20'],
    ['antenna', 'bonus', 'Двойные бонусы на антенны', '6% бонусами вместо 3% за покупку любой антенны.', 'pa-antenna.jpg', 0, '2026-10-01', '2026-10-31']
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
  function card(a) {
    var tm = term(a);
    return '<a class="pa' + (a.over ? ' is-over' : '') + '" href="action.html' + (a.over ? '?ended=1' : '') + '">' +
      '<span class="pa__ph' + (a.obj ? ' pa__ph--obj' : '') + '"><img src="assets/img/' + a.img + '" alt="" loading="lazy"><span class="pa__tp pa__tp--' + a.type + '"><i></i>' + TYPES[a.type] + '</span></span>' +
      '<span class="pa__b"><span class="pa__tm' + (tm[0] ? ' is-' + tm[0] : '') + '"><svg class="ico"><use href="#i-clock"/></svg>' + tm[1] + '</span>' +
      '<b>' + nb(a.t) + '</b><span class="pa__d">' + nb(a.d) + '</span>' +
      '<span class="pa__go">' + (a.over ? 'Условия акции' : 'Подробнее') + ' <svg class="ico"><use href="#i-arr"/></svg></span></span></a>';
  }

  /* ---------- список акций ---------- */
  var grid = $('#paGrid');
  if (grid) {
    var tabs = $('#paTabs'), cnt = $('#paCnt'), empty = $('#paEmpty'), pager = $('#paPager');
    $('[data-t="live"] small', tabs).textContent = LIVE.length;
    $('[data-t="over"] small', tabs).textContent = OVER.length;
    /* планшет и мобильный — по 6 акций на страницу, на ПК — все сразу */
    var narrow = matchMedia('(max-width: 900px)'), q0 = new URLSearchParams(location.search);
    var tab = q0.get('t') === 'over' ? 'over' : 'live', page = Math.max(1, +q0.get('page') || 1);
    var url = function () {
      var u = new URLSearchParams(); if (tab === 'over') u.set('t', 'over'); if (page > 1) u.set('page', page);
      var s = u.toString(); try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch (e) {}
    };
    var draw = function (scroll) {
      var L = tab === 'over' ? OVER : LIVE, per = narrow.matches ? 6 : (L.length || 1), pages = Math.max(1, Math.ceil(L.length / per));
      page = Math.min(page, pages);
      $$('[data-t]', tabs).forEach(function (b) { var on = b.dataset.t === tab; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      grid.classList.toggle('is-over', tab === 'over');
      grid.innerHTML = L.slice((page - 1) * per, page * per).map(function (a) { return card(a); }).join('');
      empty.hidden = !!L.length;
      cnt.textContent = L.length + NB + plural(L.length, 'акция', 'акции', 'акций');
      $('#paNote').hidden = tab !== 'over';
      if (pages < 2) { pager.innerHTML = ''; pager.hidden = true; }
      else {
        var h = '<button type="button" class="apg__a" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="Предыдущая страница"><svg class="ico"><use href="#i-arl"/></svg></button>';
        for (var i = 1; i <= pages; i++) h += '<button type="button" class="apg__n' + (i === page ? ' is-on' : '') + '" data-p="' + i + '"' + (i === page ? ' aria-current="page"' : '') + '>' + i + '</button>';
        h += '<button type="button" class="apg__a" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="Следующая страница"><svg class="ico"><use href="#i-arr"/></svg></button>';
        pager.innerHTML = h; pager.hidden = false;
      }
      url();
      if (scroll) { var y = tabs.getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' }); }
    };
    draw(false);
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      tab = b.dataset.t; page = 1; draw(false);
    });
    pager.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b || b.disabled) return; page = +b.dataset.p; draw(true); });
    var onNarrow = function () { page = 1; draw(false); };
    if (narrow.addEventListener) narrow.addEventListener('change', onNarrow); else narrow.addListener(onNarrow);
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
      /* таймер: дни : часы : минуты : секунды; сменившаяся цифра «перелистывается» сверху вниз */
      var cells = $$('#paTimer b'), units = $$('#paTimer small');
      var put = function (cell, str, anim) {
        var ds = cell.children;
        if (ds.length !== str.length) { cell.innerHTML = str.split('').map(function (ch) { return '<span class="pa-d"><span class="pa-d__n">' + ch + '</span></span>'; }).join(''); return; }
        str.split('').forEach(function (ch, k) {
          var d = ds[k], n = d.lastElementChild;
          if (n.textContent === ch) return;
          if (!anim) { n.textContent = ch; return; }
          var o = d.querySelector('.pa-d__o'); if (o) o.remove();
          n.className = 'pa-d__o'; n.setAttribute('aria-hidden', 'true');
          var nn = document.createElement('span'); nn.className = 'pa-d__n is-in'; nn.textContent = ch; d.appendChild(nn);
          setTimeout(function () { if (n.parentNode) n.remove(); nn.classList.remove('is-in'); }, 520);
        });
      };
      var tick = function (first) {
        var s = Math.max(0, Math.floor((me.end - Date.now()) / 1000));
        var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
        cells.forEach(function (c, i) { put(c, i ? String(v[i]).padStart(2, '0') : String(v[i]), !first); });
        units[0].textContent = plural(v[0], 'день', 'дня', 'дней'); units[1].textContent = plural(v[1], 'час', 'часа', 'часов');
        units[2].textContent = plural(v[2], 'минута', 'минуты', 'минут'); units[3].textContent = plural(v[3], 'секунда', 'секунды', 'секунд');
        if (!s) location.reload();
      };
      tick(true);
      /* шаг ровно на границе секунды, чтобы цифры не «дёргались» */
      setTimeout(function () { tick(); setInterval(tick, 1000); }, 1000 - Date.now() % 1000);
    }
    var cp = $('#paCopy');
    if (cp) cp.addEventListener('click', function () {
      try { navigator.clipboard.writeText($('#paCode').textContent); } catch (e) {}
      cp.classList.add('is-done'); $('span', cp).textContent = 'Скопировано';
      setTimeout(function () { cp.classList.remove('is-done'); $('span', cp).textContent = 'Скопировать'; }, 2000);
    });
    var more = $('#paMore');
    if (more) {
      more.innerHTML = LIVE.filter(function (a) { return a !== me; }).map(function (a) { return card(a); }).join('');
      slider(more, $('#paMoreDots'), $$('.pa-more [data-more]'));
    }
  }

  /* слайдер: стрелки в шапке блока, точки снизу — как «Читайте также» в статье */
  function slider(tr, dots, btns) {
    var items = [].slice.call(tr.children), pages = 1, tgt = null, still = matchMedia('(prefers-reduced-motion: reduce)');
    function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : tr.clientWidth; }
    function pos() { var max = tr.scrollWidth - tr.clientWidth; return tr.scrollLeft >= max - 4 ? pages - 1 : Math.round(tr.scrollLeft / step()); }
    function cur() { return tgt !== null ? tgt : pos(); }
    function sync() {
      var c = cur();
      [].forEach.call(dots.children, function (b, i) { b.classList.toggle('is-on', i === c); });
      btns.forEach(function (b) { b.disabled = +b.dataset.more < 0 ? c <= 0 : c >= pages - 1; });
    }
    function build() {
      var vis = Math.max(1, Math.round(tr.clientWidth / step()));
      pages = Math.max(1, items.length - vis + 1); dots.hidden = pages < 2;
      var h = ''; for (var i = 0; i < pages; i++) h += '<button type="button" aria-label="Акции, страница ' + (i + 1) + '" data-i="' + i + '"></button>';
      dots.innerHTML = h; sync();
    }
    function go(i) {
      i = Math.max(0, Math.min(pages - 1, i)); tgt = i;
      tr.scrollTo({ left: i * step(), behavior: still.matches ? 'auto' : 'smooth' });
      sync(); clearTimeout(go.t); go.t = setTimeout(function () { tgt = null; sync(); }, 700);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { go(cur() + +b.dataset.more); }); });
    dots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(+b.dataset.i); });
    var raf = 0; tr.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    /* перетаскивание мышью (на тач-экранах свайп работает нативно) */
    var dx = null, sx = 0, sl0 = 0, moved = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; dx = e.pointerId; sx = e.clientX; sl0 = tr.scrollLeft; moved = false; });
    window.addEventListener('pointermove', function (e) { if (dx !== e.pointerId) return; var d = e.clientX - sx; if (!moved && Math.abs(d) > 6) { moved = true; tr.classList.add('is-drag'); } if (moved) { e.preventDefault(); tr.scrollLeft = sl0 - d; } });
    window.addEventListener('pointerup', function (e) { if (dx !== e.pointerId) return; dx = null; if (!moved) return; tr.classList.remove('is-drag'); var d = e.clientX - sx, p = Math.round(sl0 / step()); go(Math.abs(d) > step() * .15 ? p + (d < 0 ? Math.max(1, Math.round(-d / step())) : -Math.max(1, Math.round(d / step()))) : p); });
    tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
    window.addEventListener('resize', build); build();
  }
})();
