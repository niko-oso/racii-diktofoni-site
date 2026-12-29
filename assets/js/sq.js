/* Общее ядро поиска: разбор запроса (синонимы, раскладка, основы слов), оценка товара, разделы/бренды/статьи.
   Используют подсказки в строке поиска шапки (suggest.js) и страница результатов (search.js). */
(function () {
  'use strict';
  var NB = '\u00a0';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[«»"',.;:!?()]/g, ' ').replace(/\s+/g, ' ').trim(); }
  /* ---------- раскладка ---------- */
  var EN = 'qwertyuiop[]asdfghjkl;\'zxcvbnm,.`', RU = 'йцукенгшщзхъфывапролджэячсмитьбюё';
  function swap(s) {
    var lat = (s.match(/[a-z]/gi) || []).length, cyr = (s.match(/[а-яё]/gi) || []).length, from = lat >= cyr ? EN : RU, to = lat >= cyr ? RU : EN;
    return s.toLowerCase().split('').map(function (c) { var i = from.indexOf(c); return i > -1 ? to[i] : c; }).join('');
  }

  /* ---------- слова запроса: служебные убираем, синонимы приводим к словам каталога ---------- */
  var STOP = ['для', 'на', 'в', 'во', 'с', 'со', 'и', 'по', 'от', 'до', 'к', 'купить', 'цена', 'цены', 'недорого', 'дешево', 'шт', 'интернет', 'магазин'];
  var ALIAS = [
    [/^бао?фе?н/, 'baofeng'], [/^моторол/, 'motorola'], [/^мидл[еа]н/, 'midland'], [/^кенв/, 'kenwood'], [/^хайтер/, 'hytera'], [/^айком|^иком/, 'icom'],
    [/^тит$|^тут$/, 'tyt'], [/^радиостан|^радиотел|^walkie|^рацу|^рацы/, 'рация'], [/^наушн|^гарнит/, 'гарнитур'], [/^батар|^акб$|^аккум/, 'аккумулятор'],
    [/^заряд|^заряж|^стакан/, 'заряд'], [/^антен/, 'антенн'], [/^чех[оа]л|^чехл/, 'чехол'], [/^кабел|^шнур|^програм/, 'кабель'], [/^охот/, 'охот'],
    [/^рыб/, 'рыбал'], [/^турис|^поход/, 'туризм'], [/^стро[ий]|^склад/, 'строй'], [/^охран/, 'охран'], [/^кафе|^рестор|^официан|^отел/, 'кафе'],
    [/^авто|^машин/, 'автомоб'], [/^регист|^лиценз|^разреш/, 'регистрац'], [/^цифр|^дмр$/, 'dmr'], [/^аналог/, 'аналог'], [/^комплект|^пара$/, 'комплект'],
    [/^влаго|^водо|^ip6/, 'ip67'], [/^type-?c$|^тайп/, 'type-c']
  ];
  function words(q) {
    return norm(q).split(' ').filter(function (w) { return w && STOP.indexOf(w) < 0; }).map(function (w) {
      for (var i = 0; i < ALIAS.length; i++) if (ALIAS[i][0].test(w)) return ALIAS[i][1];
      return w;
    });
  }
  /* основа слова: «рации» → «раци», «антенна» → «антен» — совпадает с любым окончанием */
  function stem(w) { return /\d/.test(w) || w.length <= 3 ? w : w.length > 5 ? w.slice(0, w.length - 2) : w.slice(0, w.length - 1); }

  /* ---------- текст товара для поиска ---------- */
  var SECW = { radio: 'рация рации портативная', bat: 'аккумулятор батарея', ant: 'антенна', hs: 'гарнитура наушник', chg: 'зарядное устройство заряд', cs: 'чехол', cab: 'кабель программирование' };
  var PURW = { hunt: 'охота охотник', fish: 'рыбалка', tour: 'туризм поход', build: 'стройка склад строитель', guard: 'охрана', cafe: 'кафе ресторан отель', car: 'автомобиль автомобильная', fam: 'семья дети' };
  function ptext(p) {
    return norm([p.n, p.b, p.d || '', SECW[p.sec || 'radio'], (p.pur || []).map(function (k) { return PURW[k] || ''; }).join(' '),
      p.nr ? 'без регистрации lpd pmr' : '', p.std === 'dmr' ? 'цифровая dmr' : p.std === 'analog' ? 'аналоговая' : '', (p.band || []).join(' '), p.ip || '', p.kit > 1 ? 'комплект' : '',
      (p.chg || []).indexOf('c') > -1 ? 'type-c' : ''].join(' '));
  }
  function scoreFor(ws) {
    return function (p) {
      if (!ws.length) return 0;
      var t = ptext(p), n = norm(p.n), b = norm(p.b), s = 0;
      for (var i = 0; i < ws.length; i++) {
        var st = stem(ws[i]);
        if (t.indexOf(st) < 0) return 0;
        s += b.indexOf(st) > -1 ? 6 : n.indexOf(st) > -1 ? 4 : 2;
        if (n.indexOf(ws[i]) > -1) s += 2;
      }
      return s + (p.pop || 0) / 100;
    };
  }

  /* ---------- разделы, подборки, бренды, статьи ---------- */
  var SECTIONS = [
    ['Портативные рации', 'catalog.html', 'cats/portable.webp', '40' + NB + 'моделей', 'рация рации портативная'],
    ['Цифровые рации DMR', 'catalog.html?std=dmr', 'cats/dmr.webp', '10' + NB + 'моделей', 'рация цифровая dmr'],
    ['Рации без регистрации', 'catalog.html?nr=1', 'cats/pmr.webp', '11' + NB + 'моделей', 'рация без регистрации lpd pmr'],
    ['Рации для охоты', 'catalog.html?pur=hunt', 'sr/hunt.jpg', 'Подборка', 'рация охота охотник'],
    ['Рации для рыбалки', 'catalog.html?pur=fish', 'sr/fish.jpg', 'Подборка', 'рация рыбалка'],
    ['Рации для туризма', 'catalog.html?pur=tour', 'sr/tour.jpg', 'Подборка', 'рация туризм поход горы'],
    ['Рации для стройки и склада', 'catalog.html?pur=build', 'sr/build.jpg', 'Подборка', 'рация стройка склад строитель'],
    ['Рации для охраны', 'catalog.html?pur=guard', 'sr/guard.jpg', 'Подборка', 'рация охрана'],
    ['Рации для кафе и ресторанов', 'catalog.html?pur=cafe', 'sr/cafe.jpg', 'Подборка', 'рация кафе ресторан отель гарнитура'],
    ['Рации с защитой IP67', 'catalog.html?ip=IP67', 'cats/portable.webp', 'Подборка', 'рация ip67 влагозащищенная'],
    ['Рации с зарядкой Type-C', 'catalog.html?chg=c', 'cats/portable.webp', 'Подборка', 'рация type-c заряд'],
    ['Рации комплектом 2 шт', 'catalog.html?kit=2', 'cats/pmr.webp', 'Подборка', 'рация комплект пара'],
    ['Автомобильные рации', 'categories.html', 'cats/mobile.webp', '27' + NB + 'моделей', 'рация автомобиль автомобильная'],
    ['Антенны', 'categories.html', 'cats/antenna.webp', '63' + NB + 'модели', 'антенна автомобиль магнитная'],
    ['Гарнитуры', 'categories.html', 'cats/headset.webp', '52' + NB + 'модели', 'гарнитура наушник'],
    ['Аккумуляторы и зарядные устройства', 'categories.html', 'kit-battery.png', 'Аксессуары', 'аккумулятор батарея заряд'],
    ['Диктофоны', 'categories.html', 'cats/recorder.webp', '19' + NB + 'моделей', 'диктофон запись'],
    ['Усилители сотовой связи', 'categories.html', 'cats/booster.webp', 'Для' + NB + 'дачи и' + NB + 'офиса', 'усилитель сотовой связи gsm 4g интернет'],
    ['Baofeng', 'brand.html', 'brands/baofeng.png', 'Бренд · 14' + NB + 'товаров', 'baofeng бренд uv-5r'],
    ['Motorola', 'brands.html', 'brands/motorola.svg', 'Бренд', 'motorola бренд'],
    ['Midland', 'brands.html', 'brands/midland.png', 'Бренд', 'midland бренд'],
    ['Kenwood', 'brands.html', 'brands/kenwood.svg', 'Бренд', 'kenwood бренд'],
    ['Hytera', 'brands.html', 'brands/hytera.svg', 'Бренд', 'hytera бренд dmr'],
    ['Рации для организаций', 'b2b.html', 'cats/portable.webp', 'КП, счёт, программирование', 'организация юрлицо компания счет опт'],
    ['Подбор рации', 'podbor.html', 'quiz-radio.webp', '6–7' + NB + 'вопросов о' + NB + 'задаче', 'подбор выбрать рация']
  ];
  var ARTICLES = [
    ['Как выбрать рацию для охоты и рыбалки', 'Как выбрать', '6', 'articles/01-radio-hunting-fishing.webp', 'рация охота рыбалка выбрать дальность'],
    ['Цифра или аналог: что выбрать в 2026 году', 'Обзоры', '5', 'articles/02-dmr-vs-analog.webp', 'рация цифровая dmr аналоговая выбрать'],
    ['Какие рации можно без регистрации', 'Законодательство', '4', 'articles/03-lpd-pmr-registration.webp', 'рация без регистрации lpd pmr закон'],
    ['Проверили 5 раций на складе: кто добил до дальнего стеллажа', 'Испытания', '8', 'video-warehouse.jpg', 'рация склад испытание дальность baofeng motorola'],
    ['Рация в поход: дальность, вес и автономность на 3 дня', 'Как выбрать', '5', 'articles/05-hike.jpg', 'рация туризм поход аккумулятор'],
    ['Связь для кафе и ресторана: скрытые гарнитуры и тихий режим', 'Для бизнеса', '4', 'articles/06-cafe.jpg', 'рация кафе ресторан гарнитура'],
    ['Рация или усилитель сотовой: что выбрать для дачи', 'Гид', '7', 'articles/04-dacha-signal-booster.webp', 'рация усилитель сотовой связи дача']
  ];
  function hit(text, ws) { var t = norm(text); return ws.length && ws.every(function (w) { return t.indexOf(stem(w)) > -1; }); }
  function findS(ws) { return SECTIONS.filter(function (s) { return hit(s[0] + ' ' + s[4], ws); }); }
  function findA(ws) { return ARTICLES.filter(function (a) { return hit(a[0] + ' ' + a[4], ws); }); }

  /* строка выгрузки products.js → объект для оценки и вывода в подсказках */
  var IMG = { U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp', T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/quiz-radio.webp', A: 'assets/img/cats/mobile.webp' };
  function row(a) {
    return { id: a[0], n: a[1], b: a[2], img: IMG[a[3]] || IMG.I, p: a[4], o: a[5], std: a[6], band: a[7].split(' '), ip: a[9], pur: a[13].split(' '),
      nr: a[14].indexOf('n') > -1, chg: a[15].split(''), kit: a[16], stock: a[18], pop: a[22] };
  }

  window.LR_SQ = { NB: NB, esc: esc, plural: plural, norm: norm, swap: swap, words: words, stem: stem, scoreFor: scoreFor,
    SECTIONS: SECTIONS, ARTICLES: ARTICLES, hit: hit, findS: findS, findA: findA, row: row };
})();
