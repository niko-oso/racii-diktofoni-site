/* «Лев Радио» — страница «Контакты»: статус работы, форма «Написать нам», реквизиты, показ точки на карте */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    $('span', t).textContent = msg; t.classList.add('is-on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }

  /* «Сейчас открыто / закрыто» — по московскому времени, Пн–Пт 9:00–17:00 */
  function status() {
    var d = new Date(Date.now() + 3 * 36e5), day = d.getUTCDay(), h = d.getUTCHours() + d.getUTCMinutes() / 60;
    var work = day >= 1 && day <= 5, open = work && h >= 9 && h < 17, txt;
    if (open) txt = 'Сейчас открыто\u00a0· до\u00a017:00';
    else if (work && h < 9) txt = 'Закрыто\u00a0· откроется сегодня в\u00a09:00';
    else if (day === 5 || day === 6 || day === 0) txt = 'Закрыто\u00a0· откроется в\u00a0понедельник в\u00a09:00';
    else txt = 'Закрыто\u00a0· откроется завтра в\u00a09:00';
    $$('[data-open]').forEach(function (el) { el.classList.toggle('is-closed', !open); $('span', el).textContent = txt; });
  }
  status(); setInterval(status, 60000);

  /* форма «Написать нам» */
  var f = $('#ctF');
  if (f) {
    var box = f.parentNode, ok = $('.ct-f__ok', box);
    var err = function (inp, msg) { var l = inp.closest('.ct-fld'); l.classList.toggle('is-err', !!msg); var i = $('i', l); if (i) i.textContent = msg || ''; return !msg; };
    var rules = {
      name: function (v) { return v ? '' : 'Укажите имя'; },
      contact: function (v) {
        if (!v) return 'Укажите телефон или e-mail';
        if (v.indexOf('@') > -1) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Проверьте e-mail';
        return v.replace(/\D/g, '').length >= 10 ? '' : 'Проверьте номер телефона';
      },
      msg: function (v) { return v ? '' : 'Напишите сообщение'; }
    };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(rules).forEach(function (k) { var inp = f.elements[k]; if (!err(inp, rules[k](inp.value.trim())) && !first) first = inp; });
      if (first) { first.focus(); return; }
      f.hidden = true; ok.hidden = false; f.reset();
    });
    f.addEventListener('input', function (e) { var k = e.target.name; if (rules[k] && e.target.closest('.is-err')) err(e.target, rules[k](e.target.value.trim())); });
    $('#ctAgain').addEventListener('click', function () { ok.hidden = true; f.hidden = false; f.elements.name.focus(); });
  }

  /* скопировать реквизиты */
  var cp = $('#ctCopy'), rq = $('#ctRq');
  function copy(s) { try { navigator.clipboard.writeText(s); } catch (e) {} }
  if (cp && rq) cp.addEventListener('click', function () {
    var n = $('[data-k]', rq), txt = [n.dataset.k + ': ' + n.textContent].concat($$('.ct-rq__i', rq).map(function (r) { return $('dt', r).textContent + ': ' + $('dd', r).textContent; })).join('\n');
    copy(txt);
    toast('Реквизиты скопированы');
  });
  /* копирование одного реквизита: кнопка в плитке, на секунду — галочка */
  if (rq) rq.addEventListener('click', function (e) {
    var b = e.target.closest('.ct-rq__cp'); if (!b) return;
    var r = b.closest('.ct-rq__i');
    copy($('dd', r).textContent);
    r.classList.add('is-done'); clearTimeout(r._t); r._t = setTimeout(function () { r.classList.remove('is-done'); }, 1600);
    toast($('dt', r).textContent + ' скопирован');
  });

  /* «На карте»: прокрутить к карте и открыть метку пункта */
  var pts = $$('.ctp__src .pt'), map = $('.ct-map');
  $$('[data-show]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (map) map.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var p = pts[+b.dataset.show]; if (p) setTimeout(function () { p.click(); }, 350);
    });
  });
})();
