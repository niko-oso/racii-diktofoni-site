/* Карточка товара (product.html): галерея, комплекты, допы, якорное меню, комплект «покупают вместе», отзывы, ленты */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NB = ' ';
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';
  const pp = $('.pp'); if (!pp) return;

  /* высота шапки → липкие элементы встают ровно под неё (целевая высота из main.js, без ожидания анимации) */
  const hdr = $('#hdr');
  const setStk = () => pp.style.setProperty('--stk', hdr ? (hdr.classList.contains('is-compact') ? 'var(--hdr-small,68px)' : 'var(--hdr-full,140px)') : '0px');
  setStk(); if (hdr) new MutationObserver(setStk).observe(hdr, { attributes: true, attributeFilter: ['class'] });

  /* ---------- галерея ---------- */
  const track = $('#ppTrack'), thumbs = $$('.pp-gal__thumbs button'), dots = $$('.pp-gal__dots i'), slides = $$('.pp-slide', track);
  let gi = 0;
  const goSlide = i => { gi = (i + slides.length) % slides.length; track.scrollTo({ left: gi * track.clientWidth, behavior: 'smooth' }); };
  const mark = i => {
    thumbs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); });
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
  };
  thumbs.forEach((t, i) => t.addEventListener('click', () => goSlide(i)));
  $('.pp-gal__nav--prev').addEventListener('click', () => goSlide(gi - 1));
  $('.pp-gal__nav--next').addEventListener('click', () => goSlide(gi + 1));
  track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== gi) gi = i; mark(i); }, { passive: true });
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') goSlide(gi + 1); if (e.key === 'ArrowLeft') goSlide(gi - 1); });

  /* ---------- комплект, количество, допы → цена ---------- */
  const seg = $$('.pp-seg button'), adds = $$('.pp-svc input'), qty = $('#ppQty'), cart = $('#ppCart');
  const kitNames = { 1: '1 рация', 2: 'комплект из 2 раций', 4: 'комплект из 4 раций' };
  function price() {
    const v = seg.find(b => b.classList.contains('is-on')), q = +v.dataset.qty, p = +v.dataset.price, o = +v.dataset.old;
    const add = adds.reduce((s, a) => s + (a.checked ? +a.dataset.add : 0), 0);
    const n = Math.max(1, Math.min(99, parseInt(qty.value, 10) || 1)); qty.value = n;
    const total = p + add;
    $('#ppPrice').textContent = rub(total); $('#ppPrice').setAttribute('content', total);
    $('#ppOld').textContent = rub(o + add);
    $('#ppDisc').textContent = '−' + rub(o - p);
    const per = $('#ppPer'); per.hidden = q === 1; per.textContent = q > 1 ? rub(p / q) + ' за рацию · выгода ' + rub(o - p) : '';
    $('#ppVat').textContent = rub(total) + NB + 'с' + NB + 'НДС';
    $('#ppKitName').textContent = kitNames[q];
    $$('#ppNavPrice, #ppMPrice').forEach(x => x.textContent = rub(total));
    const mo = $('.pp-mbuy__p s'); if (mo) mo.textContent = rub(o + add);
    $('.pp-parts b').textContent = '4' + NB + '×' + NB + rub(Math.ceil(total / 4));
    cart.dataset.price = total * n;
    cart.dataset.name = 'Baofeng DR-1801UV Tier II' + (q > 1 ? ', ' + kitNames[q] : '') + (n > 1 ? ' × ' + n : '');
  }
  seg.forEach(b => b.addEventListener('click', () => { seg.forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); }); price(); }));
  adds.forEach(a => a.addEventListener('change', price));
  $$('.pp-qty button').forEach(b => b.addEventListener('click', () => { qty.value = (parseInt(qty.value, 10) || 1) + +b.dataset.q; price(); }));
  qty.addEventListener('change', price);
  price();

  /* ---------- мелкие действия ---------- */
  const toast = t => { const el = $('#toast'), tx = $('#toastTxt'); if (!el) return; tx.textContent = t; el.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('is-on'), 2200); };
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText(b.dataset.copy); toast('Код товара скопирован'); }));
  $$('[data-toggle-on]').forEach(b => b.addEventListener('click', () => { const on = !b.classList.contains('is-on'); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); toast(on ? (b.textContent.trim() === 'Сравнить' ? 'Добавлено к сравнению' : 'Добавлено в избранное') : 'Убрано'); }));
  const share = $('#ppShare');
  if (share) share.addEventListener('click', () => { if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(() => {}); else { navigator.clipboard && navigator.clipboard.writeText(location.href); toast('Ссылка скопирована'); } });
  $$('[data-click]').forEach(b => b.addEventListener('click', () => { const t = $(b.dataset.click); if (t) t.click(); }));
  $$('[data-scroll]').forEach(b => b.addEventListener('click', () => { const t = $(b.dataset.scroll); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));

  /* ---------- якорное меню: подсветка раздела, мини-покупка ---------- */
  const nav = $('#ppNav'), links = $$('.pp-nav__links a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  function spy() {
    const y = nav.getBoundingClientRect().bottom + 40;
    let cur = secs[0];
    secs.forEach(s => { if (s.getBoundingClientRect().top - y <= 0) cur = s; });
    links.forEach(a => a.classList.toggle('is-on', $(a.getAttribute('href')) === cur));
    const on = links.find(a => a.classList.contains('is-on'));
    if (on && nav.classList.contains('is-stuck')) { const L = on.parentNode; if (on.offsetLeft < L.scrollLeft || on.offsetLeft + on.offsetWidth > L.scrollLeft + L.clientWidth) L.scrollTo({ left: on.offsetLeft - 16, behavior: 'smooth' }); }
  }
  addEventListener('scroll', spy, { passive: true }); spy();
  /* мини-покупка в меню и мобильная панель — когда основная кнопка «В корзину» ушла под шапку */
  const mb = $('#ppMbuy'), cta = $('.pp-cta'), mq = matchMedia('(max-width:760px)');
  function sticky() {
    const nr = nav.getBoundingClientRect(), stuck = nr.top <= parseFloat(getComputedStyle(nav).top) + 1;
    nav.classList.toggle('is-stuck', stuck);
    const gone = cta.getBoundingClientRect().bottom < (stuck ? nr.bottom : 0);
    nav.classList.toggle('is-buy', gone);
    if (mb) { mb.classList.toggle('is-on', gone); document.body.classList.toggle('pp-mb-on', gone && mq.matches); }
  }
  addEventListener('scroll', sticky, { passive: true }); addEventListener('resize', sticky); sticky();

  /* ---------- характеристики: свернуть / развернуть ---------- */
  const sp = $('.pp-specs'), more = $('#specMore');
  more.addEventListener('click', () => {
    const open = sp.classList.toggle('is-open');
    more.querySelector('span').textContent = open ? 'Свернуть характеристики' : 'Показать все характеристики';
    if (!open) sp.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- покупают вместе ---------- */
  const bn = $('#bundle');
  function bundle() {
    const items = $$('input', bn).filter(i => i.checked);
    const base = 6900, sum = base + items.reduce((s, i) => s + +i.dataset.p, 0);
    const disc = items.length ? Math.round(sum * 0.1) : 0;
    $('#bnN').textContent = items.length + 1;
    $('#bnOld').textContent = rub(sum); $('#bnOld').hidden = !disc;
    $('#bnSum').textContent = rub(sum - disc);
    $('#bnEco').textContent = rub(disc); $('.bundle__eco').hidden = !disc;
    $('#bnCart').dataset.price = sum - disc;
  }
  $$('input', bn).forEach(i => i.addEventListener('change', bundle)); bundle();

  /* ---------- сравнение: только различия ---------- */
  const cmp = $('.cmp'), diff = $('#cmpDiff');
  $$('tbody tr', cmp).forEach(tr => { const v = $$('td', tr).map(td => td.textContent.trim()); if (v.length && v.every(x => x === v[0])) tr.classList.add('is-same'); });
  diff.addEventListener('change', () => cmp.classList.toggle('is-diff', diff.checked));

  /* ---------- отзывы: фильтры и голоса ---------- */
  const rv = $$('.prc'), fb = $$('.prv__filters button');
  const filt = f => {
    rv.forEach(r => { const s = +r.dataset.r; r.hidden = !(f === 'all' || (f === 'photo' && r.dataset.photo) || (f === 'neg' && s <= 3) || (+f && s === +f)); });
    fb.forEach(b => b.classList.toggle('is-on', b.dataset.f === f));
  };
  fb.forEach(b => b.addEventListener('click', () => filt(b.dataset.f)));
  $$('.prv__bars button').forEach(b => b.addEventListener('click', () => { filt(b.dataset.f); $('#prvList').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  $$('.prc__vote').forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('is-on')) return;
    b.classList.add('is-on'); b.textContent = b.textContent.replace(/(\d+)$/, m => +m + 1);
  }));

  /* ---------- ленты товаров ---------- */
  const P = window.SHOP_P || {};
  Object.assign(P, {
    na771:  { b: 'Nagoya', n: 'Антенна Nagoya NA-771, SMA-female', p: 890, sp: ['Антенна', 'VHF/UHF'], r: 4.8, rc: 64, st: ['hit'], dev: 'ant', o: {} },
    hs2pin: { b: 'Baofeng', n: 'Гарнитура скрытого ношения, 2-pin', p: 590, sp: ['Гарнитура', 'Kenwood 2-pin'], r: 4.6, rc: 88, st: [], img: 'assets/img/cats/headset.webp' },
    bl2600: { b: 'Baofeng', n: 'Аккумулятор для DR-1801UV, 2600 мАч', p: 1290, sp: ['Аккумулятор', 'Li-ion'], r: 4.7, rc: 23, st: [], dev: 'battery', o: {} },
    spk:    { b: 'Baofeng', n: 'Тангента с динамиком, 2-pin', p: 1490, sp: ['Тангента', 'IP54'], r: 4.7, rc: 17, st: ['new'], dev: 'headset', o: {} },
    chg6:   { b: 'Baofeng', n: 'Зарядное устройство на 6 раций', p: 4900, op: 5600, sp: ['Зарядка', '6 мест'], r: 4.9, rc: 9, st: ['sale'], dev: 'battery', o: {} },
    na701:  { b: 'Nagoya', n: 'Антенна Nagoya NA-701, укороченная', p: 690, sp: ['Антенна', 'SMA-female'], r: 4.5, rc: 31, st: [], dev: 'ant', o: {} }
  });
  const ACC = ['na771', 'hs2pin', 'bl2600', 'spk', 'chg6', 'na701'];
  $$('.rail[data-cards]').forEach(r => {
    const keys = r.dataset.cards === 'acc' ? ACC : r.dataset.cards.split(',');
    if (!window.SHOP_CARD) return;
    r.innerHTML = keys.filter(k => P[k]).map(window.SHOP_CARD).join('');
    window.SHOP_PREP && window.SHOP_PREP(r);
  });
})();
