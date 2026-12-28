/* Личный кабинет (ТЗ 2.5.13): обзор, заказы и детальная страница заказа, бонусы, избранное и подписки, профиль, компании.
   Одна страница, разделы по адресу: #orders, #order/{номер}, #bonus, #subs, #profile, #companies.
   Десктоп: меню слева, раздел справа. Планшет и мобильный: табы разделов сверху (липкие, как якорное меню карточки товара).
   Данные демонстрационные; на сайте их отдаёт модуль «Интернет-магазин» Битрикса. */
(function () {
  'use strict';
  var main = document.getElementById('lkMain'); if (!main) return;
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n, c) { return '<svg class="ico' + (c ? ' ' + c : '') + '"><use href="#i-' + n + '"/></svg>'; };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; };
  var num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB); };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  var goods = function (n) { return n + NB + plural(n, 'товар', 'товара', 'товаров'); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var toast = function (m) { var t = $('#toast'); if (!t) return; $('span', t).textContent = m; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 2600); };
  try { localStorage.setItem('lrAuth', '1'); } catch (x) {}

  /* ---------- товары (как в корзине) ---------- */
  var IMG = { U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp', T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/quiz-radio.webp', A: 'assets/img/cats/mobile.webp' };
  var BY = {};
  (window.LR_R || []).concat(window.LR_X || []).forEach(function (a) {
    BY[a[0]] = { id: a[0], n: a[1].replace(/ (\d) (шт|Вт)/g, ' $1' + NB + '$2'), img: IMG[a[3]], p: a[4], stock: a[18] };
  });
  [[3102, 'Аккумулятор Baofeng BL-5L увеличенный, 3800' + NB + 'мА·ч', 'kit-battery', 1290], [3104, 'Антенна усиленная для раций, 38' + NB + 'см', 'bnd-antenna', 890],
   [3105, 'Гарнитура скрытого ношения, разъём 2-pin', 'bnd-headset', 590], [3106, 'Зарядный стакан с адаптером 220' + NB + 'В', 'kit-charger', 490]]
    .forEach(function (a) { BY[a[0]] = { id: a[0], n: a[1], img: 'assets/img/' + a[2] + '.png', p: a[3], stock: 'in' }; });

  /* ---------- статусы заказа ---------- */
  var ST = {
    'new': ['Новый', 'acc'], wait: ['Ожидает оплаты', 'warn'], pack: ['Сборка', 'acc'], sent: ['Отправлен', 'acc'],
    ready: ['Готов к выдаче', 'ok'], ext: ['Хранение продлено', 'warn'], got: ['Получен', 'mute'], cancel: ['Отменён', 'hot']
  };
  /* путь заказа по способу получения; «Хранение продлено» показывается, только если заказ его прошёл */
  var FLOW = { pvz: ['new', 'wait', 'pack', 'sent', 'ready', 'got'], pick: ['new', 'wait', 'pack', 'ready', 'got'], cour: ['new', 'wait', 'pack', 'sent', 'got'] };
  var STEP_N = { 'new': 'Новый', wait: 'Ожидает оплаты', pack: 'Сборка', sent: 'Отправлен', ready: 'Готов к выдаче', ext: 'Хранение продлено', got: 'Получен', cancel: 'Отменён' };
  var ACTIVE = ['new', 'wait', 'pack', 'sent', 'ready', 'ext'];

  /* ---------- демо-данные покупателя ---------- */
  var ME = { first: 'Алексей', last: 'Смирнов', email: 'alexey@example.ru', phone: '+7 (928) 111-22-33', bd: '1988-03-14', city: 'Ростов-на-Дону', pass: false };
  var ORD = [
    { no: 10482, d: '27 декабря 2026', st: 'sent', pay: 'paid', payM: 'Картой онлайн через Ozon' + NB + 'Pay', kind: 'pvz', dlvN: 'СДЭК — пункт выдачи', ic: 'truck',
      addr: 'Ростов-на-Дону, пр.' + NB + 'Будённовский, 49 — пункт выдачи СДЭК', eta: 'Ожидается 30 декабря',
      track: '10482934571', trackS: 'СДЭК', trackU: 'https://www.cdek.ru/ru/tracking',
      items: [[2025, 1], [2772, 2], [9103, 1]], disc: 1600, bon: 0, ship: 290,
      log: [['new', '27 дек, 14:05'], ['wait', '27 дек, 14:05'], ['pack', '27 дек, 16:40'], ['sent', '28 дек, 10:15']] },
    { no: 10477, d: '26 декабря 2026', st: 'wait', pay: 'unpaid', payM: 'СБП через Ozon' + NB + 'Pay', kind: 'pvz', dlvN: 'Ozon — пункт выдачи', ic: 'truck',
      addr: 'Ростов-на-Дону, ул.' + NB + 'Малиновского, 3 — пункт выдачи Ozon', payTill: 'Оплатите до 29 декабря, 21:12, иначе заказ отменится автоматически',
      items: [[155, 2]], disc: 0, bon: 0, ship: 0,
      log: [['new', '26 дек, 21:12'], ['wait', '26 дек, 21:12']] },
    { no: 10455, d: '22 декабря 2026', st: 'ready', pay: 'paid', payM: 'По счёту, ООО «СтройСвязь»', ur: true, kind: 'pick', dlvN: 'Самовывоз из магазина', ic: 'store',
      addr: 'Ростов-на-Дону, ул.' + NB + 'Республиканская, 1/8 · Пн–Пт 9:00–17:00', keep: 'Хранится до 3 января 2027', code: '4821',
      items: [[3102, 2], [3106, 1]], disc: 0, bon: 0, ship: 0,
      log: [['new', '22 дек, 11:30'], ['wait', '22 дек, 11:30'], ['pack', '24 дек, 9:20'], ['ready', '24 дек, 15:10']] },
    { no: 10391, d: '2 декабря 2026', st: 'got', pay: 'paid', payM: 'Картой онлайн через Ozon' + NB + 'Pay', kind: 'pvz', dlvN: 'Ozon — пункт выдачи', ic: 'truck',
      addr: 'Ростов-на-Дону, ул.' + NB + 'Малиновского, 3 — пункт выдачи Ozon', track: '0137529840-0001', trackS: 'Ozon', trackU: 'https://www.ozon.ru/my/orderlist',
      items: [[257, 2], [3104, 2]], disc: 0, bon: 300, ship: 0,
      log: [['new', '2 дек, 18:44'], ['wait', '2 дек, 18:44'], ['pack', '3 дек, 10:05'], ['sent', '3 дек, 17:30'], ['ready', '5 дек, 12:10'], ['got', '6 дек, 19:02']] },
    { no: 10302, d: '14 ноября 2026', st: 'got', pay: 'paid', payM: 'СБП через Ozon' + NB + 'Pay', src: 'Купить в' + NB + '1' + NB + 'клик', kind: 'cour', dlvN: 'СДЭК — курьер', ic: 'truck',
      addr: 'Ростов-на-Дону, ул.' + NB + 'Большая Садовая, 102, кв.' + NB + '15', track: '10302558120', trackS: 'СДЭК', trackU: 'https://www.cdek.ru/ru/tracking',
      items: [[1912, 1]], disc: 0, bon: 0, ship: 450,
      log: [['new', '14 ноя, 12:02'], ['wait', '14 ноя, 12:20'], ['pack', '14 ноя, 15:40'], ['sent', '15 ноя, 11:00'], ['got', '18 ноя, 14:25']] },
    { no: 10288, d: '9 ноября 2026', st: 'cancel', pay: 'refund', payM: 'Картой онлайн через Ozon' + NB + 'Pay', kind: 'pvz', dlvN: 'СДЭК — пункт выдачи', ic: 'truck',
      addr: 'Ростов-на-Дону, пр.' + NB + 'Будённовский, 49 — пункт выдачи СДЭК', why: 'Хочу изменить заказ',
      items: [[2772, 1]], disc: 0, bon: 0, ship: 290,
      log: [['new', '9 ноя, 10:15'], ['wait', '9 ноя, 10:15'], ['cancel', '9 ноя, 10:40']] }
  ];
  ORD.forEach(function (o) { o.items = o.items.filter(function (it) { return BY[it[0]]; }); });

  function tot(o) {
    var sum = o.items.reduce(function (s, it) { return s + BY[it[0]].p * it[1]; }, 0);
    var n = o.items.reduce(function (s, it) { return s + it[1]; }, 0);
    var total = sum - o.disc - o.bon + o.ship;
    return { sum: sum, n: n, total: total, earn: Math.floor((sum - o.disc - o.bon) * 0.03) };
  }
  var findO = function (no) { return ORD.filter(function (o) { return o.no === +no; })[0]; };
  var isAct = function (o) { return ACTIVE.indexOf(o.st) > -1; };

  /* бонусы: история, баланс, уровень */
  var LEVELS = [['Базовый', 3, 0], ['Серебряный', 5, 30000], ['Золотой', 7, 80000]];
  var HIST = [
    ['6 декабря 2026', 'Начисление за заказ', 10391, tot(findO(10391)).earn],
    ['2 декабря 2026', 'Списание в заказе', 10391, -300],
    ['18 ноября 2026', 'Начисление за заказ', 10302, tot(findO(10302)).earn],
    ['20 октября 2026', 'Отзыв с фото', 0, 200],
    ['1 октября 2026', 'Приветственные бонусы', 0, 500]
  ];
  var bal = function () { return HIST.reduce(function (s, h) { return s + h[3]; }, 0); };
  var pending = function () { return ORD.filter(function (o) { return isAct(o) && o.pay === 'paid'; }).reduce(function (s, o) { return s + tot(o).earn; }, 0); };
  var spent = function () { return 21400; }; /* покупки за 12 месяцев (демо) */
  function level() {
    var sp = spent(), i = 0; LEVELS.forEach(function (l, k) { if (sp >= l[2]) i = k; });
    var nx = LEVELS[i + 1];
    return { cur: LEVELS[i], next: nx, spent: sp, left: nx ? nx[2] - sp : 0, pct: nx ? Math.min(100, Math.round((sp - LEVELS[i][2]) / (nx[2] - LEVELS[i][2]) * 100)) : 100 };
  }

  var SUBS = [{ id: 2772, st: 'got' }, { id: 1912, st: 'wait' }, { id: 3105, st: 'wait' }];
  var MAIL = { news: true, price: true };
  var ADDR = [
    { city: 'Ростов-на-Дону', street: 'ул. Большая Садовая, 102', flat: 'кв. 15', ent: 'подъезд 2, этаж 4', def: true },
    { city: 'Аксай', street: 'ул. Садовая, 18', flat: '', ent: '', def: false }
  ];
  var COS = [{ n: 'ООО «СтройСвязь»', inn: '6164123456', kpp: '616401001', ogrn: '1186196012345', addr: '344002, г.' + NB + 'Ростов-на-Дону, ул.' + NB + 'Станиславского, 48, офис' + NB + '12', bank: 'ПАО Сбербанк, БИК' + NB + '046015602, <span class="pa-nw">р/с' + NB + '40702810452090012345</span>', person: 'Алексей Смирнов' }];

  var favIds = function () {
    var f = window.lrFav && window.lrFav.get ? window.lrFav.get() : [];
    if (!Array.isArray(f)) f = Object.keys(f || {});
    return f.map(Number).filter(function (id) { return BY[id]; });
  };

  /* ---------- общие кусочки ---------- */
  var pill = function (st) { var s = ST[st]; return '<span class="pa-st pa-st--' + s[1] + '">' + s[0] + '</span>'; };
  var payPill = function (o) {
    return o.pay === 'paid' ? '<small class="pa-pay is-ok">' + ico('check') + 'Оплачен</small>'
      : o.pay === 'unpaid' ? '<small class="pa-pay is-warn">' + ico('clock') + 'Не' + NB + 'оплачен</small>'
      : o.pay === 'refund' ? '<small class="pa-pay">' + ico('arl') + 'Деньги возвращены</small>' : '<small class="pa-pay">Не' + NB + 'оплачивался</small>';
  };
  function thumbs(o, max) {
    max = max || 4;
    var list = [];
    o.items.forEach(function (it) { list.push(BY[it[0]]); });
    var h = list.slice(0, max).map(function (p) { return '<img src="' + p.img + '" alt="" width="56" height="56" loading="lazy">'; }).join('');
    if (list.length > max) h += '<i>+' + (list.length - max) + '</i>';
    return '<span class="pa-th">' + h + '</span>';
  }
  var head = function (t, s, back) {
    return (back ? '<a class="pa-back' + (back[2] ? ' pa-back--all' : '') + '" href="' + back[0] + '">' + ico('arl') + back[1] + '</a>' : '') +
      '<header class="pa-h"><h1 class="pa-h__t">' + t + '</h1>' + (s ? '<p class="pa-h__s">' + s + '</p>' : '') + '</header>';
  };
  var BACK = ['#', 'Личный кабинет'];
  function copyBtn(v) { return '<button type="button" class="pa-copy" data-copy="' + esc(v) + '" aria-label="Скопировать трек-номер">' + ico('doc') + 'Скопировать</button>'; }

  /* мини-шкала статуса для карточки на обзоре */
  function mini(o) {
    var fl = FLOW[o.kind], st = o.st === 'ext' ? 'ready' : o.st, cur = fl.indexOf(st);
    /* иконки шагов — видны в мобильной версии шкалы */
    var IC = { 'new': 'doc', wait: 'wallet', pack: 'box', sent: 'truck', ready: o.kind === 'pick' ? 'store' : 'pin', ext: 'clock', got: 'check' };
    return '<ol class="pa-mini">' + fl.map(function (k, i) {
      return '<li class="' + (i < cur ? 'is-done' : i === cur ? 'is-cur' : '') + '" title="' + STEP_N[k] + '"><i></i><em class="pa-mini__ic">' + ico(IC[k]) + '</em><span>' + STEP_N[k] + '</span></li>';
    }).join('') + '</ol>' +
      '<p class="pa-mini__c"><span><b>' + STEP_N[o.st] + '</b> · шаг ' + (cur + 1) + ' из' + NB + fl.length + '</span>' +
      (fl[cur + 1] ? '<span>Далее: ' + STEP_N[fl[cur + 1]] + '</span>' : '') + '</p>';
  }

  /* ---------- разделы ---------- */
  var V = {};

  V.home = function () {
    var act = ORD.filter(isAct), o = act[0], lv = level(), fav = favIds(), got = SUBS.filter(function (s) { return s.st === 'got'; }).length;
    var h = head('Здравствуйте, ' + ME.first + '!', 'Заказы, бонусы и&nbsp;подписки&nbsp;— в&nbsp;одном месте.');
    if (o) {
      var t = tot(o);
      h += '<article class="pa-c pa-ao">' +
        '<div class="pa-ao__h"><span><small>Последний активный заказ</small><b>№' + NB + o.no + ' от' + NB + o.d.replace(' 2026', '') + '</b></span>' + pill(o.st) + '</div>' +
        mini(o) +
        '<div class="pa-ao__r">' + thumbs(o, 3) +
          '<span class="pa-ao__i"><b>' + rub(t.total) + ' · ' + goods(t.n) + '</b><span class="pa-ao__l"><span>' + o.dlvN + (o.eta || o.keep ? '<i class="pa-ao__sep"> · </i><span class="pa-ao__eta">' + (o.eta || o.keep).replace(/ (\d+) /, ' $1' + NB) + '</span>' : '') + '</span>' +
          (o.track ? '<span class="pa-trk">Трек-номер <b>' + o.track + '</b><button type="button" class="pa-copy pa-copy--i" data-copy="' + o.track + '" aria-label="Скопировать трек-номер" title="Скопировать трек-номер">' + ico('doc') + '</button></span>' : '') + '</span></span></div>' +
        '<div class="pa-ao__b"><a class="btn btn--acc" href="#order/' + o.no + '">Подробнее о&nbsp;заказе</a>' +
          (o.trackU ? '<a class="btn btn--soft" href="' + o.trackU + '" target="_blank" rel="noopener">Отследить на&nbsp;сайте ' + o.trackS + '</a>' : '') + '</div>' +
      '</article>';
      if (act.length > 1) h += '<a class="pa-more" href="#orders"><span>Ещё ' + (act.length - 1) + NB + plural(act.length - 1, 'заказ', 'заказа', 'заказов') + ' в&nbsp;работе</span>' + ico('chev') + '</a>';
    } else {
      h += '<div class="pa-c pa-empty"><b>Активных заказов нет</b><p>Здесь появится статус и&nbsp;трек-номер нового заказа.</p><a class="btn btn--acc" href="categories.html">Перейти в&nbsp;каталог</a></div>';
    }
    h += '<div class="pa-tiles">' +
      '<a class="pa-c pa-tile" href="#bonus"><i class="pa-tile__ic">' + ico('coins') + '</i><small>Бонусы</small><b>' + num(bal()) + '</b>' +
        '<span>' + lv.cur[0] + ' уровень, ' + lv.cur[1] + '%' + (lv.next ? '. До&nbsp;«' + lv.next[0] + '»&nbsp;— ' + rub(lv.left) : '') + '</span>' +
        '<em class="pa-bar"><i style="width:' + lv.pct + '%"></i></em></a>' +
      '<a class="pa-c pa-tile" href="fav.html"><i class="pa-tile__ic">' + ico('heart') + '</i><small>Избранное</small><b>' + fav.length + '</b><span>' + plural(fav.length, 'товар', 'товара', 'товаров') + ' отложено</span></a>' +
      '<a class="pa-c pa-tile" href="#subs"><i class="pa-tile__ic">' + ico('clock') + '</i><small>Подписки на&nbsp;поступление</small><b>' + SUBS.length + '</b><span>' + (got ? got + NB + plural(got, 'товар поступил', 'товара поступили', 'товаров поступили') : 'Сообщим, когда появятся') + '</span></a>' +
      '</div>';
    return h;
  };

  var TAB = 'act';
  V.orders = function () {
    var L = { act: ORD.filter(isAct), all: ORD, cancel: ORD.filter(function (o) { return o.st === 'cancel'; }) };
    var list = L[TAB];
    var h = head('Мои заказы', 'Включая заказы «Купить в&nbsp;1&nbsp;клик» и&nbsp;оформленные менеджером по&nbsp;телефону.', BACK) +
      '<div class="pa-tabs" role="tablist">' + [['act', 'Текущие'], ['all', 'Все'], ['cancel', 'Отменённые']].map(function (t) {
        return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (TAB === t[0]) + '">' + t[1] + ' <b>' + L[t[0]].length + '</b></button>';
      }).join('') + '</div>';
    if (!list.length) return h + '<div class="pa-c pa-empty"><b>' + (TAB === 'cancel' ? 'Отменённых заказов нет' : 'Заказов пока нет') + '</b><p>Все заказы, оформленные на&nbsp;ваш телефон или&nbsp;e-mail, появятся здесь.</p><a class="btn btn--acc" href="categories.html">Перейти в&nbsp;каталог</a></div>';
    return h + '<div class="pa-ol">' + list.map(function (o) {
      var t = tot(o);
      var info = o.st === 'cancel' ? 'Причина: ' + o.why.toLowerCase() : o.keep && o.st === 'ready' ? o.keep : o.eta && o.st === 'sent' ? o.eta : o.track ? 'Трек-номер ' + o.track : o.payTill ? 'Оплатите до&nbsp;29&nbsp;декабря' : '';
      return '<a class="pa-c pa-o" href="#order/' + o.no + '">' +
        '<div class="pa-o__h"><span class="pa-o__no"><b>№' + NB + o.no + '</b><small>от ' + o.d + (o.src ? ' · ' + o.src : '') + '</small></span>' + pill(o.st) + '</div>' +
        '<div class="pa-o__b">' + thumbs(o) + '<span class="pa-o__s"><b>' + rub(t.total) + '</b>' + payPill(o) + '</span></div>' +
        '<div class="pa-o__f"><span>' + ico(o.ic) + o.dlvN + '</span>' + (info ? '<span class="pa-o__x">' + info + '</span>' : '') + ico('chev', 'pa-o__go') + '</div>' +
      '</a>';
    }).join('') + '</div>';
  };

  V.order = function (no) {
    var o = findO(no); if (!o) return V.orders();
    var t = tot(o), fl = FLOW[o.kind].slice();
    /* шкала: пройденные этапы с датами, дальше — ожидаемые (серым); у отменённого — только пройденные */
    var done = o.log.map(function (l) { return l[0]; });
    var steps = o.log.map(function (l, i) { return { k: l[0], d: l[1], cls: l[0] === 'cancel' ? 'is-cur is-x' : i === o.log.length - 1 ? 'is-cur' : 'is-done' }; });
    if (o.st !== 'cancel') fl.forEach(function (k) { if (done.indexOf(k) < 0 && fl.indexOf(k) > fl.indexOf(o.st)) steps.push({ k: k, d: '', cls: '' }); });
    var acts = [];
    if (o.st === 'wait' && o.pay === 'unpaid') acts.push('<button class="btn btn--acc btn--block" type="button" data-pay>' + ico('card') + 'Оплатить ' + rub(t.total) + '</button>');
    if (o.st === 'new' || o.st === 'wait') acts.push('<button class="btn btn--line btn--block" type="button" data-modal="mCancel" data-ono="' + o.no + '">Отменить заказ</button>');
    if (['pack', 'sent', 'ready', 'ext'].indexOf(o.st) > -1) acts.push(o.refused ? '<p class="pa-note">' + ico('info') + 'Заявка на&nbsp;отказ отправлена. Менеджер свяжется с&nbsp;вами и&nbsp;оформит возврат оплаты.</p>' : '<button class="btn btn--line btn--block" type="button" data-modal="mRefuse" data-ono="' + o.no + '">Отказаться от&nbsp;заказа</button>');
    acts.push('<button class="btn btn--soft btn--block" type="button" data-repeat="' + o.no + '">' + ico('cart') + 'Повторить заказ</button>');
    if (o.ur) acts.push('<button class="btn btn--soft btn--block" type="button" data-toast="Счёт № ' + o.no + ' скачивается (PDF)">' + ico('doc') + 'Скачать счёт</button>');
    acts.push('<button class="btn btn--soft btn--block" type="button" data-modal="mAsk" data-oq="' + o.no + '">' + ico('chat') + 'Вопрос по&nbsp;заказу</button>');

    var h = '<a class="pa-back pa-back--all" href="#orders">' + ico('arl') + 'Мои заказы</a>' +
      '<header class="pa-h pa-h--o"><h1 class="pa-h__t">Заказ №' + NB + o.no + '</h1>' + pill(o.st) + '<p class="pa-h__s">от ' + o.d + (o.src ? ' · ' + o.src : '') + '</p></header>' +
      '<div class="pa-od">' +
      '<div class="pa-od__m">' +
        '<section class="pa-c"><h2 class="pa-c__h">Статус заказа</h2>' +
          (o.payTill && o.pay === 'unpaid' ? '<p class="pa-alert">' + ico('clock') + o.payTill + '</p>' : '') +
          (o.st === 'cancel' ? '<p class="pa-alert pa-alert--mute">' + ico('info') + 'Заказ отменён. Причина: «' + o.why + '». ' + (o.pay === 'refund' ? 'Деньги вернулись на&nbsp;карту.' : '') + '</p>' : '') +
          '<ol class="pa-tl" style="--n:' + steps.length + '">' + steps.map(function (s) { return '<li class="' + s.cls + '"><i></i><b>' + STEP_N[s.k] + '</b><small>' + (s.d || (s.k === 'got' && o.eta ? o.eta.replace('Ожидается ', '') : '&nbsp;')) + '</small></li>'; }).join('') + '</ol>' +
          (o.track && o.st !== 'cancel' ? '<div class="pa-trbox"><span><small>Трек-номер ' + o.trackS + '</small><b>' + o.track + '</b></span>' + copyBtn(o.track) +
            '<a class="btn btn--soft btn--sm" href="' + o.trackU + '" target="_blank" rel="noopener">Отследить на&nbsp;сайте ' + o.trackS + '</a></div>' : '') +
          (o.st === 'ready' && o.code ? '<div class="pa-trbox pa-trbox--ok"><span><small>Код получения</small><b>' + o.code + '</b></span><span class="pa-trbox__t">' + o.keep + '. Назовите код или&nbsp;номер заказа на&nbsp;кассе.</span></div>' : '') +
        '</section>' +
        '<section class="pa-c"><h2 class="pa-c__h">Состав заказа <small>' + goods(t.n) + '</small></h2><ul class="pa-it">' + o.items.map(function (it) {
          var p = BY[it[0]];
          return '<li><a class="pa-it__img" href="product.html"><img src="' + p.img + '" alt="" width="64" height="64" loading="lazy"></a>' +
            '<span class="pa-it__t"><a href="product.html">' + p.n + '</a><small>' + it[1] + NB + 'шт × ' + rub(p.p) + '</small></span>' +
            '<b class="pa-it__s">' + rub(p.p * it[1]) + '</b>' +
            (o.st === 'got' ? '<button class="btn btn--soft btn--sm pa-it__r" type="button" data-modal="mReview" data-rid="' + p.id + '">' + ico('star') + 'Оценить</button>' : '') + '</li>';
        }).join('') + '</ul></section>' +
        '<div class="pa-od__2">' +
          '<section class="pa-c"><h2 class="pa-c__h">Доставка и&nbsp;получатель</h2><dl class="pa-dl">' +
            '<dt>Способ</dt><dd>' + o.dlvN + '</dd><dt>' + (o.kind === 'cour' ? 'Адрес' : 'Пункт') + '</dt><dd>' + o.addr + '</dd>' +
            (o.keep ? '<dt>Хранение</dt><dd>' + o.keep.replace('Хранится ', '') + '</dd>' : '') +
            '<dt>Получатель</dt><dd>' + ME.first + ' ' + ME.last + ', ' + '<span class="pa-nw">' + ME.phone + '</span>' + '</dd></dl></section>' +
          '<section class="pa-c"><h2 class="pa-c__h">Оплата</h2><dl class="pa-dl">' +
            '<dt>Способ</dt><dd>' + o.payM + '</dd><dt>Статус</dt><dd>' + payPill(o) + '</dd>' +
            '<dt>Чеки</dt><dd>' + (o.ur ? 'По оплате счётом чек не&nbsp;нужен, закрывающие документы&nbsp;— с&nbsp;заказом' : 'Приходят на&nbsp;' + ME.email + ' от&nbsp;Ozon' + NB + 'Pay') + '</dd></dl></section>' +
        '</div>' +
      '</div>' +
      '<aside class="pa-od__s">' +
        '<section class="pa-c pa-sum"><h2 class="pa-c__h">Итого</h2><dl>' +
          '<dt>Товары, ' + t.n + NB + 'шт</dt><dd>' + rub(t.sum) + '</dd>' +
          (o.disc ? '<dt>Скидка</dt><dd class="is-ok">−' + rub(o.disc) + '</dd>' : '') +
          (o.bon ? '<dt>Оплачено бонусами</dt><dd class="is-ok">−' + rub(o.bon) + '</dd>' : '') +
          '<dt>Доставка</dt><dd>' + (o.ship ? rub(o.ship) : 'бесплатно') + '</dd></dl>' +
          '<div class="pa-sum__t"><span>Итого</span><b>' + rub(t.total) + '</b></div>' +
          (o.st === 'cancel' ? '' : '<p class="pa-sum__b">' + ico('star') + (o.st === 'got' ? 'Начислено ' : 'Начислим после получения ') + '+' + num(t.earn) + NB + plural(t.earn, 'бонус', 'бонуса', 'бонусов') + '</p>') +
        '</section>' +
        '<div class="pa-acts">' + acts.join('') + '</div>' +
      '</aside></div>';
    return h;
  };

  V.bonus = function () {
    var lv = level(), pd = pending();
    var h = head('Бонусы', '1&nbsp;бонус&nbsp;= 1&nbsp;₽ скидки при оформлении заказа.', BACK) +
      '<div class="pa-bn">' +
        '<section class="pa-c pa-bal"><small>Баланс</small><p class="pa-bal__v"><b>' + num(bal()) + '</b><span>' + plural(bal(), 'бонус', 'бонуса', 'бонусов') + '</span></p>' +
          '<ul><li>' + ico('clock') + '<span><b>+' + num(pd) + '</b> ожидают начисления&nbsp;—<br>придут после получения заказов</span></li>' +
          '<li>' + ico('info') + '<span><b>300</b> сгорят 31&nbsp;января 2027</span></li></ul></section>' +
        '<section class="pa-c pa-lvl"><h2 class="pa-c__h">' + lv.cur[0] + ' уровень <span class="pa-st pa-st--acc">' + lv.cur[1] + '% бонусами</span></h2>' +
          (lv.next ? '<p>До&nbsp;уровня «' + lv.next[0] + '» (' + lv.next[1] + '%)&nbsp;— <b>' + rub(lv.left) + '</b> покупок</p><em class="pa-bar"><i style="width:' + lv.pct + '%"></i></em><p class="pa-lvl__s">Покупки за&nbsp;12&nbsp;месяцев: ' + rub(lv.spent) + '</p>' : '<p>У&nbsp;вас максимальный уровень</p>') +
          '<ol class="pa-lv">' + LEVELS.map(function (l) { return '<li' + (l === lv.cur ? ' class="is-on"' : '') + '><b>' + l[0] + '</b><span>' + l[1] + '%</span><small>' + (l[2] ? 'от&nbsp;' + rub(l[2]) : 'с&nbsp;первой покупки') + '</small></li>'; }).join('') + '</ol>' +
          '<a class="pa-link" href="#">Правила программы' + ico('chev') + '</a></section>' +
      '</div>' +
      '<section class="pa-c"><h2 class="pa-c__h">История операций</h2><ul class="pa-hist">' + HIST.map(function (r) {
        return '<li><span class="pa-hist__d">' + r[0] + '</span><span class="pa-hist__o">' + r[1] + (r[2] ? ' <a href="#order/' + r[2] + '">№' + NB + r[2] + '</a>' : '') + '</span><b class="' + (r[3] > 0 ? 'is-ok' : 'is-minus') + '">' + (r[3] > 0 ? '+' : '−') + num(Math.abs(r[3])) + '</b></li>';
      }).join('') + '</ul></section>';
    return h;
  };

  V.subs = function () {
    var fav = favIds();
    var h = head('Избранное и&nbsp;подписки', '', BACK) +
      '<section class="pa-c"><div class="pa-c__hr"><h2 class="pa-c__h">Избранное <small>' + goods(fav.length) + '</small></h2><a class="link" href="fav.html"><span>Открыть<span class="pa-lnk-x"> избранное</span></span><svg class="ico"><use href="#i-arr"/></svg></a></div>' +
        (fav.length ? '<div class="pa-favs">' + fav.slice(0, 6).map(function (id) { var p = BY[id]; return '<a href="product.html" title="' + esc(p.n.replace(/\u00a0/g, ' ')) + '"><img src="' + p.img + '" alt="" width="80" height="80" loading="lazy"><b>' + rub(p.p) + '</b></a>'; }).join('') + '</div>'
          : '<p class="pa-muted">Нажмите на&nbsp;сердечко в&nbsp;карточке товара&nbsp;— он появится здесь.</p>') + '</section>' +
      '<section class="pa-c"><h2 class="pa-c__h">Подписки на&nbsp;поступление <small>' + SUBS.length + '</small></h2>' +
        (SUBS.length ? '<ul class="pa-subs">' + SUBS.map(function (s) {
          var p = BY[s.id]; if (!p) return '';
          return '<li data-sub="' + s.id + '"><a class="pa-it__img" href="product.html"><img src="' + p.img + '" alt="" width="64" height="64" loading="lazy"></a>' +
            '<span class="pa-it__t"><a href="product.html">' + p.n + '</a>' + (s.st === 'got' ? '<span class="pa-st pa-st--ok">' + ico('check') + 'Поступил</span>' : '<span class="pa-st pa-st--mute">' + ico('clock') + 'Ожидается</span>') + '</span>' +
            '<span class="pa-subs__a"><b>' + rub(p.p) + '</b>' + (s.st === 'got' ? '<button class="btn btn--acc btn--sm" type="button" data-sub-cart="' + s.id + '">' + ico('cart') + 'В корзину</button>' : '') +
            '<button class="pa-unsub" type="button" data-unsub="' + s.id + '">Отписаться</button></span></li>';
        }).join('') + '</ul>' : '<p class="pa-muted">Подпишитесь на&nbsp;товар, которого нет в&nbsp;наличии,&nbsp;— сообщим о&nbsp;поступлении.</p>') + '</section>' +
      '<section class="pa-c"><h2 class="pa-c__h">Рассылки</h2>' +
        sw('news', 'Акции и&nbsp;новости', 'Письмо на&nbsp;e-mail не&nbsp;чаще раза в&nbsp;неделю') +
        sw('price', 'Снижение цен в&nbsp;избранном', 'Сообщим, когда товар из&nbsp;избранного подешевеет') + '</section>';
    return h;
  };
  function sw(k, t, s) {
    return '<label class="pa-sw"><span><b>' + t + '</b><small>' + s + '</small></span><input type="checkbox" data-mail="' + k + '"' + (MAIL[k] ? ' checked' : '') + '><i aria-hidden="true"></i></label>';
  }

  var CITY = ['Ростов-на-Дону', 'Аксай', 'Батайск', 'Краснодар', 'Москва', 'Санкт-Петербург', 'Волгоград', 'Ставрополь', 'Воронеж'];

  /* ---------- свои выпадающий список и календарь (вместо системных select и input[type=date]) ----------
     Значение лежит в скрытом input с name, поэтому форма читает его как раньше: f.city.value, f.bd.value. */
  var MN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var MS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var isoOf = function (y, m, d) { return y + '-' + pad2(m + 1) + '-' + pad2(d); };
  var isoRu = function (s) { var p = (s || '').split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : ''; };
  var CAL_IC = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  function selHtml(name, opts, val) {
    return '<div class="pa-sel"><input type="hidden" name="' + name + '" value="' + esc(val) + '">' +
      '<button type="button" class="pa-sel__btn" aria-haspopup="listbox" aria-expanded="false"><b>' + esc(val) + '</b>' + ico('chev') + '</button>' +
      '<ul class="pa-sel__l" role="listbox">' + opts.map(function (o) {
        return '<li role="option" tabindex="-1" data-v="' + esc(o) + '" aria-selected="' + (o === val) + '"' + (o === val ? ' class="is-on"' : '') + '>' + esc(o) + ico('check') + '</li>';
      }).join('') + '</ul></div>';
  }
  function dateHtml(name, iso) {
    return '<div class="pa-dt"><input type="hidden" name="' + name + '" value="' + (iso || '') + '">' +
      '<input type="text" class="pa-dt__in" inputmode="numeric" placeholder="ДД.ММ.ГГГГ" maxlength="10" autocomplete="bday" value="' + isoRu(iso) + '">' +
      '<button type="button" class="pa-dt__btn" aria-label="Открыть календарь" aria-expanded="false">' + CAL_IC + '</button>' +
      '<div class="pa-cal" role="dialog" aria-label="Выбор даты"></div></div>';
  }
  function pkClose(except) {
    $$('.pa-sel.is-open, .pa-dt.is-open').forEach(function (w) {
      if (w === except) return;
      w.classList.remove('is-open');
      var b = $('.pa-sel__btn, .pa-dt__btn', w); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  function selOpen(w, on) {
    pkClose(w); w.classList.toggle('is-open', on); $('.pa-sel__btn', w).setAttribute('aria-expanded', on);
    if (on) { var a = $('li.is-on', w) || $('li', w); a.focus({ preventScroll: true }); a.parentNode.scrollTop = a.offsetTop - 60; }
  }
  function selPick(li) {
    var w = li.closest('.pa-sel'), v = li.dataset.v;
    $('input', w).value = v; $('.pa-sel__btn b', w).textContent = v;
    $$('li', w).forEach(function (x) { var on = x === li; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
    selOpen(w, false); $('.pa-sel__btn', w).focus();
  }
  function calOpen(w, on) {
    pkClose(w);
    if (on) {
      var v = $('input[type="hidden"]', w).value.split('-');
      w._st = v.length === 3 ? { v: 'd', y: +v[0], m: +v[1] - 1 } : { v: 'y', y: new Date().getFullYear() - 30, m: 0 };
      calDraw(w);
    }
    w.classList.toggle('is-open', on); $('.pa-dt__btn', w).setAttribute('aria-expanded', on);
  }
  function calDraw(w) {
    var st = w._st, sel = $('input[type="hidden"]', w).value, now = new Date(), tIso = isoOf(now.getFullYear(), now.getMonth(), now.getDate());
    var y0 = st.y - ((st.y % 12) + 12) % 12, h, t;
    t = st.v === 'd' ? MN[st.m] + ' ' + st.y : st.v === 'm' ? String(st.y) : y0 + '–' + (y0 + 11);
    h = '<div class="pa-cal__h"><button type="button" class="pa-cal__nav pa-cal__nav--p" data-cal="prev" aria-label="Назад">' + ico('chev') + '</button>' +
      '<button type="button" class="pa-cal__t" data-cal="up"' + (st.v === 'y' ? ' disabled' : '') + '>' + t + (st.v === 'y' ? '' : ico('chev')) + '</button>' +
      '<button type="button" class="pa-cal__nav pa-cal__nav--n" data-cal="next" aria-label="Вперёд">' + ico('chev') + '</button></div>';
    if (st.v === 'd') {
      var off = (new Date(st.y, st.m, 1).getDay() + 6) % 7;
      h += '<div class="pa-cal__w">' + ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(function (d) { return '<i>' + d + '</i>'; }).join('') + '</div><div class="pa-cal__g">';
      for (var i = 0; i < 42; i++) {
        var d = new Date(st.y, st.m, 1 - off + i), iso = isoOf(d.getFullYear(), d.getMonth(), d.getDate());
        h += '<button type="button" data-d="' + iso + '" class="' + (d.getMonth() !== st.m ? 'is-out ' : '') + (iso === sel ? 'is-on ' : '') + (iso === tIso ? 'is-today' : '') + '"' + (iso > tIso ? ' disabled' : '') + '>' + d.getDate() + '</button>';
      }
      h += '</div>';
    } else if (st.v === 'm') {
      h += '<div class="pa-cal__g pa-cal__g--3">' + MS.map(function (m, i) {
        var on = sel && +sel.slice(0, 4) === st.y && +sel.slice(5, 7) === i + 1, fut = isoOf(st.y, i, 1) > tIso;
        return '<button type="button" data-m="' + i + '"' + (on ? ' class="is-on"' : '') + (fut ? ' disabled' : '') + '>' + m + '</button>';
      }).join('') + '</div>';
    } else {
      var ys = []; for (var k = 0; k < 12; k++) ys.push(y0 + k);
      h += '<div class="pa-cal__g pa-cal__g--3">' + ys.map(function (yy) {
        return '<button type="button" data-y="' + yy + '"' + (sel && +sel.slice(0, 4) === yy ? ' class="is-on"' : '') + (yy > now.getFullYear() ? ' disabled' : '') + '>' + yy + '</button>';
      }).join('') + '</div>';
    }
    h += '<div class="pa-cal__f"><button type="button" data-cal="clear">Очистить</button><button type="button" data-cal="close">Готово</button></div>';
    $('.pa-cal', w).innerHTML = h;
  }
  function calSet(w, iso) {
    $('input[type="hidden"]', w).value = iso; $('.pa-dt__in', w).value = isoRu(iso);
    var f = $('.pa-dt__in', w).closest('.fld'); if (f) f.classList.remove('is-err');
  }
  document.addEventListener('click', function (e) {
    var t = e.target, w, b;
    if ((b = t.closest('.pa-sel__btn'))) { w = b.parentNode; selOpen(w, !w.classList.contains('is-open')); return; }
    if ((b = t.closest('.pa-sel__l li'))) { selPick(b); return; }
    if ((b = t.closest('.pa-dt__btn'))) { w = b.parentNode; calOpen(w, !w.classList.contains('is-open')); return; }
    if ((b = t.closest('.pa-cal button'))) {
      w = b.closest('.pa-dt'); var st = w._st, a = b.dataset.cal;
      if (b.dataset.d) { calSet(w, b.dataset.d); calOpen(w, false); $('.pa-dt__btn', w).focus(); return; }
      if (b.dataset.m) { st.m = +b.dataset.m; st.v = 'd'; }
      else if (b.dataset.y) { st.y = +b.dataset.y; st.v = 'm'; }
      else if (a === 'up') st.v = st.v === 'd' ? 'm' : 'y';
      else if (a === 'prev' || a === 'next') {
        var s = a === 'prev' ? -1 : 1;
        if (st.v === 'd') { st.m += s; if (st.m < 0) { st.m = 11; st.y--; } if (st.m > 11) { st.m = 0; st.y++; } }
        else st.y += st.v === 'm' ? s : s * 12;
      }
      else if (a === 'clear') { calSet(w, ''); calOpen(w, false); return; }
      else if (a === 'close') { calOpen(w, false); return; }
      calDraw(w); return;
    }
    if (t.closest('.pa-dt__in')) { w = t.closest('.pa-dt'); if (!w.classList.contains('is-open')) calOpen(w, true); return; }
    if (!t.closest('.pa-sel, .pa-dt')) pkClose();
  });
  document.addEventListener('keydown', function (e) {
    var w = e.target.closest && e.target.closest('.pa-sel, .pa-dt');
    if (!w) return;
    if (e.key === 'Escape' && w.classList.contains('is-open')) { e.preventDefault(); if (w.classList.contains('pa-sel')) { selOpen(w, false); $('.pa-sel__btn', w).focus(); } else calOpen(w, false); return; }
    if (!w.classList.contains('pa-sel')) return;
    var items = $$('li', w), i = items.indexOf(document.activeElement);
    if (e.target.classList.contains('pa-sel__btn') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); selOpen(w, true); return; }
    if (i < 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selPick(items[i]); }
    else if (e.key === 'Tab') selOpen(w, false);
  });
  /* ручной ввод даты: маска ДД.ММ.ГГГГ, полная корректная дата сразу попадает в календарь */
  document.addEventListener('input', function (e) {
    var inp = e.target; if (!inp.classList || !inp.classList.contains('pa-dt__in')) return;
    var w = inp.closest('.pa-dt'), d = inp.value.replace(/\D/g, '').slice(0, 8), v = d;
    if (d.length > 4) v = d.slice(0, 2) + '.' + d.slice(2, 4) + '.' + d.slice(4); else if (d.length > 2) v = d.slice(0, 2) + '.' + d.slice(2);
    inp.value = v;
    if (!d) { $('input[type="hidden"]', w).value = ''; return; }
    if (d.length === 8) {
      var dd = +d.slice(0, 2), mm = +d.slice(2, 4) - 1, yy = +d.slice(4), dt = new Date(yy, mm, dd), now = new Date();
      if (dt.getDate() === dd && dt.getMonth() === mm && yy >= 1900 && dt <= now) {
        $('input[type="hidden"]', w).value = isoOf(yy, mm, dd);
        if (w.classList.contains('is-open')) { w._st = { v: 'd', y: yy, m: mm }; calDraw(w); }
      }
    }
  });
  document.addEventListener('focusout', function (e) {
    var inp = e.target; if (!inp.classList || !inp.classList.contains('pa-dt__in')) return;
    var w = inp.closest('.pa-dt'); inp.value = isoRu($('input[type="hidden"]', w).value);
  });
  V.profile = function () {
    var f = function (l, inp, cls) { return '<label class="fld' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span>' + inp + '<i class="fld__err"></i></label>'; };
    var h = head('Профиль', '', BACK) +
      '<form class="pa-c pa-pf" id="lkPf" novalidate><h2 class="pa-c__h">Личные данные</h2><div class="pa-g2">' +
        f('Фамилия', '<input type="text" name="last" value="' + esc(ME.last) + '" autocomplete="family-name">') +
        f('Имя', '<input type="text" name="first" value="' + esc(ME.first) + '" autocomplete="given-name" required>') +
        f('Телефон', '<input type="tel" name="phone" value="' + esc(ME.phone) + '" autocomplete="tel" inputmode="tel" required>') +
        '<div class="fld"><span>Дата рождения <em>необязательно</em></span>' + dateHtml('bd', ME.bd) + '</div>' +
        '<div class="fld"><span>Город</span>' + selHtml('city', CITY, ME.city) + '</div>' +
      '</div><p class="pa-muted pa-pf__n">' + ico('gift') + 'В&nbsp;день рождения начислим подарочные бонусы.</p>' +
      '<button class="btn btn--acc" type="submit">Сохранить изменения</button></form>' +
      '<section class="pa-c"><h2 class="pa-c__h">Вход в&nbsp;кабинет</h2>' +
        '<div class="pa-row"><span><small>E-mail</small><b>' + ME.email + '</b></span><button class="btn btn--soft btn--sm" type="button" data-mail-chg>Изменить</button></div>' +
        '<div class="pa-row pa-row--f" id="lkMailF" hidden><label class="fld"><span>Новый e-mail</span><input type="email" placeholder="name@example.ru" autocomplete="email"><i class="fld__err"></i></label><button class="btn btn--acc btn--sm" type="button" data-mail-send>Получить код</button></div>' +
        '<div class="pa-row"><span><small>Пароль</small><b>' + (ME.pass ? '••••••••' : 'Не задан, входите по&nbsp;коду на&nbsp;e-mail') + '</b></span><button class="btn btn--soft btn--sm" type="button" data-pass>' + (ME.pass ? 'Сменить' : 'Задать пароль') + '</button></div>' +
        '<div class="pa-row pa-row--f" id="lkPassF" hidden><label class="fld"><span>Новый пароль</span><input type="password" minlength="8" placeholder="Не&nbsp;меньше 8&nbsp;символов" autocomplete="new-password"><i class="fld__err"></i></label><button class="btn btn--acc btn--sm" type="button" data-pass-save>Сохранить</button></div>' +
      '</section>' +
      '<section class="pa-c"><div class="pa-c__hr"><h2 class="pa-c__h">Адреса доставки</h2><button class="btn btn--soft btn--sm" type="button" data-modal="mAddr" data-addr="-1">' + ico('plus') + 'Добавить адрес</button></div>' +
        '<ul class="pa-adr">' + ADDR.map(function (a, i) {
          return '<li class="' + (a.def ? 'is-def' : '') + '">' + (a.def ? '<span class="pa-adr__tag"><em class="pa-st pa-st--ok">' + ico('check') + 'Основной</em></span>' : '') + ico('pin') + '<span class="pa-adr__t"><b>' + a.city + ', ' + a.street + (a.flat ? ', ' + a.flat : '') + '</b>' + (a.ent ? '<small>' + a.ent + '</small>' : '') + '</span>' +
            '<span class="pa-adr__a">' + (a.def ? '' : '<button type="button" data-adef="' + i + '">Сделать основным</button>') + '<button type="button" data-modal="mAddr" data-addr="' + i + '">Изменить</button><button type="button" data-adel="' + i + '">Удалить</button></span></li>';
        }).join('') + '</ul><p class="pa-muted">Адрес последнего заказа сохраняется автоматически.</p></section>' +
      '<button class="pa-del" type="button" data-modal="mDel">' + ico('trash') + '<span>Удалить аккаунт</span></button>';
    return h;
  };

  V.companies = function () {
    var h = head('Компании', 'Профили плательщика для&nbsp;заказов на&nbsp;юрлицо или&nbsp;ИП: реквизиты подставятся в&nbsp;оформление и&nbsp;счёт.', BACK) +
      '<div class="pa-cos">' + COS.map(function (c, i) {
        return '<section class="pa-c pa-co"><div class="pa-co__h"><i class="pa-tile__ic">' + ico('bld') + '</i><span><b>' + c.n + '</b><small>ИНН ' + c.inn + (c.kpp ? ' · КПП ' + c.kpp : '') + '</small></span>' +
          '<button class="pa-unsub" type="button" data-codel="' + i + '">Удалить</button></div><dl class="pa-dl">' +
          '<dt>Юридический адрес</dt><dd>' + c.addr + '</dd>' + (c.ogrn ? '<dt>' + (c.kpp ? 'ОГРН' : 'ОГРНИП') + '</dt><dd>' + c.ogrn + '</dd>' : '') +
          (c.bank ? '<dt>Банк</dt><dd>' + c.bank + '</dd>' : '') + '<dt>Контактное лицо</dt><dd>' + (c.person || '—') + '</dd></dl></section>';
      }).join('') +
      '<button class="pa-c pa-addco" type="button" data-modal="mCo"><i>' + ico('plus') + '</i><b>Добавить компанию</b><small>По&nbsp;ИНН, реквизиты заполним сами</small></button></div>' +
      '<p class="pa-muted pa-cos__n">' + ico('info') + 'Профиль создаётся сам при&nbsp;первом заказе на&nbsp;юрлицо. Для&nbsp;организаций доступна оплата по&nbsp;счёту.</p>';
    return h;
  };

  /* ---------- маршрутизация ---------- */
  var NAMES = { home: 'Личный кабинет', orders: 'Мои заказы', order: 'Заказ', bonus: 'Бонусы', subs: 'Избранное и подписки', profile: 'Профиль', companies: 'Компании' };
  var cur = '';
  function route() {
    var hs = location.hash.replace(/^#/, ''), p = hs.split('/'), r = p[0] || 'home', arg = p[1];
    if (!V[r]) r = 'home';
    var deep = r !== 'home';
    main.innerHTML = V[r](arg);
    document.body.classList.toggle('pa-deep', deep);
    $$('.pa-nav a, .pa-sn a').forEach(function (a) { var on = a.dataset.r === (r === 'order' ? 'orders' : r); a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var cr = '<a href="index.html">Главная</a>' + (deep ? '<a href="#">Личный кабинет</a>' : '<span>Личный кабинет</span>');
    if (r === 'order') cr += '<a href="#orders">Мои заказы</a><span>Заказ №' + NB + arg + '</span>';
    else if (deep) cr += '<span>' + NAMES[r] + '</span>';
    $('#lkCrumbs').innerHTML = cr;
    document.title = (r === 'order' ? 'Заказ № ' + arg : NAMES[r]) + ' — «Лев Радио»';
    $$('[data-pa-act]').forEach(function (e) { e.textContent = ORD.filter(isAct).length; });
    snShow();
    $('[data-pa-bal]').textContent = num(bal()) + NB + plural(bal(), 'бонус', 'бонуса', 'бонусов');
    if (cur && cur !== hs) { var y = document.getElementById('lk').getBoundingClientRect().top + pageYOffset - (document.getElementById('hdr').offsetHeight + (snL && snL.offsetParent ? snL.offsetHeight : 0) + 16); if (pageYOffset > y) scrollTo(0, Math.max(0, y)); }
    cur = hs;
  }
  /* табы разделов (планшет и мобильный): затухание краёв, активный таб — в зоне видимости */
  var snL = $('.pa-sn__l');
  function snFade() {
    if (!snL) return;
    snL.classList.toggle('is-scrolled', snL.scrollLeft > 4);
    snL.classList.toggle('is-end', snL.scrollLeft + snL.clientWidth >= snL.scrollWidth - 4);
  }
  function snShow() {
    var a = snL && $('a.is-on', snL);
    if (!a || !snL.offsetParent) return;
    var lr = snL.getBoundingClientRect(), ar = a.getBoundingClientRect();
    snL.scrollTo({ left: Math.max(0, snL.scrollLeft + (ar.left - lr.left) - (lr.width - ar.width) / 2), behavior: cur ? 'smooth' : 'auto' });
  }
  if (snL) { snL.addEventListener('scroll', snFade, { passive: true }); addEventListener('resize', function () { snFade(); snShow(); }); }
  addEventListener('hashchange', route);
  route();
  snFade();

  /* ---------- действия ---------- */
  var openNo = 0, addrI = -1;
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-tab]'))) { TAB = b.dataset.tab; route(); return; }
    if ((b = e.target.closest('[data-copy]'))) {
      var v = b.dataset.copy;
      if (navigator.clipboard) navigator.clipboard.writeText(v).catch(function () {});
      toast('Трек-номер скопирован'); return;
    }
    if ((b = e.target.closest('[data-pay]'))) {
      var o = findO(location.hash.split('/')[1]);
      b.disabled = true; b.innerHTML = '<span class="pa-spin"></span>Переходим на&nbsp;страницу оплаты…';
      setTimeout(function () { o.pay = 'paid'; o.st = 'pack'; o.payTill = ''; o.log.push(['pack', 'сегодня']); route(); toast('Заказ оплачен — передали на сборку'); }, 1400);
      return;
    }
    if ((b = e.target.closest('[data-repeat]'))) {
      var ro = findO(b.dataset.repeat), add = 0, miss = 0;
      ro.items.forEach(function (it) { if (BY[it[0]].stock === 'out') miss++; else { add += it[1]; if (window.lrCart) window.lrCart.add(it[0], it[1]); } });
      toast(add ? 'Добавили в корзину: ' + goods(add) + (miss ? '. ' + miss + ' нет в наличии' : '') : 'Этих товаров сейчас нет в наличии');
      return;
    }
    if ((b = e.target.closest('[data-ono]')) && b.dataset.modal) { openNo = +b.dataset.ono; $$('#' + b.dataset.modal + ' [data-ono]').forEach(function (s) { s.textContent = '№' + NB + openNo; }); }
    if ((b = e.target.closest('[data-oq]'))) {
      var qo = findO(b.dataset.oq), m = $('#mAsk'); if (m) {
        $('[data-t]', m).innerHTML = 'Вопрос по&nbsp;заказу №' + NB + qo.no;
        $('[data-s]', m).innerHTML = 'Менеджер ответит в&nbsp;рабочее время: Пн–Пт 9:00–17:00.';
        var pb = $('[data-prod]', m); if (pb) { pb.hidden = false; pb.innerHTML = '<img src="' + BY[qo.items[0][0]].img + '" alt=""><span><b>Заказ №' + NB + qo.no + ' от ' + qo.d + '</b>' + rub(tot(qo).total) + ' · ' + ST[qo.st][0] + '</span>'; }
      }
    }
    if ((b = e.target.closest('[data-rid]'))) {
      var rp = BY[b.dataset.rid], rm = $('#mReview'); if (rm && rp) { $('h3', rm).innerHTML = 'Отзыв о&nbsp;товаре'; var rb = $('[data-prod]', rm); if (rb) { rb.hidden = false; rb.innerHTML = '<img src="' + rp.img + '" alt=""><span><b>' + rp.n + '</b>' + rub(rp.p) + '</span>'; } }
    }
    if ((b = e.target.closest('[data-unsub]'))) {
      var id = +b.dataset.unsub; SUBS = SUBS.filter(function (s) { return s.id !== id; }); route(); toast('Подписка отменена'); return;
    }
    if ((b = e.target.closest('[data-sub-cart]'))) { if (window.lrCart) window.lrCart.add(+b.dataset.subCart, 1); toast('Товар добавлен в корзину'); return; }
    if ((b = e.target.closest('[data-adef]'))) { ADDR.forEach(function (a, i) { a.def = i === +b.dataset.adef; }); route(); toast('Основной адрес изменён'); return; }
    if ((b = e.target.closest('[data-adel]'))) {
      var wasDef = ADDR[+b.dataset.adel].def; ADDR.splice(+b.dataset.adel, 1); if (wasDef && ADDR[0]) ADDR[0].def = true; route(); toast('Адрес удалён'); return;
    }
    if ((b = e.target.closest('[data-addr]'))) {
      addrI = +b.dataset.addr; var F = $('#lkAddrF'), a = ADDR[addrI] || { city: ME.city, street: '', flat: '', ent: '', def: !ADDR.length };
      $('#mAddrT').textContent = addrI < 0 ? 'Новый адрес' : 'Изменить адрес';
      F.city.value = a.city; F.street.value = a.street; F.flat.value = a.flat; F.ent.value = a.ent; F.def.checked = a.def;
      $$('.fld.is-err', F).forEach(function (x) { x.classList.remove('is-err'); });
    }
    if ((b = e.target.closest('[data-codel]'))) { COS.splice(+b.dataset.codel, 1); route(); toast('Компания удалена'); return; }
    if (e.target.closest('[data-modal="mCo"]')) { var CF = $('#lkCoF'); CF.reset(); $('#lkCoFill').hidden = true; $('#lkCoFill').innerHTML = ''; CF._co = null; }
    if (e.target.closest('[data-mail-chg]')) { var mf = $('#lkMailF'); mf.hidden = !mf.hidden; if (!mf.hidden) $('input', mf).focus(); return; }
    if ((b = e.target.closest('[data-mail-send]'))) {
      var mi = $('#lkMailF input'), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mi.value.trim());
      fErr(mi, ok ? '' : 'Проверьте e-mail'); if (ok) { toast('Код отправлен на ' + mi.value.trim()); $('#lkMailF').hidden = true; mi.value = ''; }
      return;
    }
    if (e.target.closest('[data-pass]')) { var pf = $('#lkPassF'); pf.hidden = !pf.hidden; if (!pf.hidden) $('input', pf).focus(); return; }
    if (e.target.closest('[data-pass-save]')) {
      var pi = $('#lkPassF input'), pok = pi.value.length >= 8;
      fErr(pi, pok ? '' : 'Не меньше 8 символов'); if (pok) { ME.pass = true; route(); toast('Пароль сохранён'); }
      return;
    }
    if (e.target.closest('[data-logout]')) {
      try { localStorage.removeItem('lrAuth'); } catch (x) {}
      toast('Вы вышли из кабинета'); setTimeout(function () { location.href = 'index.html'; }, 900); return;
    }
  });
  function fErr(inp, msg) {
    var f = inp.closest('.fld'); if (!f) return;
    f.classList.toggle('is-err', !!msg); var er = $('.fld__err', f); if (er) er.textContent = msg;
  }
  document.addEventListener('change', function (e) {
    var k = e.target.dataset && e.target.dataset.mail; if (!k) return;
    MAIL[k] = e.target.checked; toast(e.target.checked ? 'Подписка включена' : 'Подписка выключена');
  });

  /* отмена / отказ: forms.js показывает «готово», здесь меняем заказ */
  document.addEventListener('submit', function (e) {
    var f = e.target, k = f.dataset && f.dataset.lk; if (!k) return;
    var m = f.closest('.mdl'); if (!m || $('.mf__ok', m).hidden) return;
    var o = findO(openNo);
    if (k === 'cancel' && o) { o.st = 'cancel'; o.why = (f.querySelector('input[name="why"]:checked') || {}).value || 'Передумал'; if (o.pay === 'paid') o.pay = 'refund'; else o.pay = 'none'; o.log.push(['cancel', 'сегодня']); route(); }
    if (k === 'refuse' && o) { o.refused = true; route(); }
  });

  /* профиль: сохранить */
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.id === 'lkPf') {
      e.preventDefault();
      var okF = true;
      [f.first, f.phone].forEach(function (i) {
        var v = i.value.trim(), msg = !v ? 'Заполните это поле' : i.type === 'tel' && v.replace(/\D/g, '').length < 11 ? 'Введите номер полностью' : '';
        fErr(i, msg); if (msg) okF = false;
      });
      if (!okF) return;
      ME.first = f.first.value.trim(); ME.last = f.last.value.trim(); ME.phone = f.phone.value.trim(); ME.bd = f.bd.value; ME.city = f.city.value;
      $('.pa-me__t b').textContent = ME.first + ' ' + ME.last; $('.pa-me__av').textContent = (ME.first[0] || '') + (ME.last[0] || '');
      toast('Данные сохранены'); return;
    }
    if (f.id === 'lkAddrF') {
      e.preventDefault();
      var bad = false; [f.city, f.street].forEach(function (i) { var msg = i.value.trim() ? '' : 'Заполните это поле'; fErr(i, msg); if (msg) bad = true; });
      if (bad) return;
      var a = { city: f.city.value.trim(), street: f.street.value.trim(), flat: f.flat.value.trim(), ent: f.ent.value.trim(), def: f.def.checked || !ADDR.length };
      if (a.def) ADDR.forEach(function (x) { x.def = false; });
      if (addrI < 0) ADDR.push(a); else { if (!a.def && ADDR[addrI].def) a.def = true; ADDR[addrI] = a; }
      closeM('mAddr'); route(); toast(addrI < 0 ? 'Адрес добавлен' : 'Адрес изменён'); return;
    }
    if (f.id === 'lkCoF') {
      e.preventDefault();
      if (!f._co) { fErr(f.inn, f.inn.value ? 'ИНН — 10 цифр для организации или 12 для ИП' : 'Заполните это поле'); return; }
      f._co.person = f.person.value.trim(); COS.push(f._co); closeM('mCo'); route(); toast('Компания добавлена'); return;
    }
  });
  function closeM(id) { var x = document.querySelector('#' + id + ' [data-close]'); if (x) x.click(); }

  /* компания: автозаполнение по ИНН (демо) */
  document.addEventListener('input', function (e) {
    if (e.target.name !== 'inn' || !e.target.closest('#lkCoF')) return;
    var i = e.target, v = i.value.replace(/\D/g, '').slice(0, 12), F = i.form, box = $('#lkCoFill'); i.value = v; fErr(i, '');
    var c = v.length === 10 ? { n: 'ООО «Южный Терминал»', inn: v, kpp: v.slice(0, 4) + '01001', ogrn: '1206100023456', addr: '344019, г.' + NB + 'Ростов-на-Дону, ул.' + NB + 'Шолохова, 31', bank: '' }
      : v.length === 12 ? { n: 'ИП Смирнов Алексей Викторович', inn: v, kpp: '', ogrn: '322619600012345', addr: '346720, г.' + NB + 'Аксай, ул.' + NB + 'Садовая, 18', bank: '' } : null;
    F._co = c; box.hidden = !c;
    if (c) box.innerHTML = ico('check') + '<span><b>' + c.n + '</b><small>' + (c.kpp ? 'КПП ' + c.kpp + ' · ' : '') + c.addr + '</small></span>';
  });
})();
