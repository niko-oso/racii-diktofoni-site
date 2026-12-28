/* Избранное: список id в localStorage (lrFav, общий через window.lrFav из main.js) или в адресе (?ids=… — чужой список).
   Фильтр-чипы, сортировка, удаление с возвратом, итог справа: сумма, выгода, «всё в корзину», сравнение. */
(function () {
  'use strict';
  var root = document.getElementById('fv'); if (!root) return;
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n) { return '<svg class="ico"><use href="#i-' + n + '"/></svg>'; };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; };
  var num = function (n) { return String(n).replace('.', ','); };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var goods = function (n) { return n + NB + plural(n, 'товар', 'товара', 'товаров'); };

  /* ---------- товары (общие данные products.js) ---------- */
  var IMG = { U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp', T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/quiz-radio.webp', A: 'assets/img/cats/mobile.webp' };
  var BY = {};
  (window.LR_R || []).concat(window.LR_X || []).forEach(function (a) {
    BY[a[0]] = { id: a[0], n: a[1].replace(/ (\d) (шт|Вт)/g, ' $1' + NB + '$2'), b: a[2], img: IMG[a[3]], p: a[4], o: a[5], std: a[6], band: a[7].split(' '), pw: a[8], ip: a[9], bat: a[10], ro: a[12],
      nr: a[14].indexOf('n') > -1, stock: a[18], st: a[19] ? a[19].split(' ') : [], r: a[20], c: a[21] };
  });
  /* цена на момент добавления (демо): у этих моделей она с тех пор снизилась */
  var WAS = { 2025: 7400, 257: 1890 };

  /* ---------- список ---------- */
  var shared = (function () { var q = new URLSearchParams(location.search).get('ids'); return q ? q.split(',').map(Number).filter(function (id) { return BY[id]; }) : null; })();
  var store = window.lrFav || { get: function () { return []; }, set: function () {} };
  var ids = shared || store.get().filter(function (id) { return BY[id]; });
  var flt = 'all', sort = 'date', gone = {}, undoAll = null, inCart = {};
  if (window.lrCart) Object.keys(window.lrCart.get()).forEach(function (id) { inCart[id] = 1; });
  function save() { if (!shared) store.set(ids.filter(function (x) { return !gone[x]; })); }

  var FLT = [
    ['all', 'Все', function () { return true; }],
    ['in', 'В наличии', function (p) { return p.stock === 'in' || p.stock === 'low'; }],
    ['sale', 'Со скидкой', function (p) { return p.o > p.p; }],
    ['drop', 'Подешевели', function (p) { return WAS[p.id] > p.p; }]
  ];
  var SORTS = [['date', 'Сначала новые'], ['asc', 'Сначала дешевле'], ['desc', 'Сначала дороже'], ['rate', 'По рейтингу']];
  var fOf = function (k) { return FLT.filter(function (f) { return f[0] === k; })[0]; };
  var canBuy = function (p) { return p.stock === 'in' || p.stock === 'low'; };

  /* ---------- карточка ---------- */
  var STK = { in: ['ok', 'В наличии'], low: ['low', 'Осталось мало'], wait: ['wait', 'Ожидается 15' + NB + 'января'], out: ['out', 'Нет в наличии'] };
  var STC = { hit: ['hit', 'Хит'], new: ['new', 'Новинка'], noreg: ['noreg', 'Без регистрации'], ok: ['ok', 'Проверено'] };
  function stickers(p) {
    var a = [];
    if (p.o > p.p) a.push(['sale', '−' + Math.round((1 - p.p / p.o) * 100) + '%']);
    p.st.forEach(function (s) { if (STC[s]) a.push(STC[s]); });
    return a.slice(0, 2).map(function (s) { return '<span class="st st--' + s[0] + '">' + (s[0] === 'ok' ? ico('shield') : '') + s[1] + '</span>'; }).join('');
  }
  function specs(p) {
    return [[num(p.ro) + NB + 'км', 'дальность'], p.nr ? [p.band[0], 'диапазон'] : p.std === 'dmr' ? ['DMR', 'цифровая'] : p.ip ? [p.ip, 'защита'] : [num(p.bat), 'мА·ч'], [num(p.pw) + NB + 'Вт', 'мощность']]
      .map(function (s) { return '<span><b>' + s[0] + '</b><small>' + s[1] + '</small></span>'; }).join('');
  }
  function buy(p) {
    if (p.stock === 'out') return '<button class="btn btn--soft pc__ntf" type="button" data-notify="' + p.id + '" data-modal="mNotify">' + ico('clock') + '<span>Сообщить о' + NB + 'поступлении</span></button>';
    if (inCart[p.id]) return '<a class="btn btn--soft" href="cart.html">' + ico('check') + '<span>В' + NB + 'корзине</span></a>';
    if (p.stock === 'wait') return '<button class="btn btn--line" type="button" data-add="' + p.id + '">' + ico('cart') + '<span>Предзаказ</span></button>';
    return '<button class="btn btn--acc" type="button" data-add="' + p.id + '">' + ico('cart') + '<span>В' + NB + 'корзину</span></button>';
  }
  function tile(p) {
    if (gone[p.id]) return '<article class="pc pc--l fv__gone" data-id="' + p.id + '"><i class="fv__gic">' + ico('heart') + '</i><b>Убрано из' + NB + 'избранного</b><span>' + p.n + '</span><button type="button" class="btn btn--soft" data-back="' + p.id + '">' + ico('arl') + 'Вернуть</button></article>';
    var sk = STK[p.stock], drop = WAS[p.id] > p.p ? WAS[p.id] - p.p : 0;
    var cmpOn = window.lrCmp && window.lrCmp.get().indexOf(p.id) > -1;
    return '<article class="pc pc--l' + (p.stock === 'out' ? ' is-out' : '') + '" data-id="' + p.id + '">' +
      '<a class="pc__img" href="product.html" aria-label="' + esc(p.n) + '"><img src="' + p.img + '" alt="' + esc(p.n) + '" loading="lazy" width="320" height="320"></a>' +
      '<span class="pc__st">' + stickers(p) + '</span>' +
      '<span class="pc__tools"><button class="pc__ic" type="button" data-fav="' + p.id + '" aria-pressed="true" aria-label="Убрать из избранного">' + ico('heart') + '</button><button class="pc__ic" type="button" data-cmpt="' + p.id + '" aria-pressed="' + !!cmpOn + '" aria-label="Сравнить">' + ico('cmp') + '</button></span>' +
      '<div class="pc__body"><div class="pc__spec">' + specs(p) + '</div>' +
        '<a class="pc__n" href="product.html">' + p.n + '</a>' +
        '<a class="pc__rate" href="product.html#reviews">' + ico('star').replace('ico', 'ico ico--f') + num(p.r) + '<span>' + p.c + NB + plural(p.c, 'отзыв', 'отзыва', 'отзывов') + '</span></a></div>' +
      '<div class="pc__buy">' +
        '<span class="pc__stk pc__stk--' + sk[0] + '"><i></i>' + sk[1] + '</span>' +
        '<div class="pc__p"><b>' + rub(p.p) + '</b>' + (p.o > p.p ? '<s>' + rub(p.o) + '</s>' : '') + '</div>' +
        (drop ? '<small class="fv__drop">' + ico('arr') + '<span><span class="fv__dl">Подешевела на' + NB + '</span><span class="fv__dm">−</span>' + rub(drop) + '</span></small>' : '<small class="fv__drop is-empty" aria-hidden="true">' + NB + '</small>') +
        '<div class="pc__act">' + buy(p) + (p.stock === 'out' ? '<a class="pc__1c" href="catalog.html?inst=1">Похожие в' + NB + 'наличии</a>' : '<button class="pc__1c" type="button" data-one="' + p.id + '" data-modal="m1c">Купить в' + NB + '1' + NB + 'клик</button>') + '</div>' +
      '</div></article>';
  }

  /* ---------- вывод ---------- */
  function list() {
    var f = fOf(flt)[2], a = ids.map(function (id) { return BY[id]; }).filter(function (p) { return gone[p.id] || f(p); });
    if (sort === 'asc') a.sort(function (x, y) { return x.p - y.p; });
    if (sort === 'desc') a.sort(function (x, y) { return y.p - x.p; });
    if (sort === 'rate') a.sort(function (x, y) { return y.r - x.r; });
    return a;
  }
  function draw() {
    var live = ids.filter(function (id) { return !gone[id]; }).map(function (id) { return BY[id]; });
    var k = live.length;
    $('#favCnt').textContent = k ? goods(k) : '';
    if (!k && !Object.keys(gone).length) {
      root.innerHTML = '<div class="fv__empty">' +
        '<i class="fv__eic">' + ico('heart') + '</i>' +
        '<h2>В\u00a0избранном пока пусто</h2>' +
        '<p>Нажмите ' + '<span class="fv__kbd">' + ico('heart') + '</span> на\u00a0карточке товара&nbsp;— он сохранится здесь. Сообщим, если отложенная модель подешевеет или\u00a0снова появится в\u00a0наличии.</p>' +
        '<div class="fv__eb"><a class="btn btn--acc" href="catalog.html">Перейти в\u00a0каталог ' + ico('arr') + '</a><a class="btn btn--soft" href="podbor.html">' + ico('spark') + 'Подобрать рацию</a>' +
        (undoAll ? '<button type="button" class="btn btn--line" data-undo>' + ico('arl') + 'Вернуть список</button>' : '') + '</div></div>';
      return;
    }
    var a = list();
    var buyable = live.filter(canBuy), sum = buyable.reduce(function (s, p) { return s + p.p; }, 0);
    var econ = live.reduce(function (s, p) { return s + (p.o > p.p ? p.o - p.p : 0); }, 0);
    var drops = live.filter(function (p) { return WAS[p.id] > p.p; }).length;
    var curSort = SORTS.filter(function (s) { return s[0] === sort; })[0];
    root.innerHTML =
      (shared ? '<div class="fv__shared">' + ico('share') + '<span><b>Список, которым с\u00a0вами поделились</b><small>' + goods(shared.length) + '. Сохраните его к\u00a0себе, чтобы не\u00a0потерять.</small></span><button type="button" class="btn btn--acc" data-keep>Сохранить в\u00a0избранное</button></div>' : '') +
      '<div class="fv__lay">' +
        '<div class="fv__main">' +
          '<div class="fv__tb">' +
            '<div class="fv__chips" role="group" aria-label="Показать">' + FLT.map(function (f) {
              var n = live.filter(f[2]).length; if (f[0] !== 'all' && !n) return '';
              return '<button type="button" data-flt="' + f[0] + '" aria-pressed="' + (flt === f[0]) + '">' + f[1] + '<b>' + n + '</b></button>';
            }).join('') + '</div>' +
            '<div class="dd fv__sort" id="fvSort"><button type="button" class="dd__btn" aria-haspopup="listbox" aria-expanded="false"><span>' + curSort[1] + '</span>' + ico('chev').replace('ico', 'ico dd__chev') + '</button>' +
              '<ul class="dd__list" role="listbox" aria-label="Сортировка">' + SORTS.map(function (s) { return '<li role="option" tabindex="-1" data-sort="' + s[0] + '"' + (s[0] === sort ? ' class="is-on" aria-selected="true"' : '') + '>' + s[1] + ico('check') + '</li>'; }).join('') + '</ul></div>' +
          '</div>' +
          (a.length ? '<div class="pgrid fv__grid">' + a.map(tile).join('') + '</div>'
                    : '<div class="fv__none"><b>В\u00a0этой подборке товаров нет</b><button type="button" class="btn btn--soft" data-flt="all">Показать все</button></div>') +
        '</div>' +
        '<aside class="fv__side">' +
          '<div class="fv__sum">' +
            '<h2>' + (shared ? 'В\u00a0списке ' : 'В\u00a0избранном ') + goods(k) + '</h2>' +
            '<dl>' +
              '<div><dt>В\u00a0наличии</dt><dd>' + buyable.length + ' из\u00a0' + k + '</dd></div>' +
              '<div><dt>На\u00a0сумму</dt><dd><b>' + rub(sum) + '</b></dd></div>' +
              (econ ? '<div><dt>Выгода по\u00a0скидкам</dt><dd class="is-ok">' + rub(econ) + '</dd></div>' : '') +
            '</dl>' +
            (drops ? '<p class="fv__note">' + ico('percent') + '<span>' + drops + NB + plural(drops, 'модель подешевела', 'модели подешевели', 'моделей подешевели') + '</span></p>' : '') +
            '<button type="button" class="btn btn--acc btn--block" data-allcart' + (buyable.length ? '' : ' disabled') + '>' + ico('cart') + '<span>Всё в\u00a0корзину<span class="fv__n">' + buyable.length + '</span></span></button>' +
            (k > 1 ? '<a class="btn btn--soft btn--block" href="compare.html?ids=' + live.slice(0, 8).map(function (p) { return p.id; }).join(',') + '">' + ico('cmp') + '<span>Сравнить характеристики</span></a>' : '') + (shared ? '' : '<button type="button" class="btn btn--block fv__clr" data-clear>' + ico('x') + '<span>Очистить список</span></button>') +
            '<div class="fv__links">' + (k > 1 ? '<a class="fv__lcmp" href="compare.html?ids=' + live.slice(0, 8).map(function (p) { return p.id; }).join(',') + '">' + ico('cmp') + 'Сравнить</a>' : '') + '<button type="button" data-share>' + ico('share') + '<span>Поделиться<span class="fv__dt"> списком</span></span></button>' + (shared ? '' : '<button type="button" data-clear>' + ico('x') + 'Очистить</button>') + '</div>' +
          '</div>' +
          '<div class="fv__login"><i class="fv__lic">' + ico('user') + '</i><div><b>Сохраните<br class="fv__lbr"> избранное</b><p>Сейчас список хранится только на\u00a0этом устройстве. Войдите по\u00a0номеру телефона&nbsp;— он\u00a0будет в\u00a0профиле и\u00a0на\u00a0всех устройствах.</p><button type="button" class="btn btn--soft" data-modal="mLogin">Войти по\u00a0телефону</button></div></div>' +
        '</aside>' +
      '</div>';
  }

  /* ---------- тост ---------- */
  var toastT;
  function toast(msg) { var t = $('#toast'); if (!t) return; $('span', t).textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2600); }
  var cartN = +(($('[data-cart]') || {}).textContent || 2);
  function cartAdd(n, id) { if (window.lrCart && id) window.lrCart.add(id); else { cartN += n; $$('[data-cart]').forEach(function (x) { x.textContent = cartN; }); } }
  function prod(sel, p) { var box = $(sel + ' .mdl__prod'); if (box) box.innerHTML = '<img src="' + p.img + '" alt=""><span><b>' + p.n + '</b><span>' + rub(p.p) + '</span></span>'; }
  function purge() { var del = Object.keys(gone).map(Number); if (!del.length) return; ids = ids.filter(function (id) { return !gone[id]; }); gone = {}; save(); }
  var goneT = null;

  /* ---------- действия ---------- */
  root.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-flt]'))) { purge(); flt = b.dataset.flt; draw(); return; }
    if ((b = e.target.closest('#fvSort .dd__btn'))) { var dd = b.parentNode, on = !dd.classList.contains('is-open'); dd.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); return; }
    if ((b = e.target.closest('[data-sort]'))) { purge(); sort = b.dataset.sort; draw(); return; }
    if ((b = e.target.closest('[data-fav]'))) {
      var id = +b.dataset.fav; gone[id] = 1;
      if (!shared) store.set(ids.filter(function (x) { return !gone[x]; }));
      draw(); clearTimeout(goneT); goneT = setTimeout(function () { purge(); draw(); }, 6000);
      return;
    }
    if ((b = e.target.closest('[data-back]'))) { delete gone[+b.dataset.back]; save(); draw(); toast('Вернули в\u00a0избранное'); return; }
    if ((b = e.target.closest('[data-add]'))) { var p = BY[+b.dataset.add]; inCart[p.id] = 1; cartAdd(1, p.id); draw(); toast(p.stock === 'wait' ? 'Предзаказ в\u00a0корзине' : 'Добавлено в\u00a0корзину'); return; }
    if ((b = e.target.closest('[data-allcart]'))) {
      var n = 0; ids.forEach(function (x) { var q = BY[x]; if (!gone[x] && canBuy(q) && !inCart[x]) { inCart[x] = 1; n++; cartAdd(1, x); } });
      draw(); toast(n ? 'В\u00a0корзину добавлено: ' + goods(n) : 'Все товары в\u00a0наличии уже в\u00a0корзине'); return;
    }
    if ((b = e.target.closest('[data-notify]'))) { prod('#mNotify', BY[+b.dataset.notify]); return; }
    if ((b = e.target.closest('[data-one]'))) { prod('#m1c', BY[+b.dataset.one]); return; }
    if ((b = e.target.closest('[data-share]'))) {
      var url = location.href.split('?')[0] + '?ids=' + ids.filter(function (x) { return !gone[x]; }).join(',');
      var ok = function () { toast('Ссылка на\u00a0список скопирована'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, ok); else ok();
      return;
    }
    if ((b = e.target.closest('[data-clear]'))) { purge(); undoAll = ids.slice(); ids = []; flt = 'all'; save(); draw(); toast('Избранное очищено'); return; }
    if ((b = e.target.closest('[data-undo]'))) { ids = undoAll || []; undoAll = null; save(); draw(); toast('Список вернули'); return; }
    if ((b = e.target.closest('[data-keep]'))) {
      var mine = store.get(); shared.forEach(function (x) { if (mine.indexOf(x) < 0) mine.push(x); }); store.set(mine);
      ids = mine.filter(function (x) { return BY[x]; }); shared = null; history.replaceState(null, '', location.pathname); draw(); toast('Список сохранён в\u00a0избранное'); return;
    }
  });
  document.addEventListener('click', function (e) { var dd = $('#fvSort'); if (dd && !dd.contains(e.target)) { dd.classList.remove('is-open'); $('.dd__btn', dd).setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var dd = $('#fvSort'); if (dd) dd.classList.remove('is-open'); } });

  /* сердечки в витрине «Вам может понравиться» — по текущему списку */
  function hearts() { $$('[data-tg]').forEach(function (b) { var id = +b.getAttribute('data-tg'); if (!id) return; var on = store.get().indexOf(id) > -1; b.setAttribute('aria-pressed', on); b.style.color = on ? 'var(--acc)' : ''; }); }
  var draw0 = draw; draw = function () { draw0(); hearts(); };
  /* сердечко в витрине: добавленный товар появляется в списке */
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-tg]'); if (!b || shared || !+b.getAttribute('data-tg')) return; setTimeout(function () { ids = store.get().filter(function (id) { return BY[id]; }); gone = {}; draw(); }, 0); });

  draw();
})();
