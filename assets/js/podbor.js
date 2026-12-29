/* Подбор рации (квиз, ТЗ 2.5.7 и 4.3.3): 7 шагов (группа → уточнение → …; шаги с одним вариантом пропускаются) → 3 модели в наличии с метками
   «Оптимальный», «Бюджетный», «С запасом». Ответы — в sessionStorage и в адресе (?a=…). */
(function () {
  'use strict';
  var root = document.getElementById('pq'); if (!root) return;
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n) { return '<svg class="ico"><use href="#i-' + n + '"/></svg>'; };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; };
  var num = function (n) { return String(Math.round(n * 10) / 10).replace('.', ','); };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };

  /* ---------- товары (общие данные products.js) ---------- */
  var IMG = { U: 'assets/img/products/uv5r.webp', D: 'assets/img/products/dr1801.webp', G: 'assets/img/products/gxt1000.webp', T: 'assets/img/cats/pmr.webp', M: 'assets/img/cats/dmr.webp', I: 'assets/img/cats/portable.webp', Q: 'assets/img/cats/portable.webp' };
  var P = (window.LR_R || []).map(function (a) {
    return { id: a[0], n: a[1].replace(/ (\d) (шт|Вт)/g, ' $1' + NB + '$2'), b: a[2], img: IMG[a[3]], p: a[4], o: a[5], std: a[6], band: a[7].split(' '), pw: a[8], ip: a[9], bat: a[10], rc: a[11], ro: a[12],
      pur: a[13].split(' '), nr: a[14].indexOf('n') > -1, enc: a[14].indexOf('e') > -1, ok: a[14].indexOf('k') > -1, stock: a[18], pop: a[22] };
  });

  /* ---------- шаги (стартовые варианты из ТЗ 2.5.7.1) ----------
     Сначала 4 крупные группы, затем уточнение внутри группы (2–4 варианта): меньше выбора на экране,
     а для подбора по-прежнему известна конкретная задача (pur товаров). */
  var GRP = { service: 'cafe hotel trade', object: 'build stock ind guard', road: 'trans auto', out: 'tour agri self' };
  var STEPS = [
    { k: 'grp', q: 'Для чего нужна рация?', type: 'ic', line: false, o: [
      ['service', 'Сфера услуг', 'cup', '', '', 'кафе, гостиница, магазин'], ['object', 'Объект и\u00a0производство', 'helmet', '', '', 'стройка, склад, охрана'],
      ['road', 'В\u00a0дороге', 'truck', '', '', 'транспорт, свой автомобиль'], ['out', 'Отдых и\u00a0загород', 'tent', '', '', 'туризм, охота, хозяйство']] },
    { k: 'task', q: 'Уточните задачу', type: 'ic', o: [
      ['cafe', 'Кафе и\u00a0рестораны', 'cup', 'cafe', 'ресторан'], ['hotel', 'Гостиница', 'bed', 'cafe', 'гостиница'], ['trade', 'Магазин, торговый центр', 'cart', 'cafe build', 'торговля'],
      ['build', 'Стройка', 'helmet', 'build', 'стройка'], ['stock', 'Склад и\u00a0логистика', 'box', 'build', 'склад'], ['ind', 'Производство, энергетика', 'factory', 'build guard', 'производство'], ['guard', 'Охрана', 'guard', 'guard', 'охрана'],
      ['trans', 'Транспортная компания', 'truck', 'car', 'транспорт'], ['auto', 'Личный автомобиль', 'car', 'car', 'автомобиль'],
      ['tour', 'Туризм, охота, рыбалка', 'mount', 'hunt fish tour', 'туризм и\u00a0охота'], ['agri', 'Фермерское хозяйство', 'leaf', 'build hunt', 'сельхоз'], ['self', 'Для\u00a0семьи и\u00a0дачи', 'heart', 'fam tour', 'для\u00a0себя']] },
    { k: 'dist', q: 'На\u00a0каком расстоянии связь?', type: 'meter', o: [
      ['in', 'Внутри здания', 1, 0.5, 'внутри здания', 'несколько этажей'], ['1', 'До\u00a01\u00a0км', 2, 1, 'до\u00a01\u00a0км', 'двор, этаж, площадка'], ['3', '1–3\u00a0км', 3, 3, '1–3\u00a0км', 'территория, посёлок'],
      ['10', '3–10\u00a0км', 4, 5, '3–10\u00a0км', 'большая территория, трасса'], ['far', 'Больше 10\u00a0км', 5, 10, 'больше 10\u00a0км', 'между населёнными пунктами']] },
    { k: 'place', q: 'Где будете использовать?', type: 'photo', o: [
      ['city', 'Город / здание', 'range2-city.jpg', 'в\u00a0городе'], ['forest', 'Лес', 'range2-forest.jpg', 'в\u00a0лесу'], ['open', 'Открытая местность / вода', 'range2-water.jpg', 'на\u00a0открытой местности'], ['car', 'В\u00a0автомобиле', 'range2-car.jpg', 'из\u00a0автомобиля']] },
    { k: 'ppl', q: 'Сколько человек на\u00a0связи?', type: 'ppl', o: [['2', '1–2', 1, 2, '1–2\u00a0чел.'], ['5', '3–5', 2, 4, '3–5\u00a0чел.'], ['10', '6–10', 3, 6, '6–10\u00a0чел.'], ['11', 'Больше 10', 4, 10, 'больше 10\u00a0чел.']] },
    { k: 'want', q: 'Что ещё важно?', hint: 'Можно выбрать несколько', type: 'ic', multi: true, o: [
      ['ip', 'Защита от\u00a0воды и\u00a0пыли', 'drop', '', 'защита IP'], ['hs', 'Скрытая гарнитура', 'headset', '', 'гарнитура'], ['bat', 'Долгая работа без\u00a0зарядки', 'bat', '', 'большой аккумулятор'],
      ['enc', 'Шифрование', 'lock', '', 'шифрование'], ['nr', 'Без\u00a0регистра\u00adции частот', 'doc', '', 'без\u00a0регистрации'], ['none', 'Ничего особенного', 'radio', '', '']] },
    { k: 'budget', q: 'Бюджет на\u00a0одну рацию?', type: 'rub', o: [
      ['3', 'До\u00a03\u00a0000\u00a0₽', 1, [0, 3000], 'до\u00a03\u00a0000\u00a0₽'], ['7', '3\u00a0000–7\u00a0000\u00a0₽', 2, [3000, 7000], 'до\u00a07\u00a0000\u00a0₽'], ['15', '7\u00a0000–15\u00a0000\u00a0₽', 3, [7000, 15000], 'до\u00a015\u00a0000\u00a0₽'],
      ['16', 'Больше 15\u00a0000\u00a0₽', 4, [15000, 1e9], 'от\u00a015\u00a0000\u00a0₽'], ['0', 'Не\u00a0важно', 0, [0, 1e9], '']] }
  ];
  var N = STEPS.length;
  function opt(s, v) { return STEPS[s].o.filter(function (o) { return o[0] === v; })[0]; }
  function oK(k, v) { for (var i = 0; i < N; i++) if (STEPS[i].k === k) return opt(i, v); }
  /* иконки вариантов: у групп, задач и пожеланий — в самих вариантах (o[2]), у остальных шагов — здесь */
  var ICON = {
    dist: { in: 'bld', '1': 'pin', '3': 'route', '10': 'signal', far: 'antenna' },
    ppl: { '2': 'user', '5': 'users', '10': 'team', '11': 'crowd' },
    budget: { '3': 'coin', '7': 'coins', '15': 'wallet', '16': 'star', '0': 'tune' }
  };
  function icOf(s, o) { return ICON[s.k] ? ICON[s.k][o[0]] : o[2]; }
  function subOf(s, o) { return s.k === 'grp' || s.type === 'meter' ? o[5] : ''; }

  /* ---------- логика вариантов: предлагаем только то, что имеет смысл после прошлых ответов ----------
     задача → какие расстояния и места реальны; «внутри здания» → только город/здание;
     «больше 10 км» → не город; рации без регистрации не добивают дальше 3 км. Шаг с одним вариантом пропускается. */
  var TASK = {
    cafe:  { dist: 'in 1',          place: 'city' },
    hotel: { dist: 'in 1',          place: 'city' },
    trade: { dist: 'in 1',          place: 'city' },
    stock: { dist: 'in 1 3',        place: 'city open' },
    build: { dist: 'in 1 3',        place: 'city open' },
    guard: { dist: 'in 1 3',        place: 'city open car' },
    ind:   { dist: 'in 1 3 10',     place: 'city open' },
    trans: { dist: '1 3 10 far',    place: 'car city' },
    agri:  { dist: '1 3 10 far',    place: 'open forest car' },
    auto:  { dist: '3 10 far',      place: 'car' },
    tour:  { dist: '1 3 10 far',    place: 'forest open car' },
    self:  { dist: 'in 1 3 10 far', place: 'city forest open car' }
  };
  function avail(i) {
    var s = STEPS[i], t = TASK[A.task] || TASK.self;
    var has = function (list, v) { return list.split(' ').indexOf(v) > -1; };
    if (s.k === 'task') return s.o.filter(function (o) { return has(GRP[A.grp] || '', o[0]); });
    if (s.k === 'dist') return s.o.filter(function (o) { return has(t.dist, o[0]); });
    if (s.k === 'place') {
      var pl = s.o.filter(function (o) { return has(t.place, o[0]) && (A.dist !== 'in' || o[0] === 'city') && (A.dist !== 'far' || o[0] !== 'city'); });
      return pl.length ? pl : s.o.filter(function (o) { return has(t.place, o[0]); });
    }
    if (s.k === 'want') return s.o.filter(function (o) { return !(o[0] === 'nr' && (A.dist === '10' || A.dist === 'far')); });
    return s.o;
  }
  function single(i) { return !STEPS[i].multi && avail(i).length === 1; }
  function isIn(i, v) { return avail(i).some(function (o) { return o[0] === v; }); }
  /* ответы дальше шага i приводим в соответствие: недоступные сбрасываем, единственный вариант ставим сам */
  function fixFrom(i) {
    for (var j = i; j < N; j++) {
      var s = STEPS[j];
      if (s.multi) { if (A[s.k]) { A[s.k] = A[s.k].filter(function (v) { return isIn(j, v); }); if (!A[s.k].length) delete A[s.k]; } }
      else if (single(j)) A[s.k] = avail(j)[0][0];
      else if (A[s.k] && !isIn(j, A[s.k])) delete A[s.k];
    }
  }
  function shownSteps() { var r = []; for (var j = 0; j < N; j++) if (!single(j)) r.push(j); return r; }

  /* ---------- состояние: ответы, шаг; sessionStorage + адрес ---------- */
  var A = {}, step = 0, KEY = 'lrPodbor';
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ a: A, s: step })); } catch (e) {} }
  function enc() { return STEPS.map(function (s) { var v = A[s.k]; return s.multi ? (v || []).join('-') : v; }).join('.'); }
  function dec(str) {
    var parts = String(str || '').split('.'); if (parts.length !== N) return null;
    var a = {};
    for (var i = 0; i < N; i++) {
      var s = STEPS[i];
      if (s.multi) { var m = parts[i] ? parts[i].split('-').filter(function (v) { return opt(i, v); }) : []; if (!m.length) return null; a[s.k] = m; }
      else { if (!opt(i, parts[i])) return null; a[s.k] = parts[i]; }
    }
    /* нелогичные сочетания в адресе не принимаем */
    var keep = A; A = a;
    var ok = STEPS.every(function (s, j) { return s.multi ? a[s.k].every(function (v) { return isIn(j, v); }) : isIn(j, a[s.k]); });
    A = keep;
    return ok ? a : null;
  }
  function setUrl(res) {
    var q = new URLSearchParams(location.search);
    if (res) q.set('a', enc()); else q.delete('a');
    var s = q.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
    /* адреса с ответами закрыты от индексации (ТЗ 2.5.7.2) */
    var mr = $('meta[name="robots"]');
    if (res && !mr) { mr = document.createElement('meta'); mr.name = 'robots'; mr.content = 'noindex, follow'; document.head.appendChild(mr); }
    if (!res && mr) mr.parentNode.removeChild(mr);
  }

  /* ---------- вывод шага ---------- */
  var wrap = $('.pq'), card = $('#pqCard'), res = $('#pqRes');
  function visual(s, o) {
    var ck = '';
    if (s.type === 'photo') return '<img src="assets/img/' + o[2] + '" alt="" loading="lazy">' + ck + '<span class="pq__l">' + o[1] + '</span>';
    var sub = subOf(s, o);
    /* плитка: галочка в левом верхнем углу, ниже — тематическая иконка и подпись справа от неё */
    return ck + '<i class="pq__ic" aria-hidden="true">' + ico(icOf(s, o)) + '</i><span class="pq__l">' + o[1] + (sub ? '<small>' + sub + '</small>' : '') + '</span>';
  }
  function draw() {
    var s = STEPS[step], cur = A[s.k];
    var on = function (v) { return s.multi ? (cur || []).indexOf(v) > -1 : cur === v; };
    var opts = avail(step), n = opts.length;
    var vis = shownSteps(), pos = vis.filter(function (j) { return j < step; }).length, tot = Math.max(vis.length, pos + 1);
    card.innerHTML =
      '<div class="pq__top"><span class="pq__n">Шаг ' + (pos + 1) + ' из' + NB + tot + '</span>' +
      '</div>' +
      '<div class="pq__bar" aria-hidden="true"><i style="width:' + (pos / tot * 100) + '%"></i></div>' +
      '<h2 class="pq__q" id="pqQ" tabindex="-1">' + s.q + '</h2>' + (s.hint ? '<p class="pq__hint">' + s.hint + '</p>' : '') +
      '<div class="pq__o pq__o--' + s.type + (s.multi ? ' pq__o--multi' : '') + (s.type === 'photo' ? '' : ' pq__o--t') + '" role="group" aria-labelledby="pqQ" style="--n:' + n + ';--c:' + (n <= 4 ? n : 3) + ';--ct:' + (n <= 3 || s.k === 'ppl' ? n : n === 4 ? 2 : 3) + '">' + opts.map(function (o) {
        return '<button type="button" class="pq__c' + (on(o[0]) ? ' is-on' : '') + '" data-v="' + o[0] + '" aria-pressed="' + on(o[0]) + '">' + visual(s, o) + '</button>';
      }).join('') + '</div>' +
      (step || s.multi ? '<div class="pq__f">' + (step ? '<button type="button" class="pq__back" data-back>' + ico('arl') + 'Назад</button>' : '<span></span>') + (s.multi ? '<button type="button" class="btn btn--acc" data-next' + ((cur || []).length ? '' : ' disabled') + '>Далее ' + ico('arr') + '</button>' : '') + '</div>' : '');
  }
  function go(i, focus) {
    step = Math.max(0, Math.min(N - 1, i)); save(); draw();
    if (focus) { var q = $('#pqQ'); if (q) q.focus({ preventScroll: true }); if (card.getBoundingClientRect().top < 70) window.scrollTo({ top: card.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' }); }
  }
  card.addEventListener('click', function (e) {
    if (e.target.closest('[data-back]')) { var j = step - 1; while (j > 0 && single(j)) j--; return go(j, true); }
    if (e.target.closest('[data-next]')) return next();
    var b = e.target.closest('.pq__c'); if (!b) return;
    var s = STEPS[step], v = b.dataset.v;
    if (s.multi) {
      var cur = (A[s.k] || []).slice();
      if (v === 'none') cur = cur.indexOf('none') > -1 ? [] : ['none'];
      else { cur = cur.filter(function (x) { return x !== 'none'; }); var k = cur.indexOf(v); if (k > -1) cur.splice(k, 1); else cur.push(v); }
      A[s.k] = cur; save(); draw(); return;
    }
    A[s.k] = v; save();
    $$('.pq__c', card).forEach(function (x) { x.classList.toggle('is-on', x === b); });
    setTimeout(next, 220);
  });
  function next() {
    fixFrom(step + 1);
    var j = step + 1; while (j < N && single(j)) j++;
    if (j < N) go(j, true); else result();
  }

  /* ---------- подбор (4.3.3) ---------- */
  function eff(p, place) { return place === 'city' ? p.rc : place === 'forest' ? p.rc + (p.ro - p.rc) * 0.35 : p.ro; }
  var WISH = {
    ip: function (p) { return p.ip === 'IP54' || p.ip === 'IP67'; }, bat: function (p) { return p.bat >= 2000; }, enc: function (p) { return p.enc; },
    nr: function (p) { return p.nr; }, hs: function () { return true; }
  };
  function pick() {
    var t = oK('task', A.task), d = oK('dist', A.dist)[3], place = A.place, wants = (A.want || []).filter(function (w) { return w !== 'none'; }), bud = oK('budget', A.budget)[3];
    var pur = t[3].split(' '), mustNr = wants.indexOf('nr') > -1;
    var inStock = P.filter(function (p) { return (p.stock === 'in' || p.stock === 'low') && (!mustNr || p.nr); });
    var fit = {
      task: function (p) { return p.pur.some(function (x) { return pur.indexOf(x) > -1; }); },
      range: function (p) { return eff(p, place) >= d; },
      wish: function (p, list) { return list.every(function (w) { return WISH[w](p); }); },
      price: function (p, k) { return p.p <= bud[1] * k; }
    };
    var score = function (p) {
      return (fit.task(p) ? 3 : 0) + (fit.range(p) ? 3 : 0) + wants.filter(function (w) { return WISH[w](p); }).length * 2 + (fit.price(p, 1) ? 2 : fit.price(p, 1.2) ? 1 : 0) + (p.p >= bud[0] ? 0.5 : 0) + p.pop / 200;
    };
    /* условия ослабляются последовательно: бюджет +20 %, затем пожелания шага 5 (кроме «Без регистрации») */
    var stages = [
      function (p) { return fit.task(p) && fit.range(p) && fit.wish(p, wants) && fit.price(p, 1); },
      function (p) { return fit.task(p) && fit.range(p) && fit.wish(p, wants) && fit.price(p, 1.2); },
      function (p) { return fit.task(p) && fit.range(p) && fit.price(p, 1.2); },
      function (p) { return fit.range(p) && fit.price(p, 1.2); }
    ];
    var list = [], stage = 0;
    for (; stage < stages.length; stage++) { list = inStock.filter(stages[stage]); if (list.length >= 3) break; }
    var exact = list.length >= 3;
    if (!exact) list = inStock.slice();
    list.sort(function (x, y) { return score(y) - score(x) || y.pop - x.pop; });
    var top = list.slice(0, Math.max(3, Math.min(list.length, 8)));
    var opt3 = top[0], rest = top.slice(1);
    var cheap = rest.slice().sort(function (x, y) { return x.p - y.p; })[0];
    rest = rest.filter(function (p) { return p !== cheap; });
    var longer = list.filter(function (p) { return p !== opt3 && p !== cheap && eff(p, place) > eff(opt3, place); });
    var big = (longer.length ? longer : rest).slice().sort(function (x, y) { return eff(y, place) - eff(x, place) || y.pw - x.pw; })[0];
    /* «Показать все подходящие»: тот же отбор в листинге раздела */
    var q = new URLSearchParams();
    q.set('pur', pur.join(','));
    if (mustNr) q.set('nr', '1');
    var useW = !exact || stage < 2, kk = exact && stage > 0 ? 1.2 : 1, hi = Math.round(bud[1] * kk / 100) * 100;
    if (useW && wants.indexOf('ip') > -1) q.set('ip', 'IP54,IP67');
    if (useW && wants.indexOf('enc') > -1) q.set('enc', '1');
    if (bud[1] < 1e9) q.set('price', '0-' + hi);
    var all = P.filter(function (p) { return fit.task(p) && (!mustNr || p.nr) && (!useW || wants.indexOf('ip') < 0 || WISH.ip(p)) && (!useW || wants.indexOf('enc') < 0 || p.enc) && p.p <= hi; }).length;
    return { exact: exact, relaxed: stage > 0 && exact, picks: [[cheap, 'Бюджетный', 'bud'], [opt3, 'Оптимальный', 'opt'], [big, 'С запасом', 'big']].filter(function (x) { return x[0]; }),
      all: all, link: 'catalog.html?' + q.toString().replace(/%2C/g, ','), d: d, place: place, wants: wants, pur: pur };
  }

  /* почему подходит: 2–3 строки из совпавших правил и свойств */
  var PURG = { hunt: 'охоты', fish: 'рыбалки', tour: 'туризма', build: 'стройки и\u00a0склада', guard: 'охраны', cafe: 'кафе, ресторанов и\u00a0гостиниц', car: 'автомобиля и\u00a0колонны', fam: 'семьи и\u00a0отдыха' };
  function why(p, r, tag) {
    var a = [], pl = oK('place', r.place)[3], e = eff(p, r.place), hit = p.pur.filter(function (x) { return r.pur.indexOf(x) > -1; })[0];
    if (hit) a.push('Рассчитана на\u00a0задачи ' + PURG[hit]);
    if (e >= r.d) a.push('Связь ' + pl + '&nbsp;— с&nbsp;запасом для&nbsp;вашего расстояния');
    if (r.wants.indexOf('ip') > -1 && WISH.ip(p)) a.push('Защита ' + p.ip + ': дождь и&nbsp;пыль не&nbsp;страшны');
    if (r.wants.indexOf('bat') > -1 && WISH.bat(p)) a.push('Аккумулятор ' + String(p.bat).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + 'мА·ч&nbsp;— на&nbsp;смену и&nbsp;больше');
    if (r.wants.indexOf('enc') > -1 && p.enc) a.push('Шифрование: переговоры не&nbsp;услышат посторонние');
    if (p.nr) a.push('Без&nbsp;регистрации частот');
    if (p.std === 'dmr') a.push('Цифровой звук без&nbsp;шипения');
    if (tag === 'bud') a.unshift('Самая доступная из&nbsp;подходящих');
    if (tag === 'big') { var others = r.picks.filter(function (x) { return x[0] !== p; }).map(function (x) { return x[0]; });
      if (others.every(function (o) { return eff(o, r.place) < e; })) a.unshift('Максимальная дальность среди подходящих');
      else if (others.every(function (o) { return o.pw < p.pw; })) a.unshift('Мощнее остальных: ' + String(p.pw).replace('.', ',') + '\u00a0Вт'); }
    if (!a.length) a.push('Популярная модель в&nbsp;наличии');
    return a.slice(0, 3);
  }
  function acc(r) {
    if (r.wants.indexOf('hs') > -1) return ['Гарнитура скрытого ношения', 590, 'assets/img/bnd-headset.png'];
    if (r.wants.indexOf('bat') > -1) return ['Аккумулятор увеличенной ёмкости', 1290, 'assets/img/kit-battery.png'];
    if (r.place === 'forest' || r.place === 'open') return ['Антенна усиленная', 890, 'assets/img/bnd-antenna.png'];
    return ['Чехол с&nbsp;креплением на&nbsp;ремень', 790, 'assets/img/bnd-pouch.png'];
  }

  /* ---------- результат ---------- */
  function result() {
    var r = pick(), ppl = oK('ppl', A.ppl), pl = oK('place', A.place), a = acc(r);
    var line = STEPS.map(function (s, i) { if (single(i) || s.line === false) return ""; if (s.multi) return (A[s.k] || []).map(function (v) { return opt(i, v)[4]; }).filter(Boolean).join(' · '); var o = opt(i, A[s.k]); return s.type === 'photo' ? o[3] : o[4]; }).filter(Boolean).join(' · ');
    var cards = r.picks.map(function (x) {
      var p = x[0], e = eff(p, r.place);
      return '<article class="prc prc--' + x[2] + '">' +
        '<span class="prc__tag">' + (x[2] === 'opt' ? ico('star') : '') + x[1] + '</span>' +
        '<a class="prc__img" href="product.html"><img src="' + p.img + '" alt="' + esc(p.n.replace(/\u00a0/g, ' ')) + '" loading="lazy"></a>' +
        '<a class="prc__n" href="product.html">' + p.n + '</a>' +
        '<ul class="prc__why">' + why(p, r, x[2]).map(function (w) { return '<li>' + ico('check') + '<span>' + w + '</span></li>'; }).join('') + '</ul>' +
        '<div class="prc__rng">' + ico('signal') + '<span>Дальность ' + pl[3] + ': ≈' + NB + num(e) + NB + 'км<small>' + (p.ok ? 'наш замер на&nbsp;стенде' : 'по&nbsp;данным производителя') + '</small></span></div>' +
        '<div class="prc__p"><b>' + rub(p.p) + '</b>' + (p.o > p.p ? '<s>' + rub(p.o) + '</s>' : '') + '<span class="prc__stk' + (p.stock === 'low' ? ' is-low' : '') + '"><i></i>' + (p.stock === 'low' ? 'Осталось мало' : 'В&nbsp;наличии') + '</span></div>' +
        '<div class="prc__acc"><img src="' + a[2] + '" alt=""><span><small>Пригодится</small><b>' + a[0] + '</b></span><button type="button" class="prc__add" data-cart-add aria-label="Добавить в корзину: ' + a[0].replace(/&nbsp;/g, ' ') + ', ' + a[1] + ' ₽">' + rub(a[1]) + ico('plus') + '</button></div>' +
        '<div class="prc__act"><button type="button" class="btn btn--acc" data-cart-add>' + ico('cart') + 'В&nbsp;корзину</button><a class="btn btn--soft" href="product.html">Подробнее</a></div>' +
        (ppl[3] > 2 ? '<small class="prc__qty">Рекомендуем ' + ppl[3] + NB + 'шт&nbsp;— по&nbsp;числу человек на&nbsp;связи</small>' : '') +
        '</article>';
    }).join('');
    var note = !r.exact ? 'Таких моделей сейчас нет в&nbsp;наличии. Ниже&nbsp;— ближайшие варианты, а&nbsp;специалист подберёт точнее, если оставите телефон.' : r.relaxed ? 'Чтобы показать 3&nbsp;модели, немного расширили условия&nbsp;— проверьте подписи «почему подходит».' : '';
    /* «Показать все»: в шапке на десктопе/планшете, после карточек — на мобиле */
    var moreHref = r.all ? r.link : 'catalog.html?pur=' + r.pur.join(',');
    var moreTxt = r.all ? 'Показать все подходящие (' + r.all + ')' : 'Все рации для&nbsp;этой задачи';
    res.innerHTML =
      '<div class="pr__h">' +
        '<div class="pr__top"><h2 class="pr__t" id="pqResT" tabindex="-1">' + (r.exact ? 'Подобрали 3&nbsp;модели под&nbsp;вашу задачу' : 'Точного совпадения нет&nbsp;— подберём вручную') + '</h2>' +
        '<a class="link pr__more-t" href="' + moreHref + '">' + moreTxt + ' ' + ico('arr') + '</a></div>' +
        '<div class="pr__row"><p class="pr__a">' + line + '</p><div class="pr__btns"><button type="button" class="pr__edit" data-edit>' + ico('tune') + 'Изменить ответы</button><button type="button" class="pr__share" data-share>' + ico('share') + 'Ссылка на&nbsp;подбор</button></div></div>' +
        (note ? '<p class="pr__note">' + ico('info') + note + '</p>' : '') +
      '</div>' +
      '<div class="pr__g">' + cards + '</div>' +
      '<div class="pr__more"><a class="btn btn--soft" href="' + moreHref + '">' + moreTxt + ' ' + ico('arr') + '</a></div>' +
      (A.ppl === '10' || A.ppl === '11' ? '<div class="pr__b2b"><i>' + ico('doc') + '</i><div><b>Для организаций: КП и&nbsp;программирование партии</b><p>Выставим счёт с&nbsp;закрывающими документами, запрограммируем все рации на&nbsp;одни каналы и&nbsp;пришлём партию настроенной.</p></div><button type="button" class="btn btn--ink" data-modal="mKP" data-kp="kp">Получить КП ' + ico('arr') + '</button></div>' : '') +
      '<form class="pr__form" id="pqForm" novalidate><div class="pr__fl">' +
        '<div class="pr__ft"><h2 class="h2">Получите консультацию <span class="nw">по&nbsp;подбору</span></h2><p>Посмотрим ответы и&nbsp;три модели, уточним условия и&nbsp;подскажем, если есть вариант лучше. Бесплатно, без&nbsp;навязывания.</p>' +
          '<ul><li>' + ico('clock') + 'Перезвоним за&nbsp;15&nbsp;минут в&nbsp;рабочее время</li></ul></div>' +
        '<div class="pr__ff">' +
          '<label class="fld"><span>Имя <em>необязательно</em></span><input type="text" name="name" autocomplete="given-name" placeholder="Ваше имя"></label>' +
          '<label class="fld"><span>Телефон</span><input type="tel" name="phone" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__" required><i class="fld__err"></i></label>' +
          '<div class="fld"><span>Как связаться</span><div class="mf__chips" role="radiogroup">' +
            [['call', 'Звонок', 'phone'], ['tg', 'Telegram', 'chat'], ['max', 'MAX', 'chat']].map(function (c, i) { return '<label class="mf__chip"><input type="radio" name="ch" value="' + c[0] + '"' + (i ? '' : ' checked') + '><span>' + ico(c[2]) + c[1] + '</span></label>'; }).join('') +
          '</div></div>' +
          '<button class="btn btn--acc btn--block" type="submit">Проверить подбор</button>' +
          '<small class="pd">Нажимая кнопку, вы&nbsp;соглашаетесь с&nbsp;<a href="doc.html?d=policy">политикой обработки персональных данных</a>. Ответы и&nbsp;3&nbsp;модели отправятся вместе с&nbsp;заявкой.</small>' +
        '</div></div><div class="pr__fph"><img src="assets/img/pq-office.jpg" alt="Специалист проверяет и настраивает рации" loading="lazy"></div></form>';
    wrap.classList.add('is-res'); res.hidden = false; card.hidden = true;
    step = N; save(); setUrl(true);
    var t = $('#pqResT'); if (t) { t.focus({ preventScroll: true }); window.scrollTo({ top: res.getBoundingClientRect().top + scrollY - 150, behavior: 'smooth' }); }
  }
  function backToQuiz() { wrap.classList.remove('is-res'); res.hidden = true; card.hidden = false; setUrl(false); go(0, true); }
  res.addEventListener('click', function (e) {
    if (e.target.closest('[data-edit]')) return backToQuiz();
    if (e.target.closest('[data-share]')) {
      var url = location.href, ok = function () { toast('Ссылка на подбор скопирована'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, ok); else ok();
    }
  });
  res.addEventListener('submit', function (e) {
    var f = e.target; if (f.id !== 'pqForm') return;
    e.preventDefault(); e.stopPropagation();
    var i = $('input[type="tel"]', f), v = i.value.trim(), fl = i.closest('.fld');
    var bad = !v ? 'Заполните это поле' : v.replace(/\D/g, '').length < 11 ? 'Введите номер полностью' : '';
    if (bad) { fl.classList.add('is-err'); $('.fld__err', fl).textContent = bad; i.focus(); return; }
    fl.classList.remove('is-err');
    var ch = $('input[name="ch"]:checked', f).value;
    if (window.lrDone) window.lrDone({ t: 'Заявка принята', s: 'Специалист проверит подбор и&nbsp;' + ({ call: 'перезвонит', tg: 'напишет в&nbsp;Telegram', max: 'напишет в&nbsp;MAX' }[ch]) + ' на&nbsp;<b class="nw">' + esc(v) + '</b> в&nbsp;течение 15&nbsp;минут.' });
    f.reset();
  }, true);
  res.addEventListener('input', function (e) { var fl = e.target.closest && e.target.closest('.fld.is-err'); if (fl) fl.classList.remove('is-err'); });
  function toast(m) { var t = $('#toast'); if (!t) return; $('span', t).textContent = m; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 2600); }

  /* ---------- старт: ссылка с ответами → результат; иначе продолжаем с сохранённого шага ---------- */
  var fromUrl = dec(new URLSearchParams(location.search).get('a'));
  if (fromUrl) { A = fromUrl; result(); }
  else {
    try { var sv = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (sv && sv.a) { A = sv.a; step = sv.s || 0; } } catch (e) {}
    if (A.task) fixFrom(1); if (step < N) while (step < N - 1 && single(step)) step++;
    if (step >= N && dec(enc())) result(); else go(Math.min(step, N - 1), false);
  }
})();
