/* «Лев Радио» — форма заявки на страницах «Гарантия и возврат» и «Сервис и ремонт»: выбор действия на первом экране, тип, требование, фото, проверка полей */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var f = $('#wrF'); if (!f) return;
  var box = f.parentNode, ok = $('.ct-f__ok', box);

  /* «Что вы хотите» — выпадающий список в стиле сайта (есть только на странице гарантии) */
  var sel = $('#wrNeed'), pickV = function () {};
  if (sel) (function () {
    var sb = $('.ct-sel__btn', sel), sv = $('#wrNeedV'), sh = $('input', sel), opts = $$('li', sel);
    var open = function (on) { sel.classList.toggle('is-open', on); sb.setAttribute('aria-expanded', on); if (on) (opts.filter(function (o) { return o.classList.contains('is-on'); })[0] || opts[0]).focus(); };
    var pick = function (i) {
      opts.forEach(function (o, j) { o.classList.toggle('is-on', j === i); o.setAttribute('aria-selected', j === i); });
      sh.value = opts[i].dataset.v; sv.textContent = opts[i].textContent;
    };
    pickV = function (v) { opts.forEach(function (o, i) { if (o.dataset.v === v) pick(i); }); };
    sb.addEventListener('click', function () { open(!sel.classList.contains('is-open')); });
    sb.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); } });
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () { pick(i); open(false); sb.focus(); });
      o.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); open(false); sb.focus(); }
        else if (e.key === 'Escape') { e.stopPropagation(); open(false); sb.focus(); }
        else if (e.key === 'Tab') open(false);
      });
    });
    document.addEventListener('click', function (e) { if (!sel.contains(e.target)) open(false); });
  })();

  /* тип обращения: подставляем подходящее требование и подсказку в описании (data-ph) */
  var NEED = { 'Гарантия': 'Ремонт', 'Возврат': 'Возврат денег', 'Обмен': 'Замена' };
  var syncType = function () { var r = $('input[name="type"]:checked', f); if (!r) return; pickV(NEED[r.value]); if (r.dataset.ph) f.elements.msg.placeholder = r.dataset.ph; };
  var setType = function (t) { var r = $('input[name="type"][value="' + t + '"]', f); if (r) { r.checked = true; syncType(); } };
  f.addEventListener('change', function (e) { if (e.target.name === 'type') syncType(); });
  /* кнопки первого экрана — открывают форму с нужным типом */
  $$('[data-wt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); setType(a.dataset.wt);
      if (ok && !ok.hidden) { ok.hidden = true; f.hidden = false; }
      var y = $('#claim').getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setTimeout(function () { f.elements.name.focus({ preventScroll: true }); }, 600);
    });
  });

  /* фото: до 5 файлов, JPG / PNG / HEIC, до 10 МБ суммарно */
  var up = $('#wrUp'), add = $('.wr-up__add', up), inp = $('#wrFiles'), upErr = $('#wrUpErr'), files = [];
  var MAX = 5, LIM = 10 * 1024 * 1024;
  var upMsg = function (m) { upErr.textContent = m || ''; upErr.closest('.ct-fld').classList.toggle('is-err', !!m); };
  var drawUp = function () {
    $$('.wr-up__th', up).forEach(function (n) { n.remove(); });
    files.forEach(function (fl, i) {
      var th = document.createElement('div'); th.className = 'wr-up__th';
      th.innerHTML = (/^image\/(jpeg|png)$/.test(fl.type) ? '<img alt="" src="' + URL.createObjectURL(fl) + '">' : '<small>' + fl.name.replace(/</g, '') + '</small>') +
        '<button type="button" class="wr-up__x" aria-label="Удалить фото ' + (i + 1) + '"><svg class="ico"><use href="#i-x"/></svg></button>';
      $('button', th).addEventListener('click', function () { files.splice(i, 1); upMsg(''); drawUp(); });
      up.insertBefore(th, add);
    });
    add.hidden = files.length >= MAX;
  };
  inp.addEventListener('change', function () {
    var msg = '';
    [].forEach.call(inp.files, function (fl) {
      if (!/\.(jpe?g|png|heic)$/i.test(fl.name)) { msg = 'Подойдут только JPG, PNG или HEIC'; return; }
      if (files.length >= MAX) { msg = 'Можно приложить не больше 5 фото'; return; }
      var sum = files.reduce(function (s, x) { return s + x.size; }, 0);
      if (sum + fl.size > LIM) { msg = 'Все фото вместе — не больше 10 МБ'; return; }
      files.push(fl);
    });
    inp.value = ''; upMsg(msg); drawUp();
  });

  /* проверка полей и отправка */
  var err = function (el, msg) { var l = el.closest('.ct-fld'); l.classList.toggle('is-err', !!msg); var i = $('i', l); if (i) i.textContent = msg || ''; return !msg; };
  var rules = {
    name: function (v) { return v ? '' : 'Укажите имя'; },
    phone: function (v) { return !v ? 'Укажите телефон' : (v.replace(/\D/g, '').length >= 10 ? '' : 'Проверьте номер телефона'); },
    email: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Проверьте e-mail'; },
    model: function (v) { return v ? '' : 'Укажите модель'; },
    msg: function (v) { return v ? '' : (f.elements.type.value === 'Программирование' ? 'Опишите задачу' : 'Опишите проблему'); }
  };
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    Object.keys(rules).forEach(function (k) { var el = f.elements[k]; if (!err(el, rules[k](el.value.trim())) && !first) first = el; });
    if (first) { first.focus(); return; }
    $('#wrNo').textContent = '№\u00a0' + (2600 + Math.floor(Math.random() * 400));
    f.hidden = true; ok.hidden = false;
    var y = box.getBoundingClientRect().top + window.scrollY - 100; if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' });
    f.reset(); files = []; drawUp(); upMsg(''); syncType();
  });
  f.addEventListener('input', function (e) { var k = e.target.name; if (rules[k] && e.target.closest('.is-err')) err(e.target, rules[k](e.target.value.trim())); });
  $('#wrAgain').addEventListener('click', function () { ok.hidden = true; f.hidden = false; f.elements.name.focus(); });
})();
