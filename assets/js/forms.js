/* Поп-апы и формы сайта: обратный звонок, вопрос, КП/счёт для организаций, вход по СМС,
   подбор рации (квиз), отзыв, оплата частями. Окна вставляются на любую страницу одинаково.
   Маска телефона, проверка полей, экран «спасибо» после отправки. */
(function () {
  'use strict';
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n, c) { return '<svg class="ico' + (c ? ' ' + c : '') + '"><use href="#i-' + n + '"/></svg>'; };
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽'; };
  var PHONE = '+7 (988) 544-33-29';
  var PD = '<small class="pd">Нажимая кнопку, вы соглашаетесь с&nbsp;<a href="doc.html?d=policy">политикой обработки персональных данных</a>.</small>';

  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    $('span', t).textContent = msg; t.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  /* ---------- строительные блоки ---------- */
  function fld(label, input, opt) {
    return '<label class="fld' + (opt && opt.cls ? ' ' + opt.cls : '') + '"><span>' + label + (opt && opt.optional ? ' <em>необязательно</em>' : '') + '</span>' + input + '<i class="fld__err"></i></label>';
  }
  var tel = function (name) { return '<input type="tel" name="' + (name || 'phone') + '" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__" data-phone required>'; };
  function chips(name, opts, on, cls) {
    return '<div class="mf__chips' + (cls ? ' ' + cls : '') + '" role="radiogroup">' + opts.map(function (o, i) {
      var v = [].concat(o);
      return '<label class="mf__chip"><input type="radio" name="' + name + '" value="' + (v[1] || v[0]) + '"' + (i === (on || 0) ? ' checked' : '') + '><span>' + (v[2] ? ico(v[2]) : '') + v[0] + '</span></label>';
    }).join('') + '</div>';
  }
  function modal(id, body, ok, wide) {
    return '<div class="mdl" id="' + id + '" role="dialog" aria-modal="true" aria-labelledby="' + id + 'T"><div class="mdl__box mf' + (wide ? ' mf--wide' : '') + '">' +
      '<button class="mdl__x" type="button" data-close aria-label="Закрыть">' + ico('x') + '</button>' +
      '<div class="mf__v">' + body + '</div>' +
      '<div class="mf__ok" hidden><i class="mf__okic">' + ico('check') + '</i><h3 data-ok-t>' + ok[0] + '</h3><p data-ok-s>' + ok[1] + '</p><button class="btn btn--soft btn--block" type="button" data-close>Хорошо</button></div>' +
      '</div></div>';
  }
  var prodBox = '<div class="mdl__prod" data-prod hidden></div>';

  /* ---------- окна ---------- */
  var H = '';

  /* обратный звонок */
  H += modal('mCall',
    '<h3 id="mCallT" data-t>Перезвоним за&nbsp;5&nbsp;минут</h3><p data-s>Подскажем модель, проверим наличие и&nbsp;рассчитаем доставку.</p>' +
    '<form class="mf__f" novalidate data-ok="call">' +
      fld('Телефон', tel()) +
      fld('Как к&nbsp;вам обращаться', '<input type="text" name="name" autocomplete="given-name" placeholder="Имя">', { optional: true }) +
      '<div class="fld"><span>Когда позвонить</span>' + chips('when', ['Сейчас', 'Через час', 'Вечером']) + '</div>' +
      '<button class="btn btn--acc btn--block" type="submit">Жду звонка</button>' +
      '<p class="mf__note">' + ico('clock') + 'Ежедневно 9:00–20:00. Вне этого времени перезвоним утром.</p>' + PD +
    '</form>',
    ['Заявка принята', 'Перезвоним в&nbsp;течение 5&nbsp;минут с&nbsp;номера ' + PHONE.replace(/ /g, NB) + '.']);

  /* вопрос специалисту */
  H += modal('mAsk',
    '<h3 id="mAskT" data-t>Задайте вопрос инженеру</h3><p data-s>Отвечает инженер, а&nbsp;не&nbsp;продавец. Ответим в&nbsp;течение часа.</p>' + prodBox +
    '<form class="mf__f" novalidate data-ok="ask">' +
      fld('Ваш вопрос', '<textarea name="q" rows="3" placeholder="Например: хватит ли&nbsp;дальности в&nbsp;лесу на&nbsp;3&nbsp;км?" required></textarea>') +
      '<div class="fld"><span>Куда ответить</span>' + chips('ch', [['Телефон', 'tel', 'phone'], ['Telegram', 'tg', 'chat'], ['E-mail', 'mail', 'doc']]) + '</div>' +
      fld('<b data-ch-l>Телефон</b>', '<input type="tel" name="contact" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__" data-phone data-contact required>', { cls: 'fld--nolabel' }) +
      '<button class="btn btn--acc btn--block" type="submit">Отправить вопрос</button>' + PD +
    '</form>',
    ['Вопрос отправлен', 'Инженер ответит в&nbsp;течение часа.']);


  /* сервис: «Нет вашего бренда?» — проверка модели перед ремонтом или программированием */
  H += modal('mBrand',
    '<h3 id="mBrandT">Проверим вашу рацию</h3><p>Напишите бренд и&nbsp;модель&nbsp;— мастер проверит, есть&nbsp;ли запчасти и&nbsp;программатор, и&nbsp;назовёт примерную цену.</p>' +
    '<form class="mf__f" novalidate data-ok="brand">' +
      fld('Бренд и&nbsp;модель', '<input type="text" name="model" placeholder="Например, Vertex VX-261" required>') +
      '<div class="fld"><span>Что нужно сделать</span>' + chips('need', ['Ремонт', 'Программирование', 'Пока не&nbsp;знаю']) + '</div>' +
      fld('Что случилось', '<textarea name="msg" rows="3" placeholder="Например: не&nbsp;включается после падения, нужно прописать частоты PMR"></textarea>', { optional: true }) +
      fld('Телефон', tel()) +
      fld('Как к&nbsp;вам обращаться', '<input type="text" name="name" autocomplete="given-name" placeholder="Имя">', { optional: true }) +
      '<button class="btn btn--acc btn--block" type="submit">Отправить заявку</button>' +
      '<p class="mf__note">' + ico('clock') + 'Ответим в&nbsp;течение рабочего дня: Пн–Пт&nbsp;9:00&#8288;–&#8288;17:00.</p>' + PD +
    '</form>',
    ['Заявка принята', 'Мастер проверит модель и&nbsp;перезвонит в&nbsp;течение рабочего дня.']);
  /* КП / условия / счёт для организаций */
  H += modal('mKP',
    '<h3 id="mKPT" data-t>КП за&nbsp;2&nbsp;часа</h3><p data-s></p><ul class="mf__ben" data-ben hidden>' +
      ['Счёт за&nbsp;15&nbsp;минут, безнал и&nbsp;закрывающие документы', 'Настройка партии: единые каналы, ID и&nbsp;группы', 'Кабинет организации: заказы, счета и&nbsp;КП', 'Бонусы «Мегагерцы» на&nbsp;счёт компании'].map(function (b) { return '<li>' + ico('check') + '<span>' + b + '</span></li>'; }).join('') +
    '</ul>' + prodBox +
    '<form class="mf__f" novalidate data-ok="kp">' +
      fld('ИНН или&nbsp;название организации', '<input type="text" name="org" autocomplete="organization" placeholder="Например, 6164000000" required>') +
      '<div class="mf__row">' + fld('Телефон', tel()) + fld('E-mail для&nbsp;документов', '<input type="email" name="email" autocomplete="email" placeholder="mail@company.ru" required>') + '</div>' +
      fld('Что нужно', '<textarea name="task" rows="2" data-ph placeholder=""></textarea>', { optional: true }) +
      '<button class="btn btn--acc btn--block" type="submit" data-b>Получить КП</button>' + PD +
    '</form>',
    ['Запрос принят', '']);

  /* вход по номеру телефона */
  H += modal('mLogin',
    '<div data-step="1"><h3 id="mLoginT">Вход и&nbsp;регистрация</h3><p>По&nbsp;номеру телефона, без&nbsp;пароля. В&nbsp;профиле&nbsp;— заказы, бонусы 3% и&nbsp;избранное.</p>' +
      '<form class="mf__f" novalidate data-login>' + fld('Телефон', tel()) +
      '<button class="btn btn--acc btn--block" type="submit">Получить код</button>' + PD + '</form></div>' +
    '<div data-step="2" hidden><h3>Введите код</h3><p>Отправили СМС на&nbsp;<b data-lphone></b>. <button type="button" class="mf__link" data-lback>Изменить номер</button></p>' +
      '<div class="mf__code" data-code>' + [0, 1, 2, 3].map(function (i) { return '<input type="text" inputmode="numeric" maxlength="1" autocomplete="' + (i ? 'off' : 'one-time-code') + '" aria-label="Цифра ' + (i + 1) + '">'; }).join('') + '</div>' +
      '<i class="fld__err mf__codeerr" data-cerr></i>' +
      '<p class="mf__timer" data-timer></p></div>',
    ['Вы вошли в&nbsp;профиль', 'Заказы, бонусы и&nbsp;избранное теперь сохраняются в&nbsp;вашем аккаунте.']);

  /* подбор рации — 5 вопросов */
  var QZ = [
    { q: 'Для&nbsp;чего нужна рация?', k: 'pur', o: [['Охота и&nbsp;рыбалка', 'hunt%2Cfish', 'tent'], ['Туризм и&nbsp;походы', 'tour', 'mount'], ['Стройка и&nbsp;склад', 'build', 'helmet'], ['Охрана', 'guard', 'guard'], ['Кафе, ресторан, отель', 'cafe', 'cup'], ['Автомобиль, колонна', 'car', 'car']] },
    { q: 'Где будете пользоваться?', k: 'where', o: [['Лес, поле, вода', 'out', 'tent'], ['Город, между зданиями', 'city', 'store'], ['Горы', 'mount', 'mount'], ['Внутри здания, склад', 'in', 'box']] },
    { q: 'Какая нужна дальность?', k: 'ro', o: [['До&nbsp;1&nbsp;км', '1'], ['1–3&nbsp;км', '3'], ['3–5&nbsp;км', '5'], ['5–10&nbsp;км', '10'], ['Больше 10&nbsp;км', '11'], ['Не&nbsp;знаю', '0']] },
    { q: 'Сколько раций нужно?', k: 'n', o: [['1', '1'], ['2', '2'], ['3–5', '5'], ['6–10', '10'], ['Больше 10', '11']] },
    { q: 'Бюджет на&nbsp;одну рацию?', k: 'price', o: [['До&nbsp;3&nbsp;000&nbsp;₽', '0-3000'], ['3–7&nbsp;тыс.&nbsp;₽', '3000-7000'], ['7–15&nbsp;тыс.&nbsp;₽', '7000-15000'], ['От&nbsp;15&nbsp;тыс.&nbsp;₽', '15000-100000'], ['Не&nbsp;важно, нужно надёжно', '']] }
  ];
  H += modal('mQuiz',
    '<div class="qz">' +
      '<div class="qz__top"><span class="qz__tag">' + ico('spark') + 'Подбор за&nbsp;1&nbsp;минуту</span><span class="qz__n" data-qn>Вопрос 1 из&nbsp;5</span></div>' +
      '<div class="qz__bar"><i data-qbar></i></div>' +
      QZ.map(function (s, i) {
        return '<div class="qz__s" data-qs="' + i + '"' + (i ? ' hidden' : '') + '><h3' + (i ? '' : ' id="mQuizT"') + '>' + s.q + '</h3><div class="qz__o">' +
          s.o.map(function (o) { return '<button type="button" data-qk="' + s.k + '" data-qv="' + o[1] + '">' + (o[2] ? ico(o[2]) : '') + '<span>' + o[0] + '</span></button>'; }).join('') + '</div></div>';
      }).join('') +
      '<div class="qz__s" data-qs="5" hidden><h3>Подборка готова</h3><p>Нашли подходящие модели. Куда прислать 3&nbsp;лучших с&nbsp;объяснением, почему они?</p>' +
        '<form class="mf__f" novalidate data-ok="quiz"><div class="fld"><span>Удобный способ</span>' + chips('qch', [['Telegram', 'tg', 'chat'], ['MAX', 'max', 'chat'], ['Звонок', 'call', 'phone']]) + '</div>' +
        fld('Телефон', tel()) + '<button class="btn btn--acc btn--block" type="submit">Получить подборку</button>' +
        '<a class="mf__alt" href="catalog.html" data-qlink>Или сразу посмотреть подходящие ' + ico('arr') + '</a>' + PD + '</form></div>' +
      '<button type="button" class="qz__back" data-qback hidden>' + ico('arl') + 'Назад</button>' +
    '</div>',
    ['Подборка уже в&nbsp;работе', 'Инженер пришлёт 3&nbsp;модели в&nbsp;течение 15&nbsp;минут.'], true);

  /* отзыв о товаре */
  H += modal('mReview',
    '<h3 id="mReviewT">Ваш отзыв</h3><p>Помогите другим выбрать: где пользовались и&nbsp;как рация себя показала.</p>' + prodBox +
    '<form class="mf__f" novalidate data-ok="review">' +
      '<div class="fld" data-stars-f><span>Оценка</span><div class="mf__stars" role="radiogroup" aria-label="Оценка">' + [1, 2, 3, 4, 5].map(function (n) { return '<label><input type="radio" name="rate" value="' + n + '" required><span aria-hidden="true">' + ico('star', 'ico--f') + '</span><b class="sr">' + n + ' из 5</b></label>'; }).join('') + '<em data-rate-l>Выберите от&nbsp;1 до&nbsp;5</em></div><i class="fld__err"></i></div>' +
      fld('Отзыв', '<textarea name="text" rows="4" placeholder="Что понравилось, что&nbsp;нет, в&nbsp;каких условиях пользовались" required></textarea>') +
      fld('Имя', '<input type="text" name="name" autocomplete="given-name" placeholder="Как подписать отзыв" required>') +
      '<label class="mf__file"><input type="file" accept="image/*" multiple data-file>' + ico('plus') + '<span data-file-l>Добавить фото</span><small>+200 бонусов за&nbsp;отзыв с&nbsp;фото</small></label>' +
      '<button class="btn btn--acc btn--block" type="submit">Опубликовать отзыв</button>' + PD +
    '</form>',
    ['Спасибо за&nbsp;отзыв!', 'Опубликуем после проверки модератором&nbsp;— обычно в&nbsp;течение дня.']);

  /* оплата частями */
  H += modal('mParts',
    '<h3 id="mPartsT">Оплата частями</h3><p>4&nbsp;платежа без&nbsp;процентов и&nbsp;переплат через Ozon Pay. Решение за&nbsp;1&nbsp;минуту, без&nbsp;справок.</p>' + prodBox +
    '<ol class="mf__plan" data-plan></ol>' +
    '<p class="mf__note">' + ico('info') + 'Первый платёж&nbsp;— при оформлении заказа, остальные списываются автоматически каждые 2&nbsp;недели.</p>' +
    '<button class="btn btn--acc btn--block" type="button" data-cart-add data-close data-toast="Товар в корзине — выберите «Частями» при оформлении">' + ico('cart') + 'Купить частями</button>',
    ['', '']);

  /* универсальное окно «успешно отправлено»: подписка, 1 клик, поступление, заявка с подбором */
  H += '<div class="mdl" id="mOk" role="dialog" aria-modal="true" aria-labelledby="mOkT"><div class="mdl__box mf mf--done">' +
    '<button class="mdl__x" type="button" data-close aria-label="Закрыть">' + ico('x') + '</button>' +
    '<div class="mf__ok"><i class="mf__okic" data-ok-i>' + ico('check') + '</i><span class="mf__okt" data-ok-k hidden></span><h3 id="mOkT" data-ok-t></h3><p data-ok-s></p>' +
    '<ol class="mf__next" data-ok-n hidden></ol>' +
    '<div class="mf__okb"><button class="btn btn--acc btn--block" type="button" data-close>Хорошо</button><a class="btn btn--soft btn--block" href="catalog.html" data-ok-l hidden>Перейти в&nbsp;каталог</a></div></div>' +
    '</div></div>';

  /* ---------- вставка ---------- */
  var old = $('#mCall'); if (old) old.parentNode.removeChild(old);
  var wrap = document.createElement('div'); wrap.innerHTML = H;
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

  /* показать «успешно отправлено»: o = { t, s, k (метка над заголовком), n (шаги «что дальше»), i (иконка), cat (ссылка в каталог) } */
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function done(o) {
    $$('.mdl.is-open').forEach(function (m) { m.classList.remove('is-open'); });
    var m = $('#mOk');
    $('[data-ok-i]', m).innerHTML = ico(o.i || 'check');
    var k = $('[data-ok-k]', m); k.hidden = !o.k; k.innerHTML = o.k || '';
    $('[data-ok-t]', m).innerHTML = o.t; $('[data-ok-s]', m).innerHTML = o.s;
    var n = $('[data-ok-n]', m); n.hidden = !o.n; n.innerHTML = (o.n || []).map(function (x) { return '<li>' + x + '</li>'; }).join('');
    $('[data-ok-l]', m).hidden = !o.cat || /catalog\.html$/.test(location.pathname);
    m.classList.add('is-open');
    setTimeout(function () { $('.mf__okb .btn', m).focus({ focusVisible: false }); }, 60);
  }
  window.lrDone = done;
  var DONE = {
    sub: function (v) { return { i: 'check', t: 'Вы подписаны', s: 'Первое письмо придёт на&nbsp;<b>' + esc(v) + '</b> вместе с&nbsp;ближайшей акцией. Отписаться можно в&nbsp;любой момент&nbsp;— ссылка есть в&nbsp;каждом письме.', cat: true }; },
    m1c: function (v, p) {
      return { k: 'Заказ №&nbsp;' + (24000 + Math.floor(Math.random() * 9000)), t: 'Заказ принят', s: (p ? '<b>' + esc(p) + '</b> отложили для&nbsp;вас. ' : '') + 'Менеджер позвонит на&nbsp;<b class="nw">' + esc(v) + '</b> в&nbsp;течение 15&nbsp;минут.',
        n: ['Подтвердим наличие, цену и&nbsp;комплектацию', 'Согласуем доставку: СДЭК или&nbsp;Яндекс&nbsp;Доставка', 'Пришлём ссылку на&nbsp;оплату&nbsp;— картой или&nbsp;через Ozon&nbsp;Pay'] };
    },
    mNotify: function (v, p) { return { i: 'clock', t: 'Сообщим о&nbsp;поступлении', s: 'Как только ' + (p ? '<b>' + esc(p) + '</b>' : 'товар') + ' появится на&nbsp;складе, пришлём уведомление на&nbsp;<b class="nw">' + esc(v) + '</b>. Цену сохраним 3&nbsp;дня.', cat: true }; },
    pick: function (v) { return { t: 'Заявка принята', s: 'Инженер перезвонит на&nbsp;<b class="nw">' + esc(v) + '</b> в&nbsp;течение 15&nbsp;минут и&nbsp;подберёт рацию под&nbsp;вашу задачу.' }; }
  };

  /* блокировка прокрутки страницы под окном */
  var mo = new MutationObserver(function () { document.documentElement.classList.toggle('mdl-lock', !!$('.mdl.is-open')); });
  $$('.mdl').forEach(function (m) { mo.observe(m, { attributes: true, attributeFilter: ['class'] }); });

  /* ---------- маска телефона ---------- */
  function fmtPhone(v) {
    var d = v.replace(/\D/g, '');
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1); else if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var s = '+7';
    if (d.length > 1) s += ' (' + d.slice(1, 4);
    if (d.length >= 4) s += ')';
    if (d.length > 4) s += ' ' + d.slice(4, 7);
    if (d.length > 7) s += '-' + d.slice(7, 9);
    if (d.length > 9) s += '-' + d.slice(9, 11);
    return s;
  }
  document.addEventListener('input', function (e) {
    var i = e.target;
    if (i.matches && i.matches('input[type="tel"]')) { var end = i.selectionEnd === i.value.length; i.value = fmtPhone(i.value); if (end) i.setSelectionRange(i.value.length, i.value.length); }
    var f = i.closest && i.closest('.fld.is-err'); if (f) f.classList.remove('is-err');
  });
  document.addEventListener('focusin', function (e) { var i = e.target; if (i.matches && i.matches('input[type="tel"]') && !i.value) i.value = '+7 ('; });
  document.addEventListener('focusout', function (e) { var i = e.target; if (i.matches && i.matches('input[type="tel"]') && i.value.replace(/\D/g, '').length <= 1) i.value = ''; });

  /* ---------- проверка ---------- */
  function err(el, msg) { var f = el.closest('.fld'); if (!f) return; f.classList.add('is-err'); var e = $('.fld__err', f); if (e) e.textContent = msg; }
  function check(form) {
    var ok = true, first = null;
    $$('input, textarea', form).forEach(function (i) {
      if (i.type === 'radio' || i.type === 'file' || i.offsetParent === null) return;
      var v = i.value.trim(), bad = '';
      if (i.required && !v) bad = 'Заполните это поле';
      else if (v && i.type === 'tel' && v.replace(/\D/g, '').length < 11) bad = 'Введите номер полностью';
      else if (v && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) bad = 'Проверьте e-mail';
      else if (v && i.dataset.tg !== undefined && !/^@?[A-Za-z0-9_]{5,}$/.test(v)) bad = 'Ник в Telegram — от 5 латинских букв или цифр';
      if (bad) { err(i, bad); ok = false; first = first || i; }
    });
    var st = $('[data-stars-f]', form);
    if (st && !$('input:checked', st)) { err($('input', st), 'Поставьте оценку'); ok = false; first = first || $('input', st); }
    if (first) first.focus();
    return ok;
  }

  /* ---------- открытие: подстановка заголовков и товара ---------- */
  var KP = {
    kp: { t: 'КП за&nbsp;2&nbsp;часа', s: 'Подберём рации под&nbsp;задачу, посчитаем скидку от&nbsp;объёма и&nbsp;пришлём предложение на&nbsp;почту.', b: 'Получить КП', ph: 'Например: 12&nbsp;раций для&nbsp;охраны склада, нужны гарнитуры', ok: ['Запрос принят', 'Менеджер позвонит в&nbsp;течение 15&nbsp;минут, КП придёт на&nbsp;почту в&nbsp;течение 2&nbsp;часов.'] },
    terms: { t: 'Условия для&nbsp;организаций', s: 'Работаем с&nbsp;юрлицами и&nbsp;ИП по&nbsp;всей России. Оставьте реквизиты&nbsp;— пришлём условия и&nbsp;персональные цены.', b: 'Получить условия', ben: 1, ph: 'Например: нужны рации для&nbsp;3&nbsp;объектов, оплата с&nbsp;отсрочкой', ok: ['Спасибо!', 'Менеджер позвонит в&nbsp;течение 15&nbsp;минут и&nbsp;пришлёт условия на&nbsp;почту.'] },
    invoice: { t: 'Счёт за&nbsp;15&nbsp;минут', s: 'Пришлём счёт на&nbsp;e-mail&nbsp;— оплатите с&nbsp;расчётного счёта. Закрывающие документы в&nbsp;комплекте.', b: 'Получить счёт', prod: 1, ph: 'Количество и&nbsp;пожелания, например: 10&nbsp;шт., настроить каналы', ok: ['Счёт уже готовится', 'Пришлём его на&nbsp;почту в&nbsp;течение 15&nbsp;минут.'] }
  };
  function pageProd() {
    var h = $('.pp-h1'); if (!h) return null;
    var short = $('#m1c .mdl__prod b'), img = $('#m1c .mdl__prod img') || $('img[src*="products/"]');
    var pr = $('#price');
    return { n: (short || h).textContent.trim(), img: img ? img.getAttribute('src') : '', p: pr ? +pr.textContent.replace(/\D/g, '') : 0 };
  }
  function setProd(m, p) {
    var b = $('[data-prod]', m); if (!b) return;
    if (!p) { b.hidden = true; return; }
    b.hidden = false;
    b.innerHTML = (p.img ? '<img src="' + p.img + '" alt="">' : '') + '<span><b>' + p.n + '</b>' + (p.p ? rub(p.p) : '') + '</span>';
  }
  function reset(m) {
    var v = $('.mf__v', m), ok = $('.mf__ok', m); if (!v) return;
    v.hidden = false; ok.hidden = true;
    $$('.fld.is-err', m).forEach(function (f) { f.classList.remove('is-err'); });
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-modal]'); if (!o) return;
    var m = document.getElementById(o.dataset.modal); if (!m || !$('.mf__v', m)) return;
    reset(m);
    var id = m.id, p = o.hasAttribute('data-mprod') ? pageProd() : null;
    if (id === 'mKP') {
      var c = KP[o.dataset.kp] || KP.kp;
      $('[data-t]', m).innerHTML = c.t; $('[data-s]', m).innerHTML = c.s; $('[data-b]', m).innerHTML = c.b;
      $('[data-ben]', m).hidden = !c.ben; $('[data-ph]', m).placeholder = c.ph.replace(/&nbsp;/g, NB);
      $('[data-ok-t]', m).innerHTML = c.ok[0]; $('[data-ok-s]', m).innerHTML = c.ok[1];
      setProd(m, c.prod ? pageProd() : null);
    } else if (id === 'mAsk' || id === 'mReview') {
      setProd(m, p);
      if (id === 'mAsk') $('[data-t]', m).innerHTML = p ? 'Вопрос о&nbsp;модели' : 'Задайте вопрос инженеру';
      if (id === 'mReview') {
        var sh = o.hasAttribute('data-mshop'), sp = $('h3 + p', m);
        $('h3', m).innerHTML = sh ? 'Отзыв о&nbsp;магазине' : p ? 'Отзыв о&nbsp;модели' : 'Ваш отзыв';
        sp.innerHTML = sh ? 'Как прошли консультация, оплата, доставка или&nbsp;сервис? Напишите, что понравилось и&nbsp;что стоит улучшить.' : 'Помогите другим выбрать: где пользовались и&nbsp;как рация себя показала.';
        $('textarea', m).placeholder = sh ? 'Что понравилось, что нет, что стоит улучшить' : 'Что понравилось, что нет, в каких условиях пользовались';
      }
    } else if (id === 'mParts') {
      var pp = pageProd() || { p: +(o.dataset.price || 0) }, part = Math.ceil(pp.p / 4), d = new Date(), M = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
      setProd(m, pageProd());
      $('[data-plan]', m).innerHTML = [0, 1, 2, 3].map(function (i) {
        var x = new Date(d.getTime() + i * 14 * 864e5);
        return '<li' + (i ? '' : ' class="is-now"') + '><i></i><span>' + (i ? x.getDate() + NB + M[x.getMonth()] : 'Сегодня') + '</span><b>' + rub(part) + '</b></li>';
      }).join('');
    } else if (id === 'mQuiz') { qGo(0, true); }
    else if (id === 'mLogin') { lStep(1); }
    /* фокус — в первое поле ввода, а не на чип-вариант */
    setTimeout(function () {
      var f = $$('.mf__v input:not([type="radio"]):not([type="file"]), .mf__v textarea', m).filter(function (x) { return x.offsetParent !== null; })[0];
      if (f && id !== 'mQuiz' && id !== 'mParts') f.focus(); else if (document.activeElement && m.contains(document.activeElement)) document.activeElement.blur();
    }, 90);
  }, true);

  /* ---------- отправка форм ---------- */
  var OKS = {
    ask: function (f) { var ch = $('input[name="ch"]:checked', f).value; return 'Инженер ответит в&nbsp;течение часа ' + ({ tel: 'по&nbsp;телефону', tg: 'в&nbsp;Telegram', mail: 'на&nbsp;e-mail' }[ch]) + '.'; },
    call: function (f) { var w = $('input[name="when"]:checked', f).value; return (w === 'Сейчас' ? 'Перезвоним в&nbsp;течение 5&nbsp;минут' : w === 'Через час' ? 'Перезвоним через час' : 'Перезвоним вечером, до&nbsp;20:00') + ' с&nbsp;номера ' + PHONE.replace(/ /g, NB) + '.'; },
    quiz: function (f) { var ch = $('input[name="qch"]:checked', f).value; return 'Инженер пришлёт 3&nbsp;модели ' + ({ tg: 'в&nbsp;Telegram', max: 'в&nbsp;MAX', call: 'и&nbsp;перезвонит' }[ch]) + ' в&nbsp;течение 15&nbsp;минут.'; },
    brand: function (f) { var n = $('input[name="need"]:checked', f).value; return 'Мастер проверит модель и&nbsp;перезвонит в&nbsp;течение рабочего дня' + (n === 'Программирование' ? '&nbsp;— расскажет, какие частоты можно прописать и&nbsp;сколько это стоит.' : n === 'Ремонт' ? '&nbsp;— скажет, есть&nbsp;ли запчасти и&nbsp;сколько займёт ремонт.' : '&nbsp;— подскажет, что можно сделать с&nbsp;рацией.'); }
  };
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.matches('.mf__f') && !f.hasAttribute('data-login')) {
      e.preventDefault();
      if (!check(f)) return;
      var m = f.closest('.mdl'), k = f.dataset.ok;
      if (OKS[k]) $('[data-ok-s]', m).innerHTML = OKS[k](f);
      $('.mf__v', m).hidden = true; $('.mf__ok', m).hidden = false;
      f.reset(); $$('.mf__stars', f).forEach(function (s) { s.removeAttribute('data-v'); });
      var fl = $('[data-file-l]', f); if (fl) fl.textContent = 'Добавить фото';
      return;
    }
    /* «Не нашли нужное?» в каталоге */
    if (f.id === 'lemptyF') {
      e.preventDefault(); e.stopPropagation();
      if (!check(f)) return;
      var pv = $('input', f).value; f.reset(); done(DONE.pick(pv)); return;
    }
    /* подписка в подвале */
    if (f.matches('.sub__f')) {
      e.preventDefault();
      var i = $('input', f), v = i.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { f.classList.add('is-err'); i.focus(); toast(v ? 'Проверьте e-mail' : 'Введите e-mail'); return; }
      f.classList.remove('is-err'); f.reset(); done(DONE.sub(v));
    }
  }, true);

  /* существующие окна «Купить в 1 клик», «Сообщить о поступлении»: не закрывать с пустым телефоном */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.mdl [data-close][data-toast]'); if (!b || b.closest('.mf')) return;
    var box = b.closest('.mdl__box'), i = $('input[type="tel"], input[autocomplete="email"], input[type="text"]', box);
    if (!i) return;
    var v = i.value.trim(), bad = !v ? 'Заполните это поле' : (i.type === 'tel' && v.replace(/\D/g, '').length < 11) ? 'Введите номер полностью' : (i.type !== 'tel' && !/@/.test(v) && v.replace(/\D/g, '').length < 11) ? 'Укажите телефон или e-mail' : '';
    if (bad) {
      e.preventDefault(); e.stopPropagation();
      var f = i.closest('.fld'); if (f && !$('.fld__err', f)) f.insertAdjacentHTML('beforeend', '<i class="fld__err"></i>');
      err(i, bad); i.focus();
    } else {
      e.preventDefault(); e.stopPropagation();
      var id = box.closest('.mdl').id, pn = $('.mdl__prod b', box);
      i.value = '';
      if (DONE[id]) done(DONE[id](v, pn && pn.textContent.trim()));
    }
  }, true);

  /* ---------- «Куда ответить»: подпись и тип поля ---------- */
  var ask = $('#mAsk');
  ask.addEventListener('change', function (e) {
    if (e.target.name !== 'ch') return;
    var i = $('[data-contact]', ask), l = $('[data-ch-l]', ask), v = e.target.value;
    i.value = ''; i.closest('.fld').classList.remove('is-err');
    delete i.dataset.phone; delete i.dataset.tg;
    if (v === 'tel') { i.type = 'tel'; i.inputMode = 'tel'; i.placeholder = '+7 (___) ___-__-__'; i.autocomplete = 'tel'; l.textContent = 'Телефон'; }
    if (v === 'tg') { i.type = 'text'; i.inputMode = 'text'; i.placeholder = '@username'; i.autocomplete = 'off'; i.dataset.tg = ''; l.textContent = 'Ник в Telegram'; }
    if (v === 'mail') { i.type = 'email'; i.inputMode = 'email'; i.placeholder = 'name@mail.ru'; i.autocomplete = 'email'; l.textContent = 'E-mail'; }
    i.focus();
  });

  /* ---------- звёзды в отзыве ---------- */
  var RL = ['', 'Плохо', 'Так себе', 'Нормально', 'Хорошо', 'Отлично'];
  $('#mReview').addEventListener('change', function (e) {
    if (e.target.name === 'rate') { var s = e.target.closest('.mf__stars'); s.dataset.v = e.target.value; $('[data-rate-l]', s).textContent = RL[e.target.value]; s.closest('.fld').classList.remove('is-err'); }
    if (e.target.matches('[data-file]')) { var n = e.target.files.length; $('[data-file-l]', this).textContent = n ? 'Добавлено фото: ' + n : 'Добавить фото'; }
  });

  /* ---------- квиз ---------- */
  var qm = $('#mQuiz'), qa = {}, qi = 0;
  function qGo(i, fresh) {
    if (fresh) { qa = {}; $$('[data-qv]', qm).forEach(function (b) { b.classList.remove('is-on'); }); }
    qi = i;
    $$('[data-qs]', qm).forEach(function (s) { s.hidden = +s.dataset.qs !== i; });
    $('[data-qn]', qm).textContent = i < 5 ? 'Вопрос ' + (i + 1) + ' из' + NB + '5' : 'Готово';
    $('[data-qbar]', qm).style.width = (i / 5 * 100) + '%';
    $('[data-qback]', qm).hidden = i === 0;
    if (i === 5) {
      var l = $('[data-qlink]', qm), q = [];
      if (qa.pur) q.push('pur=' + qa.pur);
      l.href = 'catalog.html' + (q.length ? '?' + q.join('&') : '');
    }
  }
  qm.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qv]');
    if (b) {
      $$('[data-qk="' + b.dataset.qk + '"]', qm).forEach(function (x) { x.classList.toggle('is-on', x === b); });
      qa[b.dataset.qk] = b.dataset.qv;
      setTimeout(function () { qGo(qi + 1); }, 180);
      return;
    }
    if (e.target.closest('[data-qback]')) qGo(Math.max(0, qi - 1));
  });

  /* ---------- вход: телефон → код ---------- */
  var lm = $('#mLogin'), lT = 0;
  function lStep(n) {
    $$('[data-step]', lm).forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    clearInterval(lT);
    if (n === 2) {
      var c = $$('[data-code] input', lm); c.forEach(function (i) { i.value = ''; }); $('[data-cerr]', lm).textContent = '';
      setTimeout(function () { c[0].focus(); }, 60);
      var s = 59, t = $('[data-timer]', lm);
      var tick = function () { t.innerHTML = s > 0 ? 'Отправить код повторно через 0:' + (s < 10 ? '0' : '') + s : '<button type="button" class="mf__link" data-lresend>Отправить код ещё раз</button>'; s--; if (s < -1) clearInterval(lT); };
      tick(); lT = setInterval(tick, 1000);
    }
  }
  lm.addEventListener('submit', function (e) {
    var f = e.target; if (!f.matches('[data-login]')) return;
    e.preventDefault(); e.stopPropagation();
    if (!check(f)) return;
    $('[data-lphone]', lm).textContent = $('input', f).value;
    lStep(2);
  }, true);
  lm.addEventListener('click', function (e) {
    if (e.target.closest('[data-lback]')) lStep(1);
    if (e.target.closest('[data-lresend]')) { toast('Новый код отправлен'); lStep(2); }
  });
  lm.addEventListener('input', function (e) {
    var c = $$('[data-code] input', lm), i = c.indexOf(e.target); if (i < 0) return;
    e.target.value = e.target.value.replace(/\D/g, '').slice(-1);
    if (e.target.value && c[i + 1]) c[i + 1].focus();
    var code = c.map(function (x) { return x.value; }).join('');
    if (code.length === 4) { clearInterval(lT); try { localStorage.setItem('lrAuth', '1'); } catch (x) {} var okb = $('.mf__ok .btn', lm); if (okb && okb.tagName !== 'A') okb.outerHTML = '<a class="btn btn--acc btn--block" href="account.html">' + ico('user') + 'Перейти в' + NB + 'личный кабинет</a>'; setTimeout(function () { $('.mf__v', lm).hidden = true; $('.mf__ok', lm).hidden = false; }, 250); }
  });
  lm.addEventListener('keydown', function (e) {
    var c = $$('[data-code] input', lm), i = c.indexOf(e.target);
    if (i > 0 && e.key === 'Backspace' && !e.target.value) c[i - 1].focus();
  });
  lm.addEventListener('paste', function (e) {
    var c = $$('[data-code] input', lm); if (c.indexOf(e.target) < 0) return;
    var d = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 4); if (!d) return;
    e.preventDefault(); d.split('').forEach(function (x, k) { c[k].value = x; }); c[Math.min(3, d.length - 1)].dispatchEvent(new Event('input', { bubbles: true }));
  });
})();
