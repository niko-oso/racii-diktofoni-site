if (/shot/.test(location.search)) document.documentElement.classList.add('shot');
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ico = (id, cls = '') => `<svg class="ico ${cls}"><use href="#i-${id}"/></svg>`;
  const rub = n => n.toLocaleString('ru-RU').replace(/ |\s/g, ' ') + ' ₽';
  const esc = s => String(s).replace(/'/g, '&#39;');

  /* ======================= Данные (заглушки из выгрузки Заказчика) ======================= */
  const MEGA = [
    { id: 'radio', name: 'Рации', icon: 'radio', cnt: 814,
      cols: [['Портативные', 312], ['Автомобильные', 118], ['Си-Би (27 МГц)', 64], ['DMR (цифровые)', 57], ['LPD/PMR (без регистрации)', 73], ['Базовые и ретрансляторы', 25], ['Комплекты', 18]],
      tasks: ['Для охоты и рыбалки', 'Для стройки и склада', 'Для охраны', 'Для кафе и ресторанов', 'Автомобильные для дальнобоя', 'Для туризма'],
      brands: ['Motorola', 'Hytera', 'Kenwood', 'Lira', 'Midland', 'Baofeng', 'Yaesu', 'Icom'] },
    { id: 'ant', name: 'Антенны', icon: 'antenna', cnt: 186,
      cols: [['Для портативных', 38], ['Автомобильные', 96], ['Базовые', 24], ['Си-Би', 28]],
      tasks: ['Врезные', 'На магните', 'Для дальнобоя'], brands: ['Optim', 'Sirio', 'Alan', 'Lemm'] },
    { id: 'acc', name: 'Аксессуары для раций', icon: 'headset', cnt: 233,
      cols: [['Гарнитуры', 31], ['Аккумуляторы', 35], ['Зарядные устройства', 30], ['Чехлы и крепления', 70], ['Кабели программирования', 12]],
      tasks: ['Скрытого ношения', 'Для шумных мест'], brands: ['Motorola', 'Kenwood', 'Midland', 'Optim'] },
    { id: 'dict', name: 'Диктофоны', icon: 'mic', cnt: 95,
      cols: [['Портативные', 41], ['Мини-диктофоны', 52], ['Аксессуары', 14]],
      tasks: ['Для журналистов', 'Для переговоров', 'Для лекций'], brands: ['EDIC-mini', 'Soroka', 'Ritmix'] },
    { id: 'gsm', name: 'Усиление GSM / 4G', icon: 'signal', cnt: 153,
      cols: [['Комплекты усиления', 28], ['Антенны', 34], ['Кабели и разъёмы', 22]],
      tasks: ['Для дачи', 'Для офиса', 'Для склада'], brands: ['VEGATEL', 'Titan', 'Kroks'] },
    { id: 'pow', name: 'Питание', icon: 'bolt', cnt: 465,
      cols: [['Блоки питания', 29], ['Аккумуляторы', 66], ['Сетевые адаптеры', 18]],
      tasks: ['Для базовых станций', 'Резервное питание'], brands: ['Alan', 'Optim', 'Robiton'] },
    { id: 'cab', name: 'Провода и кабели', icon: 'cable', cnt: 79,
      cols: [['Электрический кабель', 38], ['Коаксиальный кабель', 17], ['Витая пара', 9], ['Разъёмы и переходники', 59]],
      tasks: ['Кабель на метраж'], brands: ['Sirio', 'Optim'] },
    { id: 'misc', name: 'Прочее', icon: 'box', cnt: 32,
      cols: [['Фонари', 32], ['Измерительные приборы', 6]], tasks: [], brands: [] },
    { id: 'sale', name: 'Уценка', icon: 'percent', cnt: 21,
      cols: [['Уценённые', 8], ['Сток и витринные образцы', 7], ['Восстановленные', 4], ['Бывшие в употреблении', 2]], tasks: [], brands: [] }
  ];
  window.SHOP_MEGA = MEGA;

  const R = (o) => ({ dev: 'radio', o });
  const P = {
    icv86:   { b: 'Icom', n: 'Портативная рация Icom IC-V86', p: 23900, sp: ['Портативная', 'VHF 7 Вт'], r: 4.9, rc: 41, st: ['hit'], img: 'assets/img/cats/portable.webp' },
    r7:      { b: 'Motorola', n: 'Цифровая рация Motorola MOTOTRBO R7', p: 94500, sp: ['Портативная', 'DMR'], r: 5.0, rc: 12, st: ['hit'], img: 'assets/img/cats/dmr.webp' },
    dr1801:  { b: 'Baofeng', n: 'Baofeng DR-1801UV Tier 2', p: 6900, op: 7900, sp: ['Портативная', 'DMR'], r: 4.6, rc: 47, st: ['hit', 'sale'], img: 'assets/img/products/dr1801.webp' },
    t82:     { b: 'Motorola', n: 'Рации Motorola Talkabout T82 (пара)', p: 9900, op: 11900, sp: ['LPD/PMR', 'Без регистрации'], r: 4.8, rc: 96, st: ['hit', 'sale'], img: 'assets/img/cats/pmr.webp' },
    bill2:   { b: 'President', n: 'Автомобильная рация President Bill II', p: 14500, op: 16900, sp: ['Автомобильная', 'Си-Би 27 МГц'], r: 4.8, rc: 33, st: ['hit', 'sale'], img: 'assets/img/cats/mobile.webp' },
    px470:   { b: 'Sony', n: 'Диктофон Sony ICD-PX470', p: 8990, sp: ['Диктофон', '4 ГБ'], r: 4.7, rc: 58, st: ['hit'], img: 'assets/img/cats/recorder.webp' },
    vegatel: { b: 'VEGATEL', n: 'Репитер VEGATEL TN-900 PRO', p: 18990, sp: ['GSM/LTE 900'], r: 4.8, rc: 26, st: ['hit'], img: 'assets/img/products/vegatel.webp' },
    gxt1000: { b: 'Midland', n: 'Midland GXT1000', p: 7500, sp: ['Портативная', 'Влагозащита'], r: 4.7, rc: 112, st: ['hit'], img: 'assets/img/products/gxt1000.webp' },
    uv5r:    { b: 'Baofeng', n: 'Baofeng UV-5R 5 Вт', p: 2290, op: 2690, sp: ['Портативная', 'VHF/UHF'], r: 4.5, rc: 203, st: ['new', 'sale'], img: 'assets/img/products/uv5r.webp' },
    ml145:   { b: 'Sirio', n: 'Антенна Sirio ML-145 на магните', p: 4900, sp: ['Антенна', 'Си-Би'], r: 4.8, rc: 31, st: ['new'], img: 'assets/img/cats/antenna.webp' },
    stella:  { b: 'Stella Doradus', n: 'Репитер Stella Doradus R5 SOHO', p: 39000, sp: ['GSM/3G/4G', 'Комплект'], r: 4.9, rc: 8, st: ['new'], img: 'assets/img/cats/booster.webp' },
    pmln:    { b: 'Motorola', n: 'Гарнитура скрытого ношения Motorola PMLN7158', p: 3900, sp: ['Гарнитура', 'Акустотрубка'], r: 4.7, rc: 19, st: ['new'], img: 'assets/img/cats/headset.webp' }
  };
  window.SHOP_P = P;
  const TABS = {
    hit:  ['icv86', 'r7', 'dr1801', 't82', 'bill2', 'px470', 'vegatel', 'gxt1000'],
    new:  ['uv5r', 'ml145', 'stella', 'pmln', 'dr1801'],
    sale: ['bill2', 't82', 'dr1801', 'uv5r']
  };

  /* ======================= Mega menu ======================= */
  const mega = $('#mega'), catBtn = $('#catBtn'), scrim = $('#scrim');
  function megaSide() {
    $('#megaSide').innerHTML = MEGA.map((s, i) =>
      `<button type="button" data-i="${i}" class="${i ? '' : 'is-on'}"><span class="mi">${ico(s.icon)}</span>${s.name}<span class="cnt">${s.cnt}</span></button>`).join('');
    megaBody(0);
    let t;
    $$('#megaSide button').forEach(b => {
      b.addEventListener('mouseenter', () => { clearTimeout(t); t = setTimeout(() => pick(b), 150); });
      b.addEventListener('click', () => pick(b));
    });
    function pick(b) { $$('#megaSide button').forEach(x => x.classList.toggle('is-on', x === b)); megaBody(+b.dataset.i); }
  }
  function megaBody(i) {
    const s = MEGA[i];
    $('#megaBody').innerHTML = `
      <div class="mega__title"><h3>${s.name}</h3><a class="link-arr" href="#">Весь раздел ${ico('arr')}</a></div>
      <div class="mega__cols">
        <div><h4>Подразделы</h4><ul>${s.cols.map(c => `<li><a href="#">${c[0]}<span>${c[1]}</span></a></li>`).join('')}</ul></div>
        ${s.tasks.length ? `<div><h4>По задаче</h4><ul>${s.tasks.map(c => `<li><a href="#">${c}</a></li>`).join('')}</ul></div>` : ''}
      </div>
      ${s.brands.length ? `<div class="mega__brands">${s.brands.map(b => `<a href="#">${b}</a>`).join('')}</div>` : ''}`;
    typo($('#megaBody'));
  }
  function megaToggle(open) {
    open = open ?? !mega.classList.contains('is-open');
    mega.classList.toggle('is-open', open);
    scrim.classList.toggle('is-on', open);
    catBtn.setAttribute('aria-expanded', open);
  }
  catBtn.addEventListener('click', () => megaToggle());
  scrim.addEventListener('click', () => megaToggle(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') megaToggle(false); });
  megaSide();

  /* ======================= Sticky header ======================= */
  /* Шапка сжимается, но место под ней в потоке не меняется (--hdr-gap = разница высот),
     иначе страница «уезжает» на ~70px, браузер подкручивает прокрутку и шапка начинает дёргаться.
     Плюс гистерезис: сворачиваем ниже 240px, разворачиваем только выше 80px. */
  const hdr = $('#hdr');
  function measureGap() {
    const was = hdr.classList.contains('is-compact');
    hdr.style.transition = 'none'; $$('*', hdr).forEach(el => el.style.transition = 'none');
    hdr.classList.remove('is-compact'); const full = hdr.offsetHeight;
    hdr.classList.add('is-compact'); const small = hdr.offsetHeight;
    hdr.classList.toggle('is-compact', was);
    hdr.style.setProperty('--hdr-gap', Math.max(0, full - small) + 'px');
    document.documentElement.style.setProperty('--hdr-full', full + 'px'); document.documentElement.style.setProperty('--hdr-small', small + 'px');
    void hdr.offsetHeight;
    hdr.style.transition = ''; $$('*', hdr).forEach(el => el.style.transition = '');
  }
  let compact = false;
  function onScroll() {
    const y = scrollY;
    if (!compact && y > 240) compact = true;
    else if (compact && y < 80) compact = false;
    hdr.classList.toggle('is-compact', compact);
  }
  addEventListener('scroll', onScroll, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measureGap, 150); });
  measureGap(); onScroll();
  document.fonts && document.fonts.ready.then(measureGap);

  /* ======================= Hero slider ======================= */
  const hero = $('#hero');
  if (hero) { /* слайдер есть только на главной */
  const slides = $$('.slide', hero), bars = $$('.hbar', hero);
  let cur = 0, timer;
  function go(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-on', i === cur));
    bars.forEach((b, i) => { b.classList.remove('is-on'); b.classList.toggle('is-done', i < cur); });
    void bars[cur].offsetWidth; bars[cur].classList.add('is-on');
    $('#hcur').textContent = String(cur + 1).padStart(2, '0');
    hero.classList.toggle('is-photo', slides[cur].classList.contains('slide--photo'));
    const ph = slides[cur].dataset.photo; $$('.hero__photo', hero).forEach(p => p.classList.toggle('is-on', p.dataset.photo === ph));
  }
  bars.forEach((b, i) => b.addEventListener('click', () => go(i)));
  bars.forEach(b => b.addEventListener('animationend', () => { if (!hero.classList.contains('is-paused')) go(cur + 1); }));
  $('#hprev').addEventListener('click', () => go(cur - 1));
  $('#hnext').addEventListener('click', () => go(cur + 1));
  $('.slides', hero).addEventListener('mouseenter', () => hero.classList.add('is-paused'));
  $('.slides', hero).addEventListener('mouseleave', () => hero.classList.remove('is-paused'));
  let sx = null;
  hero.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  hero.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1)); sx = null; });
  go(0);
  }

  /* ======================= Showcase ======================= */
  const PLINK = document.body.classList.contains('cool') ? 'product.html' : '#'; /* вариант 3: карточки ведут на страницу товара */
  const stLbl = { hit: ['Хит', 'st--hit'], new: ['Новинка', 'st--new'], sale: ['', 'st--sale'] };
  function card(k) {
    const p = P[k];
    const sale = p.op ? Math.round((1 - p.p / p.op) * 100) : 0;
    const st = p.st.map(s => s === 'sale' ? (sale ? `<span class="st st--sale">−${sale}%</span>` : '') : `<span class="st ${stLbl[s][1]}">${stLbl[s][0]}</span>`).join('');
    return `<article class="pc">
      <a href="${PLINK}" class="pc__img"><div class="stickers">${st}</div>${p.img ? `<img src="${p.img}" alt="${p.n}" loading="lazy">` : `<span data-dev="${p.dev}" data-o='${esc(JSON.stringify(p.o))}' style="height:100%;display:flex;align-items:center;justify-content:center"></span>`}</a>
      <div class="pc__acts"><button type="button" aria-label="В избранное">${ico('heart')}</button><button type="button" aria-label="Сравнить">${ico('cmp')}</button></div>
      <div class="pc__body">
        <div class="pc__meta"><span>${p.b.toUpperCase()}</span><span class="pc__rate">${ico('star')}${p.r.toFixed(1).replace('.', ',')}<span>(${p.rc})</span></span></div>
        <a href="${PLINK}" class="pc__name">${p.n}</a>
        <div class="pc__specs">${p.sp.map(s => `<span>${s}</span>`).join('')}</div>
        <div class="pc__avail"><i></i>В наличии · самовывоз сегодня</div>
        <div class="pc__foot">
          <div class="price ${p.op ? 'price--sale' : ''}">${p.op ? `<s>${rub(p.op)}</s>` : ''}<b>${rub(p.p)}</b></div>
          <button type="button" class="tocart" data-name="${p.n}">${ico('cart')}<span>В корзину</span></button>
        </div>
      </div></article>`;
  }
  window.SHOP_CARD = card; window.SHOP_PREP = el => { renderDevices(el); typo(el); };
  const rail = $('#rail');
  if (rail && $('#sprev')) { /* витрина с табами — только на главной */
  function fill(tab) {
    rail.innerHTML = TABS[tab].map(card).join('');
    renderDevices(rail); typo(rail);
    rail.scrollLeft = 0; rail.classList.remove('is-swap'); void rail.offsetWidth; rail.classList.add('is-swap');
    upd();
  }
  $$('.tab').forEach(t => t.addEventListener('click', () => {
    $$('.tab').forEach(x => x.classList.toggle('is-on', x === t)); fill(t.dataset.tab);
  }));
  $$('.tab sup').forEach(s => s.textContent = TABS[s.parentNode.dataset.tab].length);
  function upd() {
    const prev = $('#sprev'), next = $('#snext');
    prev.disabled = rail.scrollLeft < 8;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
  }
  rail.addEventListener('scroll', upd, { passive: true });
  $('#sprev').addEventListener('click', () => rail.scrollBy({ left: -step(rail), behavior: 'smooth' }));
  $('#snext').addEventListener('click', () => rail.scrollBy({ left: step(rail), behavior: 'smooth' }));
  fill('hit');
  }

  const step = (r) => (r.firstElementChild ? r.firstElementChild.getBoundingClientRect().width + 16 : 300);
  /* стрелки у любых лент: data-rail-prev / data-rail-next = id ленты */
  $$('[data-rail-prev],[data-rail-next]').forEach(b => b.addEventListener('click', () => { const r = document.getElementById(b.dataset.railPrev || b.dataset.railNext); if (r) r.scrollBy({ left: (b.dataset.railPrev ? -1 : 1) * step(r), behavior: 'smooth' }); }));
  const rrail = $('#rrail');
  if (rrail && $('#rprev')) {
  $('#rprev').addEventListener('click', () => rrail.scrollBy({ left: -step(rrail), behavior: 'smooth' }));
  $('#rnext').addEventListener('click', () => rrail.scrollBy({ left: step(rrail), behavior: 'smooth' }));
  }

  /* ======================= Cart toast ======================= */
  const toast = $('#toast'); let tt;
  let cartN = 2, cartSum = 9300;
  document.addEventListener('click', e => {
    const b = e.target.closest('.tocart'); if (!b) return;
    b.classList.add('is-added'); b.querySelector('span').textContent = 'В корзине';
    const k = Object.keys(P).find(k => P[k].n === b.dataset.name);
    cartN++; cartSum += k ? P[k].p : (+b.dataset.price || 0);
    $$('[data-cart-n]').forEach(x => x.textContent = cartN);
    $$('[data-cart-sum]').forEach(x => x.textContent = rub(cartSum));
    $('#toastTxt').textContent = b.dataset.name + ' — в корзине';
    toast.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('is-on'), 2600);
  });

  /* ======================= Brands marquee ======================= */
  const tr = $('#brandsTrack'); if (tr) tr.innerHTML += tr.innerHTML;

  /* ======================= FAB, SEO, footer ======================= */
  $('#fabBtn') && $('#fabBtn').addEventListener('click', () => $('#fab').classList.toggle('is-open'));
  $$('.fcol h4').forEach(h => h.addEventListener('click', () => h.parentNode.classList.toggle('is-open')));

  /* ======================= Reveal ======================= */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* ======================= Типограф: предлоги и союзы не висят ======================= */
  function typo(root) {
    const re = /(^|[\s(«"—-])(в|во|с|со|к|ко|у|о|об|на|по|за|из|от|до|для|без|под|при|про|над|и|а|но|не|ни|или|что|как|же|ли|бы)\s+/gi;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => /SCRIPT|STYLE|TEXT|SVG/i.test(n.parentNode.nodeName) || n.parentNode.closest('svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    let n;
    while ((n = w.nextNode())) {
      let t = n.nodeValue;
      const NB = String.fromCharCode(160);
      const t2 = t.replace(re, (m, a, b) => a + b + NB).replace(re, (m, a, b) => a + b + NB)
        .replace(/\s+—/g, NB + '—').replace(/(\d)\s+(?=[а-яёА-ЯЁ₽%])/g, '$1' + NB);
      if (t2 !== t) n.nodeValue = t2;
    }
  }
  renderDevices(document);
  typo(document.body);
})();

/* Проверка вёрстки: ?probe — список элементов, вылезающих за экран или прижатых к краю карточки */
if (/probe/.test(location.search)) addEventListener('load', () => setTimeout(() => {
  const W = document.documentElement.clientWidth, out = [];
  const skip = el => el.closest('.mega,.rail,.brands,.usp__in,.menu__in,.tabs,.fab,.toast,.hero__bg,.hero__photo,.rings,.freq,.sr,.scope,.slide:not(.is-on),.task__radar,.quiz-vis,.cat__img,.map');
  document.querySelectorAll('body *').forEach(el => {
    if (skip(el)) return;
    const r = el.getBoundingClientRect();
    if (!r.width || getComputedStyle(el).visibility === 'hidden') return;
    if (r.right > W + 1 || r.left < -1) out.push('OVER ' + el.tagName + '.' + el.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
  });
  if (document.documentElement.scrollWidth > W) out.unshift('PAGE SCROLLWIDTH ' + document.documentElement.scrollWidth);
  const pre = document.createElement('pre'); pre.id = 'probe'; pre.textContent = 'W=' + W + '\n' + (out.join('\n') || 'OK');
  document.body.appendChild(pre);
}, 300));

/* Плавающая кнопка связи скрыта, пока виден первый экран */
(function () {
  const hero = document.getElementById('hero');
  if (!hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => document.body.classList.toggle('hero-in', e.isIntersecting), { rootMargin: '0px 0px -40% 0px' }).observe(hero);
})();

/* обводка фокуса только при навигации с клавиатуры */
addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('kbd'); });
addEventListener('mousedown', () => document.documentElement.classList.remove('kbd'));

