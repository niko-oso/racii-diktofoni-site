/* Статьи: данные (общие для списка articles.html и «Читайте также» в article.html), список с рубриками и пагинацией.
   Рубрика — ?r=choose|review|howto|law (на сайте — /articles/{rubrika}/), страница — ?page=N. 12 статей на странице. */
(function () {
  'use strict';
  var NB = '\u00a0';
  var R = {
    choose: ['Как выбрать', 'Разбираем задачи и подбираем рацию под охоту, поход, стройку, бизнес и машину. Без лишней теории — что важно на практике.'],
    review: ['Обзоры', 'Сравниваем рации и технологии, проверяем дальность и автономность на своём оборудовании.'],
    howto: ['Инструкции', 'Пошагово: настройка частот, программирование, уход за аккумулятором и антенной.'],
    law: ['Законодательство', 'Что можно без регистрации, какие частоты разрешены и как оформить рацию для организации.']
  };
  /* id | рубрика | заголовок | анонс (до 160 символов) | обложка | дата | минут */
  var A = [
    [1, 'choose', 'Как выбрать рацию для охоты и рыбалки', 'Сколько километров нужно в лесу и на воде, зачем IP67 и что выбрать: 5 Вт с регистрацией или безлицензионную PMR. Чек-лист перед покупкой.', 'articles/01-radio-hunting-fishing.webp', '2026-12-24', 6],
    [2, 'review', 'Цифра или аналог: что выбрать в 2026 году', 'Сравниваем DMR и аналоговые рации: качество звука на краю зоны, шифрование, автономность и совместимость с парком, который у вас уже есть.', 'articles/02-dmr-vs-analog.webp', '2026-12-19', 5],
    [3, 'law', 'Какие рации можно без регистрации', 'LPD и PMR, мощность до 0,5 Вт и диапазоны 433 и 446 МГц: что разрешено без оформления и когда за рацию могут оштрафовать.', 'articles/03-lpd-pmr-registration.webp', '2026-12-15', 4],
    [4, 'choose', 'Нет связи на даче: как выбрать усилитель', 'Репитер или роутер с антенной, какой диапазон ловит у вас и как проверить сигнал до покупки — разбираем на примере загородного дома.', 'articles/04-dacha-signal-booster.webp', '2026-12-11', 7],
    [5, 'review', 'Проверили 5 раций на складе: кто добил до дальнего стеллажа', 'Склад 12 000 м², стеллажи и погрузчики: замерили, какие рации держат связь через металл, а какие сдаются уже на середине пролёта.', 'video-warehouse.jpg', '2026-12-08', 8],
    [6, 'choose', 'Рация в поход: дальность, вес и автономность на 3 дня', 'Сколько весит связь на группу, хватит ли одного аккумулятора на три дня и почему в горах дальность другая, чем на равнине.', 'articles/05-hike.jpg', '2026-12-04', 5],
    [7, 'howto', 'Как настроить частоты и CTCSS на Baofeng UV-5R', 'Пошагово с клавиатуры и через программу: каналы, шаг сетки, подтоны CTCSS и DCS, чтобы группа слышала только своих.', 'video-review.jpg', '2026-12-01', 6],
    [8, 'review', 'Реальная дальность рации: почему не 10 км, как на коробке', 'Откуда берутся цифры на упаковке, как рельеф и застройка режут сигнал и какую дальность ждать в городе, лесу и в поле.', 'lab-range.jpg', '2026-11-27', 6],
    [9, 'howto', 'Антенна решает: как увеличить дальность без новой рации', 'Штатная антенна — компромисс. Показываем, какую поставить вместо неё, как проверить КСВ и сколько километров это даёт.', 'lab-antenna.jpg', '2026-11-24', 5],
    [10, 'howto', 'Как продлить жизнь аккумулятора рации', 'Хранение зимой, правильная зарядка и признаки износа: простые правила, после которых батарея служит вдвое дольше.', 'lab-power.jpg', '2026-11-20', 4],
    [11, 'choose', 'Рации для стройки и склада: что важно бригаде', 'Защита от пыли и падений, шумоподавление у техники и зарядка на всю бригаду сразу — собираем комплект связи для объекта.', 'use2-build.jpg', '2026-11-17', 5],
    [12, 'law', 'Частоты для охоты: что разрешено и как не получить штраф', 'Какие частоты можно использовать на охоте, нужно ли оформлять 5-ваттную рацию и что проверяют инспекторы в угодьях.', 'use2-hunt.jpg', '2026-11-13', 5],
    [13, 'choose', 'Рация в машину: автомобильная или портативная с антенной', 'Сравниваем по дальности, установке и цене. Когда хватит портативной с антенной на крышу, а когда нужна 50-ваттная станция.', 'range2-car.jpg', '2026-11-10', 6],
    [14, 'choose', 'Связь для кафе и ресторана: скрытые гарнитуры и тихий режим', 'Как организовать связь зала, кухни и бара так, чтобы гости ничего не слышали: гарнитуры, режим VOX и зарядная станция.', 'articles/06-cafe.jpg', '2026-11-06', 4],
    [15, 'howto', 'Шифрование в DMR: кому нужно и как включить', 'Базовое и расширенное шифрование, ключи и совместимость: настраиваем закрытый канал для охраны и службы безопасности.', 'feat-dmr3.jpg', '2026-11-02', 5],
    [16, 'law', 'Регистрация рации для организации: пошагово', 'Когда юрлицу нужно разрешение на частоты, какие документы готовить и сколько это занимает. Чек-лист для службы безопасности.', 'lab-proto.jpg', '2026-10-29', 7]
  ];
  var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function date(s) { var d = s.split('-'); return +d[2] + NB + MON[+d[1] - 1] + ' ' + d[0]; }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  function nb(s) { return s.replace(/ (что|как|для|без|под|над|при|про|или|чем|где|если) /gi, ' $1' + NB).replace(/ (\S{1,2}) /g, ' $1' + NB).replace(/ (\S{1,2}) /g, ' $1' + NB).replace(/ —/g, NB + '—').replace(/(\d) (км|Вт|МГц|м²|шт)/g, '$1' + NB + '$2'); }
  function meta(a) { return '<time datetime="' + a[5] + '"><svg class="ico"><use href="#i-cal"/></svg>' + date(a[5]) + '</time><span><svg class="ico"><use href="#i-clock"/></svg>' + a[6] + NB + plural(a[6], 'минута', 'минуты', 'минут') + '</span>'; }
  function card(a) {
    return '<a class="ac" href="article.html"><span class="ac__ph"><img src="assets/img/' + a[4] + '" alt="" loading="lazy"><span class="ac__r">' + R[a[1]][0] + '</span></span><span class="ac__b">' +
      '<span class="ac__m">' + meta(a) + '</span><b>' + nb(a[2]) + '</b><span class="ac__p">' + nb(a[3]) + '</span><span class="ac__go">Читать статью <svg class="ico"><use href="#i-arr"/></svg></span></span></a>';
  }
  function hero(a) {
    return '<a class="ah" href="article.html"><span class="ah__ph"><img src="assets/img/' + a[4] + '" alt=""></span><span class="ah__b">' +
      '<span class="ah__r">' + R[a[1]][0] + '</span><b>' + nb(a[2]) + '</b><span class="ah__p">' + nb(a[3]) + '</span><span class="ac__m">' + meta(a) + '</span>' +
      '<span class="ah__go">Читать статью <svg class="ico"><use href="#i-arr"/></svg></span></span></a>';
  }
  window.LR_ART = { R: R, A: A, card: card };

  /* равновесие заголовков в ряду: все в одну строку или всем место под две */
  function eqRows() {
    [].forEach.call(document.querySelectorAll("#artGrid, #artMore"), function (g) {
      var cards = [].slice.call(g.querySelectorAll(".ac")), rows = {};
      cards.forEach(function (c) { var b = c.querySelector("b"); b.classList.remove("is-2l"); b.style.maxWidth = ""; (rows[c.offsetTop] = rows[c.offsetTop] || []).push(b); });
      Object.keys(rows).forEach(function (k) {
        var bs = rows[k]; if (bs.length < 2) return;
        var multi = bs.map(function (b) { return b.scrollHeight > parseFloat(getComputedStyle(b).lineHeight) * 1.5; }), two = multi.indexOf(true) > -1;
        if (two) bs.forEach(function (b, i) {
          b.classList.add("is-2l");
          var lh = parseFloat(getComputedStyle(b).lineHeight);
          if (multi[i]) return;
          /* однострочный — сужаем, чтобы перенёсся ровно в две строки */
          var r = document.createRange(); r.selectNodeContents(b);
          b.style.maxWidth = Math.ceil(r.getBoundingClientRect().width * 0.62) + "px";
          b.classList.remove("is-2l"); var h = b.scrollHeight; b.classList.add("is-2l");
          if (h > lh * 2.5) b.style.maxWidth = "";
        });
      });
    });
  }
  var eqT; window.addEventListener("resize", function () { clearTimeout(eqT); eqT = setTimeout(eqRows, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(eqRows);
  window.LR_ART.eq = eqRows;

  /* слайдер: стрелки в шапке блока, точки снизу (как блок статей в каталоге) */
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
      var h = ''; for (var i = 0; i < pages; i++) h += '<button type="button" aria-label="Статьи, страница ' + (i + 1) + '" data-i="' + i + '"></button>';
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

  /* ---------- «Читайте также» в статье: 3 статьи той же рубрики ---------- */
  var more = document.getElementById('artMore');
  if (more) {
    var cur = +more.dataset.id, cr = (A.filter(function (a) { return a[0] === cur; })[0] || A[0])[1];
    var others = A.filter(function (a) { return a[0] !== cur; });
    more.innerHTML = others.filter(function (a) { return a[1] === cr; }).concat(others.filter(function (a) { return a[1] !== cr; })).slice(0, 8).map(card).join(''); eqRows();
    slider(more, document.getElementById('moreDots'), [].slice.call(document.querySelectorAll('[data-more]')));
  }

  /* ---------- список ---------- */
  var grid = document.getElementById('artGrid'); if (!grid) return;
  var mob = matchMedia('(max-width: 600px)'), PER = mob.matches ? 6 : 12, q = new URLSearchParams(location.search), rub = R[q.get('r')] ? q.get('r') : '', page = Math.max(1, +q.get('page') || 1);
  var h1 = document.getElementById('artH'), cnt = document.getElementById('artCnt'), pager = document.getElementById('artPager');
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-r]'));
  var T0 = document.title, crumb = document.getElementById('artCrumb');

  chips.forEach(function (b) {
    var k = b.dataset.r, n = A.filter(function (a) { return !k || a[1] === k; }).length;
    b.querySelector('small').textContent = n;
    b.addEventListener('click', function (e) { e.preventDefault(); rub = k; page = 1; render(true); });
  });

  function url() {
    var u = new URLSearchParams(); if (rub) u.set('r', rub); if (page > 1) u.set('page', page);
    var s = u.toString(); try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch (e) {}
  }
  function render(scroll) {
    var list = A.filter(function (a) { return !rub || a[1] === rub; }), pages = Math.max(1, Math.ceil(list.length / PER));
    page = Math.min(page, pages);
    var part = list.slice((page - 1) * PER, page * PER);
    grid.innerHTML = part.map(card).join('');
    h1.textContent = rub ? R[rub][0] : 'Статьи';
    cnt.textContent = list.length + NB + plural(list.length, 'статья', 'статьи', 'статей');
    document.title = rub ? R[rub][0] + ' — статьи «Лев Радио»' : T0;
    crumb.innerHTML = rub ? '<a href="articles.html" data-r-all>Статьи</a><span>' + R[rub][0] + '</span>' : '<span>Статьи</span>';
    chips.forEach(function (b) { var on = b.dataset.r === rub; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    /* пагинация */
    if (pages < 2) { pager.innerHTML = ''; pager.hidden = true; }
    else {
      var h = '<button type="button" class="apg__a" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="Предыдущая страница"><svg class="ico"><use href="#i-arl"/></svg></button>';
      for (var i = 1; i <= pages; i++) h += '<button type="button" class="apg__n' + (i === page ? ' is-on' : '') + '" data-p="' + i + '"' + (i === page ? ' aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button type="button" class="apg__a" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="Следующая страница"><svg class="ico"><use href="#i-arr"/></svg></button>';
      pager.innerHTML = h; pager.hidden = false;
    }
    url(); eqRows();
    if (scroll) { var y = document.querySelector('.arl__h').getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' }); }
  }
  pager.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b || b.disabled) return; page = +b.dataset.p; render(true); });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-r-all]')) { e.preventDefault(); rub = ''; page = 1; render(true); } });
  render(false);
  /* мобильный — по 6 статей на страницу, чтобы не листать долго до пагинации */
  var onMob = function () { PER = mob.matches ? 6 : 12; page = 1; render(false); };
  if (mob.addEventListener) mob.addEventListener('change', onMob); else mob.addListener(onMob);
})();
