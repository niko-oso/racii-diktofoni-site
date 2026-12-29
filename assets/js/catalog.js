/* Листинг раздела каталога: умный фильтр, сортировка, вид, пагинация, мини-корзина.
   Данные — модели из выгрузки заказчика (названия и цены), характеристики ориентировочные для концепта. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NB = '\u00a0';
  function rub(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; }
  function num(n) { return String(n).replace('.', ','); }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* ---------- товары ---------- */
  var IMG = {
    U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp',
    T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/quiz-radio.webp'
  };
  var PURG = { hunt: 'охоты', fish: 'рыбалки', tour: 'туризма', build: 'стройки и' + '\u00a0' + 'склада', guard: 'охраны', cafe: 'кафе и' + '\u00a0' + 'ресторанов', car: 'поездок колонной', fam: 'семьи' };
  var PUR = { hunt: 'Охота', fish: 'Рыбалка', tour: 'Туризм и походы', build: 'Стройка и склад', guard: 'Охрана', cafe: 'Кафе и рестораны', car: 'Автомобиль и колонна', fam: 'Семья и дети' };
  /* строки товаров — в products.js (общие с подбором рации) */
  var R = window.LR_R || [];
  var WAIT = '15' + NB + 'января';
  var P = R.map(function (a) {
    var f = a[14];
    return {
      id: a[0], n: a[1].replace(/ (\d) (шт|Вт)/g, ' $1' + NB + '$2'), b: a[2], img: IMG[a[3]], p: a[4], o: a[5], std: a[6], band: a[7].split(' '), pw: a[8], ip: a[9],
      bat: a[10], rc: a[11], ro: a[12], pur: a[13].split(' '), nr: f.indexOf('n') > -1, ns: f.indexOf('s') > -1, enc: f.indexOf('e') > -1, ok: f.indexOf('k') > -1,
      chg: a[15].split(''), kit: a[16], pick: a[17] ? a[17].split('') : [], stock: a[18], st: a[19] ? a[19].split(' ') : [], r: a[20], c: a[21], pop: a[22], date: a[23], vars: a[24] || null,
      gal: a[3] === 'D' && a[0] === 2025 ? [IMG.D, 'assets/img/slide-range.jpg', 'assets/img/slide-ip54.jpg', 'assets/img/slide-battery.jpg'] : null
    };
  });
  var BY = {}; P.forEach(function (p) { BY[p.id] = p; });

  /* ---------- страница бренда (body[data-brand]): только товары бренда, вместе с аксессуарами ---------- */
  var BRAND = document.body.getAttribute('data-brand') || '';
  var SEC = { radio: 'Рации', bat: 'Аккумуляторы', ant: 'Антенны', hs: 'Гарнитуры', chg: 'Зарядные устройства', cs: 'Чехлы', cab: 'Кабели программирования' };
  /* страница поиска (body[data-search]): рации и аксессуары, отбор и релевантность — window.LR_SRCH из search.js */
  var SRCH = document.body.hasAttribute('data-search') ? window.LR_SRCH : null;
  /* страница акции (body[data-promo="id id …"]): только товары-участники акции, рации и аксессуары */
  var PROMO = (document.body.getAttribute("data-promo") || "").split(" ").filter(Boolean).map(Number);
  if (!PROMO.length) PROMO = null;
  if (BRAND || SRCH || PROMO) {
    if (BRAND) P = P.filter(function (p) { return p.b === BRAND; });
    P.forEach(function (p) { p.sec = 'radio'; });
    /* id | название | раздел | фото | цена | старая | наличие | стикеры | рейтинг | отзывы | популярность | новизна | 3 параметра | характеристики | описание */
    [
      [3101, 'Аккумулятор Baofeng BL-5 для UV-5R, 1800 мА·ч', 'bat', 'kit-battery', 690, 0, 'in', 'hit', 4.8, 64, 90, 3, [['1800', 'мА·ч'], ['7,4' + NB + 'В', 'питание'], ['Li-ion', 'тип']], [['Ёмкость', '1800' + NB + 'мА·ч'], ['Напряжение', '7,4' + NB + 'В'], ['Тип', 'Li-ion'], ['Совместимость', 'UV-5R, UV-5RE, UV-5RA']], 'Штатный аккумулятор для серии UV-5R. Хватает на смену в режиме «приём — передача — ожидание».'],
      [3102, 'Аккумулятор Baofeng BL-5L увеличенный, 3800 мА·ч', 'bat', 'kit-battery', 1290, 1490, 'in', '', 4.7, 29, 80, 5, [['3800', 'мА·ч'], ['7,4' + NB + 'В', 'питание'], ['×2', 'ёмкость']], [['Ёмкость', '3800' + NB + 'мА·ч'], ['Напряжение', '7,4' + NB + 'В'], ['Тип', 'Li-ion'], ['Совместимость', 'UV-5R, UV-5RE, UV-5RA']], 'Увеличенный аккумулятор: рация работает вдвое дольше штатного. Для охоты и долгих выездов.'],
      [3103, 'Антенна Baofeng штатная VHF/UHF, SMA-F', 'ant', 'kit-antenna', 450, 0, 'in', '', 4.5, 18, 60, 2, [['VHF/UHF', 'диапазон'], ['SMA-F', 'разъём'], ['17' + NB + 'см', 'длина']], [['Диапазон', 'VHF/UHF'], ['Разъём', 'SMA-F'], ['Длина', '17' + NB + 'см'], ['Совместимость', 'UV-5R, BF-F8HP, UV-82']], 'Замена потерянной или повреждённой штатной антенны.'],
      [3104, 'Антенна усиленная для Baofeng UV-5R, 38 см', 'ant', 'bnd-antenna', 890, 1090, 'in', 'new', 4.8, 41, 85, 7, [['+30%', 'дальность'], ['SMA-F', 'разъём'], ['38' + NB + 'см', 'длина']], [['Диапазон', 'VHF/UHF'], ['Разъём', 'SMA-F'], ['Длина', '38' + NB + 'см'], ['Совместимость', 'UV-5R, BF-F8HP, UV-82']], 'Длинная антенна заметно увеличивает дальность в лесу и на открытой местности.'],
      [3105, 'Гарнитура Baofeng скрытого ношения, разъём 2-pin', 'hs', 'bnd-headset', 590, 0, 'in', '', 4.6, 52, 75, 4, [['2-pin', 'разъём'], ['PTT', 'на кабеле'], ['Трубка', 'наушник']], [['Разъём', 'Kenwood 2-pin'], ['Кнопка', 'PTT на кабеле'], ['Наушник', 'акустическая трубка'], ['Совместимость', 'UV-5R, BF-888S, UV-82']], 'Прозрачная акустическая трубка и микрофон с кнопкой на кабеле — для охраны и ресторанов.'],
      [3106, 'Зарядный стакан Baofeng для UV-5R с адаптером', 'chg', 'kit-charger', 490, 0, 'low', '', 4.4, 21, 55, 1, [['220' + NB + 'В', 'питание'], ['LED', 'индикатор'], ['2,5' + NB + 'ч', 'зарядка']], [['Питание', '220' + NB + 'В, адаптер в комплекте'], ['Индикатор', 'светодиодный'], ['Время зарядки', 'около 2,5' + NB + 'ч'], ['Совместимость', 'UV-5R, UV-5RE']], 'Запасной стакан для офиса или машины: зарядка с индикацией заряда.'],
      [3107, 'Кабель программирования Baofeng USB', 'cab', 'kit-cable', 650, 0, 'in', '', 4.3, 37, 65, 2, [['USB', 'кабель'], ['2-pin', 'разъём'], ['CHIRP', 'программа']], [['Подключение', 'USB-A'], ['Разъём рации', 'Kenwood 2-pin'], ['Программы', 'CHIRP, ПО производителя'], ['Совместимость', 'UV-5R, BF-888S, UV-82']], 'Запись каналов и частот с компьютера — удобно для партии раций.'],
      [3108, 'Чехол для Baofeng UV-5R с креплением на ремень', 'cs', 'bnd-pouch', 790, 0, 'wait', '', 4.6, 14, 50, 6, [['Нейлон', 'материал'], ['MOLLE', 'крепление'], ['UV-5R', 'размер']], [['Материал', 'нейлон'], ['Крепление', 'на ремень и MOLLE'], ['Застёжка', 'липучка'], ['Совместимость', 'UV-5R, UV-82, BF-F8HP']], 'Защищает рацию от ударов и грязи, держит её на ремне или разгрузке.']
    ].forEach(function (a) {
      P.push({ id: a[0], n: a[1].replace(/ (\d+) (мА·ч|см)/g, ' $1' + NB + '$2'), b: BRAND || 'Baofeng', sec: a[2], img: 'assets/img/' + a[3] + '.png', p: a[4], o: a[5], stock: a[6], st: a[7] ? a[7].split(' ') : [],
        r: a[8], c: a[9], pop: a[10], date: a[11], sp: a[12], six: a[13], d: a[14], acc: true,
        std: '', band: [], pw: 0, ip: '', bat: 0, rc: 0, ro: 0, pur: [], nr: false, ns: false, enc: false, ok: false, chg: [], kit: 1, pick: ['r'], vars: null, gal: null });
    });
    if (SRCH) { P = P.filter(function (p) { p.rel = SRCH.score(p); return p.rel > 0; }); SRCH.ready(P); if (!P.length) return; }
    if (PROMO) P = P.filter(function (p) { return PROMO.indexOf(p.id) > -1; });
    BY = {}; P.forEach(function (p) { BY[p.id] = p; });
  }

  /* ---------- группы фильтра ---------- */
  var IPS = ['IPX4', 'IP54', 'IP67'];
  var brands = {}; P.forEach(function (p) { brands[p.b] = (brands[p.b] || 0) + 1; });
  var BRANDS = Object.keys(brands).sort(function (a, b) { return brands[b] - brands[a] || a.localeCompare(b); }).map(function (b) { return [b, b]; });
  var G = [
    { k: 'price', t: 'Цена, ₽', type: 'range', step: 100, get: function (p) { return p.p; } },
    { k: 'stock', t: 'Наличие', type: 'cb', vals: [['in', 'В наличии'], ['wait', 'Ожидается']], get: function (p) { return [p.stock === 'low' ? 'in' : p.stock]; } },
    { k: 'pick', t: 'Забрать сегодня', type: 'cb', vals: [['r', 'Ростов-на-Дону, Республиканская, 1/8'], ['a', 'Аксайский район, х. Нижнетемерницкий']], get: function (p) { return p.pick; } },
    { k: 'pur', t: 'Назначение', type: 'cb', vals: Object.keys(PUR).map(function (k) { return [k, PUR[k]]; }), get: function (p) { return p.pur; } },
    { k: 'ro', t: 'Дальность на открытой местности, км', type: 'range', step: 1, get: function (p) { return p.ro; }, help: 'Ориентировочная дальность между двумя рациями на ровной открытой местности. В лесу и городе она в 2–3 раза меньше: подробности — в карточке товара, в блоке «Дальность».' },
    { k: 'rc', t: 'Дальность в городе, км', type: 'range', step: 0.5, get: function (p) { return p.rc; } },
    { k: 'band', t: 'Диапазон частот', type: 'cb', vals: [['LPD', 'LPD (433 МГц)'], ['PMR', 'PMR (446 МГц)'], ['UHF', 'UHF (400–470 МГц)'], ['VHF', 'VHF (136–174 МГц)']], get: function (p) { return p.band; }, help: 'LPD и PMR разрешены без регистрации. UHF лучше работает в городе и внутри зданий, VHF — в лесу и на открытой местности; для них нужна регистрация частот.' },
    { k: 'std', t: 'Стандарт связи', type: 'cb', vals: [['analog', 'Аналоговый'], ['dmr', 'Цифровой DMR']], get: function (p) { return [p.std]; }, help: 'DMR — цифровой стандарт: чистый звук без шипения на границе связи, шифрование, вызов по ID. Большинство DMR-раций работают и в аналоговом режиме.' },
    { k: 'pw', t: 'Мощность, Вт', type: 'range', step: 0.5, get: function (p) { return p.pw; } },
    { k: 'ip', t: 'Защита корпуса', type: 'cb', vals: IPS.map(function (v) { return [v, v]; }), get: function (p) { return p.ip ? [p.ip] : []; }, help: 'IPX4 — защита от брызг. IP54 — от пыли и дождя. IP67 — пыль не проникает, рация выдерживает погружение на 1 м до 30 минут.' },
    { k: 'bat', t: 'Ёмкость аккумулятора, мА·ч', type: 'range', step: 100, get: function (p) { return p.bat; } },
    { k: 'chg', t: 'Зарядка', type: 'cb', vals: [['c', 'USB Type-C'], ['u', 'Зарядный стакан']], get: function (p) { return p.chg; } },
    { k: 'kit', t: 'Раций в комплекте', type: 'cb', vals: [['1', '1' + NB + 'шт'], ['2', '2' + NB + 'шт'], ['3', '3' + NB + 'шт']], get: function (p) { return [String(p.kit)]; } },
    { k: 'brand', t: 'Бренд', type: 'cb', vals: BRANDS, get: function (p) { return [p.b]; } }
  ];
  var TG = [
    { k: 'nr', t: 'Без регистрации', get: function (p) { return p.nr; }, help: 'Рации LPD/PMR мощностью до 0,5 Вт можно использовать без разрешения и регистрации частот.' },
    { k: 'ok', t: 'Проверено специалистами', get: function (p) { return p.ok; }, help: 'Модель прошла наши испытания дальности и автономности — результаты в карточке товара.' },
    { k: 'ns', t: 'Шумоподавление', get: function (p) { return p.ns; }, help: 'Убирает фоновый шум — ветер, технику, музыку: собеседник слышит только голос.' },
    { k: 'dual', t: 'Двухдиапазонные', get: function (p) { return p.band.indexOf('VHF') > -1 && p.band.indexOf('UHF') > -1; }, help: 'Работают в VHF и UHF: VHF лучше на открытой местности и в лесу, UHF — в городе и среди зданий.' },
    { k: 'enc', t: 'Шифрование', get: function (p) { return p.enc; }, help: 'Переговоры не услышат посторонние — даже на той же частоте.' }
  ];
  /* на странице бренда фильтр только по общим свойствам: цена, наличие, раздел */
  if (BRAND || SRCH || PROMO) {
    G = [G[0], G[1], { k: 'sec', t: 'Раздел', type: 'cb', vals: Object.keys(SEC).filter(function (k) { return P.some(function (p) { return p.sec === k; }); }).map(function (k) { return [k, SEC[k]]; }), get: function (p) { return [p.sec]; } }];
    TG = [];
  }
  var GK = {}; G.forEach(function (g) { GK[g.k] = g; if (g.type === 'range') { var v = P.map(g.get); g.min = Math.floor(Math.min.apply(0, v) / g.step) * g.step; g.max = Math.ceil(Math.max.apply(0, v) / g.step) * g.step; } });
  var TK = {}; TG.forEach(function (t) { TK[t.k] = t; });

  /* ---------- состояние ---------- */
  var S = { cb: {}, rg: {}, tg: {}, sort: 'pop', view: 'grid', inst: false };
  var PER = 24, pFrom = 1, pTo = 1;
  var SORTS = [['pop', 'Популярные'], ['asc', 'Сначала дешевле'], ['desc', 'Сначала дороже'], ['new', 'Новинки'], ['rate', 'По рейтингу'], ['range', 'По дальности']];
  var SORT0 = 'pop';
  if (SRCH) { SORTS = [['rel', 'По релевантности'], ['asc', 'Сначала дешевле'], ['desc', 'Сначала дороже'], ['rate', 'По рейтингу']]; SORT0 = S.sort = 'rel'; }

  function readUrl(src) {
    var q = src || new URLSearchParams(location.search);
    G.forEach(function (g) {
      var v = q.get(g.k); if (!v) return;
      if (g.type === 'cb') S.cb[g.k] = v.split(',');
      else { var m = v.split('-').map(Number); if (m.length === 2 && !isNaN(m[0]) && !isNaN(m[1])) { m[0] = Math.max(g.min, Math.min(m[0], g.max)); m[1] = Math.min(g.max, Math.max(m[1], m[0])); if (m[0] > g.min || m[1] < g.max) S.rg[g.k] = m; } }
    });
    TG.forEach(function (t) { if (q.get(t.k) === '1') S.tg[t.k] = true; });
    if (q.get('sort')) S.sort = q.get('sort');
    if (q.get('inst') === '1') S.inst = true;
    try { S.view = q.get('view') || localStorage.getItem('lstView') || 'grid'; if (!SRCH && !q.get('sort') && localStorage.getItem('lstSort')) S.sort = localStorage.getItem('lstSort'); } catch (e) {}
  }
  function fq() {
    var q = new URLSearchParams();
    G.forEach(function (g) {
      if (g.type === 'cb' && S.cb[g.k] && S.cb[g.k].length) q.set(g.k, S.cb[g.k].join(','));
      if (g.type === 'range' && S.rg[g.k]) q.set(g.k, S.rg[g.k].join('-'));
    });
    TG.forEach(function (t) { if (S.tg[t.k]) q.set(t.k, '1'); });
    return q;
  }
  function writeUrl() {
    var q = fq();
    if (SRCH) q.set('q', SRCH.q);
    if (S.sort !== SORT0) q.set('sort', S.sort);
    if (S.inst) q.set('inst', '1');
    var keep = new URLSearchParams(location.search).get('theme'); if (keep) q.set('theme', keep);
    var s = q.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
  }

  function match(p, skip) {
    if (S.inst && p.stock !== 'in' && p.stock !== 'low') return false;
    for (var i = 0; i < G.length; i++) {
      var g = G[i]; if (g.k === skip) continue;
      if (g.type === 'cb') { var sel = S.cb[g.k]; if (sel && sel.length) { var pv = g.get(p), hit = false; for (var j = 0; j < sel.length; j++) if (pv.indexOf(sel[j]) > -1) { hit = true; break; } if (!hit) return false; } }
      else { var r = S.rg[g.k]; if (r) { var v = g.get(p); if (v < r[0] || v > r[1]) return false; } }
    }
    for (var t = 0; t < TG.length; t++) { if (TG[t].k !== skip && S.tg[TG[t].k] && !TG[t].get(p)) return false; }
    return true;
  }
  function list() {
    var a = P.filter(function (p) { return match(p); });
    var f = {
      rel: function (x, y) { return y.rel - x.rel || y.pop - x.pop; }, pop: function (x, y) { return y.pop - x.pop; }, asc: function (x, y) { return x.p - y.p; }, desc: function (x, y) { return y.p - x.p; },
      new: function (x, y) { return y.date - x.date || y.pop - x.pop; }, rate: function (x, y) { return y.r - x.r || y.c - x.c; }, range: function (x, y) { return y.ro - x.ro || y.pop - x.pop; }
    }[S.sort] || function (x, y) { return y.pop - x.pop; };
    var on = function (p) { return p.stock === 'in' || p.stock === 'low' ? 0 : 1; };
    return a.sort(function (x, y) { return on(x) - on(y) || f(x, y); });
  }
  function activeCount() {
    var n = 0;
    G.forEach(function (g) { if (g.type === 'cb' && S.cb[g.k]) n += S.cb[g.k].length; if (g.type === 'range' && S.rg[g.k]) n++; });
    TG.forEach(function (t) { if (S.tg[t.k]) n++; });
    return n;
  }

  /* ---------- фильтр: разметка ---------- */
  var flt = $('#flt'), fBody = $('#fltBody');
  var OPEN = { price: 1, stock: 1, pick: 1, pur: 1, ro: 1, sec: 1 };
  function help(h, t) { return h ? '<span class="hlp" tabindex="0" role="button" aria-label="Что это: ' + esc(t) + '">?<span class="hlp__t" role="tooltip">' + h + '</span></span>' : ''; }
  function buildFilter() {
    var h = !TG.length ? '' : '<div class="fg fg--tg">' + TG.map(function (t) {
      var w = t.t.split(' '), last = w.pop(); return '<label class="ftg" data-tg="' + t.k + '"><span class="ftg__t">' + (w.length ? w.join(' ') + ' ' : '') + '<span class="nw">' + last + help(t.help, t.t) + '</span></span><small class="fcnt"></small><input type="checkbox" data-tgk="' + t.k + '"><i class="sw" aria-hidden="true"></i></label>';
    }).join('') + '</div>';
    h += G.map(function (g) {
      var body = '';
      if (g.type === 'range') {
        body = '<div class="frg" data-rg="' + g.k + '"><div class="frg__in"><label><span>от</span><input type="text" inputmode="decimal" data-end="0" aria-label="' + esc(g.t) + ' от"></label><label><span>до</span><input type="text" inputmode="decimal" data-end="1" aria-label="' + esc(g.t) + ' до"></label></div>' +

          '<div class="frg__sl"><i class="frg__fill"></i><input type="range" min="' + g.min + '" max="' + g.max + '" step="' + g.step + '" data-sl="0" aria-label="' + esc(g.t) + ', минимум"><input type="range" min="' + g.min + '" max="' + g.max + '" step="' + g.step + '" data-sl="1" aria-label="' + esc(g.t) + ', максимум"></div></div>';
      } else {
        var many = g.vals.length > 6;
        body = (g.vals.length > 10 ? '<label class="fsrch"><svg class="ico"><use href="#i-search"/></svg><input type="search" placeholder="Найти бренд" data-fs="' + g.k + '"></label>' : '') +
          '<ul class="fcb' + (many ? ' is-cut' : '') + '">' + g.vals.map(function (v, i) {
            return '<li' + (i >= 6 ? ' class="is-x"' : '') + ' data-name="' + esc(v[1].toLowerCase()) + '"><label><input type="checkbox" data-g="' + g.k + '" value="' + esc(v[0]) + '"><i class="ck" aria-hidden="true"><svg class="ico"><use href="#i-check"/></svg></i><span>' + v[1] + '</span><small class="fcnt"></small></label></li>';
          }).join('') + '</ul>' + (many ? '<button type="button" class="fmore" data-more>Показать все <span>' + g.vals.length + '</span></button>' : '');
      }
      return '<div class="fg' + (OPEN[g.k] ? ' is-open' : '') + '" data-fg="' + g.k + '"><div class="fg__h"><button type="button" class="fg__btn" aria-expanded="' + (OPEN[g.k] ? 'true' : 'false') + '">' + g.t + '<svg class="ico"><use href="#i-chev"/></svg></button>' + help(g.help, g.t) + '</div><div class="fg__b">' + body + '</div></div>';
    }).join('');
    fBody.innerHTML = h;
    buildHist();
  }
  function buildHist() {
    var box = $('.frg__hist', fBody); if (!box) return;
    var g = GK.price, n = 24, bins = []; for (var i = 0; i < n; i++) bins.push(0);
    P.forEach(function (p) { var k = Math.min(n - 1, Math.floor(Math.log(p.p / g.min) / Math.log(g.max / g.min) * n)); bins[k]++; });
    var mx = Math.max.apply(0, bins);
    box.innerHTML = bins.map(function (b, i) { return '<i data-b="' + i + '" style="height:' + (b ? 12 + b / mx * 88 : 4) + '%"></i>'; }).join('');
  }
  /* цена — логарифмическая шкала слайдера: дешёвых моделей много, дорогих мало */
  function toSl(g, v) { if (g.k !== 'price') return v; return Math.round(Math.log(v / g.min) / Math.log(g.max / g.min) * 1000); }
  function fromSl(g, s) { if (g.k !== 'price') return +s; var v = g.min * Math.pow(g.max / g.min, s / 1000); return Math.round(v / g.step) * g.step; }
  function fmt(g, v) { return g.k === 'price' ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, NB) : num(v); }

  function syncFilter() {
    $$('input[data-g]', fBody).forEach(function (i) { var s = S.cb[i.dataset.g]; i.checked = !!(s && s.indexOf(i.value) > -1); });
    $$('input[data-tgk]', fBody).forEach(function (i) { i.checked = !!S.tg[i.dataset.tgk]; });
    $$('.frg', fBody).forEach(function (box) {
      var g = GK[box.dataset.rg], r = S.rg[g.k] || [g.min, g.max], sl = $$('input[type=range]', box), tx = $$('input[type=text]', box);
      if (g.k === 'price') { sl.forEach(function (s) { s.min = 0; s.max = 1000; s.step = 1; }); }
      sl[0].value = toSl(g, r[0]); sl[1].value = toSl(g, r[1]);
      tx[0].value = fmt(g, r[0]); tx[1].value = fmt(g, r[1]);
      tx[0].placeholder = fmt(g, g.min); tx[1].placeholder = fmt(g, g.max);
      paintRange(box);
      box.closest('.fg').classList.toggle('is-set', !!S.rg[g.k]);
    });
    counts();
  }
  function paintRange(box) {
    var sl = $$('input[type=range]', box), a = +sl[0].value, b = +sl[1].value, mn = +sl[0].min, mx = +sl[0].max;
    var l = (Math.min(a, b) - mn) / (mx - mn) * 100, r = (Math.max(a, b) - mn) / (mx - mn) * 100;
    var fill = $('.frg__fill', box); fill.style.left = l + '%'; fill.style.right = (100 - r) + '%';
    $$('.frg__hist i', box).forEach(function (bar, i, all) { var c = (i + .5) / all.length * 100; bar.classList.toggle('is-in', c >= l && c <= r); });
  }
  function counts() {
    G.forEach(function (g) {
      if (g.type !== 'cb') return;
      var base = P.filter(function (p) { return match(p, g.k); });
      $$('input[data-g="' + g.k + '"]', fBody).forEach(function (i) {
        var n = base.filter(function (p) { return g.get(p).indexOf(i.value) > -1; }).length;
        var li = i.closest('li'); $('.fcnt', li).textContent = n;
        var off = n === 0 && !i.checked; li.classList.toggle('is-off', off); i.disabled = off;
      });
      var fg = $('[data-fg="' + g.k + '"]', fBody); if (fg) { var c = (S.cb[g.k] || []).length; fg.classList.toggle('is-set', c > 0); $('.fg__btn', fg).setAttribute('data-n', c || ''); }
    });
    TG.forEach(function (t) {
      var n = P.filter(function (p) { return match(p, t.k) && t.get(p); }).length;
      var lab = $('[data-tg="' + t.k + '"]', fBody), i = $('input', lab);
      $('.fcnt', lab).textContent = n; var off = n === 0 && !i.checked; lab.classList.toggle('is-off', off); i.disabled = off;
    });
    var tot = list().length, ac = activeCount();
    $('#fltShow').textContent = tot ? 'Показать ' + tot + NB + plural(tot, 'товар', 'товара', 'товаров') : 'Ничего не найдено';
    $('#fltShow').disabled = !tot;
    $$('[data-fn]').forEach(function (b) { b.textContent = ac ? ac : ''; b.hidden = !ac; });
    $('#fltReset').disabled = !ac;
  }

  /* ---------- фильтр: события ---------- */
  var mq = window.matchMedia('(max-width: 1023px)');
  function isPanel() { return mq.matches; }
  fBody.addEventListener('change', function (e) {
    var i = e.target;
    if (i.dataset.g) { var a = S.cb[i.dataset.g] || []; if (i.checked) { if (a.indexOf(i.value) < 0) a.push(i.value); } else a = a.filter(function (x) { return x !== i.value; }); if (a.length) S.cb[i.dataset.g] = a; else delete S.cb[i.dataset.g]; changed(); }
    else if (i.dataset.tgk) { if (i.checked) S.tg[i.dataset.tgk] = true; else delete S.tg[i.dataset.tgk]; changed(); }
    else if (i.type === 'range') { commitRange(i.closest('.frg'), 'sl'); }
    else if (i.type === 'text' && i.closest('.frg')) { commitRange(i.closest('.frg'), 'tx'); }
  });
  fBody.addEventListener('input', function (e) {
    var i = e.target;
    if (i.type === 'range') {
      var box = i.closest('.frg'), g = GK[box.dataset.rg], sl = $$('input[type=range]', box), tx = $$('input[type=text]', box);
      if (+sl[0].value > +sl[1].value) { if (i === sl[0]) sl[0].value = sl[1].value; else sl[1].value = sl[0].value; }
      tx[0].value = fmt(g, fromSl(g, sl[0].value)); tx[1].value = fmt(g, fromSl(g, sl[1].value));
      paintRange(box);
    }
    if (i.dataset.fs) {
      var q = i.value.trim().toLowerCase(), ul = i.closest('.fg__b').querySelector('.fcb');
      ul.classList.toggle('is-q', !!q);
      $$('li', ul).forEach(function (li) { li.hidden = !!q && li.dataset.name.indexOf(q) < 0; });
    }
  });
  fBody.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.type === 'text') { e.preventDefault(); commitRange(e.target.closest('.frg'), 'tx'); } });
  function commitRange(box, from) {
    var g = GK[box.dataset.rg], v;
    if (from === 'sl') { var sl = $$('input[type=range]', box); v = [fromSl(g, sl[0].value), fromSl(g, sl[1].value)]; }
    else { var tx = $$('input[type=text]', box); v = tx.map(function (t, k) { var n = parseFloat(t.value.replace(/\s|\u00a0/g, '').replace(',', '.')); return isNaN(n) ? (k ? g.max : g.min) : n; }); }
    v[0] = Math.max(g.min, Math.min(v[0], g.max)); v[1] = Math.max(g.min, Math.min(v[1], g.max)); if (v[0] > v[1]) v.reverse();
    if (v[0] <= g.min && v[1] >= g.max) delete S.rg[g.k]; else S.rg[g.k] = v;
    changed();
  }
  fBody.addEventListener('click', function (e) {
    var b = e.target.closest('.fg__btn');
    if (b) { var fg = b.closest('.fg'), on = !fg.classList.contains('is-open'); fg.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); return; }
    var m = e.target.closest('[data-more]');
    if (m) { var ul = m.previousElementSibling, open = ul.classList.toggle('is-all'); m.innerHTML = open ? 'Свернуть' : 'Показать все <span>' + $$('li', ul).length + '</span>'; return; }
    var h = e.target.closest('.hlp');
    if (h) { e.preventDefault(); var was = h.classList.contains('is-on'); $$('.hlp.is-on').forEach(function (x) { x.classList.remove('is-on'); }); h.classList.toggle('is-on', !was); if (!was) placeTip(h); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.hlp')) $$('.hlp.is-on').forEach(function (x) { x.classList.remove('is-on'); }); });
  /* подсказка «?» не выходит за край экрана: сдвигаем плашку, стрелка остаётся над «?» */
  function placeTip(h) {
    var t = h && h.querySelector('.hlp__t'); if (!t) return;
    t.style.translate = ''; t.style.removeProperty('--ah');
    var r = t.getBoundingClientRect(), vw = document.documentElement.clientWidth, pad = 12, s = 0;
    if (r.right > vw - pad) s = vw - pad - r.right;
    if (r.left + s < pad) s = pad - r.left;
    if (s) { t.style.translate = s + 'px 0'; t.style.setProperty('--ah', -s + 'px'); }
    /* по вертикали: если сверху не помещается (шапка фильтра/сайта) — открываем вниз */
    h.classList.remove('hlp--dn');
    var box = h.closest('.flt__b'), cs = box && getComputedStyle(box), top = 0;
    if (box && cs.overflowY !== 'visible') top = box.getBoundingClientRect().top;
    else { var hd = document.querySelector('.hdr'); if (hd) top = Math.max(0, hd.getBoundingClientRect().bottom); }
    if (t.getBoundingClientRect().top < top + 8) h.classList.add('hlp--dn');
  }
  fBody.addEventListener('mouseover', function (e) { var h = e.target.closest('.hlp'); if (h) placeTip(h); });
  fBody.addEventListener('focusin', function (e) { var h = e.target.closest('.hlp'); if (h) placeTip(h); });

  function changed() {
    pFrom = pTo = 1;
    syncFilter();
    if (isPanel() && flt.classList.contains('is-open')) return; /* на мобильном — по кнопке «Показать» */
    render(true);
  }

  /* мобильная панель */
  var snap = null;
  function openPanel() { snap = JSON.stringify(S); flt.classList.add('is-open'); document.documentElement.classList.add('is-lock'); syncFilter(); setTimeout(function () { var x = $('.flt__x', flt); if (x) x.focus(); }, 60); }
  function closePanel(apply) {
    if (!apply && snap) { S = JSON.parse(snap); syncFilter(); }
    flt.classList.remove('is-open'); document.documentElement.classList.remove('is-lock'); snap = null;
    if (apply) { render(true); var top = $('#lstTop'); if (top) window.scrollTo({ top: top.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); }
  }
  $$('[data-flt-open]').forEach(function (b) { b.addEventListener('click', openPanel); });
  $('.flt__x', flt).addEventListener('click', function () { closePanel(false); });
  $('#fltShow').addEventListener('click', function () { if (isPanel()) closePanel(true); });
  $('#fltReset').addEventListener('click', function () { resetAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && flt.classList.contains('is-open')) closePanel(false); });
  function onMq() { if (!isPanel() && flt.classList.contains('is-open')) closePanel(true); }
  if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);

  function resetAll() { S.cb = {}; S.rg = {}; S.tg = {}; S.inst = false; $('#instTg').checked = false; changed(); }

  /* ---------- панель сортировки и вида ---------- */
  var sortDd = $('#sortDd'), sortBtn = $('.dd__btn', sortDd), sortList = $('.dd__list', sortDd);
  sortList.innerHTML = SORTS.map(function (s) { return '<li role="option" data-v="' + s[0] + '" tabindex="-1">' + s[1] + '<svg class="ico"><use href="#i-check"/></svg></li>'; }).join('');
  function syncSort() {
    var cur = SORTS.filter(function (s) { return s[0] === S.sort; })[0] || SORTS[0];
    $('span', sortBtn).textContent = cur[1];
    $$('li', sortList).forEach(function (li) { var on = li.dataset.v === cur[0]; li.classList.toggle('is-on', on); li.setAttribute('aria-selected', on); });
  }
  function ddOpen(on) { sortDd.classList.toggle('is-open', on); sortBtn.setAttribute('aria-expanded', on); if (on) { var a = $('li.is-on', sortList) || $('li', sortList); a.focus(); } }
  sortBtn.addEventListener('click', function () { ddOpen(!sortDd.classList.contains('is-open')); });
  sortList.addEventListener('click', function (e) { var li = e.target.closest('li'); if (!li) return; pick(li.dataset.v); });
  sortList.addEventListener('keydown', function (e) {
    var items = $$('li', sortList), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(items.length - 1, i + 1)].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(0, i - 1)].focus(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (items[i]) pick(items[i].dataset.v); }
    if (e.key === 'Escape') { ddOpen(false); sortBtn.focus(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('#sortDd')) ddOpen(false); });
  function pick(v) { S.sort = v; try { localStorage.setItem('lstSort', v); } catch (e) {} syncSort(); ddOpen(false); sortBtn.focus(); pFrom = pTo = 1; render(true); }

  $('#instTg').addEventListener('change', function () { S.inst = this.checked; changed(); });
  $$('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () { S.view = b.dataset.view; try { localStorage.setItem('lstView', S.view); } catch (e) {} syncView(); render(false); });
  });
  function syncView() { $$('[data-view]').forEach(function (b) { var on = b.dataset.view === S.view; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); }); }

  /* ---------- плитка ---------- */
  var cart = {}, fav = {}, cmp = {};
  if (window.lrCmp) window.lrCmp.get().forEach(function (id) { cmp[id] = 1; });
  if (window.lrFav) window.lrFav.get().forEach(function (id) { fav[id] = 1; });
  if (window.lrCart) (function (c) { Object.keys(c).forEach(function (id) { cart[id] = +c[id]; }); })(window.lrCart.get());
  var STK = { in: ['ok', 'В наличии'], low: ['low', 'Осталось мало'], wait: ['wait', 'Ожидается ' + WAIT], out: ['out', 'Нет в наличии'] };
  var STC = { hit: ['hit', 'Хит'], new: ['new', 'Новинка'], noreg: ['noreg', 'Без регистрации'], ok: ['ok', 'Проверено'] };
  function stickers(p) {
    var a = [];
    if (p.o && p.o > p.p) a.push(['sale', '−' + Math.round((1 - p.p / p.o) * 100) + '%']);
    p.st.forEach(function (s) { if (s === 'sale') return; if (STC[s]) a.push(STC[s]); });
    return a.slice(0, 2).map(function (s) { return '<span class="st st--' + s[0] + '">' + (s[0] === 'ok' ? '<svg class="ico"><use href="#i-shield"/></svg>' : '') + s[1] + '</span>'; }).join('');
  }
  function specs3(p) {
    if (p.acc) return p.sp;
    return [
      [num(p.ro) + NB + 'км', 'дальность'],
      p.nr ? [p.band[0], 'диапазон'] : p.std === 'dmr' ? ['DMR', 'цифровая'] : p.ip ? [p.ip, 'защита'] : [num(p.bat), 'мА·ч'],
      [num(p.pw) + NB + 'Вт', 'мощность']
    ];
  }
  function specs6(p) {
    if (p.acc) return p.six;
    return [
      ['Стандарт', p.std === 'dmr' ? 'DMR + аналог' : 'Аналоговый'], ['Диапазон', p.band.join(', ')], ['Мощность', num(p.pw) + NB + 'Вт'],
      ['Защита', p.ip || 'нет'], ['Аккумулятор', num(p.bat) + NB + 'мА·ч'], ['Дальность, км', 'город' + NB + num(p.rc) + ' · поле' + NB + num(p.ro)]
    ];
  }
  function desc(p) {
    if (p.acc) return p.d;
    var u = p.pur.slice(0, 2).map(function (k) { return PURG[k]; }).join(', ');
    var s = (p.std === 'dmr' ? 'Цифровая рация с аналоговым режимом' : p.nr ? 'Рация без регистрации частот' : 'Надёжная аналоговая рация') + ' для' + NB + u + '.';
    if (p.ip === 'IP67') s += ' Выдерживает погружение в' + NB + 'воду.'; else if (p.chg.indexOf('c') > -1) s += ' Заряжается от' + NB + 'USB Type-C.';
    if (p.kit > 1) s += ' В' + NB + 'комплекте ' + p.kit + NB + 'рации.';
    return s;
  }
  function buyBlock(p) {
    if (p.stock === 'out') return '<button class="btn btn--soft pc__ntf" type="button" data-notify="' + p.id + '"><svg class="ico"><use href="#i-clock"/></svg><span>Сообщить о' + NB + 'поступлении</span></button>';
    var q = cart[p.id];
    if (q) return '<div class="qty" data-qty="' + p.id + '"><button type="button" data-q="-1" aria-label="Меньше"><svg class="ico"><use href="#i-minus"/></svg></button><span><b>' + q + '</b><small>в' + NB + 'корзине</small></span><button type="button" data-q="1" aria-label="Больше"><svg class="ico"><use href="#i-plus"/></svg></button></div>';
    if (p.vars) return '<button class="btn btn--acc" type="button" data-var="' + p.id + '"><span>Выбрать</span></button>';
    if (p.stock === 'wait') return '<button class="btn btn--line" type="button" data-add="' + p.id + '"><svg class="ico"><use href="#i-cart"/></svg><span>Предзаказ</span></button>';
    return '<button class="btn btn--acc" type="button" data-add="' + p.id + '"><svg class="ico"><use href="#i-cart"/></svg><span>В' + NB + 'корзину</span></button>';
  }
  function tile(p) {
    var gal = p.gal ? '<span class="pc__dots" aria-hidden="true">' + p.gal.map(function (x, i) { return '<i' + (i ? '' : ' class="is-on"') + '></i>'; }).join('') + '</span>' : '';
    var sk = STK[p.stock];
    var parts = p.p >= 3000 && p.stock !== 'out' ? '<small class="pc__parts"><span class="pc__or">или </span>4' + NB + '×' + NB + rub(Math.ceil(p.p / 4)) + ' частями</small>' : '<small class="pc__parts is-empty" aria-hidden="true">' + NB + '</small>';
    return '<article class="pc pc--l' + (p.stock === 'out' ? ' is-out' : '') + '" data-id="' + p.id + '">' +
      '<a class="pc__img" href="product.html" aria-label="' + esc(p.n) + '"' + (p.gal ? ' data-gal="' + p.gal.join('|') + '"' : '') + '><img src="' + p.img + '" alt="' + esc(p.n) + '" loading="lazy" width="320" height="320">' + gal + '</a>' +
      '<span class="pc__st">' + stickers(p) + '</span>' +
      '<span class="pc__tools"><button class="pc__ic" type="button" data-fav="' + p.id + '" aria-label="В избранное" aria-pressed="' + !!fav[p.id] + '"><svg class="ico"><use href="#i-heart"/></svg></button><button class="pc__ic" type="button" data-cmp="' + p.id + '" aria-label="Сравнить" aria-pressed="' + !!cmp[p.id] + '"><svg class="ico"><use href="#i-cmp"/></svg></button></span>' +
      '<div class="pc__body">' +
        '<div class="pc__spec">' + specs3(p).map(function (s) { return '<span><b>' + s[0] + '</b><small>' + s[1] + '</small></span>'; }).join('') + '</div>' +
        '<a class="pc__n" href="product.html">' + p.n + '</a>' +
        '<a class="pc__rate" href="product.html#reviews"><svg class="ico ico--f"><use href="#i-star"/></svg>' + num(p.r) + '<span>' + p.c + NB + plural(p.c, 'отзыв', 'отзыва', 'отзывов') + '</span></a>' +
        '<dl class="pc__six">' + specs6(p).map(function (s) { return '<div><dt>' + s[0] + '</dt><dd>' + s[1] + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="pc__d">' + desc(p) + '</p>' +
      '</div>' +
      '<div class="pc__buy">' +
        '<span class="pc__stk pc__stk--' + sk[0] + '"><i></i>' + sk[1] + '</span>' +
        '<div class="pc__p">' + (p.vars ? '<em>от</em>' : '') + '<b>' + rub(p.p) + '</b>' + (p.o && p.o > p.p ? '<s>' + rub(p.o) + '</s>' : '') + '</div>' + parts +
        '<div class="pc__act">' + buyBlock(p) + (p.stock === 'out' ? '' : '<button class="pc__1c" type="button" data-one="' + p.id + '">Купить в' + NB + '1' + NB + 'клик</button>') + '</div>' +
      '</div></article>';
  }
  function banner(mod) {
    if (SRCH || PROMO) return ''; /* в поиске и на странице акции баннер подбора не показываем */
    return '<aside class="lban lban--' + (mod || 't') + '" aria-label="Подбор рации"><div class="lban__t"><span class="lban__tag"><svg class="ico"><use href="#i-spark"/></svg>Подбор за&nbsp;1&nbsp;минуту</span><h3>Не&nbsp;знаете, что&nbsp;выбрать? Подберём за&nbsp;1&nbsp;минуту</h3><p>Ответьте на&nbsp;5&nbsp;вопросов о&nbsp;задаче&nbsp;— покажем 3&nbsp;подходящие модели из&nbsp;наличия с&nbsp;объяснением, почему они подходят.</p></div><div class="lban__ph" aria-hidden="true"></div>' +
      '<div class="lban__a"><a class="btn btn--acc" href="podbor.html" data-modal="mQuiz">Подобрать рацию <svg class="ico"><use href="#i-arr"/></svg></a><a class="btn btn--glass" href="index.html#ai"><svg class="ico"><use href="#i-spark"/></svg>Спросить ИИ</a></div>' +
      '</aside>';
  }

  /* ---------- вывод списка ---------- */
  var grid = $('#pgrid'), empty = $('#lempty'), more = $('#lmore'), pager = $('#pager'), skT = null;
  function render(skel) {
    writeUrl(); syncSort(); syncView(); counts(); chips(); landing();
    var a = list(), n = a.length, pages = Math.max(1, Math.ceil(n / PER));
    pTo = Math.min(pTo, pages); pFrom = Math.min(pFrom, pTo);
    $('#lhCnt').textContent = n + NB + plural(n, 'товар', 'товара', 'товаров');
    grid.classList.toggle('is-list', S.view === 'list');
    grid.setAttribute('aria-busy', 'true');
    var draw = function () {
      empty.hidden = n > 0; grid.hidden = n === 0;
      var part = a.slice((pFrom - 1) * PER, pTo * PER), h = '';
      /* баннер подбора: планшет — после 2-го ряда (6 карточек), мобила — после 4 карточек; на ПК он в боковой колонке */
      part.forEach(function (p, i) { h += tile(p); if (i === 3 && part.length > 4) h += banner('m'); if (i === 5 && part.length > 6) h += banner('t'); });
      if (n > 0 && part.length <= 4) h += banner('m'); if (n > 0 && part.length <= 6) h += banner('t');
      grid.innerHTML = h;
      grid.setAttribute('aria-busy', 'false');
      var left = n - pTo * PER;
      more.hidden = n <= PER;
      var mb = $('#moreBtn'); mb.hidden = left <= 0; mb.innerHTML = 'Показать ещё ' + Math.min(PER, left) + ' <svg class="ico"><use href="#i-chev"/></svg>';
      var ph = '<button type="button" class="pg__a" data-pg="' + (pFrom - 1) + '"' + (pFrom === 1 ? ' disabled' : '') + ' aria-label="Предыдущая страница"><svg class="ico"><use href="#i-arl"/></svg></button>';
      for (var k = 1; k <= pages; k++) ph += '<button type="button" data-pg="' + k + '"' + (k >= pFrom && k <= pTo ? ' class="is-on" aria-current="page"' : '') + '>' + k + '</button>';
      ph += '<button type="button" class="pg__a" data-pg="' + (pTo + 1) + '"' + (pTo === pages ? ' disabled' : '') + ' aria-label="Следующая страница"><svg class="ico"><use href="#i-arr"/></svg></button>';
      pager.innerHTML = ph;
      $('#seoSec').hidden = activeCount() > 0 || pFrom > 1;
    };
    clearTimeout(skT);
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (skel && !still) {
      grid.hidden = false; empty.hidden = true;
      grid.innerHTML = new Array(Math.min(8, Math.max(n, 4)) + 1).join('<div class="pc pc--sk" aria-hidden="true"><i></i><b></b><b></b><b class="s"></b><u></u></div>');
      skT = setTimeout(draw, 260);
    } else draw();
  }
  $('#moreBtn').addEventListener('click', function () { pTo++; render(false); });
  pager.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pg]'); if (!b || b.disabled) return;
    pFrom = pTo = +b.dataset.pg; render(false);
    var top = $('#lstTop'); window.scrollTo({ top: top.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' });
  });

  /* выбранные фильтры чипами */
  function chips() {
    var box = $('#achips'), h = '';
    TG.forEach(function (t) { if (S.tg[t.k]) h += chip('tg', t.k, '', t.t); });
    if (S.inst) h += chip('inst', '', '', 'Только в наличии');
    G.forEach(function (g) {
      if (g.type === 'cb' && S.cb[g.k]) S.cb[g.k].forEach(function (v) { var lab = (g.vals.filter(function (x) { return x[0] === v; })[0] || [v, v])[1]; h += chip('cb', g.k, v, g.k === 'pick' ? 'Забрать: ' + lab.split(',')[0] : lab); });
      if (g.type === 'range' && S.rg[g.k]) { var r = S.rg[g.k], u = { price: '₽', ro: 'км', rc: 'км', pw: 'Вт', bat: 'мА·ч' }[g.k]; h += chip('rg', g.k, '', { price: 'Цена', ro: 'Дальность', rc: 'В городе', pw: 'Мощность', bat: 'Аккумулятор' }[g.k] + ': ' + fmt(g, r[0]) + '–' + fmt(g, r[1]) + NB + u); }
    });
    if (h) h += '<button type="button" class="achip achip--all" data-chip="all">Сбросить все</button>';
    box.innerHTML = h; box.hidden = !h;
  }
  function chip(t, k, v, lab) { return '<button type="button" class="achip" data-chip="' + t + '" data-k="' + k + '" data-v="' + esc(v) + '">' + lab + '<svg class="ico"><use href="#i-x"/></svg></button>'; }
  $('#achips').addEventListener('click', function (e) {
    var c = e.target.closest('[data-chip]'); if (!c) return;
    var t = c.dataset.chip, k = c.dataset.k, v = c.dataset.v;
    if (t === 'all') return resetAll();
    if (t === 'tg') delete S.tg[k];
    if (t === 'inst') { S.inst = false; $('#instTg').checked = false; }
    if (t === 'rg') delete S.rg[k];
    if (t === 'cb') { S.cb[k] = S.cb[k].filter(function (x) { return x !== v; }); if (!S.cb[k].length) delete S.cb[k]; }
    changed();
  });
  $$('[data-reset-all]').forEach(function (b) { b.addEventListener('click', resetAll); });

  /* ---------- галерея при движении курсора ---------- */
  grid.addEventListener('mousemove', function (e) {
    var a = e.target.closest('.pc__img[data-gal]'); if (!a) return;
    var g = a.dataset.gal.split('|'), r = a.getBoundingClientRect(), i = Math.min(g.length - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * g.length)));
    if (a.dataset.i == i) return; a.dataset.i = i;
    var img = $('img', a); img.src = g[i]; a.classList.toggle('is-full', i > 0);
    $$('.pc__dots i', a).forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
  });
  grid.addEventListener('mouseout', function (e) {
    var a = e.target.closest('.pc__img[data-gal]'); if (!a || a.contains(e.relatedTarget)) return;
    var g = a.dataset.gal.split('|'); a.dataset.i = 0; $('img', a).src = g[0]; a.classList.remove('is-full');
    $$('.pc__dots i', a).forEach(function (d, k) { d.classList.toggle('is-on', k === 0); });
  });

  /* ---------- тост ---------- */
  var tT = null;
  function toast(msg) { var t = $('#toast'); if (!t) return; $('span', t).textContent = msg; t.classList.add('is-on'); clearTimeout(tT); tT = setTimeout(function () { t.classList.remove('is-on'); }, 3000); }

  /* ---------- корзина, избранное, сравнение ---------- */
  var cartN = window.lrCart ? window.lrCart.count() : 2, favN = window.lrFav ? window.lrFav.get().length : 3;
  function setCounts() { $$('[data-cart]').forEach(function (x) { x.textContent = cartN; }); $$('[data-favn]').forEach(function (x) { x.textContent = favN; }); }
  function refreshTile(id) { var t = $('.pc[data-id="' + id + '"]', grid); if (!t) return; var p = BY[id]; $('.pc__act', t).innerHTML = buyBlock(p) + (p.stock === 'out' ? '' : '<button class="pc__1c" type="button" data-one="' + p.id + '">Купить в' + NB + '1' + NB + 'клик</button>'); }
  function add(id, variant) {
    var p = BY[id]; cart[id] = (cart[id] || 0) + 1; if (window.lrCart) { window.lrCart.add(id); cartN = window.lrCart.count(); } else cartN++; setCounts(); refreshTile(id); miniCart(p, variant);
  }
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-add]'))) { add(+b.dataset.add); return; }
    if ((b = e.target.closest('[data-q]'))) {
      var box = b.closest('[data-qty]'), id = +box.dataset.qty, d = +b.dataset.q;
      cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; if (window.lrCart) { window.lrCart.add(id, d); cartN = window.lrCart.count(); } else cartN += d; setCounts(); refreshTile(id);
      if (d > 0) toast('Добавлено: ' + cart[id] + NB + 'шт'); else toast(cart[id] ? 'Осталось в корзине: ' + cart[id] + NB + 'шт' : 'Товар удалён из корзины');
      return;
    }
    if ((b = e.target.closest('[data-fav]'))) {
      var fid = +b.dataset.fav, on = !fav[fid]; if (on) fav[fid] = 1; else delete fav[fid]; if (window.lrFav) { window.lrFav.toggle(fid); favN = window.lrFav.get().length; } else favN += on ? 1 : -1; setCounts();
      b.setAttribute('aria-pressed', on); toast(on ? 'Добавлено в избранное' : 'Удалено из избранного'); return;
    }
    if ((b = e.target.closest('[data-cmp]'))) {
      var cid = +b.dataset.cmp, con = !cmp[cid]; if (con) cmp[cid] = 1; else delete cmp[cid]; if (window.lrCmp) window.lrCmp.toggle(cid);
      b.setAttribute('aria-pressed', con); var cn = Object.keys(cmp).length; toast(con ? 'Добавлено к сравнению · всего ' + cn : 'Убрано из сравнения'); return;
    }
    if ((b = e.target.closest('[data-notify]'))) { fillProd('#mNotify', BY[+b.dataset.notify]); openMdl('mNotify'); return; }
    if ((b = e.target.closest('[data-one]'))) { fillProd('#m1c', BY[+b.dataset.one]); openMdl('m1c'); return; }
    if ((b = e.target.closest('[data-var]'))) { openVar(BY[+b.dataset.var]); return; }
  });
  function openMdl(id) { var m = document.getElementById(id); if (!m) return; m.classList.add('is-open'); var i = $('input', m); if (i) setTimeout(function () { i.focus(); }, 60); }
  function fillProd(sel, p) { var box = $(sel + ' .mdl__prod'); if (box) box.innerHTML = '<img src="' + p.img + '" alt=""><span><b>' + p.n + '</b><span>' + rub(p.p) + '</span></span>'; }

  /* выбор варианта (товар с торговыми предложениями) */
  var varP = null, varV = null;
  function openVar(p) {
    varP = p; varV = p.vars[0][0];
    fillProd('#mVar', p);
    $('#mVarOpts').innerHTML = p.vars.map(function (v, i) { return '<button type="button" class="vopt' + (i ? '' : ' is-on') + '" data-v="' + v[0] + '" aria-pressed="' + !i + '">' + (v[2] ? '<i style="background:' + v[2] + '"></i>' : '') + v[1] + '</button>'; }).join('');
    $('#mVarL').textContent = p.vars[0][2] ? 'Цвет' : 'Диапазон';
    openMdl('mVar');
  }
  $('#mVarOpts').addEventListener('click', function (e) { var b = e.target.closest('.vopt'); if (!b) return; varV = b.dataset.v; $$('.vopt', this).forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); });
  $('#mVarAdd').addEventListener('click', function () {
    var v = varP.vars.filter(function (x) { return x[0] === varV; })[0];
    $('#mVar').classList.remove('is-open'); add(varP.id, v ? v[1] : '');
  });

  /* мини-корзина */
  var ACC = [
    { n: 'Гарнитура с\u00a0тангентой, разъём Kenwood', img: 'assets/img/bnd-headset.png', p: 690 },
    { n: 'Антенна Nagoya NA-771, +30% к\u00a0дальности', img: 'assets/img/bnd-antenna.png', p: 890 },
    { n: 'Чехол на\u00a0пояс с\u00a0клипсой', img: 'assets/img/bnd-pouch.png', p: 590 }
  ];
  var mc = $('#mcart'), accAdded = {}, lastTotal = 0;
  function miniCart(p, variant) {
    var q = cart[p.id];
    $('#mcProd').innerHTML = '<img src="' + p.img + '" alt=""><div><b>' + p.n + '</b>' + (variant ? '<small>' + variant + '</small>' : '') + '<span>' + q + NB + 'шт · ' + rub(p.p * q) + '</span></div>';
    accAdded = {};
    $('#mcAcc').innerHTML = ACC.map(function (a, i) { return '<li><img src="' + a.img + '" alt=""><span><b>' + a.n + '</b><small>' + rub(a.p) + '</small></span><button type="button" class="mc__plus" data-acc="' + i + '" aria-label="Добавить: ' + esc(a.n) + '"><svg class="ico"><use href="#i-plus"/></svg></button></li>'; }).join('');
    lastTotal = Object.keys(cart).reduce(function (s, id) { return s + BY[id].p * cart[id]; }, 0) + 4890;
    mcTotal();
    mc.classList.add('is-open'); document.documentElement.classList.add('is-lock');
    setTimeout(function () { $('.mc__x', mc).focus(); }, 60);
  }
  function mcTotal() { $('#mcSum').innerHTML = cartN + NB + plural(cartN, 'товар', 'товара', 'товаров') + ' на' + NB + 'сумму <b>' + rub(lastTotal) + '</b>'; }
  $('#mcAcc').addEventListener('click', function (e) {
    var b = e.target.closest('[data-acc]'); if (!b) return; var i = +b.dataset.acc;
    if (accAdded[i]) return; accAdded[i] = 1; cartN++; lastTotal += ACC[i].p; setCounts(); mcTotal();
    b.classList.add('is-done'); b.innerHTML = '<svg class="ico"><use href="#i-check"/></svg>'; b.setAttribute('aria-label', 'Добавлено');
  });
  function mcClose() { mc.classList.remove('is-open'); document.documentElement.classList.remove('is-lock'); }
  $$('[data-mc-close]').forEach(function (b) { b.addEventListener('click', mcClose); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mc.classList.contains('is-open')) mcClose(); });

  /* форма «не нашли нужное» */
  /* форма «Не нашли нужное?» обрабатывается в forms.js: проверка телефона и окно «Заявка принята» */

  /* SEO-текст: 4 строки + «Развернуть» */
  var seoB = $('#seoMore'); if (seoB) seoB.addEventListener('click', function () { var s = $('#seoBox'), on = s.classList.toggle('is-open'); seoB.innerHTML = (on ? 'Свернуть' : 'Развернуть') + ' <svg class="ico"><use href="#i-chev"/></svg>'; seoB.setAttribute('aria-expanded', on); });

  /* ---------- посадочные: заголовок, крошки, плитки подразделов и подборок ---------- */
  var BASE = 'Портативные рации', TITLES = {
    'std=analog': 'Аналоговые рации', 'std=dmr': 'Цифровые рации DMR', 'nr=1': 'Рации без регистрации', 'dual=1': 'Двухдиапазонные рации',
    'ip=IP54%2CIP67': 'Влагозащищённые рации', 'pur=build%2Cguard': 'Профессиональные рации', 'pur=hunt': 'Рации для охоты', 'pur=fish': 'Рации для рыбалки',
    'pur=hunt%2Cfish': 'Рации для охоты и рыбалки', 'pur=tour': 'Рации для туризма', 'pur=build': 'Рации для стройки и склада', 'pur=guard': 'Рации для охраны',
    'pur=cafe': 'Рации для кафе и ресторанов', 'pur=car': 'Рации для автомобиля и колонны', 'pur=fam': 'Рации для семьи и детей', 'ip=IP67': 'Рации с защитой IP67',
    'chg=c': 'Рации с зарядкой Type-C', 'kit=2': 'Рации комплектом 2 шт', 'enc=1': 'Рации с шифрованием'
  };
  BRANDS.forEach(function (b) { TITLES['brand=' + encodeURIComponent(b[0])] = 'Рации ' + b[0]; });
  var crumbs = $('.crumbs'), lastC = crumbs && crumbs.lastElementChild, h1 = $('.lh__h');
  function landing() {
    if (BRAND || SRCH || PROMO) return secChips();
    var key = fq().toString(), ttl = TITLES[key] || BASE;
    if (/^price=\d+-\d+$/.test(key) && S.rg.price[0] <= GK.price.min) ttl = 'Рации до ' + rub(S.rg.price[1]);
    if (/^ro=[\d.]+-[\d.]+$/.test(key) && S.rg.ro[1] >= GK.ro.max) ttl = 'Рации с дальностью от ' + S.rg.ro[0] + NB + 'км';
    h1.textContent = ttl;
    document.title = ttl + ' — купить в Ростове-на-Дону | Лев Радио';
    if (lastC) {
      var sub = ttl !== BASE, pl = $('[data-base]', crumbs);
      lastC.textContent = ttl;
      if (sub && !pl) { pl = document.createElement('a'); pl.href = 'catalog.html'; pl.setAttribute('data-base', ''); pl.textContent = BASE; crumbs.insertBefore(pl, lastC); }
      if (!sub && pl) crumbs.removeChild(pl);
    }
    $$('[data-q]').forEach(function (a) { var on = a.getAttribute('data-q') === key; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  /* страница бренда: чипы разделов с количеством, клик фильтрует список на этой же странице */
  var secBox = $('#secChips');
  function secChips() {
    if (!secBox) return;
    var cur = S.cb.sec && S.cb.sec.length === 1 ? S.cb.sec[0] : (S.cb.sec && S.cb.sec.length ? null : '');
    $$('[data-sec]', secBox).forEach(function (b) { var on = b.dataset.sec === cur; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  }
  if (secBox) {
    $$('[data-sec]', secBox).forEach(function (b) {
      var k = b.dataset.sec, n = k ? P.filter(function (p) { return p.sec === k; }).length : P.length, s = $('small', b);
      if (s) s.textContent = n;
      if (!n) b.hidden = true;
    });
    secBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sec]'); if (!b) return;
      if (b.dataset.sec) S.cb.sec = [b.dataset.sec]; else delete S.cb.sec;
      pFrom = pTo = 1; changed();
    });
  }

  /* количество и каноничный адрес для ссылки-подборки: тот же разбор, что у адреса страницы */
  function probe(qs) {
    var keep = S; S = { cb: {}, rg: {}, tg: {}, sort: 'pop', view: 'grid', inst: false };
    readUrl(new URLSearchParams(qs));
    var r = { n: P.filter(function (p) { return match(p); }).length, key: fq().toString() };
    S = keep; return r;
  }
  $$('[data-q]').forEach(function (a) {
    var r = probe(a.getAttribute('data-q'));
    a.setAttribute('data-q', r.key);
    a.href = 'catalog.html' + (r.key ? '?' + r.key : '');
    var s = $('small', a); if (s) s.textContent = r.n + NB + plural(r.n, 'модель', 'модели', 'моделей');
  });

  /* статьи: слайдер со стрелками в шапке и точками */
  (function () {
    var tr = $('#lart'), dots = $('#lartDots'); if (!tr) return;
    var items = $$('.lart__i', tr), btns = $$('[data-lart]'), pages = 1;
    function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : tr.clientWidth; }
    var tgt = null, still = matchMedia('(prefers-reduced-motion: reduce)');
    function pos() { var max = tr.scrollWidth - tr.clientWidth; return tr.scrollLeft >= max - 4 ? pages - 1 : Math.round(tr.scrollLeft / step()); }
    function cur() { return tgt !== null ? tgt : pos(); }
    function build() {
      var vis = Math.max(1, Math.round(tr.clientWidth / step()));
      pages = Math.max(1, items.length - vis + 1);
      dots.hidden = pages < 2;
      var h = ''; for (var i = 0; i < pages; i++) h += '<button type="button" aria-label="Статьи, страница ' + (i + 1) + '" data-i="' + i + '"></button>';
      dots.innerHTML = h;
      sync();
    }
    function sync() {
      var c = cur();
      $$('button', dots).forEach(function (b, i) { b.classList.toggle('is-on', i === c); });
      btns.forEach(function (b) { b.disabled = +b.dataset.lart < 0 ? c <= 0 : c >= pages - 1; });
    }
    function go(i) {
      i = Math.max(0, Math.min(pages - 1, i)); tgt = i;
      tr.scrollTo({ left: i * step(), behavior: still.matches ? 'auto' : 'smooth' });
      sync(); clearTimeout(go.t); go.t = setTimeout(function () { tgt = null; sync(); }, 700);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { go(cur() + +b.dataset.lart); }); });
    dots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(+b.dataset.i); });
    var dx = null, sx = 0, sl0 = 0, moved = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; dx = e.pointerId; sx = e.clientX; sl0 = tr.scrollLeft; moved = false; });
    window.addEventListener('pointermove', function (e) { if (dx !== e.pointerId) return; var d = e.clientX - sx; if (!moved && Math.abs(d) > 6) { moved = true; tr.classList.add('is-drag'); } if (moved) { e.preventDefault(); tr.scrollLeft = sl0 - d; } });
    window.addEventListener('pointerup', function (e) { if (dx !== e.pointerId) return; dx = null; if (!moved) return; tr.classList.remove('is-drag'); var d = e.clientX - sx, p = Math.round(sl0 / step()); go(Math.abs(d) > step() * .15 ? p + (d < 0 ? Math.max(1, Math.round(-d / step())) : -Math.max(1, Math.round(d / step()))) : p); });
    tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
    var raf = 0; tr.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener('resize', build);
    build();
  })();

  /* ---------- вертикальный баннер подбора под фильтрами (ПК) ---------- */
  (function () {
    var fl = $('#flt'); if (!fl || fl.parentNode.classList.contains('lst__side')) return;
    var side = document.createElement('div'); side.className = 'lst__side';
    fl.parentNode.insertBefore(side, fl); side.appendChild(fl);
    if (!SRCH && !PROMO) side.insertAdjacentHTML('beforeend', '<aside class="lban lban--v" aria-label="Подбор рации"><span class="lban__tag"><svg class="ico"><use href="#i-spark"/></svg>Подбор за&nbsp;1&nbsp;минуту</span>' +
      '<h3>Не&nbsp;знаете, что&nbsp;выбрать?</h3><p>Ответьте на&nbsp;6–7&nbsp;вопросов о&nbsp;задаче&nbsp;— покажем 3&nbsp;модели из&nbsp;наличия и&nbsp;объясним, почему они подходят.</p><div class="lban__ph" aria-hidden="true"></div>' +
      '<div class="lban__a"><a class="btn btn--acc" href="podbor.html">Подобрать рацию <svg class="ico"><use href="#i-arr"/></svg></a><a class="btn btn--glass" href="index.html#ai"><svg class="ico"><use href="#i-spark"/></svg>Спросить ИИ</a></div></aside>');
  })();

  /* ---------- старт ---------- */
  readUrl();
  buildFilter();
  $('#instTg').checked = S.inst;
  syncFilter();
  render(false);
  /* активную подборку/подраздел докручиваем в видимую часть ленты */
  $$('.lchips .is-on, .subc .is-on').forEach(function (a) { var box = a.parentNode; if (box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, a.offsetLeft - box.offsetLeft - 24); });
})();
