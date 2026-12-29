/* Вариант 2 — поведение главной и карточки товара */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0₽'; };

  /* ---------- палитра ---------- */
  var root = document.documentElement;
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('v2theme', t); } catch (e) {}
    $$('[data-th]').forEach(function (b) {
      var on = b.dataset.th === t;
      b.classList.toggle('is-on', on);
      if (b.getAttribute('role') === 'menuitemradio') b.setAttribute('aria-checked', on);
    });
  }
  $$('[data-th]').forEach(function (b) { b.addEventListener('click', function () { setTheme(b.dataset.th); closeThm(); }); });
  setTheme(root.dataset.theme || 'tech');
  /* выпадающий выбор цвета сайта: шапка и футер */
  function closeThm(except) {
    $$('.thm.is-open').forEach(function (m) { if (m !== except) { m.classList.remove('is-open'); $('.thm__btn', m).setAttribute('aria-expanded', 'false'); } });
  }
  $$('.thm__btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var m = btn.parentNode, on = !m.classList.contains('is-open');
      closeThm(m);
      m.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on);
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.thm')) closeThm(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeThm(); });

  /* ---------- тост ---------- */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    $('span', t).textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  /* ---------- модалки ---------- */
  function openM(id) { var m = document.getElementById(id); if (m) { m.classList.add('is-open'); var i = $('input', m); if (i) setTimeout(function () { i.focus(); }, 60); } }
  function closeM() { $$('.mdl.is-open').forEach(function (m) { m.classList.remove('is-open'); }); }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-modal]');
    if (o) { e.preventDefault(); openM(o.dataset.modal); return; }
    var c = e.target.closest('[data-close]');
    if (c) { if (c.dataset.toast) toast(c.dataset.toast); closeM(); return; }
    if (e.target.classList.contains('mdl')) closeM();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeM(); closeLbx(); } });

  /* ---------- корзина (демо) ---------- */
  /* корзина: общий список { id: количество } в localStorage lrCart, счётчики [data-cart] = сумма штук */
  var CARTK = 'lrCart', CARTD = { 2025: 1, 2772: 2, 9103: 1, 161: 1 };
  function cartGet() { try { var s = JSON.parse(localStorage.getItem(CARTK) || 'null'); if (s && typeof s === 'object' && !Array.isArray(s)) return s; } catch (e) {} return JSON.parse(JSON.stringify(CARTD)); }
  function cartCount(c) { return Object.keys(c).reduce(function (s, k) { return s + (+c[k] || 0); }, 0); }
  function cartSet(c) { try { localStorage.setItem(CARTK, JSON.stringify(c)); } catch (e) {} var n = cartCount(c); $$('[data-cart]').forEach(function (x) { x.textContent = n; x.hidden = !n; }); }
  window.lrCart = {
    get: cartGet, set: cartSet, count: function () { return cartCount(cartGet()); },
    add: function (id, n) { var c = cartGet(); c[id] = (+c[id] || 0) + (n || 1); if (c[id] <= 0) delete c[id]; cartSet(c); return c[id] || 0; }
  };
  cartSet(cartGet());
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cart-add]');
    if (!b) return;
    var id = +b.getAttribute('data-cart-add') || ($('#toCart') ? 2025 : 0);
    if (id) window.lrCart.add(id, $('#toCart') && b.closest('.buy, .pnav, .mbar, .mdl') ? qty || 1 : 1);
    toast('Добавлено в корзину');
  });

  /* ---------- шапка ---------- */
  var hdr = $('#hdr');
  function onHdr() {
    var y = window.scrollY;
    if (!hdr) return;
    hdr.classList.toggle('is-solid', y > 40 || hdr.classList.contains('is-mega'));
    /* гистерезис: сворачиваем ниже 200px, разворачиваем только выше 80px — шапка не дёргается на границе */
    if (y > 200) hdr.classList.add('is-small'); else if (y < 80) hdr.classList.remove('is-small');
  }

  /* ---------- появление блоков ---------- */
  var rv = $$('.rv');
  function onRv() {
    var h = window.innerHeight;
    rv = rv.filter(function (el) {
      if (el.getBoundingClientRect().top < h - 40) { el.classList.add('is-in'); return false; }
      return true;
    });
  }

  /* ---------- товары (витрина и похожие) ---------- */
  var P = {
    dr: { n: 'Цифровая рация Baofeng DR-1801UV, DMR\u00a0+ аналог', img: 'assets/img/products/dr1801.webp', p: 6900, o: 7900, r: '4,6', c: 47, s: [['5 Вт', 'мощность'], ['IP54', 'защита'], ['4,2 км', 'в лесу']], st: [['sale', '−13%'], ['ok', 'Проверено']] },
    uv: { n: 'Рация Baofeng UV-5R, двухдиапазонная', img: 'assets/img/products/uv5r.webp', p: 2490, o: 2990, r: '4,7', c: 312, s: [['5 Вт', 'мощность'], ['1800', 'мА·ч'], ['3 км', 'в лесу']], st: [['hit', 'Хит']] },
    bd: { n: 'Цифровая рация Hytera BD505, компактная', img: 'assets/img/quiz-radio.webp', p: 14900, o: 0, r: '4,9', c: 58, s: [['2 Вт', 'мощность'], ['IP54', 'защита'], ['2 км', 'в городе']], st: [['ok', 'Проверено']] },
    gx: { n: 'Рация Midland GXT1000, без\u00a0регистрации', img: 'assets/img/products/gxt1000.webp', p: 7490, o: 8290, r: '4,5', c: 96, s: [['PMR', 'без лицензии'], ['IPX4', 'защита'], ['2 км', 'в лесу']], st: [['sale', '−10%']] },
    vg: { n: 'Усилитель сотовой связи VEGATEL для\u00a0дачи', img: 'assets/img/products/vegatel.webp', p: 18900, o: 0, r: '4,8', c: 41, s: [['4G', 'интернет'], ['200 м²', 'площадь'], ['70 дБ', 'усиление']], st: [['new', 'Новинка']] },
    pm: { n: 'Рация PMR без\u00a0регистрации, комплект из\u00a02\u00a0шт', img: 'assets/img/cats/pmr.webp', p: 3290, o: 3890, r: '4,4', c: 128, s: [['0,5 Вт', 'мощность'], ['IP54', 'защита'], ['1,5 км', 'в лесу']], st: [['sale', '−15%']] },
    mb: { n: 'Автомобильная рация 50\u00a0Вт с\u00a0магнитной антенной', img: 'assets/img/cats/mobile.webp', p: 11900, o: 0, r: '4,7', c: 37, s: [['50 Вт', 'мощность'], ['12 В', 'питание'], ['15 км', 'трасса']], st: [['new', 'Новинка']] }
  };
  var SETS = { art: ['uv', 'gx', 'pm', 'dr'], fav: ['gx', 'bd', 'pm', 'mb'], hit: ['dr', 'uv', 'bd', 'gx'], new: ['vg', 'mb', 'bd', 'dr'], sale: ['dr', 'pm', 'gx', 'uv'], sim: ['uv', 'bd', 'gx', 'mb'] };
  /* id моделей витрины в общих данных (products.js: LR_R / LR_X) — для кнопки «Сравнить»; усилитель не сравниваем с рациями */
  var CMPID = { dr: 2025, uv: 257, gx: 155, bd: 9101, mb: 9102, pm: 9103 };
  /* избранное: общий список (localStorage lrFav), счётчики [data-favn]; новые id добавляются в начало */
  var FAVK = 'lrFav', FAVD = [2025, 2772, 2691, 161, 2665, 257];
  function favGet() { try { var s = JSON.parse(localStorage.getItem(FAVK) || 'null'); if (Array.isArray(s)) return s; } catch (e) {} return FAVD.slice(); }
  function favSet(a) { try { localStorage.setItem(FAVK, JSON.stringify(a)); } catch (e) {} $$('[data-favn]').forEach(function (x) { x.textContent = a.length; x.hidden = !a.length; }); }
  window.lrFav = { get: favGet, set: favSet, has: function (id) { return favGet().indexOf(id) > -1; }, toggle: function (id) { var a = favGet(), i = a.indexOf(id), on = i < 0; if (on) a.unshift(id); else a.splice(i, 1); favSet(a); return on; } };
  favSet(favGet());
  function inCmp(id) { try { var s = JSON.parse(localStorage.getItem('lrCmp') || 'null'); return (Array.isArray(s) ? s : [2025, 2772, 2691, 2064]).indexOf(id) > -1; } catch (e) { return false; } }
  function card(k) {
    var x = P[k];
    var st = x.st.map(function (s) { return '<span class="st st--' + s[0] + '">' + (s[0] === 'ok' ? '<svg class="ico"><use href="#i-shield"/></svg>' : '') + s[1] + '</span>'; }).join('');
    var sp = x.s.map(function (s) { return '<span><b>' + s[0] + '</b><small>' + s[1] + '</small></span>'; }).join('');
    return '<div class="pc"><a class="pc__img" href="product.html"><img src="' + x.img + '" alt="" loading="lazy"><span class="pc__st">' + st + '</span></a>' +
      '<span class="pc__tools"><button class="pc__ic" type="button" data-tg="' + (CMPID[k] || '') + '" aria-pressed="' + (CMPID[k] ? window.lrFav.has(CMPID[k]) : false) + '" aria-label="В избранное"><svg class="ico"><use href="#i-heart"/></svg></button>' +
      (CMPID[k] ? '<button class="pc__ic" type="button" data-cmpt="' + CMPID[k] + '" aria-pressed="' + inCmp(CMPID[k]) + '" aria-label="Сравнить"><svg class="ico"><use href="#i-cmp"/></svg></button>' : '') + '</span>' +
      '<div class="pc__spec">' + sp + '</div>' +
      '<a class="pc__n" href="product.html">' + x.n + '</a>' +
      '<div class="pc__rate"><svg class="ico ico--f"><use href="#i-star"/></svg>' + x.r + ' · ' + x.c + ' отзывов</div>' +
      '<div class="pc__p"><b>' + rub(x.p) + '</b>' + (x.o ? '<s>' + rub(x.o) + '</s>' : '') + '</div>' +
      '<div class="pc__act"><button class="btn btn--acc" type="button" data-cart-add="' + (CMPID[k] || '') + '" aria-label="В корзину"><svg class="ico"><use href="#i-cart"/></svg><span>В корзину</span></button><button class="pc__1c" type="button" data-modal="mCall">Купить в&nbsp;1&nbsp;клик</button></div></div>';
  }
  function fill(grid, set) { if (grid) grid.innerHTML = SETS[set].map(card).join(''); }
  fill($('#showGrid'), 'hit');
  fill($('#simGrid'), ($('#simGrid') || {}).getAttribute ? $('#simGrid').getAttribute('data-set') || 'sim' : 'sim');
  $$('#showTabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#showTabs button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      fill($('#showGrid'), b.dataset.tab);
    });
  });
  document.addEventListener('click', function (e) {
    var f = e.target.closest('.pc__fav, [data-tg]');
    if (!f) return;
    var id = +f.getAttribute('data-tg'), on = id ? window.lrFav.toggle(id) : f.getAttribute('aria-pressed') !== 'true';
    f.setAttribute('aria-pressed', on); f.style.color = on ? 'var(--acc)' : '';
    if (id) toast(on ? 'Добавлено в\u00a0избранное' : 'Удалено из\u00a0избранного');
  });

  $$('[data-tg]').forEach(function (b) { var id = +b.getAttribute('data-tg'); if (!id) return; var on = window.lrFav.has(id); b.setAttribute('aria-pressed', on); b.style.color = on ? 'var(--acc)' : ''; });

  /* ---------- сравнение: общий список (localStorage lrCmp), счётчик в шапке, кнопки «Сравнить» [data-cmpt] ---------- */
  var CMPK = 'lrCmp';
  function cmpGet() { try { var s = JSON.parse(localStorage.getItem(CMPK) || 'null'); if (Array.isArray(s)) return s; } catch (e) {} return [2025, 2772, 2691, 2064]; }
  function cmpSet(a) { try { localStorage.setItem(CMPK, JSON.stringify(a)); } catch (e) {} $$('[data-cmpn]').forEach(function (x) { x.textContent = a.length; x.hidden = !a.length; }); }
  window.lrCmp = { get: cmpGet, toggle: function (id) { var a = cmpGet(), i = a.indexOf(id), on = i < 0; if (on) a.push(id); else a.splice(i, 1); cmpSet(a); return on; } };
  cmpSet(cmpGet());
  $$('[data-cmpt]').forEach(function (b) { b.setAttribute('aria-pressed', cmpGet().indexOf(+b.dataset.cmpt) > -1); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cmpt]'); if (!b) return;
    var on = window.lrCmp.toggle(+b.dataset.cmpt); b.setAttribute('aria-pressed', on);
    toast(on ? 'Добавлено к\u00a0сравнению · всего ' + cmpGet().length : 'Убрано из\u00a0сравнения');
  });

  /* ---------- точки на фото героя ---------- */
  var heroImg = $('#heroImg img');
  function placeHot() {
    if (!heroImg) return;
    var box = $('#hero').getBoundingClientRect(), all = $$('#heroImg img');
    /* координаты точки — в пикселях кадра своего слайда (у кадров разный размер) */
    $$('.hot').forEach(function (h) {
      var im = all[+h.dataset.slide || 0] || heroImg, ib = im.getBoundingClientRect();
      var iw = +im.dataset.w, ih = +im.dataset.h, k = Math.max(ib.width / iw, ib.height / ih);
      /* смещение кадра берём из его object-position (у слайдов оно может отличаться) */
      var op = getComputedStyle(im).objectPosition.split(' '), px = parseFloat(op[0]), py = parseFloat(op[1]);
      px = isNaN(px) ? 0.68 : px / 100; py = isNaN(py) ? 0.5 : py / 100;
      var ox = (ib.left - box.left) + (ib.width - iw * k) * px, oy = (ib.top - box.top) + (ib.height - ih * k) * py;
      var x = ox + h.dataset.x * k, y = oy + h.dataset.y * k;
      h.style.left = x + 'px'; h.style.top = y + 'px';
      h.style.display = (x < box.width * 0.5 || x > box.width - 30) ? 'none' : '';
    });
  }
  $$('.hot__dot').forEach(function (d) {
    d.addEventListener('click', function () {
      var h = d.parentNode, on = !h.classList.contains('is-open');
      $$('.hot').forEach(function (x) { x.classList.remove('is-open'); });
      h.classList.toggle('is-open', on);
    });
  });

  /* ---------- слайдер героя: фото + тег + свои точки на фото ---------- */
  (function () {
    var hero = $('#hero'), nav = $('#heroNav');
    if (!hero || !nav) return;
    var imgs = $$('#heroImg img'), dots = $$('.hero__dot', nav), txt = [$('#heroTag'), $('#heroH'), $('#heroSub')], swapT = null, cur = 0, timer = null, DUR = 8000, stopped = false,
        still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hero.style.setProperty('--hero-dur', DUR + 'ms');
    /* мобилка: у слайда есть вертикальный кадр (data-m) — он идёт фоном от самого верха экрана, под шапкой */
    function full(i) { hero.classList.toggle('is-mfull', imgs[i].hasAttribute('data-m')); }
    full(0);
    function go(i) {
      i = (i + imgs.length) % imgs.length;
      if (i === cur) return;
      cur = i;
      imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      $$('.hot', hero).forEach(function (h) { h.classList.remove('is-open'); h.classList.toggle('is-off', +h.dataset.slide !== i); });
      setText(imgs[i]);
      full(i);
      restart();
    }
    /* тег, заголовок и подзаголовок слайда: короткое затухание, смена текста, появление */
    function fill(im) {
      var d = im.dataset;
      if (txt[0] && d.tag) txt[0].textContent = d.tag;
      if (txt[1] && d.title) txt[1].innerHTML = d.title;
      if (txt[2] && d.sub) txt[2].innerHTML = d.sub;
    }
    function setText(im) {
      clearTimeout(swapT);
      if (still) { fill(im); return; }
      hero.classList.add('is-swap');
      swapT = setTimeout(function () { fill(im); hero.classList.remove('is-swap'); }, 280);
    }
    /* высота заголовка и подзаголовка — по самому длинному слайду, чтобы кнопки не прыгали */
    function reserve() {
      [txt[1], txt[2]].forEach(function (el) { if (el) el.style.minHeight = ''; });
      var keep = [txt[1].innerHTML, txt[2].innerHTML], mh = [0, 0];
      imgs.forEach(function (im) {
        txt[1].innerHTML = im.dataset.title; txt[2].innerHTML = im.dataset.sub;
        mh[0] = Math.max(mh[0], txt[1].offsetHeight); mh[1] = Math.max(mh[1], txt[2].offsetHeight);
      });
      txt[1].innerHTML = keep[0]; txt[2].innerHTML = keep[1];
      txt[1].style.minHeight = mh[0] + 'px'; txt[2].style.minHeight = mh[1] + 'px';
    }
    /* мобилка: кадр не фоном под текстом, а отдельным блоком после подзаголовка — текст не ложится на рации */
    var imgBox = $('#heroImg'), ph = $('#heroPh'), mqM = window.matchMedia('(max-width: 760px)');
    function placeImg() {
      if (!imgBox || !ph) return;
      if (mqM.matches) { if (imgBox.parentNode !== ph) ph.appendChild(imgBox); }
      else if (imgBox.parentNode !== hero) hero.insertBefore(imgBox, hero.firstChild);
    }
    placeImg();
    if (mqM.addEventListener) mqM.addEventListener('change', function () { placeImg(); placeHot(); }); else mqM.addListener(function () { placeImg(); placeHot(); });
    if (txt[1] && txt[2]) {
      reserve();
      window.addEventListener('resize', reserve);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
    }
    function restart() {
      clearTimeout(timer);
      nav.classList.remove('is-run'); void nav.offsetWidth;
      if (still || stopped || hero.classList.contains('is-hold')) return;
      nav.classList.add('is-run');
      timer = setTimeout(function () { go(cur + 1); }, DUR);
    }
    /* мышь: после ручного выбора автосмена останавливается; тач: листается и дальше, таймер просто начинается заново */
    var hov = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    dots.forEach(function (d) { d.addEventListener('click', function () { if (hov) stopped = true; go(+d.dataset.i); }); });
    $$('.hero__arr', nav).forEach(function (b) { b.addEventListener('click', function () { stopped = true; go(cur + +b.dataset.dir); }); });
    /* пауза, пока курсор на баннере или открыта карточка точки */
    if (hov) hero.addEventListener('mouseenter', function () { hero.classList.add('is-hold'); clearTimeout(timer); nav.classList.remove('is-run'); });
    if (hov) hero.addEventListener('mouseleave', function () { hero.classList.remove('is-hold'); restart(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else restart(); });
    /* свайп на тач-экранах */
    var sx = null, sy = 0;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, ddy = e.changedTouches[0].clientY - sy; sx = null;
      if (e.target.closest('.hero__tasks')) return;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(ddy) * 1.5) { go(cur + (dx < 0 ? 1 : -1)); }
    }, { passive: true });
    restart();
  })();

  /* ---------- ИИ-подбор (демо) ---------- */
  $$('[data-ai]').forEach(function (b) { b.addEventListener('click', function () { var i = $('#aiIn'); i.value = b.dataset.ai; i.focus(); }); });
  var aiF = $('#aiForm');
  if (aiF) aiF.addEventListener('submit', function (e) { e.preventDefault(); toast('Здесь откроется чат с ИИ-консультантом'); });

  /* ---------- пункты самовывоза ---------- */
  $$('.pt').forEach(function (p) { p.addEventListener('click', function () { $$('.pt').forEach(function (x) { x.classList.toggle('is-on', x === p); }); }); });

  /* =========================================================
     КАРТОЧКА ТОВАРА
     ========================================================= */
  if (window.renderDevices) window.renderDevices();

  /* --- галерея --- */
  var track = $('#track'), qty = 1;
  if (track) {
    var slides = $$('.sl', track), th = $$('.gal__th button'), cur = 0;
    var dots = $('#dots');
    if (dots) dots.innerHTML = slides.map(function () { return '<i></i>'; }).join('');
    /* миниатюры: уменьшенные копии самих слайдов (cq-единицы масштабируют содержимое) */
    th.forEach(function (b, i) {
      if (!b.classList.contains('th-sl') || !slides[i]) return;
      var c = slides[i].cloneNode(true);
      c.removeAttribute('data-lbx'); c.removeAttribute('data-video');
      var w = document.createElement('span'); w.className = 'th-mini'; w.setAttribute('aria-hidden', 'true');
      w.appendChild(c); b.appendChild(w);
    });
    var go = function (i) { track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); };
    var mark = function () {
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i === cur && th[i] && th[i].classList.contains('is-on')) return;
      cur = i;
      $('#stage').classList.toggle('is-first', i === 0);
      th.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
      if (dots) $$('i', dots).forEach(function (d, j) { d.classList.toggle('is-on', j === i); });
      $('#cnt').textContent = (i + 1) + ' / ' + slides.length;
      $('.stage__nav--p').disabled = i === 0;
      $('.stage__nav--n').disabled = i === slides.length - 1;
    };
    track.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
    th.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); b.addEventListener('mouseenter', function () { if (matchMedia('(hover:hover)').matches) track.scrollTo({ left: i * track.clientWidth }); }); });
    $('.stage__nav--p').addEventListener('click', function () { go(Math.max(0, cur - 1)); });
    $('.stage__nav--n').addEventListener('click', function () { go(Math.min(slides.length - 1, cur + 1)); });
    window.addEventListener('resize', function () { track.scrollLeft = cur * track.clientWidth; });
    cur = -1; mark();

    /* лайтбокс */
    var lbx = $('#lbx'), frame = $('#lbxFrame'), ltr;
    var lmark = function () { var i = Math.round(ltr.scrollLeft / Math.max(1, ltr.clientWidth)); $('#lbxCnt').textContent = (i + 1) + ' / ' + slides.length; };
    window.openLbx = function (i) {
      frame.innerHTML = '<div class="track">' + track.innerHTML + '</div>';
      ltr = $('.track', frame);
      lbx.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(function () { ltr.style.scrollBehavior = 'auto'; ltr.scrollLeft = i * ltr.clientWidth; ltr.style.scrollBehavior = ''; lmark(); });
      ltr.addEventListener('scroll', function () { requestAnimationFrame(lmark); }, { passive: true });
      $$('.sl', ltr).forEach(function (s) { s.addEventListener('click', function () { if (s.classList.contains('sl--hero') || s.classList.contains('sl--photo')) s.classList.toggle('is-z'); }); });
    };
    track.addEventListener('click', function (e) {
      var s = e.target.closest('.sl');
      if (!s) return;
      if (s.hasAttribute('data-video')) { location.hash = '#video'; return; }
      window.openLbx(slides.indexOf(s));
    });
    $('.stage__zoom').addEventListener('click', function () { window.openLbx(Math.max(0, cur)); });
    $('.lbx__nav--p').addEventListener('click', function () { ltr.scrollBy({ left: -ltr.clientWidth, behavior: 'smooth' }); });
    $('.lbx__nav--n').addEventListener('click', function () { ltr.scrollBy({ left: ltr.clientWidth, behavior: 'smooth' }); });
    $('[data-lbx-close]').addEventListener('click', closeLbx);
  }
  function closeLbx() { var l = $('#lbx'); if (l && l.classList.contains('is-open')) { l.classList.remove('is-open'); document.body.style.overflow = ''; } }

  /* --- комплект 1/2/4 шт --- */
  var segBtns = $$('.seg button');
  segBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      segBtns.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
      var p = +b.dataset.price, o = +b.dataset.old; qty = +b.dataset.qty;
      $('#price').textContent = rub(p);
      $('#old').textContent = rub(o);
      $('#disc').textContent = '−' + rub(o - p);
      $('#per').textContent = qty === 1 ? 'Цена за 1 рацию' : qty + ' рации по ' + rub(p / qty) + ' — выгода ' + rub(6900 * qty - p) + ' к цене за штуку';
      $('#kitName').textContent = qty === 1 ? '1 рация' : qty + ' рации';
      $('#parts').textContent = '4 × ' + rub(Math.ceil(p / 4));
      $('#bon').textContent = Math.round(p * 0.03);
      $$('[data-price-mirror]').forEach(function (x) { x.textContent = rub(p); });
    });
  });

  /* --- источник дальности --- */
  $$('#srcsw button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#srcsw button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      var src = b.dataset.src;
      $$('.rng__b b').forEach(function (v) {
        v.classList.add('is-fade');
        setTimeout(function () { v.textContent = v.dataset[src]; v.classList.remove('is-fade'); }, 160);
      });
      $$('.rng__tag').forEach(function (t, i) {
        var our = src === 'our';
        var expert = i === 3 && our;
        t.classList.toggle('is-our', our && !expert);
        t.innerHTML = '<svg class="ico"><use href="#i-' + (our ? (expert ? 'user' : 'check') : 'doc') + '"/></svg>' + (our ? (expert ? 'Экспертная оценка' : 'Наши испытания') : 'Данные производителя');
      });
    });
  });

  /* --- видео-плейлист --- */
  $$('#vlist button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#vlist button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      $('#vcap').innerHTML = b.dataset.t + '<small>' + b.dataset.d + ' · плеер загрузится по нажатию</small>';
    });
  });
  var vp = $('#vplayer');
  if (vp) vp.addEventListener('click', function () { toast('Здесь запустится ролик с RUTUBE'); });

  /* --- соберите комплект --- */
  var bndG = $('#bndG');
  function bundle() {
    var base = 6900, tot = base, eco = 0, li = ['<li><span>Baofeng DR-1801UV</span><span>' + rub(base) + '</span></li>'];
    $$('input[type=checkbox]', bndG).forEach(function (c) {
      c.closest('.bi').classList.toggle('is-on', c.checked);
      if (!c.checked) return;
      var p = +c.dataset.price, d = Math.round(p * 0.95);
      tot += d; eco += p - d;
      li.push('<li><span>' + c.dataset.name + '</span><span>' + rub(d) + '</span></li>');
    });
    $('#bList').innerHTML = li.join('');
    $('#bTot').textContent = rub(tot);
    $('#bEco').textContent = eco ? 'Экономия ' + rub(eco) : 'Добавьте аксессуары — скидка 5%';
    $('#bAdd').lastChild.textContent = li.length > 1 ? 'Добавить комплект' : 'Добавить рацию';
  }
  if (bndG) { bndG.addEventListener('change', bundle); bundle(); $('#bAdd').addEventListener('click', function () { cartN += $$('.bi.is-on', bndG).length; $$('[data-cart]').forEach(function (x) { x.textContent = cartN; }); toast('Комплект добавлен в корзину'); }); }

  /* --- характеристики --- */
  var sm = $('#specsMore');
  if (sm) sm.addEventListener('click', function () {
    var on = $('#specsBox').classList.toggle('is-all');
    sm.firstChild.textContent = on ? 'Свернуть ' : 'Все\u00a0характеристики ';
    $('.ico', sm).style.transform = on ? 'rotate(180deg)' : '';
  });

  /* --- поделиться --- */
  var sh = $('[data-share]');
  if (sh) sh.addEventListener('click', function () { try { navigator.clipboard.writeText(location.href); } catch (e) {} toast('Ссылка скопирована'); });

  /* --- якорное меню и мобильная панель --- */
  var pnav = $('#pnav'), mbar = $('#mbar'), buy = $('#buy');
  var navLinks = $$('.pnav__l a');
  var navList = $('.pnav__l');
  if (navList) {
    var navFade = function () { navList.classList.toggle('is-scrolled', navList.scrollLeft > 4); navList.classList.toggle('is-end', navList.scrollLeft + navList.clientWidth >= navList.scrollWidth - 4); };
    window.addEventListener('resize', navFade);
    navList.addEventListener('scroll', navFade, { passive: true }); navFade();
  }
  function onPp() {
    if (pnav) {
      var top = pnav.getBoundingClientRect().top;
      pnav.classList.toggle('is-stuck', top <= (hdr ? hdr.offsetHeight : 68) + 1);
      var y = (hdr ? hdr.offsetHeight : 68) + pnav.offsetHeight + 40, act = null;
      navLinks.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s && s.getBoundingClientRect().top <= y) act = a; });
      navLinks.forEach(function (a) { a.classList.toggle('is-on', a === (act || navLinks[0])); });
      if (act && act.dataset.vis !== '1') { navLinks.forEach(function (a) { a.dataset.vis = ''; }); act.dataset.vis = '1'; var l = act.parentNode, lr = l.getBoundingClientRect(), ar = act.getBoundingClientRect(); l.scrollTo({ left: Math.max(0, l.scrollLeft + (ar.left - lr.left) - (lr.width - ar.width) / 2), behavior: 'smooth' }); }
    }
    if (mbar && buy) mbar.classList.toggle('is-on', buy.getBoundingClientRect().bottom < 0);
  }

  /* --- общий обработчик прокрутки --- */
  function onScroll() { onHdr(); onRv(); onPp(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { placeHot(); onScroll(); });
  if (heroImg) { if (heroImg.complete) placeHot(); else heroImg.addEventListener('load', placeHot); }
  placeHot(); onScroll();
  window.addEventListener('load', function () { placeHot(); onScroll(); });
})();

