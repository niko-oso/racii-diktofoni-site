/* «Лев Радио» — страница «Доставка»: калькулятор сроков и стоимости по городу (демо-расчёт; на сайте — модули служб) */
(function () {
  var NB = '\u00a0';
  var CITIES = [
    { n: 'Ростов-на-Дону', r: 'Ростовская область', pick: true, oz: '2–3' + NB + 'дня', cp: [290, '1–2' + NB + 'дня'], cc: [450, '1–2' + NB + 'дня'], ya: [350, 'сегодня или завтра'] },
    { n: 'Аксай', r: 'Ростовская область', pick: true, oz: '2–3' + NB + 'дня', cp: [290, '2–3' + NB + 'дня'], cc: [490, '2–3' + NB + 'дня'], ya: [390, 'завтра'] },
    { n: 'Батайск', r: 'Ростовская область', pick: true, oz: '2–3' + NB + 'дня', cp: [290, '2–3' + NB + 'дня'], cc: [490, '2–3' + NB + 'дня'], ya: [390, 'завтра'] },
    { n: 'Краснодар', r: 'Краснодарский край', oz: '2–4' + NB + 'дня', cp: [320, '2–3' + NB + 'дня'], cc: [490, '2–3' + NB + 'дня'], ya: [450, '1–2' + NB + 'дня'] },
    { n: 'Москва', r: 'Москва', oz: '3–5' + NB + 'дней', cp: [390, '3–4' + NB + 'дня'], cc: [590, '3–4' + NB + 'дня'], ya: [690, '2–3' + NB + 'дня'] },
    { n: 'Санкт-Петербург', r: 'Санкт-Петербург', oz: '4–6' + NB + 'дней', cp: [420, '4–5' + NB + 'дней'], cc: [650, '4–5' + NB + 'дней'], ya: [750, '3–4' + NB + 'дня'] },
    { n: 'Волгоград', r: 'Волгоградская область', oz: '3–4' + NB + 'дня', cp: [340, '2–4' + NB + 'дня'], cc: [520, '2–4' + NB + 'дня'] },
    { n: 'Ставрополь', r: 'Ставропольский край', oz: '3–4' + NB + 'дня', cp: [340, '2–4' + NB + 'дня'], cc: [520, '3–4' + NB + 'дня'] },
    { n: 'Воронеж', r: 'Воронежская область', oz: '3–5' + NB + 'дней', cp: [360, '3–4' + NB + 'дня'], cc: [540, '3–4' + NB + 'дня'] },
    { n: 'Екатеринбург', r: 'Свердловская область', oz: '5–7' + NB + 'дней', cp: [490, '5–6' + NB + 'дней'], cc: [690, '5–6' + NB + 'дней'] },
    { n: 'Новосибирск', r: 'Новосибирская область', oz: '6–8' + NB + 'дней', cp: [560, '6–8' + NB + 'дней'], cc: [790, '6–8' + NB + 'дней'] }
  ];
  var LOGO = { ozon: '<i class="dlg dlg--ozon"><img src="assets/img/logos/ozon-w.svg" alt=""></i>', cdek: '<i class="dlg dlg--cdek"><img src="assets/img/logos/cdek-w.svg" alt=""></i>', ya: '<i class="dlg dlg--ya"><img src="assets/img/logos/ya-dostavka-ic.svg" alt=""></i>',
    store: '<i class="dlg dlg--ic"><svg class="ico"><use href="#i-store"/></svg></i>', route: '<i class="dlg dlg--ic"><svg class="ico"><use href="#i-route"/></svg></i>' };
  function rub(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; }
  function rows(c) {
    var L = [];
    if (c.pick) L.push(['store', 'Самовывоз из\u00a0магазина', 'сегодня', 0]);
    L.push(['ozon', 'Ozon\u00a0— пункт выдачи', c.oz, 0]);
    L.push(['cdek', 'СДЭК\u00a0— пункт выдачи', c.cp[1], c.cp[0]]);
    L.push(['cdek', 'СДЭК\u00a0— курьер', c.cc[1], c.cc[0]]);
    if (c.ya) L.push(['ya', 'Яндекс Доставка\u00a0— курьер', c.ya[1], c.ya[0]]);
    return L;
  }
  var inp = document.getElementById('dlcCity'), sug = document.getElementById('dlcSug'), res = document.getElementById('dlcRes'), x = document.getElementById('dlcX');
  if (!inp) return;
  var city = CITIES[0];
  try { var cn = localStorage.getItem('lrCity'); CITIES.forEach(function (c) { if (c.n === cn) city = c; }); } catch (e) {}
  inp.value = city.n;

  function render() {
    res.innerHTML = '<table class="dlc__t"><tbody>' +
      rows(city).map(function (r) {
        return '<tr><td><span class="dlc__m">' + LOGO[r[0]] + '<span>' + r[1] + '<small class="dlc__d">' + r[2] + '</small></span></span></td><td class="dlc__p' + (r[3] ? '' : ' is-ok') + '">' + (r[3] ? rub(r[3]) : 'бесплатно') + '</td></tr>';
      }).join('') +
      '<tr class="dlc__r-alt"><td><span class="dlc__m">' + LOGO.route + '<span>Другие службы и\u00a0Почта России<small class="dlc__d">по\u00a0согласованию</small></span></span></td><td class="dlc__p">по\u00a0тарифу</td></tr>' +
      '</tbody></table>';
  }
  function norm(s) { return s.toLowerCase().replace(/ё/g, 'е').trim(); }
  var act = -1, list = [];
  function show(q) {
    q = norm(q);
    list = CITIES.filter(function (c) { return !q || norm(c.n).indexOf(q) === 0 || norm(c.n).indexOf(' ' + q) > -1; });
    act = -1;
    if (!list.length) sug.innerHTML = '<li class="dlc__none">Нет в\u00a0списке&nbsp;— доставим по\u00a0согласованию с\u00a0менеджером</li>';
    else sug.innerHTML = list.map(function (c, i) { return '<li role="option" data-i="' + i + '"><b>' + c.n + '</b><small>' + c.r + '</small></li>'; }).join('');
    sug.hidden = false; inp.setAttribute('aria-expanded', 'true');
  }
  function hide() { sug.hidden = true; inp.setAttribute('aria-expanded', 'false'); }
  function pick(c) { city = c; inp.value = c.n; hide(); render(); x.hidden = false; try { localStorage.setItem('lrCity', c.n); } catch (e) {} }
  function mark() { [].forEach.call(sug.querySelectorAll('[data-i]'), function (li, i) { li.classList.toggle('is-on', i === act); if (i === act) li.scrollIntoView({ block: 'nearest' }); }); }

  var bt = 0;
  inp.addEventListener('focus', function () { clearTimeout(bt); inp.select(); show(''); });
  inp.addEventListener('input', function () { x.hidden = !inp.value; show(inp.value); });
  inp.addEventListener('keydown', function (e) {
    if (sug.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); act = Math.min(list.length - 1, act + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); act = Math.max(0, act - 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (list[act < 0 ? 0 : act]) pick(list[act < 0 ? 0 : act]); }
    else if (e.key === 'Escape') { hide(); inp.value = city.n; inp.blur(); }
  });
  sug.addEventListener('mousedown', function (e) { var li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); pick(list[+li.dataset.i]); } });
  inp.addEventListener('blur', function () { clearTimeout(bt); bt = setTimeout(function () { hide(); if (!inp.value.trim()) inp.value = city.n; x.hidden = !inp.value; }, 120); });
  /* mousedown без потери фокуса: иначе blur закрывал список сразу после открытия */
  x.addEventListener('mousedown', function (e) { e.preventDefault(); });
  x.addEventListener('click', function () { clearTimeout(bt); inp.value = ''; x.hidden = true; if (document.activeElement !== inp) inp.focus(); show(''); });
  render();
})();

