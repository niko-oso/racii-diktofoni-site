/* Оформление заказа (ТЗ 2.5.11): одна страница без регистрации.
   Состав — из корзины (localStorage lrCart; отмеченные позиции и промокод передаёт cart.js через sessionStorage lrCo).
   Блоки: покупатель (физлицо / юрлицо с реквизитами по ИНН), доставка по городу (Ozon, СДЭК, Яндекс, самовывоз,
   по согласованию; матрица 5.7), оплата (Ozon Pay: карта, СБП, частями; счёт для юрлиц), комментарий, согласия.
   Итог справа пересчитывается сразу; на мобильном итого и кнопка закреплены внизу. После отправки — «Заказ оформлен» (2.5.12.1). */
(function () {
  'use strict';
  var form = document.getElementById('co'); if (!form) return;
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n) { return '<svg class="ico"><use href="#i-' + n + '"/></svg>'; };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var goods = function (n) { return n + NB + plural(n, 'товар', 'товара', 'товаров'); };
  var auth = function () { try { return localStorage.getItem('lrAuth') === '1'; } catch (x) { return false; } };
  var toast = function (m) { var t = $('#toast'); if (!t) return; $('span', t).textContent = m; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 2600); };

  /* ---------- товары (как в корзине) ---------- */
  var IMG = { U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp', T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/quiz-radio.webp', A: 'assets/img/cats/mobile.webp' };
  var BY = {};
  (window.LR_R || []).concat(window.LR_X || []).forEach(function (a) {
    BY[a[0]] = { id: a[0], n: a[1].replace(/ (\d) (шт|Вт)/g, ' $1' + NB + '$2'), img: IMG[a[3]], p: a[4], o: a[5], stock: a[18], pick: a[17] || '' };
  });
  [[3102, 'Аккумулятор Baofeng BL-5L увеличенный, 3800' + NB + 'мА·ч', 'kit-battery', 1290, 1490], [3104, 'Антенна усиленная для раций, 38' + NB + 'см', 'bnd-antenna', 890, 1090],
   [3105, 'Гарнитура скрытого ношения, разъём 2-pin', 'bnd-headset', 590, 0], [3106, 'Зарядный стакан с адаптером 220' + NB + 'В', 'kit-charger', 490, 0]]
    .forEach(function (a) { BY[a[0]] = { id: a[0], n: a[1], img: 'assets/img/' + a[2] + '.png', p: a[3], o: a[4], stock: 'in', pick: 'ra' }; });

  var cart = window.lrCart ? window.lrCart.get() : {};
  var hand = null; try { hand = JSON.parse(sessionStorage.getItem('lrCo') || 'null'); } catch (x) {}
  var ids = (hand && hand.ids && hand.ids.length ? hand.ids : Object.keys(cart)).map(Number)
    .filter(function (id) { return BY[id] && +cart[id] > 0 && BY[id].stock !== 'out'; });
  var items = ids.map(function (id) { return { p: BY[id], q: +cart[id] }; });
  var PROMO = { LEV5: 5, NEWYEAR: 7 };
  var promo = hand && PROMO[hand.promo] ? hand.promo : null;

  /* ---------- города и службы (демо-расчёт; на сайте считают модули служб) ---------- */
  var CITIES = [
    { n: 'Ростов-на-Дону', r: 'Ростовская область', pick: true, oz: '2–3' + NB + 'дня', cp: [290, '1–2' + NB + 'дня'], cc: [450, '1–2' + NB + 'дня'], ya: [350, 'сегодня или завтра'] },
    { n: 'Аксай', r: 'Ростовская область', pick: true, oz: '2–3' + NB + 'дня', cp: [290, '2–3' + NB + 'дня'], cc: [490, '2–3' + NB + 'дня'], ya: [390, 'завтра'] },
    { n: 'Батайск', r: 'Ростовская область', pick: true, oz: '2–3' + NB + 'дня', cp: [290, '2–3' + NB + 'дня'], cc: [490, '2–3' + NB + 'дня'], ya: [390, 'завтра'] },
    { n: 'Краснодар', r: 'Краснодарский край', oz: '2–4' + NB + 'дня', cp: [320, '2–3' + NB + 'дня'], cc: [490, '2–3' + NB + 'дня'], ya: [450, '1–2' + NB + 'дня'] },
    { n: 'Москва', r: 'Москва', oz: '3–5' + NB + 'дней', cp: [390, '3–4' + NB + 'дня'], cc: [590, '3–4' + NB + 'дня'], ya: [690, '2–3' + NB + 'дня'] },
    { n: 'Санкт-Петербург', r: 'Санкт-Петербург', oz: '4–6' + NB + 'дней', cp: [420, '4–5' + NB + 'дней'], cc: [650, '4–5' + NB + 'дней'], ya: [750, '3–4' + NB + 'дня'] },
    { n: 'Волгоград', r: 'Волгоградская область', oz: '3–4' + NB + 'дня', cp: [340, '2–4' + NB + 'дня'], cc: [520, '2–4' + NB + 'дня'] },
    { n: 'Ставрополь', r: 'Ставропольский край', oz: '3–4' + NB + 'дня', cp: [340, '2–4' + NB + 'дня'], cc: [520, '3–4' + NB + 'дня'] },
    { n: 'Воронеж', r: 'Воронежская область', oz: '3–5' + NB + 'дней', cp: [360, '3–4' + NB + 'дня'], cc: [540, '3–4' + NB + 'дня'] },
    { n: 'Екатеринбург', r: 'Свердловская область', oz: '5–7' + NB + 'дней', cp: [490, '5–6' + NB + 'дней'], cc: [690, '5–6' + NB + 'дней'] },
    { n: 'Новосибирск', r: 'Новосибирская область', oz: '6–8' + NB + 'дней', cp: [560, '6–8' + NB + 'дней'], cc: [790, '6–8' + NB + 'дней'] }
  ];
  var STREETS = { 'Ростов-на-Дону': ['пр. Будённовский, 49', 'ул. Большая Садовая, 102', 'пр. Стачки, 25', 'ул. Малиновского, 3', 'пр. Космонавтов, 2/2', 'ул. Текучёва, 139'] };
  var GEN = ['ул. Ленина, 12', 'ул. Советская, 45', 'пр. Мира, 8', 'ул. Гагарина, 21', 'ул. Кирова, 3', 'ул. Пушкина, 17'];
  var SHOPS = [
    { k: 'r', n: 'Магазин на Республиканской', a: 'Ростов-на-Дону, ул.' + NB + 'Республиканская, 1/8', h: 'Пн–Пт 9:00–17:00' },
    { k: 'a', n: 'Склад в Нижнетемерницком', a: 'Аксайский район, х.' + NB + 'Нижнетемерницкий', h: 'Пн–Пт 9:00–17:00' }
  ];

  var S = { ptype: 'fiz', city: CITIES[0], dlv: null, point: null, pay: 'card', busy: false, done: false };
  try { var cn = localStorage.getItem('lrCity'); CITIES.forEach(function (c) { if (c.n === cn) S.city = c; }); } catch (x) {}

  function dlvList() {
    var c = S.city, L = [];
    L.push({ id: 'ozon', lg: 'ozon', t: 'Ozon — пункт выдачи или постамат', d: c.oz, price: 0, kind: 'pvz', fiz: true, note: 'Для получения нужен аккаунт Ozon на' + NB + 'указанный телефон' });
    L.push({ id: 'cdekp', lg: 'cdek', t: 'СДЭК — пункт выдачи', d: c.cp[1], price: c.cp[0], kind: 'pvz' });
    L.push({ id: 'cdekc', lg: 'cdek', t: 'СДЭК — курьер', d: c.cc[1], price: c.cc[0], kind: 'cour' });
    if (c.ya) L.push({ id: 'ya', lg: 'ya', t: 'Яндекс Доставка — курьер', d: c.ya[1], price: c.ya[0], kind: 'cour' });
    if (c.pick) L.push({ id: 'pick', lg: 'store', t: 'Самовывоз из магазина', d: pickAll() ? 'сегодня' : 'через 1' + NB + 'день', price: 0, kind: 'pick' });
    L.push({ id: 'agree', lg: 'route', t: 'Доставка по согласованию с менеджером', d: 'Транспортные компании, Почта России', price: null, kind: 'agree' });
    return L;
  }
  function pickAll(k) { return items.every(function (it) { return k ? it.p.pick.indexOf(k) > -1 : SHOPS.some(function (s) { return it.p.pick.indexOf(s.k) > -1; }); }); }
  function curDlv() { var d = null; dlvList().forEach(function (o) { if (o.id === S.dlv) d = o; }); return d; }
  function payList(t) {
    var L = [
      { id: 'card', t: 'Картой онлайн', d: 'Мир, Visa, Mastercard — через Ozon' + NB + 'Pay', ic: '<span class="co__pi"><svg class="pay--mir"><use href="#p-mir"/></svg><svg class="pay--visa"><use href="#p-visa"/></svg><svg class="pay--mc"><use href="#p-mc"/></svg></span>' },
      { id: 'sbp', t: 'СБП', d: 'В приложении банка по' + NB + 'QR-коду или ссылке', ic: '<span class="co__pi"><svg class="pay--sbp"><use href="#p-sbp"/></svg></span>' }
    ];
    if (S.ptype === 'fiz' && t.total >= 3000) L.push({ id: 'parts', t: 'Частями через Ozon Pay', d: '4 платежа по' + NB + rub(Math.ceil(t.total / 4)) + ', без переплат', ic: '<span class="co__pi co__pi--ic">' + ico('card') + '</span>' });
    if (S.ptype === 'ur') L.push({ id: 'inv', t: 'По счёту', d: 'PDF-счёт на' + NB + 'e-mail, оплата с' + NB + 'расчётного счёта', ic: '<span class="co__pi co__pi--ic">' + ico('doc') + '</span>' });
    return L;
  }

  function totals() {
    var n = 0, sum = 0, full = 0;
    items.forEach(function (it) { n += it.q; sum += it.p.p * it.q; full += (it.p.o > it.p.p ? it.p.o : it.p.p) * it.q; });
    var pr = promo ? Math.round(sum * PROMO[promo] / 100) : 0, d = curDlv(), dc = d && d.price ? d.price : 0;
    return { n: n, sum: sum, full: full, disc: full - sum, promo: pr, dlv: d, dc: dc, total: sum - pr + dc, bonus: Math.floor((sum - pr) * 0.03) };
  }

  /* ---------- доставка ---------- */
  var LOGO = { ozon: '<i class="co__lg co__lg--ozon"><img src="assets/img/logos/ozon-w.svg" alt=""></i>', cdek: '<i class="co__lg co__lg--cdek"><img src="assets/img/logos/cdek-w.svg" alt=""></i>', ya: '<i class="co__lg co__lg--ya"><img src="assets/img/logos/ya-dostavka-ic.svg" alt=""></i>', store: '<i class="co__lg co__lg--ic">' + ico('store') + '</i>', route: '<i class="co__lg co__lg--ic">' + ico('route') + '</i>' };
  function drawDlv() {
    var box = $('#coDlv'), addr = S.addr || {};
    box.innerHTML = dlvList().map(function (o) {
      var off = o.fiz && S.ptype === 'ur', on = S.dlv === o.id && !off;
      var pr = o.price === null ? '<em class="co__pr co__pr--m">по' + NB + 'согласованию</em>' : o.price === 0 ? '<em class="co__pr is-ok">бесплатно</em>' : '<em class="co__pr">' + rub(o.price) + '</em>';
      var det = '';
      if (on) {
        if (o.kind === 'pvz' || o.kind === 'pick') {
          det = S.point && S.point.s === o.id
            ? '<div class="co__pt">' + ico('pin') + '<span><b>' + S.point.a + '</b><small>' + S.point.h + (S.point.av ? ' · <span class="' + (S.point.now ? 'is-ok' : 'is-wait') + '">' + S.point.av + '</span>' : '') + '</small></span><button type="button" class="co__lnk" data-pick>Изменить</button></div>'
            : '<button type="button" class="btn btn--soft co__pbtn" data-pick>' + ico('pin') + (o.kind === 'pick' ? 'Выбрать магазин' : 'Выбрать пункт выдачи') + '</button><span class="co__perr fld__err">Выберите пункт, где заберёте заказ</span>';
          if (o.note) det += '<p class="co__hint">' + ico('info') + '<span>' + o.note + '</span></p>';
        } else if (o.kind === 'cour') {
          det = '<div class="co__grid co__grid--addr">' +
            '<label class="fld co__w2 co__street" data-req><span>Улица и' + NB + 'дом <b>*</b></span><input type="text" name="street" autocomplete="off" placeholder="Начните вводить адрес" value="' + esc(addr.street || '') + '"><em class="fld__err">Укажите улицу и' + NB + 'дом</em><div class="co__sug" hidden></div></label>' +
            '<label class="fld"><span>Квартира / офис</span><input type="text" name="flat" value="' + esc(addr.flat || '') + '"></label>' +
            '<label class="fld co__w3"><span>Комментарий для' + NB + 'курьера</span><input type="text" name="cnote" placeholder="Подъезд, этаж, код домофона" value="' + esc(addr.cnote || '') + '"></label></div>';
        } else if (o.kind === 'agree') {
          det = '<p class="co__hint">' + ico('info') + '<span>Товар оплачиваете сейчас. Менеджер свяжется с' + NB + 'вами, согласует способ и' + NB + 'стоимость доставки и' + NB + 'пришлёт отдельную ссылку на' + NB + 'её оплату.</span></p>';
        }
      }
      return '<label class="co__o' + (on ? ' is-on' : '') + (off ? ' is-off' : '') + '"><input type="radio" name="dlv" value="' + o.id + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + '>' +
        '<span class="co__oh">' + LOGO[o.lg] + '<span class="co__ot"><b>' + o.t + '</b><small>' + (off ? 'Недоступно для' + NB + 'юрлиц и' + NB + 'ИП — ограничение Ozon' : o.d) + '</small></span>' + (off ? '' : pr) + '</span>' +
        (det ? '<span class="co__od">' + det + '</span>' : '') + '</label>';
    }).join('');
  }

  /* ---------- оплата ---------- */
  function drawPay(t) {
    var L = payList(t);
    if (!L.some(function (p) { return p.id === S.pay; })) S.pay = S.ptype === 'ur' ? 'inv' : 'card';
    $('#coPay').innerHTML = L.map(function (p) {
      var on = S.pay === p.id;
      return '<label class="co__o co__o--pay' + (on ? ' is-on' : '') + '"><input type="radio" name="pay" value="' + p.id + '"' + (on ? ' checked' : '') + '><span class="co__oh"><i class="co__rd"></i><span class="co__ot"><b>' + p.t + '</b><small>' + p.d + '</small></span>' + p.ic + '</span></label>';
    }).join('');
  }

  /* ---------- итог ---------- */
  function btnText(t) { return S.pay === 'inv' ? 'Получить счёт' : S.pay ? 'Оплатить ' + rub(t.total) : 'Оформить заказ'; }
  function drawSum() {
    var t = totals(), d = t.dlv, thumbs = items.slice(0, 4);
    var dv = !d ? '<dd class="co__mute">выберите способ</dd>' : d.price === null ? '<dd>по' + NB + 'согласованию</dd>' : d.price === 0 ? '<dd class="is-ok">бесплатно</dd>' : '<dd>' + rub(d.price) + '</dd>';
    $('#coSum').innerHTML =
      '<div class="co__sh"><h2>Ваш заказ</h2><a class="co__lnk" href="cart.html">Изменить</a></div>' +
      '<details class="co__lst"><summary><span class="co__th">' + thumbs.map(function (it) { return '<img src="' + it.p.img + '" alt="" width="48" height="48">'; }).join('') + (items.length > 4 ? '<i>+' + (items.length - 4) + '</i>' : '') + '</span><span class="co__tl">' + goods(t.n) + '<small>Состав заказа</small></span>' + ico('chev') + '</summary>' +
        '<ul>' + items.map(function (it) { return '<li><img src="' + it.p.img + '" alt="" width="44" height="44"><span><b>' + it.p.n + '</b><small>' + it.q + NB + 'шт × ' + rub(it.p.p) + '</small></span><em>' + rub(it.p.p * it.q) + '</em></li>'; }).join('') + '</ul></details>' +
      '<dl class="co__dl">' +
        '<div><dt>Товары, ' + t.n + NB + 'шт</dt><dd>' + rub(t.full) + '</dd></div>' +
        (t.disc ? '<div><dt>Скидка</dt><dd class="is-ok">−' + rub(t.disc) + '</dd></div>' : '') +
        (t.promo ? '<div><dt>Промокод ' + promo + '</dt><dd class="is-ok">−' + rub(t.promo) + '</dd></div>' : '') +
        '<div><dt>Доставка</dt>' + dv + '</div>' +
      '</dl>' +
      (d && d.price === null ? '<p class="co__small">' + ico('info') + '<span>Стоимость доставки согласует менеджер, она оплачивается отдельно</span></p>' : '') +
      '<div class="co__total"><span>Итого к' + NB + 'оплате</span><b>' + rub(t.total) + '</b></div>' +
      (t.bonus ? '<p class="co__bon">' + ico('star') + '<span>+' + rub(t.bonus).replace('₽', 'бонусов') + ' начислим после получения заказа</span></p>' : '') +
      '<button type="submit" class="btn btn--acc btn--block co__go">' + btnText(t) + (S.pay && S.pay !== 'inv' ? '' : ' ' + ico('arr')) + '</button>' +
      '<p class="co__safe">' + ico('lock') + '<span>' + (S.pay === 'inv' ? 'Счёт придёт на' + NB + 'e-mail. Отгрузим после поступления оплаты' : 'Оплата на' + NB + 'защищённой странице Ozon' + NB + 'Pay. Чек придёт на' + NB + 'e-mail') + '</span></p>';
    $('#coCnt').textContent = goods(t.n);
    bar.innerHTML = '<div class="co-bar__p"><b>' + rub(t.total) + '</b><small>' + goods(t.n) + (d ? '' : ' · без доставки') + '</small></div><button type="button" class="btn btn--acc" data-go>' + (S.pay === 'inv' ? 'Получить счёт' : S.pay ? 'Оплатить' : 'Оформить') + '</button>';
    onScroll();
  }
  function drawAll() { var t = totals(); drawDlv(); drawPay(t); drawSum(); }

  /* ---------- мобильная панель ---------- */
  var bar = $('#coBar'), lastY = window.pageYOffset, tb = document.getElementById('tabbar');
  /* мобилка: одна плашка за раз, как на карточке товара — вниз панель оплаты вместо меню, вверх меню */
  function buyMode() {
    var y = window.pageYOffset, B = document.body;
    if (!B.classList.contains('has-cobar') || (tb && tb.classList.contains('is-cat'))) B.classList.remove('is-buy');
    else if (y > lastY + 4) B.classList.add('is-buy');
    else if (y < lastY - 4) B.classList.remove('is-buy');
    lastY = y;
  }
  /* у самого низа страницы панель прячется (как кнопки «наверх» и «связаться»), при скролле вверх возвращается */
  var endY = window.pageYOffset, endHid = false;
  function endMode() {
    var y = window.pageYOffset, end = y + window.innerHeight >= document.documentElement.scrollHeight - 40;
    if (y < endY - 2) endHid = false; else if (end) endHid = true;
    endY = y; bar.classList.toggle('is-hid', endHid);
  }
  function onScroll() {
    if (S.done || !items.length || window.innerWidth > 1023) { bar.hidden = true; document.body.classList.remove('has-cobar', 'is-buy'); return; }
    var g = $('.co__go', form), r = g ? g.getBoundingClientRect() : null;
    var vis = r && r.top < window.innerHeight && r.bottom > 0;
    bar.hidden = !!vis; document.body.classList.toggle('has-cobar', !vis); buyMode(); endMode();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  bar.addEventListener('click', function (e) { if (e.target.closest('[data-go]')) submit(); });

  /* ---------- город ---------- */
  var cityBox = $('#coCities'), cityBtn = $('#coCityBtn');
  function drawCities(q) {
    q = (q || '').trim().toLowerCase();
    var L = CITIES.filter(function (c) { return !q || c.n.toLowerCase().indexOf(q) > -1; });
    $('#coCityList').innerHTML = L.length ? L.map(function (c) { return '<button type="button" data-city="' + c.n + '"' + (c === S.city ? ' class="is-on"' : '') + '><b>' + c.n + '</b><small>' + c.r + '</small></button>'; }).join('')
      : '<p class="co__cnone">Город не нашли. Выберите ближайший или способ «Доставка по' + NB + 'согласованию»&nbsp;— менеджер рассчитает доставку.</p>';
  }
  function cityOpen(on) { cityBox.hidden = !on; cityBtn.setAttribute('aria-expanded', on); if (on) { drawCities(''); $('#coCityQ').value = ''; setTimeout(function () { $('#coCityQ').focus(); }, 30); } }
  cityBtn.addEventListener('click', function () { cityOpen(cityBox.hidden); });
  $('#coCityQ').addEventListener('input', function () { drawCities(this.value); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-city]');
    if (b) { CITIES.forEach(function (c) { if (c.n === b.dataset.city) S.city = c; }); try { localStorage.setItem('lrCity', S.city.n); } catch (x) {}
      $('#coCity').textContent = S.city.n; cityOpen(false);
      if (S.dlv && !curDlv()) S.dlv = null; S.point = null; drawAll(); toast('Город изменён: доставка пересчитана'); return; }
    if (!cityBox.hidden && !e.target.closest('.co__city')) cityOpen(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cityBox.hidden) cityOpen(false); });

  /* ---------- выбор пункта ---------- */
  var pickM = $('#mPick');
  function pointsFor(o) {
    if (o.kind === 'pick') return SHOPS.map(function (s, i) { var now = pickAll(s.k); return { s: o.id, a: s.a, n: s.n, h: s.h, av: now ? 'можно забрать сегодня' : 'привезём в' + NB + 'пункт за' + NB + '1' + NB + 'день', now: now, x: [28, 70][i], y: [62, 30][i] }; });
    var st = STREETS[S.city.n] || GEN, nm = o.id === 'ozon' ? ['Пункт выдачи Ozon', 'Постамат Ozon'] : ['Пункт выдачи СДЭК', 'Пункт выдачи СДЭК'];
    return st.slice(0, o.id === 'ozon' ? 6 : 5).map(function (a, i) {
      return { s: o.id, a: S.city.n + ', ' + a.replace(/ /g, function (m, k) { return k < 5 ? NB : ' '; }), n: nm[i % 3 === 2 ? 1 : 0], h: i % 3 === 2 ? 'Круглосуточно' : 'Ежедневно 9:00–21:00', av: '', x: [22, 48, 70, 35, 80, 58][i], y: [30, 52, 26, 74, 62, 82][i] };
    });
  }
  function drawPick(q) {
    var o = curDlv(); if (!o) return;
    var L = pointsFor(o); q = (q || '').trim().toLowerCase();
    var F = L.filter(function (p) { return !q || (p.a + ' ' + p.n).toLowerCase().indexOf(q) > -1; });
    $('#mPickMap').innerHTML = '<span class="co-pick__city">' + S.city.n + '</span>' + L.map(function (p, i) { return '<button type="button" class="co-pick__pin' + (F.indexOf(p) < 0 ? ' is-dim' : '') + (S.point && S.point.a === p.a ? ' is-on' : '') + '" style="left:' + p.x + '%;top:' + p.y + '%" data-pi="' + i + '" tabindex="-1" aria-hidden="true">' + ico('pin') + '</button>'; }).join('');
    $('#mPickList').innerHTML = F.length ? F.map(function (p) { var i = L.indexOf(p);
      return '<div class="co-pick__it' + (S.point && S.point.a === p.a ? ' is-on' : '') + '" data-pi="' + i + '"><b>' + p.n + '</b><span>' + p.a + '</span><small>' + ico('clock') + p.h + '</small>' + (p.av ? '<small class="' + (p.now ? 'is-ok' : 'is-wait') + '">' + ico(p.now ? 'check' : 'truck') + p.av + '</small>' : '') + (o.kind === 'pick' ? '' : '<small>' + ico('box') + 'Хранение 7' + NB + 'дней</small>') +
        '<button type="button" class="btn btn--soft" data-here="' + i + '">Забрать здесь</button></div>'; }).join('')
      : '<p class="co__cnone">Ничего не нашли. Попробуйте другую улицу.</p>';
    pickM._L = L;
  }
  function openPick() {
    var o = curDlv(); if (!o) return;
    $('#mPickT').textContent = o.kind === 'pick' ? 'Где заберёте заказ' : o.id === 'ozon' ? 'Пункты выдачи и постаматы Ozon' : 'Пункты выдачи СДЭК';
    $('#mPickS').innerHTML = o.kind === 'pick' ? 'Бесплатно. Заказ хранится 7' + NB + 'дней после готовности к' + NB + 'выдаче.' : S.city.n + ' · ' + o.d + ' · ' + (o.price ? rub(o.price) : 'бесплатно');
    $('#mPickQ').value = ''; drawPick('');
    pickM.classList.add('is-open'); document.documentElement.classList.add('mdl-lock');
  }
  $('#mPickQ').addEventListener('input', function () { drawPick(this.value); });
  pickM.addEventListener('click', function (e) {
    var h = e.target.closest('[data-here]'), it = e.target.closest('[data-pi]');
    if (h) { S.point = pickM._L[+h.dataset.here]; pickM.classList.remove('is-open'); document.documentElement.classList.remove('mdl-lock'); drawDlv(); clearErr($('#coDlvB')); toast('Пункт выбран'); return; }
    if (it) { $$('[data-pi]', pickM).forEach(function (x) { x.classList.toggle('is-on', x.dataset.pi === it.dataset.pi); }); var li = $('.co-pick__it[data-pi="' + it.dataset.pi + '"]', pickM); if (li && it !== li) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });

  /* ---------- адрес курьера: подсказки (на сайте — DaData) ---------- */
  function sug(inp) {
    var box = $('.co__sug', inp.closest('.fld')), v = inp.value.trim(); if (!box) return;
    if (v.length < 2) { box.hidden = true; return; }
    var base = (STREETS[S.city.n] || GEN).concat(GEN);
    var L = base.filter(function (a, i) { return base.indexOf(a) === i && a.toLowerCase().indexOf(v.toLowerCase().replace(/^(ул|пр)\.?\s*/, '')) > -1; }).slice(0, 4);
    if (!L.length) L = [v.replace(/^./, function (c) { return c.toUpperCase(); }) + ', 1', v.replace(/^./, function (c) { return c.toUpperCase(); }) + ', 10'];
    box.innerHTML = L.map(function (a) { return '<button type="button" data-sug="' + esc(a) + '"><b>' + a + '</b><small>' + S.city.n + '</small></button>'; }).join('');
    box.hidden = false;
  }

  /* ---------- покупатель ---------- */
  function setType(t) {
    S.ptype = t; $('#coUr').hidden = t !== 'ur';
    $('#coNameL').innerHTML = (t === 'ur' ? 'Контактное лицо' : 'Имя') + ' <b>*</b>';
    $('[name=name]', form).placeholder = t === 'ur' ? 'Кто примет заказ' : 'Как к' + NB + 'вам обращаться';
    if (t === 'ur' && S.dlv === 'ozon') { S.dlv = null; S.point = null; toast('Ozon Доставка недоступна для юрлиц — выберите другой способ'); }
    S.pay = t === 'ur' ? 'inv' : 'card';
    drawAll();
  }
  var INN = {
    10: { org: 'ООО «СтройСвязь»', kpp: '616401001', ogrn: '1176196012345', uaddr: '344002, г.' + NB + 'Ростов-на-Дону, ул.' + NB + 'Пушкинская, д.' + NB + '10, оф.' + NB + '5' },
    12: { org: 'ИП Ковалёв Сергей Петрович', kpp: '', ogrn: '318619600012345', uaddr: '346720, Ростовская обл., г.' + NB + 'Аксай, ул.' + NB + 'Садовая, д.' + NB + '4' }
  };
  function inn(inp) {
    var v = inp.value.replace(/\D/g, '').slice(0, 12); inp.value = v;
    var d = INN[v.length]; if (!d || inp.dataset.done === v) return;
    inp.dataset.done = v; $('#coReq').hidden = false;
    Object.keys(d).forEach(function (k) { var f = $('[name=' + k + ']', form); if (f) { f.value = d[k]; f.closest('.fld').hidden = k === 'kpp' && !d[k]; } });
    clearErr(inp.closest('.fld')); toast('Реквизиты заполнены по ИНН — проверьте их');
  }
  function phoneMask(inp) {
    var d = inp.value.replace(/\D/g, ''); if (!d) { inp.value = ''; return; }
    if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
    var r = '+7'; if (d.length > 1) r += ' (' + d.slice(1, 4); if (d.length >= 4) r += ')'; if (d.length > 4) r += ' ' + d.slice(4, 7); if (d.length > 7) r += '-' + d.slice(7, 9); if (d.length > 9) r += '-' + d.slice(9, 11);
    inp.value = r;
  }

  /* ---------- проверка и отправка ---------- */
  function setErr(el, on) { if (el) el.classList.toggle('is-err', !!on); return !on; }
  function clearErr(el) { if (el) el.classList.remove('is-err'); }
  function check() {
    var bad = [], v = function (n) { var f = $('[name=' + n + ']', form); return f ? f.value.trim() : ''; }, F = function (n) { var f = $('[name=' + n + ']', form); return f && f.closest('.fld'); };
    if (S.ptype === 'ur' && !setErr(F('inn'), !/^(\d{10}|\d{12})$/.test(v('inn')))) bad.push(F('inn'));
    if (!setErr(F('name'), v('name').length < 2)) bad.push(F('name'));
    if (!setErr(F('phone'), v('phone').replace(/\D/g, '').length !== 11)) bad.push(F('phone'));
    if (!setErr(F('email'), !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')))) bad.push(F('email'));
    var d = curDlv(), dB = $('#coDlvB');
    $('#coDlvErr').hidden = !!d; dB.classList.toggle('is-err', !d);
    if (!d) bad.push(dB);
    else if ((d.kind === 'pvz' || d.kind === 'pick') && !(S.point && S.point.s === d.id)) { var o = $('.co__o.is-on', dB); if (o) o.classList.add('is-err'); bad.push(o || dB); }
    else if (d.kind === 'cour' && !setErr(F('street'), v('street').length < 3)) bad.push(F('street'));
    var ag = $('[name=agree]', form); $('#coAgrErr').hidden = ag.checked; ag.closest('.co__ck').classList.toggle('is-err', !ag.checked);
    if (!ag.checked) bad.push(ag.closest('.co__ck'));
    return bad;
  }
  function submit() {
    if (S.busy) return;
    var bad = check();
    if (bad.length) {
      var el = bad[0], y = el.getBoundingClientRect().top + window.pageYOffset - (document.getElementById('hdr').offsetHeight + 20);
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      var i = $('input:not([type=radio]):not([type=checkbox])', el); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 350);
      toast(bad.length === 1 ? 'Заполните отмеченное поле' : 'Заполните отмеченные поля');
      return;
    }
    S.busy = true;
    var g = $('.co__go', form); g.classList.add('is-busy'); g.disabled = true; g.innerHTML = '<i class="co__spin"></i>Создаём заказ…';
    setTimeout(function () {
      if (S.pay === 'inv') return done();
      var m = $('#mPay'); m.classList.add('is-open'); document.documentElement.classList.add('mdl-lock');
      setTimeout(function () { m.classList.remove('is-open'); document.documentElement.classList.remove('mdl-lock'); done(); }, 1700);
    }, 700);
  }

  /* ---------- заказ оформлен ---------- */
  function done() {
    var t = totals(), d = t.dlv, num = 10400 + Math.floor(Math.random() * 90), email = $('[name=email]', form).value.trim(), inv = S.pay === 'inv';
    var steps = d.kind === 'pick' ? ['Сообщим, когда заказ будет готов к' + NB + 'выдаче', 'Заказ хранится в' + NB + 'пункте 7' + NB + 'дней', 'Заберите его в' + NB + 'пункте']
      : d.kind === 'agree' ? ['Менеджер согласует стоимость доставки и' + NB + 'пришлёт ссылку на' + NB + 'её оплату', 'Отправим заказ и' + NB + 'пришлём трек-номер', 'Получите заказ']
      : ['Менеджер подтвердит заказ в' + NB + 'рабочее время', 'Отправим и' + NB + 'пришлём трек-номер', 'Получите заказ'];
    if (inv) steps.unshift('Оплатите счёт с' + NB + 'расчётного счёта');
    var where = d.kind === 'cour' ? (S.city.n + ', ' + esc($('[name=street]', form).value) + ($('[name=flat]', form).value ? ', кв./офис ' + esc($('[name=flat]', form).value) : '')) : S.point ? S.point.a : 'Менеджер уточнит адрес и' + NB + 'способ';
    S.done = true; form.hidden = true; $('.lh').hidden = true; bar.hidden = true; document.body.classList.remove('has-cobar');
    document.title = 'Заказ № ' + num + ' оформлен — «Лев Радио»';
    var ok = $('#coOk'); ok.hidden = false;
    ok.innerHTML =
      '<div class="co-ok__h"><i class="co-ok__ic">' + ico('check') + '</i><div><h1>Заказ №' + NB + num + ' оформлен</h1>' +
        '<p class="co-ok__st ' + (inv ? 'is-wait' : 'is-ok') + '">' + (inv ? ico('doc') + '<span>Счёт отправлен на' + NB + '<b>' + esc(email) + '</b></span>' : ico('check') + '<span>Оплачен · чек отправлен на' + NB + '<b>' + esc(email) + '</b></span>') + '</p></div></div>' +
      '<div class="co-ok__g">' +
        '<section class="co-ok__b"><h2>Что дальше</h2><ol class="co-ok__steps">' + steps.map(function (s, i) { return '<li><i>' + (i + 1) + '</i><span>' + s + '</span></li>'; }).join('') + '</ol>' +
          '<div class="co-ok__btns"><a class="btn btn--acc" ' + (auth() ? 'href="account.html#orders"' : 'href="#" data-modal="mLogin"') + '>' + ico('user') + 'Отследить в' + NB + 'личном кабинете</a><a class="btn btn--soft" href="catalog.html">Продолжить покупки</a>' + (inv ? '<button type="button" class="btn btn--soft" data-pdf>' + ico('doc') + 'Скачать счёт (PDF)</button>' : '') + '</div></section>' +
        '<section class="co-ok__b"><h2>Детали заказа</h2><dl class="co-ok__dl">' +
          '<div><dt>Доставка</dt><dd><b>' + d.t + '</b><small>' + where + '</small><small>' + (d.kind === 'agree' ? 'Срок сообщит менеджер' : 'Срок: ' + d.d) + '</small></dd></div>' +
          '<div><dt>Оплата</dt><dd><b>' + ({ card: 'Картой онлайн', sbp: 'СБП', parts: 'Частями через Ozon Pay', inv: 'По счёту' })[S.pay] + '</b></dd></div>' +
          '<div><dt>Состав</dt><dd><ul class="co-ok__items">' + items.map(function (it) { return '<li><img src="' + it.p.img + '" alt="" width="40" height="40"><span>' + it.p.n + '<small>' + it.q + NB + 'шт</small></span><em>' + rub(it.p.p * it.q) + '</em></li>'; }).join('') + '</ul></dd></div>' +
          '<div class="co-ok__sum"><dt>Сумма</dt><dd><b>' + rub(t.total) + '</b>' + (t.bonus ? '<small>' + ico('star') + '+' + rub(t.bonus).replace('₽', 'бонусов') + ' после получения</small>' : '') + '</dd></div>' +
        '</dl></section>' +
      '</div>';
    try { sessionStorage.removeItem('lrCo'); } catch (x) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- события формы ---------- */
  form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'ptype') return setType(t.value);
    if (t.name === 'dlv') { S.dlv = t.value; if (!S.point || S.point.s !== S.dlv) S.point = null; clearErr($('#coDlvB')); $('#coDlvErr').hidden = true; drawAll();
      var o = curDlv(); if (o && (o.kind === 'pvz' || o.kind === 'pick')) openPick(); else if (o && o.kind === 'cour') { var s = $('[name=street]', form); if (s) setTimeout(function () { s.focus(); }, 50); } return; }
    if (t.name === 'pay') { S.pay = t.value; drawPay(totals()); drawSum(); return; }
    if (t.name === 'agree' && t.checked) { $('#coAgrErr').hidden = true; t.closest('.co__ck').classList.remove('is-err'); }
  });
  form.addEventListener('input', function (e) {
    var t = e.target, f = t.closest('.fld');
    if (t.name === 'phone') phoneMask(t);
    if (t.name === 'inn') inn(t);
    if (t.name === 'street') { sug(t); }
    if (t.name === 'street' || t.name === 'flat' || t.name === 'cnote') { S.addr = S.addr || {}; S.addr[t.name] = t.value; }
    if (t.name === 'comment') $('#coCmtN').textContent = t.value.length;
    if (f && f.classList.contains('is-err')) clearErr(f);
  });
  form.addEventListener('focusout', function (e) { if (e.target.name === 'street') setTimeout(function () { var b = $('.co__sug', form); if (b) b.hidden = true; }, 150); });
  form.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-pick]'))) { e.preventDefault(); openPick(); return; }
    if ((b = e.target.closest('[data-sug]'))) { e.preventDefault(); var s = $('[name=street]', form); s.value = b.dataset.sug; S.addr = S.addr || {}; S.addr.street = s.value; b.parentNode.hidden = true; clearErr(s.closest('.fld')); var fl = $('[name=flat]', form); if (fl) fl.focus(); return; }
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-pdf]')) toast('Счёт скачивается — он также отправлен на e-mail'); });
  $('#coCmtBtn').addEventListener('click', function () { var c = $('#coCmt'); c.hidden = false; this.hidden = true; $('textarea', c).focus(); });

  /* закрытие окна пунктов (общий [data-close] из main.js тоже работает) */
  pickM.addEventListener('click', function (e) { if (e.target === pickM) { pickM.classList.remove('is-open'); document.documentElement.classList.remove('mdl-lock'); } });

  /* ---------- старт ---------- */
  $('#coCity').textContent = S.city.n;
  if (!items.length) {
    form.hidden = true;
    $('#coOk').hidden = false;
    $('#coOk').innerHTML = '<div class="co-ok__empty"><i class="co-ok__ic co-ok__ic--soft">' + ico('cart') + '</i><h2>Оформлять пока нечего</h2><p>В корзине нет товаров в' + NB + 'наличии. Добавьте товары или' + NB + 'вернитесь в' + NB + 'корзину, чтобы отметить нужные.</p><div class="co-ok__btns"><a class="btn btn--acc" href="catalog.html">Перейти в' + NB + 'каталог ' + ico('arr') + '</a><a class="btn btn--soft" href="cart.html">Вернуться в' + NB + 'корзину</a></div></div>';
    return;
  }
  drawAll();
})();