/* ---------- ИИ-блок: демонстрация диалога ---------- */
(function () {
  var demo = document.getElementById('aiDemo');
  if (!demo) return;
  var body = demo.querySelector('.chat__b');
  var card = demo.querySelector('.demo__card');
  var items = Array.prototype.slice.call(body.querySelectorAll('.dm'));
  var get = function (sel) { return body.querySelector(sel); };
  var me1 = items[0], typing = get('.typing'), bot = get('.msg--bot'), me2 = items[3], scan = get('.scan'), recs = get('.chat__recs');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function on(el) { el.classList.add('is-on'); void el.offsetWidth; el.classList.add('is-in'); }
  function off(el) { el.classList.remove('is-on', 'is-in'); }
  function reset() { items.forEach(off); demo.classList.remove('is-out'); }

  // высота финального состояния, чтобы карточка не прыгала
  function measure() {
    demo.style.setProperty('--dm-h', '0px');
    [me1, bot, me2, recs].forEach(function (el) { el.classList.add('is-on', 'is-in'); });
    var h = body.offsetHeight;
    reset();
    demo.style.setProperty('--dm-h', h + 'px');
  }

  if (reduce) { [me1, bot, me2, recs].forEach(function (el) { el.classList.add('is-on', 'is-in'); }); return; }

  measure();
  window.addEventListener('resize', function () { if (!running) measure(); });

  var visible = false, running = false, timer;
  var steps = [
    [500, function () { on(me1); }],
    [900, function () { on(typing); }],
    [1500, function () { off(typing); on(bot); }],
    [1600, function () { on(me2); }],
    [800, function () { on(scan); }],
    [1900, function () { off(scan); on(recs); }],
    [4800, function () { demo.classList.add('is-out'); }],
    [600, function () { reset(); }]
  ];
  function run(i) {
    if (!visible) { running = false; return; }
    running = true;
    var s = steps[i % steps.length];
    timer = setTimeout(function () { s[1](); run(i + 1); }, s[0]);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !running) { reset(); run(0); }
      if (!visible) { clearTimeout(timer); running = false; }
    }, { threshold: .35 }).observe(demo);
  } else { visible = true; run(0); }

  // лёгкий 3D-наклон за курсором
  if (window.matchMedia('(hover: hover)').matches) {
    demo.addEventListener('mousemove', function (e) {
      var r = demo.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
    });
    demo.addEventListener('mouseleave', function () { card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); });
  }
})();

