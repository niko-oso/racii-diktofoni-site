/* «Лев Радио» — страница «Отзывы»: лента отзывов о товарах, фильтр по разделу/оценке/фото, сортировка, «Показать ещё», «Отзыв полезен?», просмотр фото */
(function () {
  var feed = document.getElementById('rvFeed'); if (!feed) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var NB = '\u00a0', I = function (n, c) { return '<svg class="ico' + (c ? ' ' + c : '') + '"><use href="#i-' + n + '"/></svg>'; };

  /* демо-данные отзывов: [имя, город, дата (ГГГГ-ММ-ДД), оценка, покупатель (1/0), товар (ключ P), достоинства, недостатки, комментарий, фото[], ответ магазина, «полезно», аватар] */
  var P = {
    dr: ['Baofeng DR-1801UV', 'assets/img/products/dr1801.webp', 'dmr'],
    bd: ['Hytera BD505', 'assets/img/quiz-radio.webp', 'dmr'],
    uv: ['Baofeng UV-5R', 'assets/img/products/uv5r.webp', 'port'],
    gx: ['Midland GXT1000', 'assets/img/products/gxt1000.webp', 'port'],
    vg: ['Комплект усиления VEGATEL', 'assets/img/products/vegatel.webp', 'amp'],
    ft: ['Автомобильная рация Yaesu FT-2980R', 'assets/img/cats/mobile.webp', 'car'],
    na: ['Антенна Nagoya NA-771', 'assets/img/cats/antenna.webp', 'ant'],
    hs: ['Гарнитура скрытого ношения', 'assets/img/cats/headset.webp', 'acc']
  };
  var R = [
    ['Алексей К.', 'Ростов-на-Дону', '2026-12-21', 5, 1, 'dr', 'В лесу держит около 3 км, как и написано в карточке. Звук в цифре чистый, без шипения.', 'Штатная антенна мягкая — сразу взял NA-771.', 'Брали пару для загонной охоты. Каналы настроили прямо при мне в пункте выдачи.', ['hero-w1.jpg', 'use2-hunt.jpg'], 'Алексей, спасибо! С NA-771 дальность в лесу вырастет ещё примерно на треть — удачной охоты.', 24, 'a1'],
    ['Ирина М.', 'Ростов-на-Дону', '2026-12-18', 5, 1, 'hs', 'Гарнитуры почти не видно, гости не замечают. Звук разборчивый даже на кухне.', '', 'Заказали 10 комплектов для ресторана вместе с рациями. Счёт выставили за полчаса, привезли на следующий день.', ['pa-headset.jpg'], '', 17, ''],
    ['Сергей Д.', 'Батайск', '2026-12-15', 5, 1, 'uv', 'Простая и надёжная. На стройке уронили с лесов — работает.', 'Аккумулятора хватает на смену, но не больше.', 'На объекте 16 этажей, связь с крановщиком стабильная. Выбирали по видео с тестом на сайте.', ['use2-build.jpg'], 'Сергей, для двух смен подойдёт усиленный аккумулятор BL-5L на 3800 мА·ч — он есть в разделе аксессуаров.', 31, 'a3'],
    ['Олег П.', 'Аксай', '2026-12-11', 5, 1, 'bd', 'Запрограммировали 14 штук под наши группы, привезли уже настроенными.', '', 'Перевели охрану торгового центра на цифру. Раздали и сразу работаем, никто не путается в каналах.', ['b2b-foreman.jpg'], 'Олег, спасибо за доверие! Если понадобится добавить рации в сеть — пришлите номер заказа, пропишем так же.', 12, ''],
    ['Наталья В.', 'Аксайский район', '2026-12-08', 5, 1, 'vg', 'Подобрали комплект по адресу, объяснили установку по телефону.', 'Кабель пришлось докупить подлиннее.', 'На даче не ловил интернет. Теперь стабильные 4G и звонки в доме.', ['range2-car.jpg'], '', 9, ''],
    ['Дмитрий Л.', 'Краснодар', '2026-12-03', 4, 1, 'gx', 'Батареи хватило на весь трёхдневный маршрут, в дождь работали без проблем.', 'Клипса слабовата, одна потерялась на спуске.', 'Брали в горы на группу из шести человек.', ['hero-woods.jpg', 'test-forest.jpg'], 'Дмитрий, клипсу отправим бесплатно — напишите номер заказа менеджеру в Telegram.', 15, 'a2'],
    ['Виктор Н.', 'Таганрог', '2026-11-27', 5, 1, 'ft', 'Мощная, на трассе держит колонну на 15–20 км.', '', 'Поставили в машину с антенной на крышу. Помогли подобрать кабель и разъёмы.', ['range2-open.jpg'], '', 7, ''],
    ['Андрей С.', 'Ростов-на-Дону', '2026-11-22', 3, 1, 'uv', 'Цена, простота.', 'Шипит в режиме ожидания, пока не включишь шумоподавитель. Инструкция только на английском.', 'Для рыбалки нормально, но ожидал большего.', ['pa-battery.jpg'], 'Андрей, шумоподавитель настраивается в меню (пункт SQL, уровень 3–5) — инструкцию на русском отправили на почту. Если не поможет, привозите в сервис, проверим бесплатно.', 21, ''],
    ['Михаил Г.', 'Новочеркасск', '2026-11-18', 5, 1, 'na', 'Дальность заметно выросла — с 2 до 3,5 км в посадках.', '', 'Взял к UV-5R по совету консультанта. Разница видна сразу.', ['lab-range.jpg', 'range2-forest.jpg'], '', 11, 'a4'],
    ['Елена Т.', 'Ростов-на-Дону', '2026-11-12', 5, 0, 'bd', 'Лёгкие, удобно носить на поясе весь день.', '', 'Пользуемся на складе, рации взяли у нас коллеги. Решили оставить отзыв, потому что довольны.', ['use2-warehouse.jpg'], 'Елена, спасибо! Рады, что пригодились.', 4, ''],
    ['Роман Ж.', 'Шахты', '2026-11-06', 2, 1, 'gx', '', 'Одна рация из пары перестала включаться через неделю.', 'Обидно, брал на сезон.', [], 'Роман, приносим извинения. Рацию заменили по гарантии в день обращения — спасибо, что сообщили. Партию проверили, брака больше не нашли.', 19, ''],
    ['Константин Б.', 'Волгодонск', '2026-10-30', 5, 1, 'dr', 'Шифрование работает, соседние бригады нас не слышат.', '', 'Взяли 8 штук для бригады на трассе. Настроили группы до отгрузки.', ['pa-dr1801.jpg', 'range2-water.jpg'], '', 8, ''],
    ['Павел Е.', 'Ростов-на-Дону', '2026-10-24', 4, 1, 'ft', 'Хороший звук, понятное меню.', 'Крепление в комплекте не подошло к нашей панели.', 'Ставили в грузовик. В целом довольны.', ['slide-mount.jpg'], 'Павел, подходящее крепление есть в каталоге аксессуаров — менеджер подскажет модель по марке авто.', 6, ''],
    ['Анна К.', 'Азов', '2026-10-17', 5, 1, 'vg', 'Мастер приехал, всё смонтировал за два часа.', '', 'Офис в подвале, связи не было совсем. Теперь всё ловит.', ['pa-object.jpg'], '', 5, ''],
    ['Игорь Ф.', 'Ростов-на-Дону', '2026-10-09', 5, 1, 'hs', 'Удобный тангент, провод не мешает.', '', 'Для охраны мероприятий — то что нужно.', ['video-warehouse.jpg'], '', 3, ''],
    ['Юрий М.', 'Батайск', '2026-09-28', 5, 1, 'na', 'Добротная антенна, разъём плотный.', '', 'Покупаю здесь уже третий раз.', ['lab-antenna.jpg'], '', 2, '']
  ];
  R = R.map(function (r) { return { n: r[0], c: r[1], d: r[2], s: r[3], b: r[4], p: r[5], pro: r[6], con: r[7], txt: r[8], ph: r[9], ans: r[10], u: r[11], av: r[12], dn: r[3] <= 3 ? 1 + r[11] % 3 : Math.floor(r[11] / 10) }; });
  var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var nb = function (s) { return s.replace(/ (в|и|с|к|у|о|на|не|по|за|до|из|от|для|без|под|при|над|что|а|но|—) /gi, function (m, w) { return ' ' + w + NB; }).replace(/ —/g, NB + '—'); };
  var dt = function (s) { var d = s.split('-'); return +d[2] + NB + MON[+d[1] - 1] + ' ' + d[0]; };
  var stars = function (n) { var h = ''; for (var i = 1; i <= 5; i++) h += I('star', i > n ? 'is-off' : ''); return '<span class="stars" aria-label="Оценка ' + n + ' из 5">' + h + '</span>'; };
  var ini = function (n) { return n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2); };

  /* голоса посетителя: k → 1 (полезен) / -1 (не полезен); держим между перерисовками ленты */
  var V = {};
  function card(r, k) {
    var p = P[r.p], v = V[k] || 0, up = r.u + (v > 0 ? 1 : 0), dn = r.dn + (v < 0 ? 1 : 0);
    return '<article class="rw" data-k="' + k + '">' +
      '<a class="rw__p" href="product.html"><span class="rw__pi"><img src="' + p[1] + '" alt="" loading="lazy"></span><span class="rw__pn"><small>Отзыв о&nbsp;товаре</small><b>' + nb(p[0]) + '</b></span><em><span>К&nbsp;товару</span>' + I('arr') + '</em></a>' +
      '<div class="rw__h"><span class="ava">' + (r.av ? '<img src="assets/img/ava/' + r.av + '.jpg" alt="">' : ini(r.n)) + '</span><div class="rw__who"><div class="rw__nm"><b>' + r.n + '</b>' + (r.b ? '<span class="rw__buy">' + I('check') + 'Покупатель</span>' : '') + '</div><small>' + r.c + ' · ' + dt(r.d) + '</small></div>' +
        '<div class="rw__r">' + stars(r.s) + '</div></div>' +
      '<div class="rw__pc">' + (r.pro ? '<p><b>Достоинства:</b> ' + nb(r.pro) + '</p>' : '') + (r.con ? '<p><b>Недостатки:</b> ' + nb(r.con) + '</p>' : '') + (r.txt ? '<p><b>Комментарий:</b> ' + nb(r.txt) + '</p>' : '') + '</div>' +
      (r.ph.length ? '<div class="rw__ph">' + r.ph.map(function (f, i) { return '<a href="assets/img/' + f + '" data-cap="Фото из отзыва: ' + r.n + '"><img src="assets/img/' + f + '" alt="Фото покупателя ' + (i + 1) + '" loading="lazy"></a>'; }).join('') + '</div>' : '') +
      (r.ans ? '<div class="rw__ans"><span class="rw__lg"><svg><use href="#i-lion"/></svg></span><div><b>Лев Радио<small>ответ магазина</small></b><p>' + nb(r.ans) + '</p></div></div>' : '') +
      '<div class="rw__f"><span>Отзыв полезен?</span>' +
        '<button type="button" class="rw__v rw__v--up' + (v > 0 ? ' is-on' : '') + '" data-v="1" aria-pressed="' + (v > 0) + '" aria-label="Да, полезен">' + I('like') + '<span>' + up + '</span></button>' +
        '<button type="button" class="rw__v rw__v--dn' + (v < 0 ? ' is-on' : '') + '" data-v="-1" aria-pressed="' + (v < 0) + '" aria-label="Нет, не полезен">' + I('dislike') + '<span>' + dn + '</span></button>' +
      '</div>' +
    '</article>';
  }

  /* ---------- состояние и отрисовка ---------- */
  var st = { cat: '', rate: '', sort: 'new', ph: true }, pFrom = 1, pTo = 1, PER = 6;
  var more = $('#rvMore'), moreW = $('#rvMoreW'), pager = $('#rvPager'), empty = $('#rvEmpty');
  function list() {
    var a = R.map(function (r, i) { return [r, i]; }).filter(function (x) {
      var r = x[0];
      return (!st.cat || P[r.p][2] === st.cat) && (!st.rate || (st.rate === '3' ? r.s <= 3 : r.s === +st.rate)) && (!st.ph || r.ph.length);
    });
    a.sort(function (x, y) {
      var a = x[0], b = y[0], nw = a.d < b.d ? 1 : -1;
      if (st.sort === 'use') return b.u - a.u;
      if (st.sort === 'hi') return b.s - a.s || nw;
      if (st.sort === 'lo') return a.s - b.s || nw;
      return nw;
    });
    return a;
  }
  /* «Показать ещё» дописывает следующую страницу, номер — открывает страницу целиком (как в каталоге) */
  function draw() {
    var a = list(), pages = Math.max(1, Math.ceil(a.length / PER));
    pTo = Math.min(pTo, pages); pFrom = Math.min(pFrom, pTo);
    feed.innerHTML = a.slice((pFrom - 1) * PER, pTo * PER).map(function (x) { return card(x[0], x[1]); }).join('');
    empty.hidden = a.length > 0; feed.hidden = !a.length;
    moreW.hidden = pages < 2;
    var left = a.length - pTo * PER;
    more.hidden = left <= 0; more.innerHTML = 'Показать ещё ' + Math.min(PER, left) + ' <svg class="ico"><use href="#i-chev"/></svg>';
    var h = '<button type="button" data-pg="' + (pFrom - 1) + '"' + (pFrom === 1 ? ' disabled' : '') + ' aria-label="Предыдущая страница"><svg class="ico"><use href="#i-arl"/></svg></button>';
    for (var k = 1; k <= pages; k++) h += '<button type="button" data-pg="' + k + '"' + (k >= pFrom && k <= pTo ? ' class="is-on" aria-current="page"' : '') + '>' + k + '</button>';
    h += '<button type="button" data-pg="' + (pTo + 1) + '"' + (pTo === pages ? ' disabled' : '') + ' aria-label="Следующая страница"><svg class="ico"><use href="#i-arr"/></svg></button>';
    pager.innerHTML = h;
  }
  more.addEventListener('click', function () { pTo++; draw(); });
  pager.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pg]'); if (!b || b.disabled) return;
    pFrom = pTo = +b.dataset.pg; draw();
    var y = $('.rv-feed').getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });

  /* ---------- раздел: кнопки (ПК) и список (планшет/телефон) синхронно ---------- */
  var cats = $$('#rvCats button');
  var SEL = {
    cat: cats.map(function (b) { return [b.dataset.cat, b.firstChild.textContent === 'Все' ? 'Все разделы' : b.firstChild.textContent]; }),
    rate: [['', 'Любая оценка'], ['5', 'Только 5 звёзд'], ['4', '4 звезды'], ['3', '3 и ниже']],
    sort: [['new', 'Сначала новые'], ['use', 'Сначала полезные'], ['hi', 'С высокой оценкой'], ['lo', 'С низкой оценкой']]
  };
  function setF(k, v) {
    st[k] = v; pFrom = pTo = 1;
    if (k === 'cat') cats.forEach(function (b) { b.classList.toggle('is-on', b.dataset.cat === v); });
    $$('.rv-sel[data-sel="' + k + '"]').forEach(function (s) {
      $$('li', s).forEach(function (li) { var on = li.dataset.v === v; li.classList.toggle('is-on', on); li.setAttribute('aria-selected', on); if (on) $('.ct-sel__btn span', s).textContent = li.textContent; });
    });
    draw();
  }
  cats.forEach(function (b) { b.addEventListener('click', function () { setF('cat', b.dataset.cat); }); });
  $$('.rv-sel').forEach(function (s) {
    var k = s.dataset.sel, btn = $('.ct-sel__btn', s), ul = $('ul', s);
    ul.innerHTML = SEL[k].map(function (o, i) { return '<li role="option" tabindex="-1" data-v="' + o[0] + '"' + (i ? '' : ' class="is-on" aria-selected="true"') + '>' + o[1] + I('check') + '</li>'; }).join('');
    var opts = $$('li', s);
    var open = function (on) { $$('.rv-sel.is-open').forEach(function (o) { if (o !== s) { o.classList.remove('is-open'); $('.ct-sel__btn', o).setAttribute('aria-expanded', 'false'); } }); s.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on); if (on) ($('li.is-on', s) || opts[0]).focus(); };
    btn.addEventListener('click', function () { open(!s.classList.contains('is-open')); });
    opts.forEach(function (li, i) {
      li.addEventListener('click', function () { setF(k, li.dataset.v); open(false); btn.focus(); });
      li.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); (opts[i + (e.key === 'ArrowDown' ? 1 : -1)] || li).focus(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); }
        else if (e.key === 'Escape') { open(false); btn.focus(); }
      });
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.rv-sel')) $$('.rv-sel.is-open').forEach(function (o) { o.classList.remove('is-open'); $('.ct-sel__btn', o).setAttribute('aria-expanded', 'false'); }); });
  $('#rvPh').addEventListener('change', function () { st.ph = this.checked; pFrom = pTo = 1; draw(); });
  $('[data-rv-reset]').addEventListener('click', function () { $('#rvPh').checked = true; st.ph = true; setF('rate', ''); setF('cat', ''); });

  /* ---------- «Отзыв полезен?»: лайк / дизлайк, повторный клик снимает голос ---------- */
  feed.addEventListener('click', function (e) {
    var b = e.target.closest('.rw__v'); if (!b) return;
    var a = b.closest('.rw'), k = a.dataset.k, r = R[k], v = +b.dataset.v;
    V[k] = V[k] === v ? 0 : v;
    $$('.rw__v', a).forEach(function (x) {
      var on = +x.dataset.v === V[k];
      x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on);
      $('span', x).textContent = (+x.dataset.v > 0 ? r.u : r.dn) + (on ? 1 : 0);
    });
  });

  /* ---------- просмотр фото из отзыва ---------- */
  var lb = $('#abLb'), view = $('.ab-lb__v', lb), cap = $('figcaption', lb), set = [], cur = 0, back = null;
  function show() { var a = set[cur]; view.innerHTML = '<img src="' + a.getAttribute('href') + '" alt="">'; cap.innerHTML = a.dataset.cap + (set.length > 1 ? ' <small>· ' + (cur + 1) + ' из ' + set.length + '</small>' : ''); $('[data-lb-p]', lb).hidden = $('[data-lb-n]', lb).hidden = set.length < 2; }
  function close() { lb.hidden = true; document.documentElement.classList.remove('ab-lock'); if (back) back.focus(); }
  feed.addEventListener('click', function (e) {
    var a = e.target.closest('.rw__ph a'); if (!a) return; e.preventDefault();
    set = $$('a', a.parentNode); cur = set.indexOf(a); back = a; show();
    lb.hidden = false; document.documentElement.classList.add('ab-lock'); $('[data-lb-x]', lb).focus();
  });
  $('[data-lb-x]', lb).addEventListener('click', close);
  $('[data-lb-p]', lb).addEventListener('click', function () { cur = (cur - 1 + set.length) % set.length; show(); });
  $('[data-lb-n]', lb).addEventListener('click', function () { cur = (cur + 1) % set.length; show(); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === view) close(); });
  document.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft' && set.length > 1) $('[data-lb-p]', lb).click(); else if (e.key === 'ArrowRight' && set.length > 1) $('[data-lb-n]', lb).click(); });

  draw();
})();