/* ===== квиз «Подбор рации» ===== */
(function () {
  const root = document.getElementById('quiz');
  if (!root) return;
  const NB = ' ';
  const t = s => s.replace(/(^|[\s(])([а-яёА-ЯЁa-zA-Z0-9]{1,2}|от|до|без|для|под)\s/g, '$1$2' + NB).replace(/\s—/g, NB + '—');
  const Q = [
    { lbl: 'Где будете пользоваться', q: 'Где будете пользоваться рациями?', cols: 3, opts: [
      ['i-cup', 'Кафе и рестораны', 'Связь зала и кухни'], ['i-key', 'Гостиница', 'Этажи и корпуса'], ['i-helmet', 'Стройка и склад', 'Шум, пыль, удары'],
      ['i-shield', 'Охрана', 'Закрытые каналы'], ['i-truck', 'Транспорт', 'Машины и диспетчер'], ['i-tent', 'Туризм и охота', 'Лес, горы, вода']] },
    { lbl: 'Дальность', q: 'На каком расстоянии нужна связь?', cols: 2, opts: [
      ['', 'До 1 км', 'В здании или на территории'], ['', '1–3 км', 'Посёлок, стройплощадка'], ['', '3–5 км', 'Открытая местность'], ['', 'Больше 5 км', 'Между объектами, трасса']] },
    { lbl: 'Количество', q: 'Сколько раций нужно?', cols: 4, opts: [
      ['', '1–2', 'Для себя'], ['', '3–5', 'Небольшая команда'], ['', '6–10', 'Смена или отдел'], ['', 'Больше 10', 'Комплект для компании']] },
    { lbl: 'Тип связи', q: 'Какой тип связи предпочитаете?', cols: 2, opts: [
      ['', 'Без регистрации', 'LPD/PMR — включил и говоришь'], ['', 'Профессиональная', 'Аналоговая, дальше и чище'], ['', 'Цифровая DMR', 'Шифрование, без помех'], ['', 'Не знаю', 'Подскажем по ответам']] },
    { lbl: 'Условия', q: 'Что важно в работе?', sub: 'Можно выбрать несколько', multi: true, cols: 3, opts: [
      ['i-bolt', 'Долго без зарядки', 'Смена 12+ часов'], ['i-shield', 'Защита от воды', 'Дождь, пыль, падения'], ['i-headset', 'Скрытая гарнитура', 'Наушник и тангента'],
      ['i-signal', 'Работа в шуме', 'Громкий динамик'], ['i-chip', 'Экран и клавиатура', 'Каналы и настройки'], ['i-tune', 'Настроить под нас', 'Запрограммируем частоты']] },
    { lbl: 'Бюджет', q: 'Бюджет на одну рацию?', cols: 4, opts: [
      ['', 'До 3 000 ₽', 'Простые модели'], ['', '3–7 тыс. ₽', 'Оптимальный выбор'], ['', '7–15 тыс. ₽', 'Профессиональные'], ['', 'Выше 15 тыс. ₽', 'Цифра и спецзадачи']] }
  ];
  const ans = Q.map(() => []);
  let cur = 0;
  const body = document.getElementById('qzBody'), foot = document.getElementById('qzFoot'),
    back = document.getElementById('qzBack'), next = document.getElementById('qzNext'), hint = document.getElementById('qzHint'),
    lbl = document.getElementById('qzLbl'), steps = [...document.querySelectorAll('#qzSteps button')];
  const pad = n => String(n).padStart(2, '0');
  const icon = id => id ? `<span class="qz__oi"><svg class="ico"><use href="#${id}"/></svg></span>` : '';
  function sync() {
    const done = cur >= Q.length;
    steps.forEach((b, i) => { b.classList.toggle('is-done', i < cur || done); b.classList.toggle('is-cur', i === cur); b.disabled = !(i < cur || (done && i < Q.length)); });
    lbl.textContent = done ? 'Готово · подборка собрана' : `${pad(cur + 1)} / ${pad(Q.length)} · ${Q[cur].lbl}`;
    const scr = [...document.querySelectorAll('.qz__side .quiz-vis text')].find(x => /^(\d\/6|OK)$/.test(x.textContent.trim())); if (scr) scr.textContent = done ? 'OK' : (cur + 1) + '/6';
  }
  function render() {
    sync();
    if (cur >= Q.length) {
      foot.hidden = true;
      const PP = window.SHOP_P || {}, rub = v => v.toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';
      const bud = [[0, 3000], [3000, 7000], [7000, 15000], [15000, 1e9]][ans[5][0]] || [0, 1e9];
      const bonus = { 0: { r7: 2, pmln: 0 }, 1: { r7: 1, icv86: 1 }, 2: { icv86: 2, r7: 1, dr1801: 1 }, 3: { r7: 3, dr1801: 2 }, 4: { bill2: 4 }, 5: { gxt1000: 3, t82: 2 } }[ans[0][0]] || {};
      const typ = { 0: { t82: 3, gxt1000: 3 }, 1: { icv86: 3, bill2: 2, uv5r: 2 }, 2: { r7: 3, dr1801: 3 } }[ans[3][0]] || {};
      const pool = ['icv86', 'r7', 'dr1801', 't82', 'bill2', 'gxt1000', 'uv5r'].filter(k => PP[k]);
      const fit = p => p >= bud[0] && p <= bud[1] ? 4 : (p >= bud[0] * .7 && p <= bud[1] * 1.3 ? 2 : 0);
      const score = k => fit(PP[k].p) + (bonus[k] || 0) * 1.5 + (typ[k] || 0) * 1.7;
      const top = pool.sort((a, b) => score(b) - score(a)).slice(0, 3);
      const chips = Q.map((q, i) => q.multi ? (ans[i].length ? `+${ans[i].length}${NB}${ans[i].length === 1 ? 'условие' : ans[i].length < 5 ? 'условия' : 'условий'}` : '') : (q.opts[ans[i][0]] || [])[1]).filter(Boolean);
      body.innerHTML = `<div class="qz__res">
        <div class="qz__res-l">
          <div class="qz__rh"><span class="qz__ok"><svg class="ico"><use href="#i-check"/></svg></span><h3 class="qz__q">${t('Подборка готова')}</h3></div>
          <p class="qz__sub">${t('По вашим ответам подходят эти модели — все в наличии в Ростове-на-Дону. Перед выдачей запрограммируем под ваши частоты.')}</p>
          <b class="qz__chips-h">${t('Вы выбрали')}</b><div class="qz__chips">${chips.map(c => `<span>${t(c)}</span>`).join('')}</div>
          <div class="qz__act"><a href="#" class="btn btn--acc btn--sm">Смотреть подборку <svg class="ico ico--arr"><use href="#i-arr"/></svg></a><button type="button" class="qz__again" id="qzAgain">Пройти заново</button></div>
        </div>
        <div class="qz__res-r">
          <ul class="qz__picks">${top.map((k, i) => `<li><a href="${document.body.classList.contains('cool') ? 'product.html' : '#'}"><span class="qz__pi"><img src="${PP[k].img}" alt=""></span><span class="qz__pn">${i === 0 ? '<em>Лучшее совпадение</em>' : ''}${t(PP[k].n)}</span><b>${rub(PP[k].p)}</b></a></li>`).join('')}</ul>
        </div>
        <form class="qz__send" onsubmit="event.preventDefault();this.classList.add('is-sent')">
          <span class="qz__send-ic"><svg class="bico"><use href="#b-tg"/></svg><svg class="bico"><use href="#b-max"/></svg></span>
          <label class="qz__send-t" for="qzTel"><b>${t('Пришлём подборку в мессенджер')}</b><span>${t('Telegram или MAX — с ценами и наличием')}</span></label>
          <div class="qz__send-f"><input id="qzTel" type="tel" placeholder="+7 (___) ___-__-__" required><button class="btn btn--ink btn--sm">Отправить</button></div>
          <span class="qz__sent">${t('Спасибо! Менеджер свяжется с вами в течение 15 минут.')}</span>
        </form>
      </div>`;
      document.getElementById('qzAgain').onclick = () => { ans.forEach(a => a.length = 0); cur = 0; render(); };
      return;
    }
    foot.hidden = false;
    const q = Q[cur];
    body.innerHTML = `<h3 class="qz__q">${t(q.q)}</h3>${q.sub ? `<p class="qz__sub">${q.sub}</p>` : ''}
      <div class="qz__opts${q.multi ? ' qz__opts--m' : ''}" style="--c:${q.cols}">${q.opts.map((o, i) => `<button type="button" class="qz__opt${ans[cur].includes(i) ? ' is-on' : ''}${o[0] ? '' : ' qz__opt--t'}" aria-pressed="${ans[cur].includes(i)}" data-i="${i}">${icon(o[0])}<span><b>${t(o[1])}</b><small>${t(o[2])}</small></span><i class="qz__ck"><svg class="ico"><use href="#i-check"/></svg></i></button>`).join('')}</div>`;
    back.style.visibility = cur ? 'visible' : 'hidden';
    hint.textContent = q.multi ? 'Можно выбрать несколько' : 'Выберите один вариант';
    next.innerHTML = (cur === Q.length - 1 ? 'Показать подборку' : 'Далее') + ' <svg class="ico ico--arr"><use href="#i-arr"/></svg>';
    next.disabled = !ans[cur].length;
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('.qz__opt'); if (!b) return;
    const i = +b.dataset.i, a = ans[cur];
    if (Q[cur].multi) { a.includes(i) ? a.splice(a.indexOf(i), 1) : a.push(i); }
    else { a.length = 0; a.push(i); }
    body.querySelectorAll('.qz__opt').forEach(x => { const on = a.includes(+x.dataset.i); x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    next.disabled = !a.length;
    if (!Q[cur].multi) setTimeout(() => { if (ans[cur] === a && a[0] === i) { cur++; render(); } }, 420);
  });
  next.addEventListener('click', () => { if (ans[cur].length) { cur++; render(); } });
  back.addEventListener('click', () => { if (cur) { cur--; render(); } });
  steps.forEach((b, i) => b.addEventListener('click', () => { if (!b.disabled) { cur = i; render(); } }));
  render();
})();
document.querySelectorAll('a[href="#podbor"]').forEach(a => a.addEventListener('click', () => {
  const m = document.getElementById('mega'); if (m && m.classList.contains('is-open')) document.getElementById('catBtn').click();
}));

/* пагинация витрины */
(function () {
  const rail = document.getElementById('rail'), dots = document.getElementById('sdots');
  if (!rail || !dots) return;
  const stepW = () => rail.firstElementChild ? rail.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 16) : 300;
  let n = 0;
  function build() {
    const s = stepW(), cnt = Math.max(1, Math.round((rail.scrollWidth - rail.clientWidth) / s) + 1);
    if (cnt !== n) { n = cnt; dots.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" aria-label="Страница ${i + 1}"></button>`).join(''); }
    dots.hidden = n < 2; mark();
  }
  function mark() { const i = Math.round(rail.scrollLeft / stepW()); [...dots.children].forEach((b, k) => b.classList.toggle('is-on', k === i)); }
  dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) rail.scrollTo({ left: [...dots.children].indexOf(b) * stepW(), behavior: 'smooth' }); });
  rail.addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', build);
  new MutationObserver(() => requestAnimationFrame(build)).observe(rail, { childList: true });
  setTimeout(build, 0);
})();