/* ===== плавающие кнопки: «наверх» и меню связи ===== */
(function () {
  var t = document.getElementById('totop'), fab = document.getElementById('fab'), fb = document.getElementById('fabBtn');
  if (t) {
    var upd = function () { t.classList.toggle('is-on', scrollY > innerHeight * 1.2); };
    addEventListener('scroll', upd, { passive: true }); upd();
    t.addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });
  }
  if (fab && fb) {
    var set = function (on) { fab.classList.toggle('is-open', on); fb.setAttribute('aria-expanded', on); };
    fb.addEventListener('click', function (e) { e.stopPropagation(); set(!fab.classList.contains('is-open')); });
    fab.querySelectorAll('.fab__list a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('click', function (e) { if (!fab.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }
})();

/* ===== Яндекс Карта пунктов выдачи (как в первой версии): метки из .pt[data-ll], цвет метки = акцент темы ===== */
(function () {
  var box = document.getElementById('yaMap'); if (!box) return;
  var acc = function () { return getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#3355FF'; };
  var load = function () {
    if (box.dataset.loaded) return; box.dataset.loaded = '1';
    var s = document.createElement('script');
    s.charset = 'utf-8'; s.async = true; s.src = box.dataset.src;
    s.onload = function () { if (window.ymaps) ymaps.ready(init); };
    document.head.appendChild(s);
  };
  var init = function () {
    var pts = [].slice.call(document.querySelectorAll('.pt[data-ll]'));
    var map = new ymaps.Map(box, { center: [47.29, 39.70], zoom: 11, controls: [] }, { suppressMapOpenBlock: false });
    map.controls.add('zoomControl', { size: 'small', position: { right: 12, top: 12 } }).add('geolocationControl', { position: { right: 12, top: 84 } });
    map.behaviors.disable('scrollZoom');
    if (matchMedia('(pointer:coarse)').matches) map.behaviors.disable('drag'); /* на тач-экранах карта не перехватывает прокрутку */
    var marks = pts.map(function (pt) {
      var ll = pt.dataset.ll.split(',').map(Number);
      var name = pt.querySelector('b').textContent.replace(/^\d+/, '').trim(), addr = pt.querySelector('p').textContent;
      var hours = pt.querySelector('li') ? pt.querySelector('li').textContent : '';
      var tel = pt.dataset.tel || '';
      var pm = new ymaps.Placemark(ll, {
        hintContent: addr,
        balloonContentHeader: name,
        balloonContentBody: addr + '<br>' + hours + (tel ? '<br><a href="tel:' + tel.replace(/[^\d+]/g, '') + '">' + tel + '</a>' : '') +
          '<br><a href="https://yandex.ru/maps/?rtext=~' + ll.join('%2C') + '&rtt=auto" target="_blank" rel="noopener">Построить маршрут</a>'
      }, { preset: 'islands#dotIcon', iconColor: acc() });
      map.geoObjects.add(pm);
      pt.addEventListener('click', function () {
        if (matchMedia('(max-width:900px)').matches) box.closest('.map').scrollIntoView({ behavior: 'smooth', block: 'center' });
        map.setCenter(ll, 15, { duration: 400 }).then(function () { pm.balloon.open(); });
      });
      return pm;
    });
    /* все точки в кадре; справа отступ больше — там кнопки масштаба */
    var fit = function () { if (marks.length > 1) map.setBounds(map.geoObjects.getBounds(), { checkZoomRange: true, zoomMargin: [64, 72, 48, 56] }); };
    fit();
    /* размер карты изменился (поворот экрана, смена ширины окна, переход на мобильную раскладку) — подогнать карту и снова показать все точки */
    if (window.ResizeObserver) {
      var lastW = box.offsetWidth, lastH = box.offsetHeight, rt;
      new ResizeObserver(function () {
        if (box.offsetWidth === lastW && box.offsetHeight === lastH) return;
        lastW = box.offsetWidth; lastH = box.offsetHeight;
        clearTimeout(rt); rt = setTimeout(function () { map.container.fitToViewport(); if (!map.balloon.isOpen()) fit(); }, 150);
      }).observe(box);
    }
    /* «По всей России» — вернуть обзор обеих точек */
    document.querySelectorAll('.pt:not([data-ll])').forEach(function (p) { p.addEventListener('click', function () { map.balloon.close(); fit(); }); });
    /* смена палитры — перекрасить метки */
    new MutationObserver(function () { marks.forEach(function (m) { m.options.set('iconColor', acc()); }); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    box.closest('.map').classList.add('is-loaded');
  };
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
})();

/* ===== B2B: анимированное окно кабинета организации ===== */
(function () {
  var lk = document.getElementById('lkDemo'); if (!lk) return;
  var win = lk.querySelector('.lk__win'), cur = lk.querySelector('.lk__cur'), chip = lk.querySelector('.lk__st--wait');
  var cnt = document.getElementById('lkCnt'), left = document.getElementById('lkLeft'), prog = document.getElementById('lkProg');
  var GOAL = 2000, FROM = 1000, TO = 1250;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };
  var setBal = function (n) { cnt.textContent = fmt(n); left.textContent = fmt(GOAL - n); prog.style.width = (n / GOAL * 100) + '%'; };
  var cls = ['s1', 's2', 's3', 's4', 's5', 'is-out'];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { lk.classList.add('s1', 's3', 's4', 's5'); setBal(TO); return; }
  /* курсор: стартует снизу справа, едет к статусу счёта */
  var aim = function (start) {
    var w = win.getBoundingClientRect(), c = chip.getBoundingClientRect();
    var x = start ? w.width * .82 : c.left - w.left + c.width * .55, y = start ? w.height * .98 : c.top - w.top + c.height * .5;
    cur.style.setProperty('--cx', x + 'px'); cur.style.setProperty('--cy', y + 'px');
  };
  var count = function () {
    var t0 = performance.now(), d = 1300;
    (function f(t) { var p = Math.max(0, Math.min(1, (t - t0) / d)), e = 1 - Math.pow(1 - p, 3); setBal(Math.round(FROM + (TO - FROM) * e)); if (p < 1) requestAnimationFrame(f); })(t0);
  };
  var timers = [], running = false;
  var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var run = function () {
    timers.forEach(clearTimeout); timers = [];
    lk.classList.remove.apply(lk.classList, cls); setBal(FROM); aim(true);
    at(300, function () { lk.classList.add('s1'); });
    at(1900, function () { aim(true); lk.classList.add('s2'); });
    at(2100, function () { aim(false); });
    at(3300, function () { lk.classList.add('s3'); });
    at(4100, function () { lk.classList.add('s4'); count(); });
    at(5600, function () { lk.classList.add('s5'); });
    at(9500, function () { lk.classList.add('is-out'); });
    at(10100, run);
  };
  var stop = function () { timers.forEach(clearTimeout); timers = []; };
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && !running) { running = true; run(); } else if (!e.isIntersecting && running) { running = false; stop(); } });
  }, { threshold: .3 }).observe(lk);
})();

