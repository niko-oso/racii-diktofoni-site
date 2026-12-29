/* Подсказки строки поиска (шапка и мобильное меню): с 2 букв — разделы/бренды и товары, внизу «Все результаты» → search.html?q=.
   Пустое поле — недавние и популярные запросы. Стрелки ↑↓ выбирают пункт, Enter — переход, Esc — закрыть.
   Логика отбора общая со страницей результатов (sq.js). Если на странице нет products.js — подгружаем при первом вводе. */
(function () {
  'use strict';
  var C = window.LR_SQ; if (!C) return;
  var NB = C.NB, esc = C.esc;
  var POP = ['рация для охоты', 'Baofeng UV-5R', 'без регистрации', 'цифровая DMR', 'антенна на авто', 'гарнитура'];
  var RK = 'lrSQ', MAXP = 4, MAXS = 4;

  /* ---------- недавние запросы ---------- */
  function recent() { try { var r = JSON.parse(localStorage.getItem(RK)); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function remember(q) {
    var r = recent().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); }); r.unshift(q);
    try { localStorage.setItem(RK, JSON.stringify(r.slice(0, 5))); } catch (e) {}
  }
  function go(q) { q = (q || '').trim(); if (!q) return false; remember(q); location.href = 'search.html?q=' + encodeURIComponent(q); return true; }

  /* ---------- товары ---------- */
  var R = null, loading = false, waiters = [];
  function rows(cb) {
    if (R) return cb();
    if (window.LR_R) { R = window.LR_R.map(C.row); return cb(); }
    waiters.push(cb); if (loading) return; loading = true;
    var s = document.createElement('script'); s.src = 'assets/js/products.js';
    s.onload = function () { R = (window.LR_R || []).map(C.row); waiters.splice(0).forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function find(q) {
    function run(ws) {
      var sc = C.scoreFor(ws), ps = [];
      (R || []).forEach(function (p) { var v = sc(p); if (v > 0) ps.push([v, p]); });
      ps.sort(function (a, b) { return b[0] - a[0]; });
      return { ws: ws, p: ps.map(function (x) { return x[1]; }), s: C.findS(ws) };
    }
    var r = run(C.words(q)); r.q = q;
    if (!r.p.length && !r.s.length) { var alt = C.swap(q), a = run(C.words(alt)); if (a.p.length || a.s.length) { a.q = alt; a.fix = true; return a; } }
    return r;
  }

  /* ---------- вывод ---------- */
  var ICO = function (id) { return '<svg class="ico"><use href="#' + id + '"/></svg>'; };
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; }
  function marker(ws) {
    var st = ws.map(C.stem).filter(function (w) { return w.length > 1; }).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    if (!st.length) return function (s) { return esc(s); };
    var re = new RegExp('((?<![0-9a-zа-яё])(?:' + st.join('|') + ')[0-9a-zа-яё-]*)', 'gi');
    return function (s) { return esc(s).replace(re, '<mark>$1</mark>'); };
  }
  function nb(s) { return s.replace(/ (\S{1,2}) /g, ' $1' + NB); }
  function htmlEmpty() {
    var r = recent(), h = '';
    if (r.length) h += '<div class="sq__g"><div class="sq__t"><span>Вы искали</span><button type="button" class="sq__clr" data-sq-clr>Очистить</button></div>' +
      r.map(function (q) { return '<div class="sq__rw"><a class="sq__i sq__r" href="search.html?q=' + encodeURIComponent(q) + '" data-q="' + esc(q) + '">' + ICO('i-clock') + '<span>' + esc(q) + '</span></a><button type="button" class="sq__rx" data-sq-del="' + esc(q) + '" aria-label="Удалить из истории">' + ICO('i-x') + '</button></div>'; }).join('') + '</div>';
    h += '<div class="sq__g"><div class="sq__t"><span>Часто ищут</span></div><div class="sq__chips">' +
      POP.map(function (q) { return '<a class="sq__i sq__chip" href="search.html?q=' + encodeURIComponent(q) + '" data-q="' + esc(q) + '">' + esc(q) + '</a>'; }).join('') + '</div></div>';
    return '<div class="sq__in sq__in--e">' + h + '</div>';
  }
  function htmlFound(r) {
    var mk = marker(r.ws), s = r.s.slice(0, MAXS), p = r.p.slice(0, MAXP), all = 'search.html?q=' + encodeURIComponent(r.q);
    if (!s.length && !p.length) {
      return '<div class="sq__in"><div class="sq__no"><b>По&nbsp;запросу «' + esc(r.q) + '» ничего не&nbsp;нашлось</b><span>Проверьте написание или&nbsp;подберите рацию по&nbsp;задаче</span>' +
        '<a class="sq__i link" href="podbor.html">' + ICO('i-spark') + 'Подбор рации за&nbsp;1&nbsp;минуту</a></div></div>';
    }
    var h = '<div class="sq__in">';
    if (r.fix) h += '<p class="sq__fix">' + ICO('i-info') + '<span>Показаны результаты по&nbsp;запросу <b>«' + esc(r.q) + '»</b></span></p>';
    h += '<div class="sq__cols' + (s.length && p.length ? '' : ' sq__cols--one') + '">';
    if (s.length) h += '<div class="sq__g"><div class="sq__t"><span>Разделы и&nbsp;бренды</span></div>' + s.map(function (x) {
      var brand = /^brands\//.test(x[2]);
      return '<a class="sq__i sq__s' + (brand ? ' sq__s--b' : '') + '" href="' + x[1] + '"><span class="sq__ic"><img src="assets/img/' + x[2] + '" alt="" loading="lazy"></span><span class="sq__tx"><b>' + mk(nb(x[0])) + '</b><small>' + x[3] + '</small></span></a>';
    }).join('') + '</div>';
    if (p.length) h += '<div class="sq__g"><div class="sq__t"><span>Товары</span></div>' + p.map(function (x) {
      return '<a class="sq__i sq__p" href="product.html"><span class="sq__ph"><img src="' + x.img + '" alt="" loading="lazy"></span><span class="sq__tx"><span class="sq__n">' + mk(x.n) + '</span>' +
        '<span class="sq__pr"><b>' + money(x.p) + '</b>' + (x.o > x.p ? '<s>' + money(x.o) + '</s>' : '') + (x.stock === 'wait' ? '<small>Ожидается</small>' : '') + '</span></span></a>';
    }).join('') + '</div>';
    h += '</div><a class="sq__i sq__all" href="' + all + '" data-q="' + esc(r.q) + '"><span>Все результаты по&nbsp;запросу «' + esc(r.q) + '»</span>' + ICO('i-arr') + '</a></div>';
    return h;
  }

  /* ---------- привязка к полю ---------- */
  function attach(inp, mobile) {
    var host = mobile ? inp.closest('.mnav__s') : inp.closest('.search'); if (!host) return;
    var box = document.createElement('div');
    box.className = 'sq' + (mobile ? ' sq--m' : ''); box.hidden = true; box.id = 'sq' + (mobile ? 'M' : 'H');
    inp.setAttribute('autocomplete', 'off'); inp.setAttribute('aria-controls', box.id); inp.setAttribute('aria-expanded', 'false');
    if (mobile) host.insertAdjacentElement('afterend', box); else host.appendChild(box);
    var pane = mobile ? inp.closest('.mnav__p') : null, act = -1, t = 0;

    function place() {
      if (mobile) return;
      var vw = document.documentElement.clientWidth, hr = host.getBoundingClientRect(), one = box.querySelector('.sq__cols--one, .sq__no'), w = Math.min(one ? 600 : 780, vw - 32);
      box.style.width = w + 'px';
      box.style.left = Math.round((vw - w) / 2 - hr.left) + 'px'; /* по центру экрана */
      box.classList.toggle('sq--narrow', w < 640);
    }
    function open() {
      box.hidden = false; inp.setAttribute('aria-expanded', 'true'); host.classList.add('is-sq'); if (pane) pane.classList.add('is-sq'); place();
    }
    function close() {
      box.hidden = true; inp.setAttribute('aria-expanded', 'false'); host.classList.remove('is-sq'); if (pane) pane.classList.remove('is-sq'); act = -1;
    }
    function render() {
      var q = inp.value.trim(); act = -1;
      if (q.length < 2) { box.innerHTML = htmlEmpty(); open(); return; }
      rows(function () { if (inp.value.trim() !== q) return; box.innerHTML = htmlFound(find(q)); open(); });
    }
    function items() { return Array.prototype.slice.call(box.querySelectorAll('.sq__i')); }
    function mark(i) {
      var it = items(); if (!it.length) return;
      act = (i + it.length) % it.length;
      it.forEach(function (a, k) { a.classList.toggle('is-act', k === act); });
      it[act].scrollIntoView({ block: 'nearest' });
    }

    inp.addEventListener('focus', render);
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 90); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (box.hidden) render(); e.preventDefault(); mark(act + (e.key === 'ArrowDown' ? 1 : -1)); return; }
      if (e.key === 'Escape') { if (!box.hidden) { e.preventDefault(); close(); } return; }
      if (e.key !== 'Enter') return;
      e.preventDefault();
      var a = act > -1 ? items()[act] : null;
      if (a) { if (a.dataset.q) remember(a.dataset.q); location.href = a.getAttribute('href'); return; }
      go(inp.value);
    });
    box.addEventListener('mousedown', function (e) { if (e.target.closest('.sq__i, .sq__clr, .sq__rx')) e.preventDefault(); });
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-sq-clr]')) { try { localStorage.removeItem(RK); } catch (x) {} render(); inp.focus(); return; }
      var del = e.target.closest('[data-sq-del]'); if (del) { var dq = del.dataset.sqDel; try { localStorage.setItem(RK, JSON.stringify(recent().filter(function (v) { return v !== dq; }))); } catch (x) {} render(); inp.focus(); return; }
      var a = e.target.closest('.sq__i'); if (a && a.dataset.q) remember(a.dataset.q);
    });
    document.addEventListener('pointerdown', function (e) { if (!box.hidden && !host.contains(e.target) && !box.contains(e.target)) close(); });
    window.addEventListener('resize', function () { if (!box.hidden) place(); });

    /* крестик «Очистить» — только когда в поле что-то набрано */
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'search__x'; x.setAttribute('aria-label', 'Очистить поиск'); x.hidden = true;
    x.innerHTML = ICO('i-x');
    host.insertBefore(x, box.parentNode === host ? box : null);
    var sync = function () { x.hidden = !inp.value; };
    inp.addEventListener('input', sync);
    x.addEventListener('mousedown', function (e) { e.preventDefault(); });
    x.addEventListener('click', function () { inp.value = ''; sync(); inp.focus(); render(); });
    setTimeout(sync, 0);

  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('.search input'), function (i) { attach(i, false); });
    var m = document.getElementById('mnavQ'); if (m) attach(m, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
