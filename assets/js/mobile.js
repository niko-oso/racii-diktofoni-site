/* Мобильная шапка (холодный вариант): меню-шторка, поиск, мгновенный отклик кнопок */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NB = ' ';
  const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';
  const ico = id => `<svg class="ico"><use href="#i-${id}"/></svg>`;
  const hdr = $('#hdr'); if (!hdr) return;
  const burger = $('.mbtn--burger', hdr), sBtn = $('.mbtn[aria-label="Поиск"]', hdr);
  const PLINK = 'product.html';
  const MEGA = window.SHOP_MEGA || [], P = window.SHOP_P || {};
  const home = /product\.html/.test(location.pathname) ? 'index-cool.html' : '';

  /* ---------- меню-шторка ---------- */
  const dr = document.createElement('aside');
  dr.className = 'mdr'; dr.id = 'mdr'; dr.setAttribute('aria-label', 'Меню'); dr.setAttribute('aria-hidden', 'true');
  dr.innerHTML = `
    <div class="mdr__head">
      <span class="mdr__city">${ico('pin')}<span>Ростов-на-Дону</span></span>
      <button type="button" class="mdr__x" aria-label="Закрыть меню">${ico('x')}</button>
    </div>
    <div class="mdr__body">
      <div class="mdr__quick">
        <a href="${home}#podbor" class="mdr__pick" data-close>${ico('spark')}Подбор рации</a>
        <a href="#" class="mdr__sale">${ico('percent')}Акции</a>
      </div>
      <p class="mdr__cap" id="mdrCat">Каталог</p>
      <ul class="mdr__cats">${MEGA.map(s => `
        <li class="mdr__cat">
          <button type="button" aria-expanded="false"><span class="mdr__ci">${ico(s.icon)}</span><span class="mdr__cn">${s.name}<small>${s.cnt} товаров</small></span><i>${ico('chev')}</i></button>
          <div class="mdr__sub"><div>${s.cols.map(c => `<a href="#">${c[0]}<small>${c[1]}</small></a>`).join('')}<a href="#" class="mdr__all">Весь раздел ${ico('arr')}</a></div></div>
        </li>`).join('')}
      </ul>
      <p class="mdr__cap">Покупателям</p>
      <nav class="mdr__links">${['Доставка', 'Оплата', 'Гарантия', 'Сервис', 'Для организаций', 'О компании', 'Контакты'].map(t => `<a href="#">${t}</a>`).join('')}</nav>
      <div class="mdr__con">
        <a class="mdr__ph" href="tel:+79885443329">+7 (988) 544-33-29</a>
        <a class="mdr__ph mdr__ph--2" href="tel:+79034051010">+7 (903) 405-10-10</a>
        <p>${ico('clock')}Заказы круглосуточно, менеджеры 9:00–17:00</p>
        <div class="mdr__act">
          <button type="button" class="btn btn--acc" data-modal="mCall" data-close>Заказать звонок</button>
          <a href="#" class="mdr__msg" aria-label="Telegram"><svg class="bico"><use href="#b-tg"/></svg></a>
          <a href="#" class="mdr__msg" aria-label="MAX"><svg class="bico"><use href="#b-max"/></svg></a>
        </div>
      </div>
    </div>`;
  document.body.appendChild(dr);
  const scr = document.createElement('div'); scr.className = 'mscrim'; document.body.appendChild(scr);

  let lastFocus = null;
  const lock = on => document.documentElement.classList.toggle('m-lock', on);
  function openDr(cat) {
    closeSearch();
    lastFocus = document.activeElement;
    dr.classList.add('is-open'); dr.setAttribute('aria-hidden', 'false'); scr.classList.add('is-on'); lock(true);
    if (burger) burger.setAttribute('aria-expanded', 'true');
    const body = $('.mdr__body', dr);
    body.scrollTop = cat ? $('#mdrCat', dr).offsetTop - body.offsetTop - 6 : 0;
    setTimeout(() => $('.mdr__x', dr).focus({ preventScroll: true }), 60);
  }
  function closeDr() {
    if (!dr.classList.contains('is-open')) return;
    dr.classList.remove('is-open'); dr.setAttribute('aria-hidden', 'true'); scr.classList.remove('is-on'); lock(false);
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  if (burger) { burger.setAttribute('aria-controls', 'mdr'); burger.setAttribute('aria-expanded', 'false'); burger.addEventListener('click', () => openDr()); }
  $('.mdr__x', dr).addEventListener('click', closeDr);
  scr.addEventListener('click', () => { closeDr(); closeSearch(); });
  $$('[data-close]', dr).forEach(a => a.addEventListener('click', closeDr));
  $$('.mdr__cat > button', dr).forEach(b => b.addEventListener('click', () => {
    const li = b.parentNode, on = !li.classList.contains('is-open');
    $$('.mdr__cat.is-open', dr).forEach(x => { if (x !== li) { x.classList.remove('is-open'); $('button', x).setAttribute('aria-expanded', 'false'); } });
    li.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on);
  }));
  /* свайп влево закрывает шторку */
  let tx = null, ty = null;
  dr.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  dr.addEventListener('touchend', e => {
    if (tx == null) return;
    const dx = tx - e.changedTouches[0].clientX, dy = Math.abs(ty - e.changedTouches[0].clientY);
    if (dx > 70 && dx > dy) closeDr();
    tx = null;
  }, { passive: true });
  /* «Каталог» в нижней панели открывает ту же шторку сразу на каталоге */
  $$('.mbar a').forEach(a => { if (/Каталог/.test(a.textContent)) a.addEventListener('click', e => { e.preventDefault(); openDr(true); }); });

  /* ---------- поиск ---------- */
  const sp = document.createElement('div');
  sp.className = 'msr'; sp.id = 'msr'; sp.setAttribute('role', 'search'); sp.setAttribute('aria-hidden', 'true');
  const hints = ['Baofeng', 'Цифровые DMR', 'Без регистрации', 'Антенна', 'Гарнитура', 'Диктофон', 'Репитер'];
  sp.innerHTML = `
    <form class="msr__f" action="#">
      <label class="msr__in">${ico('search')}<input type="search" enterkeyhint="search" autocomplete="off" placeholder="Модель, бренд, артикул" aria-label="Поиск по каталогу"></label>
      <button type="button" class="msr__x">Отмена</button>
    </form>
    <div class="msr__res">
      <div class="msr__hint"><p class="mdr__cap">Часто ищут</p><div class="msr__tags">${hints.map(h => `<button type="button">${h}</button>`).join('')}</div></div>
      <ul class="msr__list"></ul>
    </div>`;
  document.body.appendChild(sp);
  const inp = $('input', sp), list = $('.msr__list', sp), hint = $('.msr__hint', sp);
  const all = Object.keys(P).map(k => Object.assign({ k }, P[k]));
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function render(q) {
    q = q.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    const found = words.length
      ? all.filter(p => { const t = (p.n + ' ' + p.b + ' ' + (p.sp || []).join(' ')).toLowerCase(); return words.every(w => t.includes(w)); })
      : all.filter(p => (p.st || []).includes('hit')).slice(0, 4);
    hint.hidden = !!words.length;
    list.innerHTML = found.length
      ? `<li class="mdr__cap">${words.length ? 'Товары' : 'Популярное'}</li>` + found.slice(0, 6).map(p => `<li><a href="${PLINK}"><span class="msr__img"><img src="${p.img}" alt=""></span><span class="msr__n">${p.n}<small>${p.b}</small></span><b>${rub(p.p)}</b></a></li>`).join('')
      : `<li class="msr__none">По запросу «${esc(q)}» ничего не нашли. Позвоните — подберём: <a href="tel:+79885443329">+7 (988) 544-33-29</a></li>`;
  }
  function openSearch() {
    closeDr();
    sp.style.top = Math.max(0, hdr.getBoundingClientRect().bottom) + 'px';
    sp.classList.add('is-open'); sp.setAttribute('aria-hidden', 'false'); scr.classList.add('is-on', 'is-sr'); lock(true);
    if (sBtn) sBtn.setAttribute('aria-expanded', 'true');
    render(inp.value);
    inp.focus({ preventScroll: true });   /* синхронно в обработчике тапа — иначе iOS не откроет клавиатуру */
  }
  function closeSearch() {
    if (!sp.classList.contains('is-open')) return;
    sp.classList.remove('is-open'); sp.setAttribute('aria-hidden', 'true'); scr.classList.remove('is-on', 'is-sr'); lock(false);
    if (sBtn) sBtn.setAttribute('aria-expanded', 'false');
    inp.blur();
  }
  if (sBtn) { sBtn.setAttribute('aria-controls', 'msr'); sBtn.setAttribute('aria-expanded', 'false'); sBtn.addEventListener('click', () => sp.classList.contains('is-open') ? closeSearch() : openSearch()); }
  $('.msr__x', sp).addEventListener('click', closeSearch);
  inp.addEventListener('input', () => render(inp.value));
  $('.msr__f', sp).addEventListener('submit', e => { e.preventDefault(); const a = $('.msr__list a', sp); if (a) location.href = a.href; });
  $$('.msr__tags button', sp).forEach(b => b.addEventListener('click', () => { inp.value = b.textContent; render(inp.value); inp.focus({ preventScroll: true }); }));

  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDr(); closeSearch(); } });
  const mq = matchMedia('(min-width:761px)');
  const onMq = () => { if (mq.matches) { closeDr(); closeSearch(); } };
  mq.addEventListener ? mq.addEventListener('change', onMq) : mq.addListener(onMq);

  /* мгновенный отклик: на iOS :active срабатывает только при наличии touch-обработчика на документе */
  document.addEventListener('touchstart', () => {}, { passive: true });
})();