/* ===== Отзывы: слайдер ===== */
(function () {
  var tr = document.getElementById('revTrack'); if (!tr) return;
  var bs = document.querySelectorAll('[data-rev]');
  var step = function () { var c = tr.querySelector('.rev'); return c ? c.offsetWidth + parseFloat(getComputedStyle(tr).columnGap || 16) : tr.clientWidth; };
  var upd = function () {
    var max = tr.scrollWidth - tr.clientWidth - 2;
    bs.forEach(function (b) { b.disabled = b.dataset.rev < 0 ? tr.scrollLeft <= 2 : tr.scrollLeft >= max; });
  };
  bs.forEach(function (b) { b.addEventListener('click', function () { tr.scrollBy({ left: step() * b.dataset.rev, behavior: 'smooth' }); setTimeout(upd, 600); }); });
  tr.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
  addEventListener('resize', upd); upd();
})();

/* ===== Отзывы: пагинация точками ===== */
(function () {
  var tr = document.getElementById('revTrack'), box = document.getElementById('revDots'); if (!tr || !box) return;
  var step = function () { var c = tr.querySelector('.rev'); return c ? c.offsetWidth + parseFloat(getComputedStyle(tr).columnGap || 16) : tr.clientWidth; };
  var n = 0;
  var build = function () {
    var cnt = Math.max(1, Math.round((tr.scrollWidth - tr.clientWidth) / step()) + 1);
    if (cnt === n) return mark(); n = cnt; box.innerHTML = '';
    for (var i = 0; i < cnt; i++) (function (i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Отзывы, страница ' + (i + 1));
      b.addEventListener('click', function () { tr.scrollTo({ left: i * step(), behavior: 'smooth' }); });
      box.appendChild(b);
    })(i);
    box.hidden = cnt < 2; mark();
  };
  var mark = function () {
    var max = tr.scrollWidth - tr.clientWidth, i = tr.scrollLeft >= max - 2 ? n - 1 : Math.round(tr.scrollLeft / step());
    [].forEach.call(box.children, function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-current', k === i); });
  };
  tr.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true });
  addEventListener('resize', build); build();
})();

