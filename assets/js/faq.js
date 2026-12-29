/* «Лев Радио» — «Вопросы и ответы»: поиск по вопросам на лету, чипы-якоря групп, ссылка на ответ (открывает страницу с раскрытым ответом) */
(function () {
  var main = document.getElementById('fqMain'); if (!main) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var groups = $$('.fq-g', main), items = $$('.dlq details', main), chips = $$('#fqChips a');
  var q = $('#fqQ'), x = $('#fqX'), found = $('#fqFound'), empty = $('#fqEmpty');
  var norm = function (s) { return s.toLowerCase().replace(/ё/g, 'е').replace(/\u00a0/g, ' '); };
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  function toast(msg) { var t = $('#toast'); if (!t) return; $('span', t).textContent = msg; t.classList.add('is-on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2400); }

  /* исходный текст вопросов — для подсветки совпадений; в ответ добавляем «Ссылка на ответ» */
  items.forEach(function (d) {
    var s = $('summary', d); d._q = s.firstChild.nodeValue; d._t = norm(s.textContent + ' ' + $('.fq-a', d).textContent);
    $('.fq-a', d).insertAdjacentHTML('beforeend', '<button type="button" class="fq-a__l" data-link><svg class="ico"><use href="#i-share"/></svg>Ссылка на&nbsp;ответ</button>');
  });

  /* счётчики в чипах */
  var count = function () {
    chips.forEach(function (c) {
      var g = $(c.getAttribute('href')), n = $$('details:not([hidden])', g).length;
      c.classList.toggle('is-off', !n);
    });
  };
  count();

  /* текст вопроса — в отдельном span, чтобы подсвечивать совпадения <mark>, не трогая иконку */
  items.forEach(function (d) {
    var s = $('summary', d), ico = $('svg', s);
    var span = document.createElement('span'); span.className = 'fq-qt'; span.textContent = d._q;
    s.insertBefore(span, ico); if (s.firstChild !== span) s.removeChild(s.firstChild);
  });
  /* поиск на лету: все слова запроса должны встретиться в вопросе или ответе */
  var search = (function () {
    return function () {
      var v = q.value.trim(), words = norm(v).split(/\s+/).filter(Boolean), n = 0;
      x.hidden = !v;
      items.forEach(function (d) {
        var ok = words.every(function (w) { return d._t.indexOf(w) > -1; });
        d.hidden = !ok; if (ok) n++;
        var t = d._q.replace(/&/g, '&amp;').replace(/</g, '&lt;');
        if (words.length && ok) words.forEach(function (w) { t = t.replace(new RegExp('(' + esc(w).replace(/е/g, '[её]') + ')', 'gi'), '<mark>$1</mark>'); });
        $('.fq-qt', d).innerHTML = t;
      });
      groups.forEach(function (g) { g.hidden = !$$('details:not([hidden])', g).length; });
      empty.hidden = n > 0;
      found.hidden = !words.length || !n;
      if (words.length && n) { found.innerHTML = 'По&nbsp;запросу «<b></b>» ' + plural(n, 'найден', 'найдено', 'найдено') + ' ' + n + '&nbsp;' + plural(n, 'ответ', 'ответа', 'ответов'); $('b', found).textContent = v; }
      count();
    };
  })();
  q.addEventListener('input', search);
  var clear = function () { q.value = ''; search(); q.focus(); };
  x.addEventListener('click', clear);
  $$('[data-fq-clear]').forEach(function (b) { b.addEventListener('click', clear); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Escape' && q.value) { e.preventDefault(); clear(); } });

  /* активный чип — группа, которая сейчас у верхнего края */
  var setOn = function () {
    var y = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 68) + 110, cur = null;
    groups.forEach(function (g) { if (!g.hidden && g.getBoundingClientRect().top <= y) cur = g; });
    chips.forEach(function (c) { c.classList.toggle('is-on', !!cur && c.getAttribute('href') === '#' + cur.id); });
    var on = $('#fqChips a.is-on'), bar = $('#fqChips');
    if (on && bar.scrollWidth > bar.clientWidth) { var l = on.offsetLeft - 16; if (l < bar.scrollLeft || on.offsetLeft + on.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollTo({ left: l, behavior: 'smooth' }); }
  };
  var raf = 0;
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; setOn(); }); }, { passive: true });
  setOn();

  /* ссылка на ответ: копируем адрес с якорем вопроса */
  main.addEventListener('click', function (e) {
    var b = e.target.closest('[data-link]'); if (!b) return;
    var d = b.closest('details'), url = location.href.split('#')[0] + '#' + d.id;
    try { history.replaceState(null, '', '#' + d.id); } catch (er) {}
    try { navigator.clipboard.writeText(url).then(function () { toast('Ссылка на ответ скопирована'); }, function () { toast('Ссылка в адресной строке'); }); } catch (er) { toast('Ссылка в адресной строке'); }
  });

  /* открыть ответ по якорю: /faq/#q-... — раскрываем, прокручиваем, подсвечиваем */
  function openHash() {
    var h = location.hash; if (!/^#q-/.test(h)) return;
    var d = document.getElementById(h.slice(1)); if (!d || d.tagName !== 'DETAILS') return;
    d.open = true;
    setTimeout(function () { d.scrollIntoView({ block: 'start' }); d.classList.add('is-hl'); setTimeout(function () { d.classList.remove('is-hl'); }, 2200); }, 60);
  }
  openHash();
  addEventListener('hashchange', openHash);

  /* поп-ап «Задать вопрос»: при повторном открытии после отправки — снова пустая форма */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-modal="mFaq"]')) return;
    var m = document.getElementById('mFaq'); if (!m) return;
    var f = m.querySelector('form'), ok = m.querySelector('.ct-f__ok');
    if (ok && !ok.hidden) { ok.hidden = true; f.hidden = false; f.reset(); }
  }, true);

  /* подсказка в поиске: на узком экране длинный пример обрезается — показываем короткую */
  var qIn = document.getElementById('fqQ');
  if (qIn) {
    var longPh = qIn.placeholder, mq = matchMedia('(max-width: 600px)');
    var setPh = function () { qIn.placeholder = mq.matches ? 'Поиск по вопросам' : longPh; };
    setPh(); mq.addEventListener('change', setPh);
  }
})();
