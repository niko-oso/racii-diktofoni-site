/* Корзина: позиции из localStorage lrCart (общий список через window.lrCart в main.js).
   Выбор позиций, количество, удаление с возвратом, «нет в наличии» отдельной группой,
   допродажа аксессуаров, промокод, итог с бонусами и оплатой частями, нижняя панель на мобильном. */
(function () {
  'use strict';
  var root = document.getElementById('crt'); if (!root) return;
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n) { return '<svg class="ico"><use href="#i-' + n + '"/></svg>'; };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var goods = function (n) { return n + NB + plural(n, 'товар', 'товара', 'товаров'); };

  /* ---------- товары: рации (products.js) + аксессуары для допродажи ---------- */
  var IMG = { U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp', T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/quiz-radio.webp', A: 'assets/img/cats/mobile.webp' };
  var BY = {};
  (window.LR_R || []).concat(window.LR_X || []).forEach(function (a) {
    var f = [a[6] === 'dmr' ? 'DMR + аналог' : a[14].indexOf('n') > -1 ? 'Без регистрации' : 'Аналоговая', a[8] + NB + 'Вт'];
    if (a[9]) f.push(a[9]);
    if (a[16] > 1) f.push('комплект ' + a[16] + NB + 'шт');
    BY[a[0]] = { id: a[0], n: a[1].replace(/ (\d) (шт|Вт)/g, ' $1' + NB + '$2'), img: IMG[a[3]], p: a[4], o: a[5], f: f.join(' · ').replace(/\./g, ','), stock: a[18], pick: a[17] || '' };
  });
  var ACC = [
    [3102, 'Аккумулятор Baofeng BL-5L увеличенный, 3800' + NB + 'мА·ч', 'kit-battery', 1290, 1490, 'Работает вдвое дольше штатного'],
    [3104, 'Антенна усиленная для раций, 38' + NB + 'см', 'bnd-antenna', 890, 1090, '+30% к дальности в лесу'],
    [3105, 'Гарнитура скрытого ношения, разъём 2-pin', 'bnd-headset', 590, 0, 'Для охраны и ресторанов'],
    [3106, 'Зарядный стакан с адаптером 220' + NB + 'В', 'kit-charger', 490, 0, 'Запасной для офиса или машины']
  ];
  ACC.forEach(function (a) { BY[a[0]] = { id: a[0], n: a[1], img: 'assets/img/' + a[2] + '.png', p: a[3], o: a[4], f: a[5], stock: 'in', pick: 'ra', acc: true }; });

  /* ---------- состояние ---------- */
  var store = window.lrCart || { get: function () { return {}; }, set: function () {} };
  var cart = {}, order = [];
  (function () { var c = store.get(); Object.keys(c).forEach(function (id) { if (BY[id] && +c[id] > 0) { cart[id] = +c[id]; order.push(+id); } }); })();
  var sel = {}; order.forEach(function (id) { sel[id] = true; });
  var undoT = null, gone = null, goneT = null, undoAll = null, promo = null, promoErr = '';
  var PROMO = { LEV5: [5, 'скидка 5%'], NEWYEAR: [7, 'новогодняя скидка 7%'] };
  var MAXQ = function (p) { return p.stock === 'low' ? 3 : 20; };
  var can = function (p) { return p.stock !== 'out'; };
  function save() { var c = {}; order.forEach(function (id) { if (cart[id] && !(gone && gone.id === id)) c[id] = cart[id]; }); store.set(c); }

  /* ---------- позиция ---------- */
  var STK = { in: ['ok', 'В наличии'], low: ['low', 'Осталось мало'], wait: ['wait', 'Предзаказ, поступит 15' + NB + 'января'], out: ['out', 'Нет в наличии'] };
  function line(p) {
    var q = cart[p.id], out = !can(p), sk = STK[p.stock] || STK.in, fav = window.lrFav && window.lrFav.has(p.id);
    var fl = fav ? 'В' + NB + 'избранном' : 'В' + NB + 'избранное';
    /* сетка: наличие → название в одну строку → характеристики → количество; справа вверху избранное/удалить, под ними цена */
    return '<article class="crt__ln' + (out ? ' is-out' : '') + '" data-id="' + p.id + '">' +
      (out ? '<span class="crt__ck crt__ck--off" aria-hidden="true"></span>' : '<label class="crt__ck"><input type="checkbox" data-sel="' + p.id + '"' + (sel[p.id] ? ' checked' : '') + ' aria-label="Выбрать для заказа"><i>' + ico('check') + '</i></label>') +
      '<a class="crt__img" href="product.html"><img src="' + p.img + '" alt="' + esc(p.n) + '" loading="lazy" width="120" height="120"></a>' +
      '<div class="crt__info">' +
        '<span class="crt__st"><span class="pc__stk pc__stk--' + sk[0] + '"><i></i>' + sk[1] + '</span></span>' +
        '<a class="crt__n" href="product.html" title="' + esc(p.n) + '">' + p.n + '</a>' +
        '<span class="crt__f">' + p.f + '</span>' +
      '</div>' +
      (out
        ? ''
        : '<div class="crt__qw">' +
            '<div class="qty crt__q"><button type="button" data-q="-1" data-id="' + p.id + '" aria-label="Меньше"' + (q <= 1 ? ' disabled' : '') + '>' + ico('minus') + '</button><span><b>' + q + '</b><small>шт</small></span><button type="button" data-q="1" data-id="' + p.id + '" aria-label="Больше"' + (q >= MAXQ(p) ? ' disabled' : '') + '>' + ico('plus') + '</button></div>' +
            (q >= MAXQ(p) && p.stock === 'low' ? '<small class="crt__max">Больше нет на' + NB + 'складе</small>' : '') +
          '</div>') +
      (!out && q >= 5 && !p.acc ? '<button type="button" class="crt__opt" data-modal="mKP">' + ico('doc') + 'От' + NB + '5' + NB + 'шт — цена для организаций</button>' : '') +
      '<div class="crt__rt"><div class="crt__acts">' +
        '<button type="button" class="crt__a" data-fav="' + p.id + '" aria-pressed="' + !!fav + '" aria-label="' + fl + '" title="' + fl + '">' + ico('heart') + '</button>' +
        '<button type="button" class="crt__a" data-del="' + p.id + '" aria-label="Удалить" title="Удалить">' + ico('trash') + '</button>' +
      '</div>' +
      (out ? '<button type="button" class="btn btn--soft crt__ntf" data-notify="' + p.id + '" data-modal="mNotify">' + ico('clock') + '<span>Сообщить о' + NB + 'поступлении</span></button>' : '<div class="crt__sum"><b>' + rub(p.p * q) + '</b>' + (p.o > p.p ? '<s>' + rub(p.o * q) + '</s>' : '') + (q > 1 ? '<small>' + rub(p.p) + ' за' + NB + 'шт</small>' : '') + '</div>') +
      '</div></article>';
  }
  function goneRow(p) {
    return '<div class="crt__gone"><span>' + ico('check') + '<b>Удалено:</b> ' + p.n + '</span><button type="button" class="btn btn--soft" data-back>' + ico('arl') + 'Вернуть</button></div>';
  }

  /* ---------- расчёт ---------- */
  function totals() {
    var items = order.filter(function (id) { return cart[id] && can(BY[id]) && sel[id] && !(gone && gone.id === id); }).map(function (id) { return BY[id]; });
    var n = 0, full = 0, sum = 0;
    items.forEach(function (p) { var q = cart[p.id]; n += q; sum += p.p * q; full += (p.o > p.p ? p.o : p.p) * q; });
    var pr = promo ? Math.round(sum * PROMO[promo][0] / 100) : 0;
    var total = sum - pr;
    return { n: n, lines: items.length, full: full, disc: full - sum, promo: pr, total: total, bonus: Math.floor(total * 0.03) };
  }

  /* ---------- вывод ---------- */
  function draw() {
    var live = order.filter(function (id) { return cart[id]; }).map(function (id) { return BY[id]; });
    var okL = live.filter(can), outL = live.filter(function (p) { return !can(p); });
    var allN = live.reduce(function (s, p) { return s + (gone && gone.id === p.id ? 0 : cart[p.id]); }, 0);
    $('#crtCnt').textContent = allN ? goods(allN) : '';
    if (!live.length) {
      var favN = window.lrFav ? window.lrFav.get().length : 0;
      root.innerHTML = '<div class="crt__empty">' +
        '<i class="crt__eic">' + ico('cart') + '</i>' +
        '<h2>Корзина пуста</h2>' +
        '<p>Загляните в\u00a0каталог или\u00a0подберите рацию под\u00a0задачу за\u00a0минуту&nbsp;— поможем с\u00a0выбором и\u00a0настроим бесплатно.</p>' +
        '<div class="crt__eb"><a class="btn btn--acc" href="catalog.html">Перейти в\u00a0каталог ' + ico('arr') + '</a><a class="btn btn--soft" href="podbor.html">' + ico('spark') + 'Подобрать рацию</a>' +
        (undoAll ? '<button type="button" class="btn btn--line" data-undo>' + ico('arl') + 'Вернуть товары</button>' : '') + '</div>' +
        (favN ? '<a class="crt__efav" href="fav.html">' + ico('heart') + 'В\u00a0избранном ' + goods(favN) + ' ' + ico('arr') + '</a>' : '') +
        '</div>';
      bar.hidden = true; return;
    }
    var t = totals(), allSel = okL.length && okL.every(function (p) { return sel[p.id]; }), anySel = okL.some(function (p) { return sel[p.id]; });
    var upsell = ACC.filter(function (a) { return !cart[a[0]]; }).slice(0, 3);
    root.innerHTML =
      '<div class="crt__lay">' +
        '<div class="crt__main">' +
          (undoAll ? '<div class="crt__box crt__undo"><div class="crt__gone"><span>' + ico('check') + '<b>Удалено:</b> ' + goods(undoAll.n) + '</span><button type="button" class="btn btn--soft" data-undo>' + ico('arl') + 'Вернуть</button></div></div>' : '') +
          (okL.length ? '<section class="crt__box" aria-label="Товары в корзине">' +
            '<div class="crt__bh">' +
              '<label class="crt__ck crt__ck--all"><input type="checkbox" data-all' + (allSel ? ' checked' : '') + '><i>' + ico('check') + '</i><span>Выбрать все</span></label>' +
              (anySel ? '<button type="button" class="crt__a" data-delsel>' + ico('trash') + '<span>Удалить<span class="crt__dt"> выбранные</span></span></button>' : '') +
            '</div>' +
            okL.map(function (p) { return gone && gone.id === p.id ? '' : line(p); }).join('') +
            (gone && can(BY[gone.id]) ? goneRow(BY[gone.id]) : '') +
          '</section>' : '') +
          (outL.length ? '<section class="crt__box crt__box--out" aria-label="Нет в наличии">' +
            '<div class="crt__bh"><b>Нет в\u00a0наличии</b><span>не\u00a0войдут в\u00a0заказ</span></div>' +
            outL.map(function (p) { return gone && gone.id === p.id ? '' : line(p); }).join('') +
            (gone && !can(BY[gone.id]) ? goneRow(BY[gone.id]) : '') +
          '</section>' : '') +
          (upsell.length ? '<section class="crt__up" aria-labelledby="h-up"><h2 id="h-up">Добавьте к\u00a0заказу</h2><div class="crt__ug">' + upsell.map(function (a) {
            var p = BY[a[0]];
            return '<div class="crt__u"><img src="' + p.img + '" alt="" loading="lazy" width="72" height="72"><span class="crt__ut"><b>' + p.n + '</b><small>' + p.f + '</small><em>' + rub(p.p) + (p.o ? ' <s>' + rub(p.o) + '</s>' : '') + '</em></span><button type="button" class="crt__ua" data-up="' + p.id + '" aria-label="Добавить в корзину">' + ico('plus') + '</button></div>';
          }).join('') + '</div></section>' : '') +
        '</div>' +
        '<aside class="crt__side">' +
          '<div class="crt__tot" id="crtTot">' +
            '<h2>Ваш заказ</h2>' +
            '<dl>' +
              '<div><dt>Товары, ' + t.n + NB + 'шт</dt><dd>' + rub(t.full) + '</dd></div>' +
              (t.disc ? '<div><dt>Скидка</dt><dd class="is-ok">−' + rub(t.disc) + '</dd></div>' : '') +
              (t.promo ? '<div><dt>Промокод ' + promo + '</dt><dd class="is-ok">−' + rub(t.promo) + '</dd></div>' : '') +
              '<div><dt>Доставка</dt><dd class="is-mute">при оформлении</dd></div>' +
            '</dl>' +
            '<div class="crt__total"><span>Итого</span><b>' + rub(t.total) + '</b></div>' +
            (t.total >= 3000 ? '<button type="button" class="crt__parts" data-modal="mParts">' + ico('card') + '<span><b>4' + NB + '×' + NB + rub(Math.ceil(t.total / 4)) + '</b> — частями через\u00a0Ozon\u00a0Pay</span></button>' : '') +
            '<a class="btn btn--acc btn--block crt__go' + (t.n ? '' : ' is-off') + '" href="checkout.html"' + (t.n ? '' : ' aria-disabled="true" tabindex="-1"') + '>Перейти к\u00a0оформлению ' + ico('arr') + '</a>' +
            '<button type="button" class="btn btn--soft btn--block" data-one data-modal="m1c"' + (t.n ? '' : ' disabled') + '>Купить в\u00a01\u00a0клик</button>' +
            (t.n ? '' : '<p class="crt__warn">' + ico('info') + (okL.length ? 'Отметьте товары, которые хотите заказать' : 'В\u00a0корзине нет товаров в\u00a0наличии') + '</p>') +
            (t.bonus ? '<p class="crt__bonus">' + ico('star') + '<span>+' + rub(t.bonus).replace('₽', 'бонусов') + ' за\u00a0заказ. <button type="button" data-modal="mLogin">Войдите</button>, чтобы их\u00a0получить</span></p>' : '') +
            '<form class="crt__promo" data-promo novalidate>' +
              (promo
                ? '<div class="crt__pok">' + ico('check') + '<span><b>' + promo + '</b> — ' + PROMO[promo][1] + '</span><button type="button" data-unpromo aria-label="Убрать промокод">' + ico('x') + '</button></div>'
                : '<label class="crt__pin"><input type="text" name="code" placeholder="Промокод" aria-label="Промокод" autocomplete="off" spellcheck="false"><button type="submit" class="crt__pbtn">Применить</button></label>' +
                  (promoErr ? '<small class="crt__perr">' + promoErr + '</small>' : '')) +
            '</form>' +
          '</div>' +
          '<ul class="crt__dl" aria-label="Доставка">' +
            '<li>' + ico('box') + '<span><b>Пункт выдачи Ozon</b><small>3–5\u00a0дней, по\u00a0всей России</small></span><em class="is-ok">бесплатно</em></li>' +
            '<li>' + ico('truck') + '<span><b>СДЭК</b><small>пункт выдачи или\u00a0курьер, <span class="nw">2–6\u00a0дней</span></small></span><em>от\u00a0290\u00a0₽</em></li>' +
            '<li>' + ico('store') + '<span><b>Самовывоз сегодня</b><small>Ростов-на-Дону <span class="nw">и\u00a0Аксайский район</span></small></span><em class="is-ok">бесплатно</em></li>' +
          '</ul>' +
          '<div class="crt__b2b"><b>Покупаете для\u00a0организации?</b><p>Выставим счёт с\u00a0НДС, отгрузим по\u00a0безналичному расчёту, подготовим закрывающие документы.</p><ul class="crt__b2bl"><li>' + ico('check') + 'Оптовые цены от' + NB + '5' + NB + 'шт</li><li>' + ico('check') + 'Персональный менеджер</li><li>' + ico('check') + 'Отгрузка со' + NB + 'склада в' + NB + 'день оплаты</li></ul><button type="button" class="btn btn--soft" data-modal="mKP">' + ico('doc') + 'Запросить счёт</button></div>' +
        '</aside>' +
      '</div>';
    bar.dataset.n = t.n;
    bar.innerHTML = '<div class="crt__barp"><b>' + rub(t.total) + '</b><small>' + goods(t.n) + '</small></div><a class="btn btn--acc' + (t.n ? '' : ' is-off') + '" href="checkout.html">Оформить</a>';
    onScroll(); eq();
  }

  /* ---------- нижняя панель на мобильном: пока итог не на экране ---------- */
  var bar = document.createElement('div'); bar.className = 'crt__bar'; bar.hidden = true; document.body.appendChild(bar);
  function onScroll() {
    var tot = $('#crtTot'); if (!tot) { bar.hidden = true; return; }
    var r = tot.getBoundingClientRect(), mob = window.innerWidth <= 767;
    bar.hidden = !mob || !+bar.dataset.n || r.top < window.innerHeight - 40;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { onScroll(); eq(); });
  /* колонки одной высоты на компьютере, если разница небольшая */
  function eq() {
    var lay = $('.crt__lay', root); if (!lay) return;
    lay.classList.remove('is-eq');
    if (window.innerWidth < 1024) return;
    var a = $('.crt__main', lay).getBoundingClientRect().height, b = $('.crt__side', lay).getBoundingClientRect().height;
    if (Math.abs(a - b) <= 200) lay.classList.add('is-eq');
  }

  /* ---------- тост ---------- */
  var toastT;
  function toast(msg) { var t = $('#toast'); if (!t) return; $('span', t).textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2600); }
  function prod(sel, html) { var box = $(sel + ' .mdl__prod'); if (box) box.innerHTML = html; }
  function purge() { if (!gone) return; delete cart[gone.id]; order = order.filter(function (x) { return x !== gone.id; }); gone = null; clearTimeout(goneT); }

  /* ---------- действия ---------- */
  root.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-q]'))) {
      var id = +b.dataset.id, p = BY[id], q = cart[id] + (+b.dataset.q);
      if (q < 1 || q > MAXQ(p)) return;
      cart[id] = q; save(); draw(); return;
    }
    if ((b = e.target.closest('[data-del]'))) {
      purge(); var did = +b.dataset.del; gone = { id: did, q: cart[did] };
      var c = store.get(); delete c[did]; store.set(c);
      draw(); goneT = setTimeout(function () { purge(); draw(); }, 6000); return;
    }
    if ((b = e.target.closest('[data-back]'))) { clearTimeout(goneT); var gid = gone.id; gone = null; save(); draw(); toast('Товар вернули в\u00a0корзину'); return; }
    if ((b = e.target.closest('[data-delsel]'))) {
      purge(); var dn = 0; order.forEach(function (x) { if (sel[x] && can(BY[x])) dn += cart[x]; }); undoAll = { cart: JSON.parse(JSON.stringify(cart)), order: order.slice(), n: dn };
      order.forEach(function (x) { if (sel[x] && can(BY[x])) delete cart[x]; });
      order = order.filter(function (x) { return cart[x]; }); save(); draw();
      clearTimeout(undoT); undoT = setTimeout(function () { undoAll = null; draw(); }, 8000); toast('Выбранные товары удалены'); return;
    }
    if ((b = e.target.closest('[data-undo]'))) { clearTimeout(undoT); cart = undoAll.cart; order = undoAll.order; order.forEach(function (x) { sel[x] = true; }); undoAll = null; save(); draw(); toast('Товары вернули'); return; }
    if ((b = e.target.closest('[data-fav]'))) {
      var fid = +b.dataset.fav, on = window.lrFav ? window.lrFav.toggle(fid) : false;
      var fl2 = on ? 'В\u00a0избранном' : 'В\u00a0избранное'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', fl2); b.title = fl2;
      toast(on ? 'Добавлено в\u00a0избранное' : 'Удалено из\u00a0избранного'); return;
    }
    if ((b = e.target.closest('[data-up]'))) { var uid = +b.dataset.up; purge(); cart[uid] = 1; order.push(uid); sel[uid] = true; save(); draw(); toast('Добавлено в\u00a0корзину'); return; }
    if ((b = e.target.closest('[data-notify]'))) { var np = BY[+b.dataset.notify]; prod('#mNotify', '<img src="' + np.img + '" alt=""><span><b>' + np.n + '</b><span>' + rub(np.p) + '</span></span>'); return; }
    if ((b = e.target.closest('[data-one]'))) { var t = totals(); prod('#m1c', ico('cart') + '<span><b>' + goods(t.n) + '</b><span>на\u00a0сумму ' + rub(t.total) + '</span></span>'); return; }
    if ((b = e.target.closest('[data-unpromo]'))) { promo = null; promoErr = ''; draw(); return; }
    if ((b = e.target.closest('.crt__go.is-off'))) { e.preventDefault(); return; }
  });
  root.addEventListener('change', function (e) {
    var i = e.target;
    if (i.matches('[data-sel]')) { sel[+i.dataset.sel] = i.checked; draw(); return; }
    if (i.matches('[data-all]')) { order.forEach(function (x) { if (can(BY[x])) sel[x] = i.checked; }); draw(); }
  });
  root.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-promo]'); if (!f) return; e.preventDefault();
    var v = (f.code.value || '').trim().toUpperCase();
    if (!v) { promoErr = 'Введите промокод'; }
    else if (PROMO[v]) { promo = v; promoErr = ''; toast('Промокод применён: ' + PROMO[v][1]); }
    else { promoErr = 'Промокод не\u00a0найден или\u00a0истёк'; }
    draw(); if (!promo) { var inp = $('.crt__pin input', root); if (inp) { inp.value = v; inp.focus(); } }
  });
  bar.addEventListener('click', function (e) { if (e.target.closest('.is-off')) e.preventDefault(); });

  /* на оформление: какие позиции отмечены и промокод — через sessionStorage (checkout.js) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="checkout.html"]'); if (!a || a.classList.contains('is-off')) return;
    var ids = order.filter(function (id) { return cart[id] && can(BY[id]) && sel[id] && !(gone && gone.id === id); });
    try { sessionStorage.setItem('lrCo', JSON.stringify({ ids: ids, promo: promo })); } catch (x) {}
  }, true);

  draw();
})();