/* ===== плавающие кнопки: скрыть у самого низа страницы, показать при скролле вверх ===== */
(function () {
  var els = [document.getElementById('fab'), document.getElementById('totop')].filter(Boolean); if (!els.length) return;
  var last = scrollY, hid = false;
  var set = function (h) {
    if (h === hid) return; hid = h;
    els.forEach(function (e) { e.classList.toggle('is-hid', h); if (h) { e.classList.remove('is-open'); var b = e.querySelector('#fabBtn'); if (b) b.setAttribute('aria-expanded', false); } });
  };
  addEventListener('scroll', function () {
    var y = scrollY, end = y + innerHeight >= document.documentElement.scrollHeight - 40;
    if (y < last - 2) set(false); else if (end) set(true);
    last = y;
  }, { passive: true });
})();

/* ===== Меню каталога (мега-меню, данные из первой версии) ===== */
(function () {
  var mega = document.getElementById('mega'), btn = document.getElementById('catBtn'), scrim = document.getElementById('scrim'), hdr = document.getElementById('hdr');
  if (!mega || !btn) return;
  var M = [
    { n: 'Рации', i: 'radio', c: 814, h: 'catalog.html', cols: [['Портативные', 40, 'catalog.html'], ['Автомобильные', 118], ['Си-Би (27\u00a0МГц)', 64], ['DMR (цифровые)', 10, 'catalog.html?std=dmr'], ['LPD/PMR без\u00a0регистрации', 11, 'catalog.html?nr=1'], ['Базовые и\u00a0ретрансляторы', 25], ['Комплекты', 18]],
      t: [['Для\u00a0охоты и\u00a0рыбалки', 'pur=hunt%2Cfish'], ['Для\u00a0стройки и\u00a0склада', 'pur=build'], ['Для\u00a0охраны', 'pur=guard'], ['Для\u00a0кафе и\u00a0ресторанов', 'pur=cafe'], ['Для\u00a0дальнобоя', 'pur=car'], ['Для\u00a0туризма', 'pur=tour']], b: ['Motorola', 'Kenwood', 'Baofeng', 'Midland', 'Lira', 'TYT', 'Yaesu', 'Icom'], lst: 'catalog.html' },
    { n: 'Антенны', i: 'antenna', c: 186, cols: [['Для\u00a0портативных', 38], ['Автомобильные', 96], ['Базовые', 24], ['Си-Би', 28]], t: ['Врезные', 'На\u00a0магните', 'Для\u00a0дальнобоя'], b: ['Optim', 'Sirio', 'Alan', 'Lemm'] },
    { n: 'Аксессуары для\u00a0раций', i: 'headset', c: 233, cols: [['Гарнитуры', 31], ['Аккумуляторы', 35], ['Зарядные устройства', 30], ['Чехлы и\u00a0крепления', 70], ['Кабели программирования', 12]], t: ['Скрытого ношения', 'Для\u00a0шумных мест'], b: ['Motorola', 'Kenwood', 'Midland', 'Optim'] },
    { n: 'Диктофоны', i: 'mic', c: 95, cols: [['Портативные', 41], ['Мини-диктофоны', 52], ['Аксессуары', 14]], t: ['Для\u00a0журналистов', 'Для\u00a0переговоров', 'Для\u00a0лекций'], b: ['EDIC-mini', 'Soroka', 'Ritmix'] },
    { n: 'Усиление GSM\u00a0/\u00a04G', i: 'signal', c: 153, cols: [['Комплекты усиления', 28], ['Антенны', 34], ['Кабели и\u00a0разъёмы', 22]], t: ['Для\u00a0дачи', 'Для\u00a0офиса', 'Для\u00a0склада'], b: ['VEGATEL', 'Titan', 'Kroks'] },
    { n: 'Питание', i: 'bolt', c: 465, cols: [['Блоки питания', 29], ['Аккумуляторы', 66], ['Сетевые адаптеры', 18]], t: ['Для\u00a0базовых станций', 'Резервное питание'], b: ['Alan', 'Optim', 'Robiton'] },
    { n: 'Провода и\u00a0кабели', i: 'chip', c: 79, cols: [['Электрический кабель', 38], ['Коаксиальный кабель', 17], ['Витая пара', 9], ['Разъёмы и\u00a0переходники', 59]], t: ['Кабель на\u00a0метраж'], b: ['Sirio', 'Optim'] },
    { n: 'Прочее', i: 'box', c: 32, cols: [['Фонари', 32], ['Измерительные приборы', 6]], t: [], b: [] },
    { n: 'Уценка', i: 'percent', c: 21, cols: [['Уценённые', 8], ['Сток и\u00a0витринные образцы', 7], ['Восстановленные', 4], ['Бывшие в\u00a0употреблении', 2]], t: [], b: [] }
  ];
  var ico = function (n) { return '<svg class="ico"><use href="#i-' + n + '"/></svg>'; };
  var side = document.getElementById('megaSide'), body = document.getElementById('megaBody');
  side.innerHTML = M.map(function (s, k) { return '<button type="button" data-i="' + k + '"' + (k ? '' : ' class="is-on"') + '><i>' + ico(s.i) + '</i><span>' + s.n + '</span><small>' + s.c + '</small>' + ico('chev') + '</button>'; }).join('') +
    '<a class="mega__all" href="categories.html" data-mega-close><i>' + ico('grid') + '</i><span>Весь каталог</span>' + ico('arr') + '</a>';
  var sideB = side.querySelectorAll('button');
  var show = function (k) {
    var s = M[k];
    [].forEach.call(sideB, function (b, j) { b.classList.toggle('is-on', j === k); });
    body.innerHTML = '<button type="button" class="mega__back">' + ico('arl') + 'Все разделы</button>' +
      '<div class="mega__title"><h3>' + s.n + '</h3><a href="' + (s.h || '#') + '" class="link">Весь раздел ' + ico('arr') + '</a></div>' +
      '<div class="mega__cols"><div><h4>Подразделы</h4><ul>' + s.cols.map(function (c) { return '<li><a href="' + (c[2] || '#') + '">' + c[0] + '<small>' + c[1] + '</small></a></li>'; }).join('') + '</ul></div>' +
      (s.t.length ? '<div><h4>По&nbsp;задаче</h4><ul>' + s.t.map(function (c) { var t = [].concat(c); return '<li><a href="' + (t[1] && s.lst ? s.lst + '?' + t[1] : '#') + '">' + t[0] + '</a></li>'; }).join('') + '</ul></div>' : '') + '</div>' +
      (s.b.length ? '<div class="mega__brands"><h4>Бренды</h4><div>' + s.b.map(function (c) { return '<a href="' + (s.lst ? s.lst + '?brand=' + encodeURIComponent(c) : '#') + '">' + c + '</a>'; }).join('') + '</div></div>' : '');
  };
  show(0);
  var t, wide = matchMedia('(min-width: 901px)');
  [].forEach.call(sideB, function (b) {
    b.addEventListener('mouseenter', function () { if (!wide.matches) return; clearTimeout(t); t = setTimeout(function () { show(+b.dataset.i); }, 120); });
    b.addEventListener('mouseleave', function () { clearTimeout(t); });
    b.addEventListener('click', function () { show(+b.dataset.i); mega.classList.add('is-sub'); mega.scrollTop = 0; });
  });
  body.addEventListener('click', function (e) { if (e.target.closest('.mega__back')) mega.classList.remove('is-sub'); });
  var toggle = function (open) {
    open = open === undefined ? !mega.classList.contains('is-open') : open;
    mega.classList.toggle('is-open', open); if (!open) mega.classList.remove('is-sub');
    if (scrim) scrim.classList.toggle('is-on', open);
    btn.setAttribute('aria-expanded', open); var u = btn.querySelector('use'); if (u) u.setAttribute('href', open ? '#i-x' : '#i-grid');
    if (hdr) { hdr.classList.toggle('is-mega', open); hdr.classList.toggle('is-solid', open || scrollY > 40); }
    document.documentElement.classList.toggle('mega-lock', open && !wide.matches);
    /* бургер на планшете/мобиле: пока открыт каталог — крестик, закрывает каталог */
    var bg = document.getElementById('burger'); if (bg) { var bu = bg.querySelector('use'); if (bu) bu.setAttribute('href', open ? '#i-x' : '#i-menu'); bg.setAttribute('aria-label', open ? 'Закрыть каталог' : 'Меню'); }
  };
  btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
  if (scrim) scrim.addEventListener('click', function () { toggle(false); });
  mega.addEventListener('click', function (e) { if (e.target.closest('[data-mega-close]')) toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
})();

/* аккордеоны details[name]: открыт только один (запасной вариант для старых браузеров) */
(function () {
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d.open || !d.matches || !d.matches('details[name]')) return;
    document.querySelectorAll('details[name="' + d.getAttribute('name') + '"][open]').forEach(function (o) { if (o !== d) o.open = false; });
  }, true);
})();

