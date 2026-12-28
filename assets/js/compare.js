/* Сравнение товаров: список id в localStorage (lrCmp) или в адресе (?ids=…); таблица характеристик
   с подсветкой лучших значений, режим «только различия», закреплённая строка моделей при прокрутке. */
(function () {
  'use strict';
  var root = document.getElementById('cmp'); if (!root) return;
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n) { return '<svg class="ico"><use href="#i-' + n + '"/></svg>'; };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; };
  var num = function (n) { return String(Math.round(n * 10) / 10).replace('.', ','); };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };

  /* ---------- товары (общие данные products.js) ---------- */
  var IMG = { U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp', T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/quiz-radio.webp', A: 'assets/img/cats/mobile.webp' };
  var PUR = { hunt: 'охота', fish: 'рыбалка', tour: 'туризм', build: 'стройка и\u00a0склад', guard: 'охрана', cafe: 'кафе и\u00a0рестораны', car: 'автомобиль', fam: 'семья' };
  var BY = {};
  (window.LR_R || []).concat(window.LR_X || []).forEach(function (a) {
    BY[a[0]] = { id: a[0], n: a[1].replace(/ (\d) (шт|Вт)/g, ' $1' + NB + '$2'), b: a[2], img: IMG[a[3]], p: a[4], o: a[5], std: a[6], band: a[7].split(' '), pw: a[8], ip: a[9], bat: a[10], rc: a[11], ro: a[12],
      pur: a[13].split(' '), nr: a[14].indexOf('n') > -1, ns: a[14].indexOf('s') > -1, enc: a[14].indexOf('e') > -1, chg: a[15], qty: a[16], stock: a[18], r: a[20], rv: a[21] };
  });

  /* ---------- список сравнения ---------- */
  var KEY = 'lrCmp', DEMO = [2025, 2772, 2691, 2064];
  var ids = (function () {
    var q = new URLSearchParams(location.search).get('ids');
    if (q) return q.split(',').map(Number).filter(function (id) { return BY[id]; }).slice(0, 8);
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(s)) return s.filter(function (id) { return BY[id]; }); } catch (e) {}
    return DEMO.slice();
  })();
  var undo = null, diff = false, fav = {};
  if (window.lrFav) window.lrFav.get().forEach(function (id) { fav[id] = true; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (e) {} $$('[data-cmpn]').forEach(function (x) { x.textContent = ids.length; x.hidden = !ids.length; }); }

  /* ---------- характеристики: v — текст ячейки, n — число для «лучшего», best — max|min ---------- */
  var yes = function (on) { return on ? '<span class="cmp__y">' + ico('check') + 'Есть</span>' : '<span class="cmp__no">Нет</span>'; };
  var IPR = { IP67: 3, IP54: 2, IPX4: 1 };
  var STOCK = { in: ['В наличии', 'ok'], low: ['Осталось мало', 'low'], wait: ['Ожидается', 'wait'], out: ['Нет в наличии', 'out'] };
  var ROWS = [
    { g: 'Основное' },
    { t: 'Цена', v: function (p) { return '<b class="cmp__pr">' + rub(p.p) + '</b>' + (p.o > p.p ? ' <s>' + rub(p.o) + '</s>' : ''); }, n: function (p) { return p.p; }, best: 'min' },
    { t: 'Наличие', v: function (p) { var s = STOCK[p.stock] || STOCK.out; return '<span class="cmp__st cmp__st--' + s[1] + '">' + s[0] + '</span>'; } },
    { t: 'Рейтинг', v: function (p) { return '<span class="cmp__rt">' + ico('star') + num(p.r) + '</span><small>' + p.rv + NB + plural(p.rv, 'отзыв', 'отзыва', 'отзывов') + '</small>'; }, n: function (p) { return p.r; }, best: 'max' },
    { g: 'Связь' },
    { t: 'Стандарт', v: function (p) { return p.std === 'dmr' ? 'Цифровой DMR + аналог' : 'Аналоговый'; } },
    { t: 'Диапазоны', v: function (p) { return p.band.join(', '); } },
    { t: 'Мощность', v: function (p) { return num(p.pw) + NB + 'Вт'; }, n: function (p) { return p.pw; }, best: 'max' },
    { t: 'Дальность в\u00a0городе', hint: 'по данным производителя', v: function (p) { return 'до\u00a0' + num(p.rc) + NB + 'км'; }, n: function (p) { return p.rc; }, best: 'max' },
    { t: 'Дальность на\u00a0открытой местности', v: function (p) { return 'до\u00a0' + num(p.ro) + NB + 'км'; }, n: function (p) { return p.ro; }, best: 'max' },
    { t: 'Без регистрации частот', v: function (p) { return yes(p.nr); }, },
    { t: 'Шифрование', v: function (p) { return yes(p.enc); }, },
    { t: 'Шумоподавление', v: function (p) { return yes(p.ns); }, },
    { g: 'Корпус и\u00a0питание' },
    { t: 'Защита от\u00a0воды и\u00a0пыли', v: function (p) { return p.ip || '<span class="cmp__no">Нет</span>'; }, n: function (p) { return IPR[p.ip] || 0; }, best: 'max' },
    { t: 'Аккумулятор', v: function (p) { return !p.bat ? 'Питание от\u00a012\u00a0В' : String(p.bat).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + 'мА·ч'; }, n: function (p) { return p.bat; }, best: 'max' },
    { t: 'Зарядка', v: function (p) { return !p.chg ? 'Не\u00a0нужна' : p.chg === 'cu' ? 'Type-C и\u00a0стакан' : p.chg === 'c' ? 'Type-C' : 'Зарядный стакан'; } },
    { t: 'В\u00a0комплекте', v: function (p) { return p.qty + NB + plural(p.qty, 'рация', 'рации', 'раций'); } },
    { g: 'Назначение' },
    { t: 'Подходит для', v: function (p) { return p.pur.map(function (k) { return PUR[k]; }).filter(Boolean).join(', ').replace(/^./, function (c) { return c.toUpperCase(); }); } }
  ];

  /* ---------- вывод ---------- */
  function head(p) {
    var can = p.stock === 'in' || p.stock === 'low';
    return '<div class="cmp__c cmp__hc" data-col="' + p.id + '">' +
      '<div class="cmp__tools"><button type="button" class="cmp__ic" data-fav="' + p.id + '" aria-pressed="' + !!fav[p.id] + '" aria-label="В избранное">' + ico('heart') + '</button>' +
      '<button type="button" class="cmp__ic" data-del="' + p.id + '" aria-label="Убрать из сравнения">' + ico('x') + '</button></div>' +
      '<a class="cmp__img" href="product.html"><img src="' + p.img + '" alt="" loading="lazy"></a>' +
      '<a class="cmp__n" href="product.html">' + p.n + '</a>' +
      '<div class="cmp__p"><b>' + rub(p.p) + '</b>' + (p.o > p.p ? '<s>' + rub(p.o) + '</s>' : '') + '</div>' +
      (can ? '<button type="button" class="btn btn--acc cmp__buy" data-add="' + p.id + '">' + ico('cart') + 'В\u00a0корзину</button>'
           : '<button type="button" class="btn btn--soft cmp__buy" data-notify="' + p.id + '">' + ico('clock') + 'Сообщить о\u00a0поступлении</button>') +
      '</div>';
  }
  function draw() {
    var list = ids.map(function (id) { return BY[id]; });
    var k = list.length;
    $('#cmpCnt').textContent = k ? k + NB + plural(k, 'модель', 'модели', 'моделей') : '';
    if (!k) {
      root.innerHTML = '<div class="cmp__empty">' +
        '<i class="cmp__eic">' + ico('cmp') + '</i>' +
        '<h2>В\u00a0сравнении пока пусто</h2>' +
        '<p>Нажмите ' + '<span class="cmp__kbd">' + ico('cmp') + '</span> на\u00a0карточке рации в\u00a0каталоге&nbsp;— и\u00a0модели появятся здесь рядом, с\u00a0подсвеченными лучшими значениями.</p>' +
        '<div class="cmp__eb"><a class="btn btn--acc" href="catalog.html">Перейти в\u00a0каталог ' + ico('arr') + '</a><a class="btn btn--soft" href="podbor.html">' + ico('spark') + 'Подобрать рацию</a>' +
        (undo ? '<button type="button" class="btn btn--line" data-undo>' + ico('arl') + 'Вернуть список</button>' : '') + '</div></div>';
      fix.hidden = true; return;
    }
    var rows = '', grpOpen = null, grpRows = [];
    var flush = function () { if (grpOpen === null) return; var vis = grpRows.filter(function (r) { return !r.hide; }); rows += '<div class="cmp__r cmp__r--g"' + (vis.length ? '' : ' hidden') + '><div class="cmp__lab">' + grpOpen + '</div></div>' + grpRows.map(function (r) { return r.html; }).join(''); grpRows = []; };
    ROWS.forEach(function (r) {
      if (r.g) { flush(); grpOpen = r.g; return; }
      var vals = list.map(function (p) { return r.v(p); });
      var same = vals.every(function (v) { return v === vals[0]; });
      var best = null;
      if (r.best && k > 1 && !same) {
        var ns = list.map(r.n), b = r.best === 'max' ? Math.max.apply(null, ns) : Math.min.apply(null, ns);
        if (ns.filter(function (x) { return x === b; }).length < k) best = b;
      }
      var hide = diff && same && k > 1;
      grpRows.push({ hide: hide, html: '<div class="cmp__r"' + (hide ? ' hidden' : '') + '><div class="cmp__lab">' + r.t + (r.hint ? '<small>' + r.hint + '</small>' : '') + '</div>' +
        list.map(function (p, i) { var isB = best !== null && r.n(p) === best; return '<div class="cmp__c' + (isB ? ' is-best' : '') + '">' + vals[i] + '</div>'; }).join('') +
        '<div class="cmp__c cmp__c--pad" aria-hidden="true"></div></div>' });
    });
    flush();
    root.style.setProperty('--k', k); root.classList.toggle('is-full', k >= 4); fix.classList.toggle('is-full', k >= 4);
    root.innerHTML =
      '<div class="cmp__bar">' +
        '<div class="cmp__seg" role="group" aria-label="Какие характеристики показывать"><button type="button" data-diff="0" aria-pressed="' + !diff + '">Все характеристики</button><button type="button" data-diff="1" aria-pressed="' + diff + '">Только различия</button></div>' +
        '<div class="cmp__acts"><a class="cmp__a cmp__a--add" href="catalog.html">' + ico('plus') + '<span>Добавить<span class="cmp__dt">\u00a0модель</span></span></a><button type="button" class="cmp__a" data-share>' + ico('share') + '<span>Ссылка<span class="cmp__dt">\u00a0на\u00a0сравнение</span></span></button><button type="button" class="cmp__a" data-clear>' + ico('x') + '<span>Очистить<span class="cmp__dt">\u00a0список</span></span></button></div>' +
      '</div>' +
      (k > 1 ? '<p class="cmp__swipe" hidden><span>Листайте таблицу вбок,<br class="cmp__br"> чтобы увидеть все ' + k + NB + plural(k, 'модель', 'модели', 'моделей') + '</span><i class="cmp__sw" aria-hidden="true">' + ico('chev') + ico('chev') + '</i></p>' : '') +
      (k === 1 ? '<p class="cmp__note">' + ico('info') + 'Добавьте ещё хотя\u00a0бы одну модель&nbsp;— тогда подсветим лучшие значения.</p>' : '') +
      '<div class="cmp__sc" id="cmpSc"><div class="cmp__t">' +
        '<div class="cmp__r cmp__r--h"><div class="cmp__lab cmp__lab--h"><b>' + k + NB + plural(k, 'модель', 'модели', 'моделей') + '</b><span>Лучшее значение в\u00a0строке отмечено зелёным</span></div>' +
          list.map(head).join('') +
          '<a class="cmp__c cmp__c--pad cmp__add" href="catalog.html"><i>' + ico('plus') + '</i><b>Добавить модель</b><span>из\u00a0каталога раций</span></a>' +
        '</div>' + rows +
      '</div></div>';
    /* закреплённая строка моделей */
    fix.innerHTML = '<div class="wrap"><div class="cmp__fsc" id="cmpFsc"><div class="cmp__ft"><div class="cmp__lab"></div>' +
      list.map(function (p) { return '<div class="cmp__fc"><img src="' + p.img + '" alt=""><span><b>' + p.n + '</b><em>' + rub(p.p) + '</em></span></div>'; }).join('') + '<div class="cmp__fc cmp__c--pad"></div></div></div></div>';
    fix.style.setProperty('--k', k);
    sc = $('#cmpSc'); fsc = $('#cmpFsc');
    sc.addEventListener('scroll', function () { fsc.scrollLeft = sc.scrollLeft; }, { passive: true });
    fitHint();
    onScroll();
  }

  /* ---------- закреплённая строка при прокрутке ---------- */
  var fix = document.createElement('div'); fix.className = 'cmp__fix'; fix.hidden = true; fix.setAttribute('aria-hidden', 'true'); document.body.appendChild(fix);
  var sc = null, fsc = null;
  function onScroll() {
    var h = $('.cmp__r--h', root), hdr = $('.hdr');
    if (!h) { fix.hidden = true; return; }
    var top = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0, r = h.getBoundingClientRect(), t = $('.cmp__t', root).getBoundingClientRect();
    var on = r.bottom < top + 10 && t.bottom > top + 160;
    fix.style.top = top + 'px'; fix.hidden = !on;
    if (on && fsc && sc) fsc.scrollLeft = sc.scrollLeft;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  function fitHint() { var h = $('.cmp__swipe', root); if (h && sc) h.hidden = sc.scrollWidth <= sc.clientWidth + 2; }
  window.addEventListener('resize', function () { onScroll(); fitHint(); });

  /* ---------- действия ---------- */
  var toastT;
  function toast(msg) { var t = $('#toast'); if (!t) return; $('span', t).textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2600); }
  var cartN = +(($('[data-cart]') || {}).textContent || 0);
  root.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-diff]'))) { diff = b.dataset.diff === '1'; draw(); return; }
    if ((b = e.target.closest('[data-del]'))) {
      var id = +b.dataset.del; ids = ids.filter(function (x) { return x !== id; }); save(); draw();
      toast('Убрано из сравнения' + (ids.length ? '' : '')); return;
    }
    if ((b = e.target.closest('[data-clear]'))) { undo = ids.slice(); ids = []; save(); draw(); toast('Список сравнения очищен'); return; }
    if ((b = e.target.closest('[data-undo]'))) { ids = undo || []; undo = null; save(); draw(); toast('Список вернули'); return; }
    if ((b = e.target.closest('[data-share]'))) {
      var url = location.href.split('?')[0] + '?ids=' + ids.join(',');
      var ok = function () { toast('Ссылка на\u00a0сравнение скопирована'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, ok); else ok();
      return;
    }
    if ((b = e.target.closest('[data-fav]'))) { var f = +b.dataset.fav; fav[f] = window.lrFav ? window.lrFav.toggle(f) : !fav[f]; b.setAttribute('aria-pressed', fav[f]); toast(fav[f] ? 'Добавлено в\u00a0избранное' : 'Удалено из\u00a0избранного'); return; }
    if ((b = e.target.closest('[data-add]'))) { if (window.lrCart) window.lrCart.add(+b.dataset.add); toast('Добавлено в\u00a0корзину'); return; }
    if ((b = e.target.closest('[data-notify]'))) { toast('Сообщим, когда модель появится в\u00a0наличии'); return; }
  });

  save(); draw();
})();
