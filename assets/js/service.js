/* «Лев Радио» — страница «Сервис и ремонт»: группы прайса — вкладки на ПК и планшете, выпадающий список на мобилке (форма заявки — в warranty.js) */
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.sv-pr__tabs [role="tab"]'));
  if (!tabs.length) return;
  var bar = tabs[0].parentNode;
  var name = function (t) { return t.firstChild.textContent.trim(); };
  var count = function (t) { return +t.querySelector('small').textContent; };
  var plural = function (n) { var a = n % 10, b = n % 100; return n + '\u00a0' + (a === 1 && b !== 11 ? 'услуга' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'услуги' : 'услуг'); };
  var chk = '<svg class="ico"><use href="#i-check"/></svg>';

  /* мобильный список строится из тех же вкладок */
  var sel = document.createElement('div');
  sel.className = 'ct-sel sv-pr__sel';
  sel.innerHTML = '<button type="button" class="ct-sel__btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Группа услуг"><span></span><em></em><svg class="ico"><use href="#i-chev"/></svg></button>' +
    '<ul class="ct-sel__list" role="listbox" aria-label="Группа услуг">' + tabs.map(function (t, i) {
      return '<li role="option" tabindex="-1" data-i="' + i + '"><span>' + name(t) + '<small>' + plural(count(t)) + '</small></span>' + chk + '</li>';
    }).join('') + '</ul>';
  bar.parentNode.insertBefore(sel, bar);
  var sb = sel.querySelector('.ct-sel__btn'), opts = [].slice.call(sel.querySelectorAll('li'));
  var open = function (on) {
    sel.classList.toggle('is-open', on); sb.setAttribute('aria-expanded', on);
    if (on) (opts.filter(function (o) { return o.classList.contains('is-on'); })[0] || opts[0]).focus();
  };

  var show = function (i, focus) {
    tabs.forEach(function (t, j) {
      var on = j === i;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      opts[j].classList.toggle('is-on', on); opts[j].setAttribute('aria-selected', on);
    });
    sb.querySelector('span').textContent = name(tabs[i]);
    sb.querySelector('em').textContent = plural(count(tabs[i]));
    if (focus) tabs[i].focus();
  };

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true); }
    });
  });
  sb.addEventListener('click', function () { open(!sel.classList.contains('is-open')); });
  sb.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); } });
  opts.forEach(function (o, i) {
    o.addEventListener('click', function () { show(i); open(false); sb.focus(); });
    o.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); open(false); sb.focus(); }
      else if (e.key === 'Escape') { e.stopPropagation(); open(false); sb.focus(); }
      else if (e.key === 'Tab') open(false);
    });
  });
  document.addEventListener('click', function (e) { if (!sel.contains(e.target)) open(false); });

  var cur = 0; tabs.forEach(function (t, i) { if (t.classList.contains('is-on')) cur = i; });
  show(cur);
})();