/* мобильное меню: бургер, поиск, каталог */
(function () {
  var m = document.getElementById('mnav'), b = document.getElementById('burger');
  if (!m || !b) return;
  function set(on, focusSearch) {
    m.classList.toggle('is-open', on);
    m.setAttribute('aria-hidden', on ? 'false' : 'true');
    b.setAttribute('aria-expanded', on ? 'true' : 'false');
    document.body.classList.toggle('is-mnav', on);
    if (on && focusSearch) setTimeout(function () { document.getElementById('mnavQ').focus(); }, 320);
  }
  b.addEventListener('click', function (e) {
    var mg = document.getElementById('mega');
    if (mg && mg.classList.contains('is-open')) { e.stopPropagation(); var c = document.getElementById('catBtn'); if (c) c.click(); return; }
    set(!m.classList.contains('is-open'));
  });
  var s = document.getElementById('mSearch');
  if (s) s.addEventListener('click', function () { set(true, true); });
  m.addEventListener('click', function (e) {
    if (e.target.closest('[data-mnav-cat]')) { set(false); var c = document.getElementById('catBtn'); if (c) setTimeout(function () { c.click(); }, 50); return; }
    if (e.target.closest('[data-mnav-close]')) set(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) set(false); });
})();

/* нижнее меню: каталог и поиск */
(function () {
  var t = document.getElementById('tabbar'); if (!t) return;
  t.addEventListener('click', function (e) {
    if (e.target.closest('[data-tab-cat]')) { var c = document.getElementById('catBtn'); if (c) c.click(); }
    if (e.target.closest('[data-tab-search]')) { var s = document.getElementById('mSearch'); if (s) s.click(); }
  });
})();