/* кнопка «наверх» */
(function () {
  const b = document.getElementById('totop'); if (!b) return;
  const upd = () => b.classList.toggle('is-on', scrollY > innerHeight * 1.2);
  addEventListener('scroll', upd, { passive: true }); upd();
  b.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ===== FAQ: открыт только один пункт (для браузеров без details[name]) ===== */
(function () {
  const items = document.querySelectorAll('.faq details');
  items.forEach(d => d.addEventListener('toggle', () => { if (d.open) items.forEach(o => { if (o !== d) o.open = false; }); }));
})();

/* ===== Яндекс Карта пунктов выдачи: грузится при подлёте к блоку, тянется на весь контейнер ===== */
(function () {
  const box = document.getElementById('yaMap'); if (!box) return;
  const load = () => {
    if (box.dataset.loaded) return; box.dataset.loaded = '1';
    const s = document.createElement('script');
    s.charset = 'utf-8'; s.async = true; s.src = box.dataset.src;
    s.onload = () => window.ymaps && ymaps.ready(init);
    document.head.appendChild(s);
  };
  /* JS API 2.1: свои метки из .pt[data-ll], без рекламных плашек конструктора */
  const init = () => {
    const pts = [...document.querySelectorAll('.pt[data-ll]')];
    const map = new ymaps.Map(box, { center: [47.29, 39.70], zoom: 11, controls: [] }, { suppressMapOpenBlock: false });
    map.controls.add('zoomControl', { size: 'small', position: { right: 12, top: 12 } }).add('geolocationControl', { position: { right: 12, top: 84 } });
    if (matchMedia('(pointer:coarse)').matches) map.behaviors.disable('drag'); /* на тач-экранах карта не перехватывает прокрутку страницы, двигается двумя пальцами */
    const marks = pts.map(pt => {
      const ll = pt.dataset.ll.split(',').map(Number);
      const rows = [...pt.querySelectorAll('.pt__rows span')].map(r => r.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '')).join('<br>');
      const pm = new ymaps.Placemark(ll, {
        hintContent: pt.querySelector('b').textContent,
        balloonContentHeader: pt.querySelector('b').innerHTML,
        balloonContentBody: rows
      }, { preset: 'islands#dotIcon', iconColor: '#FF5A1F' });
      map.geoObjects.add(pm);
      pt.addEventListener('click', e => {
        if (e.target.closest('a')) return;
        if (document.body.classList.contains('cool')) {
          /* вариант 3: сначала точно центрируем точку, потом открываем балун без автосдвига карты — центр не сбивается с первого клика */
          pm.options.set('balloonAutoPan', false);
          map.balloon.close();
          if (matchMedia('(max-width:1080px)').matches) box.closest('.map').scrollIntoView({ behavior: 'smooth', block: 'center' }); /* карта под карточками — показываем её */
          map.setCenter(ll, 15, { duration: 400 }).then(() => { map.setCenter(ll, 15); pm.balloon.open(); });
          return;
        }
        map.setCenter(ll, 15, { duration: 400 }); pm.balloon.open();
      });
      return pm;
    });
    if (document.body.classList.contains('cool') && marks.length > 1) {
      /* вариант 3: обзорный вид — обе точки чуть выше центра, на широкой карте сдвинуты вправо (как в макете) */
      const ll = marks.map(m => m.geometry.getCoordinates()), lat = (ll[0][0] + ll[1][0]) / 2, lon = (ll[0][1] + ll[1][1]) / 2;
      const wide = box.offsetWidth >= 700;
      map.setCenter([lat - 0.027, wide ? lon - 0.18 : lon], 9);
    } else if (marks.length > 1) map.setBounds(map.geoObjects.getBounds(), { checkZoomRange: true, zoomMargin: 50 });
    box.closest('.map').classList.add('is-loaded');
  };
  /* карта грузится сразу после загрузки страницы (не тормозит первый экран), чтобы к прокрутке до блока уже была готова */
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
})();

/* ===== Выпадающий список «Сфера деятельности» (B2B) ===== */
document.querySelectorAll('.dd').forEach(function (dd, ddi) {
  const btn = dd.querySelector('.dd__btn'), list = dd.querySelector('.dd__list'), val = dd.querySelector('.dd__val'), inp = dd.querySelector('input');
  const opts = [...list.querySelectorAll('[role="option"]')];
  opts.forEach((o, i) => o.id = 'dd' + ddi + 'o' + i);
  let act = -1;
  const setAct = i => { act = (i + opts.length) % opts.length; opts.forEach((o, k) => o.classList.toggle('is-act', k === act)); list.setAttribute('aria-activedescendant', opts[act].id); opts[act].scrollIntoView({ block: 'nearest' }); };
  const open = () => { dd.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); const s = opts.findIndex(o => o.getAttribute('aria-selected') === 'true'); setAct(s < 0 ? 0 : s); list.focus({ preventScroll: true }); };
  const close = (focus) => { dd.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); opts.forEach(o => o.classList.remove('is-act')); if (focus) btn.focus(); };
  const pick = i => { opts.forEach((o, k) => o.setAttribute('aria-selected', k === i)); val.textContent = opts[i].textContent; val.classList.remove('is-ph'); inp.value = opts[i].textContent; close(true); };
  btn.addEventListener('click', () => dd.classList.contains('is-open') ? close() : open());
  btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  list.addEventListener('click', e => { const o = e.target.closest('[role="option"]'); if (o) pick(opts.indexOf(o)); });
  list.addEventListener('mousemove', e => { const o = e.target.closest('[role="option"]'); if (o && opts.indexOf(o) !== act) { act = opts.indexOf(o); opts.forEach((x, k) => x.classList.toggle('is-act', k === act)); } });
  list.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAct(act + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(act - 1); }
    else if (e.key === 'Home') { e.preventDefault(); setAct(0); }
    else if (e.key === 'End') { e.preventDefault(); setAct(opts.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (act >= 0) pick(act); }
    else if (e.key === 'Escape' || e.key === 'Tab') { close(e.key === 'Escape'); }
  });
  document.addEventListener('click', e => { if (!dd.contains(e.target)) close(); });
  const ph = val.textContent, nrm = x => x.replace(/\s+/g, ' ').trim();
  dd.ddSet = text => { const i = opts.findIndex(o => nrm(o.textContent) === nrm(text || '')); if (i >= 0) { opts.forEach((o, k) => o.setAttribute('aria-selected', k === i)); val.textContent = opts[i].textContent; val.classList.remove('is-ph'); inp.value = opts[i].textContent; } else { opts.forEach(o => o.setAttribute('aria-selected', 'false')); val.textContent = ph; val.classList.add('is-ph'); inp.value = ''; } };
  const form = dd.closest('form'); if (form) form.addEventListener('reset', () => setTimeout(() => dd.ddSet('')));
});