/* способы доставки: на ПК — список + панель подробностей, на мобиле — аккордеон */
(function () {
  var dw = document.getElementById('dw'); if (!dw) return;
  var mq = matchMedia('(max-width: 1100px)');
  var tabs = [].slice.call(dw.querySelectorAll('.dw__t'));
  function set(t) {
    tabs.forEach(function (b) {
      var on = b === t, p = document.getElementById(b.getAttribute('aria-controls'));
      b.classList.toggle('is-on', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
      p.classList.toggle('is-on', on);
    });
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      if (mq.matches && b.classList.contains('is-on')) { set(null); return; }
      set(b);
      if (mq.matches) { var r = b.getBoundingClientRect(); if (r.top < 80) window.scrollBy({ top: r.top - 90, behavior: 'smooth' }); }
    });
    b.addEventListener('keydown', function (e) {
      if (mq.matches || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      e.preventDefault();
      var n = tabs[(tabs.indexOf(b) + (e.key === 'ArrowDown' ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); set(n);
    });
  });
  /* на ПК одна панель открыта всегда */
  function fix() { if (!mq.matches && !dw.querySelector('.dw__t.is-on')) set(tabs[0]); }
  mq.addEventListener ? mq.addEventListener('change', fix) : mq.addListener(fix);
})();
/* на планшете и мобиле все способы по умолчанию свёрнуты */
(function () {
  if (!matchMedia('(max-width: 1100px)').matches) return;
  [].forEach.call(document.querySelectorAll('#dw .dw__t, #dw .dw__p'), function (el) { el.classList.remove('is-on'); if (el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', 'false'); });
})();