/* нижнее меню: состояние кнопки «Каталог» = открыт ли каталог */
(function () {
  var t = document.getElementById('tabbar'), c = document.getElementById('catBtn'); if (!t || !c) return;
  var sync = function () { t.classList.toggle('is-cat', c.getAttribute('aria-expanded') === 'true'); };
  new MutationObserver(sync).observe(c, { attributes: true, attributeFilter: ['aria-expanded'] }); sync();
})();

/* ===== нижнее меню (мобилка): прячется, когда долистали до футера; при скролле вверх возвращается ===== */
(function () {
  var tb = document.getElementById('tabbar'), ftr = document.querySelector('.ftr'); if (!tb || !ftr) return;
  var last = scrollY, hid = false, B = document.body;
  var set = function (h) { if (h === hid) return; hid = h; tb.classList.toggle('is-hid', h); B.classList.toggle('is-tabhid', h); };
  /* на главной меню появляется только после начала прокрутки — на первом экране не перекрывает кнопки баннера */
  var hero = document.getElementById('hero');
  var onScroll = function () {
    var y = scrollY, inFtr = ftr.getBoundingClientRect().top < innerHeight - 20;
    if (tb.classList.contains('is-cat') || B.classList.contains('is-mnav')) { last = y; return; }
    if (hero && y < 80) set(true);
    else if (!inFtr) set(false);
    else if (y < last - 2) set(false);
    else if (y > last + 2) set(true);
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

/* ===== карточка товара, мобилка: плашка покупки и нижнее меню сменяют друг друга в одном месте =====
   вниз — плашка «цена · 1 клик · в корзину» вместо меню; вверх — меню; после «В корзину» — меню и отклик счётчика */
(function () {
  var mbar = document.getElementById('mbar'), tb = document.getElementById('tabbar'); if (!mbar || !tb) return;
  var B = document.body, last = scrollY, added = false;
  var set = function (on) { B.classList.toggle('is-buy', on); };
  addEventListener('scroll', function () {
    var y = scrollY;
    if (added || !mbar.classList.contains('is-on') || tb.classList.contains('is-cat')) set(false);
    else if (y > last + 4) set(true);
    else if (y < last - 4) set(false);
    last = y;
  }, { passive: true });
  var add = mbar.querySelector('[data-cart-add]');
  if (add) add.addEventListener('click', function () {
    added = true; set(false);
    var b = tb.querySelector('[data-cart]');
    if (b) { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }
  });
})();

/* Хлебные крошки на мобиле: длинная цепочка докручивается к текущей странице, слева — плавное затухание */
(function () {
  function fit() {
    [].forEach.call(document.querySelectorAll('.crumbs'), function (c) {
      var over = c.scrollWidth > c.clientWidth + 2;
      if (over) c.scrollLeft = c.scrollWidth;
      c.classList.toggle('is-long', over && c.scrollLeft > 0);
    });
  }
  window.addEventListener('load', fit);
  var c0 = document.querySelector('.crumbs');
  if (c0) c0.addEventListener('scroll', function () { c0.classList.toggle('is-long', c0.scrollLeft > 4); }, { passive: true });
})();

/* горизонтальные ленты табов/чипов: колесо мыши при наведении, перетаскивание зажатой кнопкой, тень-маска по краям */
(function () {
  function hs(el) {
    if (el._hs) return; el._hs = 1;
    function edges() {
      var max = el.scrollWidth - el.clientWidth;
      el.classList.toggle('is-scroll', max > 2);
      el.classList.toggle('is-s', el.scrollLeft > 2);
      el.classList.toggle('is-e', el.scrollLeft < max - 2);
    }
    el.addEventListener('scroll', edges, { passive: true });
    window.addEventListener('resize', edges);
    if (window.ResizeObserver) new ResizeObserver(edges).observe(el);
    if (window.MutationObserver) new MutationObserver(edges).observe(el, { childList: true, subtree: true });
    edges();
    el.addEventListener('wheel', function (e) {
      var max = el.scrollWidth - el.clientWidth; if (max <= 2) return;
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) d *= 32;
      if ((d < 0 && el.scrollLeft <= 0) || (d > 0 && el.scrollLeft >= max - 1)) return; /* на краю — отдаём прокрутку странице */
      e.preventDefault(); el.scrollLeft += d;
    }, { passive: false });
    var x0 = 0, s0 = 0, down = false, moved = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth - el.clientWidth <= 2) return;
      down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add('is-drag'); }
      if (moved) { el.scrollLeft = s0 - dx; e.preventDefault(); }
    });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; setTimeout(function () { el.classList.remove('is-drag'); }, 0); });
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  function scan() { document.querySelectorAll('.lchips, [data-hscroll]').forEach(hs); }
  scan();
  if (window.MutationObserver) new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  window.lrHScroll = scan;
})();

/* ===== вход выполнен (демо, localStorage lrAuth): иконка профиля в шапке и нижнем меню ведёт в личный кабинет ===== */
(function () {
  var auth = false; try { auth = localStorage.getItem('lrAuth') === '1'; } catch (e) {}
  if (!auth) return;
  Array.prototype.forEach.call(document.querySelectorAll('.hicons a[data-modal="mLogin"], .tabbar a[data-modal="mLogin"]'), function (a) {
    a.removeAttribute('data-modal'); a.href = 'account.html';
    if (a.closest('.hicons')) a.setAttribute('aria-label', 'Личный кабинет');
  });
})();

/* ===== кнопки-заглушки «скачать PDF» и т.п.: data-toast без data-close показывает уведомление ===== */
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-toast]:not([data-close])'); if (!b || b.closest('.mdl')) return;
  var t = document.getElementById('toast'); if (!t) return;
  e.preventDefault();
  t.querySelector('span').textContent = b.dataset.toast; t.classList.add('is-on');
  clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
});

/* строка поиска в шапке и мобильном меню: подсказки и переход на search.html?q= — в suggest.js */