/* ===== Формы: модальные окна, маска телефона, проверка полей ===== */
(function () {
  /* маска +7 (___) ___-__-__ для всех телефонных полей, в том числе в квизе */
  const fmt = v => {
    let d = v.replace(/\D/g, '');
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1); else if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    let s = '+7';
    if (d.length > 1) s += ' (' + d.slice(1, 4);
    if (d.length >= 4) s += ')';
    if (d.length > 4) s += ' ' + d.slice(4, 7);
    if (d.length > 7) s += '-' + d.slice(7, 9);
    if (d.length > 9) s += '-' + d.slice(9, 11);
    return s;
  };
  const telOk = v => v.replace(/\D/g, '').length === 11;
  document.addEventListener('input', e => { const t = e.target; if (t.type === 'tel' && e.inputType !== 'deleteContentBackward') t.value = fmt(t.value); });
  document.addEventListener('focusin', e => { const t = e.target; if (t.type === 'tel' && !t.value) t.value = '+7 ('; });
  document.addEventListener('focusout', e => { const t = e.target; if (t.type === 'tel' && t.value.replace(/\D/g, '') === '7') t.value = ''; });

  /* проверка: при уходе с поля и при отправке; ошибка — текстом под полем */
  const check = el => {
    let ok = true;
    if (el.type === 'checkbox') ok = !el.required || el.checked;
    else if (el.type === 'tel') ok = el.required ? telOk(el.value) : (!el.value || telOk(el.value));
    else if (el.type === 'email') ok = !el.value || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
    else if (el.required) ok = !!el.value.trim();
    const box = el.type === 'checkbox' ? el.closest('.cbx') : el.closest('.fld');
    const err = el.type === 'checkbox' ? el.closest('form').querySelector('.fld__e--agree') : box && box.querySelector('.fld__e');
    if (box) box.classList.toggle('is-err', !ok);
    if (err) err.innerHTML = ok ? '' : (el.dataset.err || 'Заполните поле');
    el.setAttribute('aria-invalid', !ok);
    return ok;
  };
  const fields = f => [...f.querySelectorAll('input[required], input[type=email], input[type=tel]')];
  document.querySelectorAll('.mdl form').forEach(f => {
    fields(f).forEach(el => {
      el.addEventListener('input', () => { el.dataset.touched = '1'; });
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'blur', () => { if (el.type === 'checkbox' || el.dataset.touched) check(el); });
      el.addEventListener('input', () => { if ((el.closest('.fld') || el.closest('.cbx') || {}).classList?.contains('is-err')) check(el); });
    });
    const file = f.querySelector('.file input');
    if (file) file.addEventListener('change', () => {
      const box = file.closest('.file'), t = box.querySelector('.file__t');
      t.dataset.def = t.dataset.def || t.textContent;
      box.classList.toggle('has-file', !!file.files.length);
      t.textContent = file.files.length ? file.files[0].name : t.dataset.def;
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const bad = fields(f).filter(el => !check(el));
      if (bad.length) { bad[0].focus(); return; }
      /* здесь заявка уходит в Битрикс24; в макете — только экран успеха */
      f.hidden = true;
      const ok = document.createElement('div');
      ok.className = 'frm__ok';
      ok.innerHTML = `<span class="frm__ok-i"><svg class="ico"><use href="#i-check"/></svg></span><h2>Заявка отправлена</h2><p>${f.dataset.ok}</p><button type="button" class="btn btn--acc" data-close>Хорошо</button>`;
      f.after(ok);
      ok.querySelector('button').focus();
    });
  });

  /* открытие и закрытие */
  const reset = d => {
    const f = d.querySelector('form'), ok = d.querySelector('.frm__ok');
    if (!ok) return;
    ok.remove(); f.hidden = false; f.reset(); f.querySelectorAll('[data-touched]').forEach(x => delete x.dataset.touched);
    f.querySelectorAll('.is-err').forEach(x => x.classList.remove('is-err'));
    f.querySelectorAll('.fld__e').forEach(x => x.innerHTML = '');
    const file = f.querySelector('.file'); if (file) { file.classList.remove('has-file'); const t = file.querySelector('.file__t'); if (t.dataset.def) t.textContent = t.dataset.def; }
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-modal]');
    if (a) {
      const d = document.getElementById(a.dataset.modal); if (!d || !d.showModal) return;
      e.preventDefault();
      const fab = document.getElementById('fab'); if (fab) fab.classList.remove('is-open');
      if (d.id === 'mKp') { const s = document.querySelector('#b2bSphere input'), k = document.getElementById('kpSphere'); if (s && k && k.ddSet && s.value) k.ddSet(s.value); }
      d.showModal(); document.documentElement.classList.add('mdl-open');
      const first = d.querySelector('input:not([type=radio]):not([type=hidden])'); if (first && matchMedia('(pointer:fine)').matches) first.focus();
      return;
    }
    const c = e.target.closest('[data-close]');
    if (c) { const d = c.closest('dialog'); if (d) d.close(); return; }
    if (e.target.matches('dialog.mdl')) e.target.close(); /* клик по фону */
  });
  document.querySelectorAll('dialog.mdl').forEach(d => d.addEventListener('close', () => { document.documentElement.classList.remove('mdl-open'); setTimeout(() => reset(d), 300); }));
})();

/* ===== Вариант 3: витрина и отзывы перелистываются перетаскиванием мышью ===== */
(function () {
  if (!document.body.classList.contains('cool')) return;
  document.querySelectorAll('.rail').forEach(r => {
    let x0 = 0, s0 = 0, down = false, moved = false;
    const stepW = () => r.firstElementChild ? r.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(r).columnGap || 16) : 300;
    r.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; x0 = e.clientX; s0 = r.scrollLeft;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; r.classList.add('is-drag'); }
      r.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return; down = false;
      if (!moved) return;
      const s = stepW(), target = Math.round(r.scrollLeft / s) * s;
      r.classList.remove('is-drag');
      r.scrollTo({ left: target, behavior: 'smooth' });
    });
    r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    r.addEventListener('dragstart', e => e.preventDefault());
  });
})();