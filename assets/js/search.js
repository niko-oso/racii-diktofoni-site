/* Поиск (search.html?q=): разбор запроса, синонимы и исправление раскладки, вкладки «Товары / Разделы и подборки / Статьи»,
   состояние «Ничего не найдено». Подключается ДО catalog.js: тот отбирает товары через window.LR_SRCH.score и рисует листинг. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var url = new URLSearchParams(location.search);
  var RAW = (url.get('q') || '').trim().slice(0, 80);
  var NOFIX = url.get('nofix') === '1';
  /* общее ядро поиска — sq.js */
  var C = window.LR_SQ, NB = C.NB, esc = C.esc, plural = C.plural, norm = C.norm, swap = C.swap, words = C.words, stem = C.stem, scoreFor = C.scoreFor, findS = C.findS, findA = C.findA;

  /* ---------- запрос: как есть или в другой раскладке ---------- */
  var Q = RAW, WS = words(RAW), FIX = '';
  function quick(ws) {
    var sc = scoreFor(ws), n = (window.LR_R || []).filter(function (a) { return sc(C.row(a)); }).length;
    return n + findS(ws).length + findA(ws).length;
  }
  if (RAW && !NOFIX && !quick(WS)) {
    var alt = swap(RAW), aw = words(alt);
    if (quick(aw)) { FIX = RAW; Q = alt; WS = aw; }
  }

  var products = [];
  window.LR_SRCH = {
    q: Q,
    score: scoreFor(WS),
    ready: function (P) { products = P; }
  };

  /* ---------- вывод ---------- */
  function sTile(s) {
    var brand = /^brands\//.test(s[2]);
    return '<a class="sr-cat' + (brand ? ' sr-cat--brand' : '') + '" href="' + s[1] + '"><span class="sr-cat__ph"><img src="assets/img/' + s[2] + '" alt="" loading="lazy"></span><span><b>' + esc(s[0]).replace(/ (\S{1,2}) /g, ' $1' + NB) + '</b><small>' + s[3] + '</small></span></a>';
  }
  function aCard(a) {
    var t = esc(a[0]).replace(/ (\S{1,3}) /g, ' $1' + NB);
    return '<a class="sr-art" href="article.html"><span class="sr-art__ph"><img src="assets/img/' + a[3] + '" alt="" loading="lazy"></span><small>' + a[1] + ' · ' + a[2] + NB + plural(+a[2], 'минута', 'минуты', 'минут') + '</small><b>' + t + '</b></a>';
  }

  function init() {
    var qi = $('#srQ'); if (qi) qi.value = Q;
    var cb = $('#srClr'); if (cb && qi) cb.hidden = !qi.value; /* крестик очистки — сразу, раз запрос уже подставлен */
    $$('.search input, #mnavQ').forEach(function (i) { i.value = Q; });
    var secs = findS(WS), arts = findA(WS), np = products.length, total = np + secs.length + arts.length;
    var qq = '«' + esc(Q) + '»';
    document.title = (Q ? 'Поиск: ' + Q : 'Поиск по каталогу') + ' — «Лев Радио»';

    /* исправленная раскладка */
    var fix = $('#srFix');
    if (FIX) { fix.hidden = false; fix.innerHTML = '<svg class="ico"><use href="#i-info"/></svg><span>Показаны результаты по&nbsp;запросу <b>«' + esc(Q) + '»</b>. Искать <a href="search.html?q=' + encodeURIComponent(FIX) + '&amp;nofix=1">«' + esc(FIX) + '»</a>?</span>'; }

    var h1 = $('#srH'), res = $('#srRes'), emp = $('#srEmpty');
    if (!total) {
      h1.innerHTML = Q ? 'По&nbsp;запросу ' + qq + ' ничего не&nbsp;найдено' : 'Что будем искать?';
      $('#srSum').textContent = Q ? 'Проверьте запрос или&nbsp;напишите нам&nbsp;— найдём нужную модель.'.replace(/&nbsp;/g, NB) : 'Введите модель, бренд или задачу: например, «рация для охоты».';
      res.hidden = true; emp.hidden = false;
      var mi = $('#srAskM'); if (mi) mi.value = Q;
      document.body.classList.add('is-empty');
      return;
    }
    /* в заголовке — главное (товары, если есть), остальное — строкой ниже */
    var parts = [];
    if (np) parts.push([np, plural(np, 'найден', 'найдено', 'найдено'), plural(np, 'товар', 'товара', 'товаров')]);
    if (secs.length) parts.push([secs.length, plural(secs.length, 'найден', 'найдено', 'найдено'), plural(secs.length, 'раздел или подборка', 'раздела и подборки', 'разделов и подборок')]);
    if (arts.length) parts.push([arts.length, plural(arts.length, 'найдена', 'найдено', 'найдено'), plural(arts.length, 'статья', 'статьи', 'статей')]);
    var head = parts.shift();
    h1.innerHTML = 'По&nbsp;запросу ' + qq + ' ' + head[1] + ' <span class="nw">' + head[0] + NB + head[2] + '</span>';
    $('#srSum').textContent = '';

    /* плашка бренда: запрос — название бренда → логотип и ссылка на страницу бренда */
    var bs = secs.filter(function (s) { return /^brands\//.test(s[2]) && WS.some(function (w) { return norm(w) === norm(s[0]); }); })[0];
    var bx = $('#srBrand');
    if (bs && bx && np) {
      bx.innerHTML = '<span class="sr-brand__lg"><img src="assets/img/' + bs[2] + '" alt="' + esc(bs[0]) + '"></span><span class="sr-brand__t"><b>' + esc(bs[0]) + '</b><small>Официальный дилер · гарантия производителя</small></span><a class="link" href="' + bs[1] + '">Все товары бренда <svg class="ico"><use href="#i-arr"/></svg></a>';
      bx.hidden = false;
      secs = secs.filter(function (s) { return s !== bs; }); /* плитка бренда во вкладке «Разделы» не дублируется */
    }

    /* подсветка слов запроса в названиях товаров */
    var grid = $('#pgrid');
    if (grid && WS.length) {
      var st = WS.map(function (w) { return stem(w); }).filter(function (w) { return w.length > 1; }).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
      var re = st.length ? new RegExp('((?<![0-9a-zа-яё])(?:' + st.join('|') + ')[0-9a-zа-яё-]*)', 'gi') : null;
      var mark = function () {
        if (!re) return;
        $$('.pc__n', grid).forEach(function (a) { if (a.dataset.hl) return; a.dataset.hl = 1; a.innerHTML = esc(a.textContent).replace(re, '<mark>$1</mark>'); });
      };
      mark(); new MutationObserver(mark).observe(grid, { childList: true });
    }

    $('#srS').innerHTML = '<div class="sr-cats">' + secs.map(sTile).join('') + '</div>';
    $('#srA').innerHTML = '<div class="sr-arts">' + arts.map(aCard).join('') + '</div>';

    /* вкладки */
    var cnt = { p: np, s: secs.length, a: arts.length };
    var tabs = $$('[data-srt]'), cur = url.get('tab');
    tabs.forEach(function (b) { var k = b.dataset.srt; $('small', b).textContent = cnt[k]; b.disabled = !cnt[k]; b.hidden = !cnt[k]; });
    if (!cur || !cnt[cur]) cur = np ? 'p' : secs.length ? 's' : 'a';
    function show(k, push) {
      tabs.forEach(function (b) { var on = b.dataset.srt === k; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      $$('[data-srp]').forEach(function (p) { p.hidden = p.dataset.srp !== k; });
      if (push) { var u = new URLSearchParams(location.search); if (k === 'p') u.delete('tab'); else u.set('tab', k); try { history.replaceState(null, '', location.pathname + '?' + u.toString()); } catch (e) {} }
    }
    tabs.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.srt, true); }); });
    $('.sr-tabs').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var on = tabs.filter(function (b) { return !b.disabled; }), i = on.indexOf(document.activeElement); if (i < 0) return;
      var n = on[(i + (e.key === 'ArrowRight' ? 1 : on.length - 1)) % on.length]; n.focus(); n.click();
    });
    show(cur, false);
    /* нашлись только товары — вкладки не нужны */
    $('.sr-tabs').hidden = !cnt.s && !cnt.a;
  }

  /* строка поиска: пустой запрос не отправляем; крестик очищает */
  var f = $('#srF'), qi = $('#srQ'), clr = $('#srClr');
  if (f) f.addEventListener('submit', function (e) { if (!qi.value.trim()) { e.preventDefault(); qi.focus(); } });
  if (qi && clr) {
    var sync = function () { clr.hidden = !qi.value; };
    qi.addEventListener('input', sync);
    clr.addEventListener('click', function () { qi.value = ''; sync(); qi.focus(); });
    setTimeout(sync, 0);
  }

  /* «Напишите модель — найдём и перезвоним» (форма 2.6.1.1 с подставленным запросом) */
  var af = $('#srAsk');
  if (af) {
    var tel = $('[name=tel]', af), dg = function (v) { return (v || '').replace(/\D/g, ''); };
    tel.addEventListener('input', function () {
      var d = dg(tel.value); if (!d) { tel.value = ''; return; }
      if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
      var r = '+7'; if (d.length > 1) r += ' (' + d.slice(1, 4); if (d.length >= 4) r += ')'; if (d.length > 4) r += ' ' + d.slice(4, 7); if (d.length > 7) r += '-' + d.slice(7, 9); if (d.length > 9) r += '-' + d.slice(9, 11);
      tel.value = r; tel.closest('label').classList.remove('is-bad');
    });
    af.addEventListener('submit', function (e) {
      e.preventDefault();
      if (dg(tel.value).length < 11) { tel.closest('label').classList.add('is-bad'); tel.focus(); return; }
      af.hidden = true; $('#srAskOk').hidden = false;
    });
  }

  /* catalog.js подключён после — запускаемся, когда он отработал */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
