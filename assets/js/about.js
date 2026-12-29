/* «Лев Радио» — страница «О компании»: просмотр фото галереи и дилерских сертификатов (стрелки, Esc, свайп) */
(function () {
  var lb = document.getElementById('abLb'); if (!lb) return;
  var view = lb.querySelector('.ab-lb__v'), cap = lb.querySelector('figcaption');
  var set = [], cur = 0, back = null;

  var draw = function () {
    var el = set[cur];
    view.innerHTML = '';
    if (el.tagName === 'A') {
      var img = document.createElement('img'); img.src = el.getAttribute('href'); img.alt = el.querySelector('img').alt; view.appendChild(img);
    } else {
      view.appendChild(el.querySelector('.ab-cert__p').cloneNode(true));
    }
    cap.innerHTML = el.dataset.cap + ' <small>· ' + (cur + 1) + ' из ' + set.length + '</small>';
  };
  var open = function (group, i, from) {
    set = [].slice.call(group.children); cur = i; back = from;
    draw(); lb.hidden = false; document.documentElement.classList.add('ab-lock');
    lb.querySelector('[data-lb-x]').focus();
  };
  var close = function () { lb.hidden = true; document.documentElement.classList.remove('ab-lock'); if (back) back.focus(); };
  var go = function (d) { cur = (cur + d + set.length) % set.length; draw(); };

  [].forEach.call(document.querySelectorAll('[data-lb]'), function (g) {
    [].forEach.call(g.children, function (el, i) {
      el.addEventListener('click', function (e) { e.preventDefault(); open(g, i, el); });
    });
  });
  lb.querySelector('[data-lb-x]').addEventListener('click', close);
  lb.querySelector('[data-lb-p]').addEventListener('click', function () { go(-1); });
  lb.querySelector('[data-lb-n]').addEventListener('click', function () { go(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === view) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });
  /* свайп на телефоне */
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; });
})();

/* слайдер сертификатов: стрелки в шапке секции, точки снизу, свайп и перетаскивание мышью */
(function () {
  var tr = document.getElementById('abCerts'), dots = document.getElementById('abCertDots'); if (!tr || !dots) return;
  var btns = [].slice.call(document.querySelectorAll('[data-crt]'));
  var items = [].slice.call(tr.children), pages = 1, tgt = null, still = matchMedia('(prefers-reduced-motion: reduce)');
  function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : tr.clientWidth; }
  function pos() { var max = tr.scrollWidth - tr.clientWidth; return tr.scrollLeft >= max - 4 ? pages - 1 : Math.round(tr.scrollLeft / step()); }
  function cur() { return tgt !== null ? tgt : pos(); }
  function sync() {
    var c = cur();
    [].forEach.call(dots.children, function (b, i) { b.classList.toggle('is-on', i === c); });
    btns.forEach(function (b) { b.disabled = +b.dataset.crt < 0 ? c <= 0 : c >= pages - 1; });
  }
  function build() {
    var vis = Math.max(1, Math.round(tr.clientWidth / step()));
    pages = Math.max(1, items.length - vis + 1); dots.hidden = pages < 2;
    var h = ''; for (var i = 0; i < pages; i++) h += '<button type="button" aria-label="Сертификаты, страница ' + (i + 1) + '" data-i="' + i + '"></button>';
    dots.innerHTML = h; sync();
  }
  function go(i) {
    i = Math.max(0, Math.min(pages - 1, i)); tgt = i;
    tr.scrollTo({ left: i * step(), behavior: still.matches ? 'auto' : 'smooth' });
    sync(); clearTimeout(go.t); go.t = setTimeout(function () { tgt = null; sync(); }, 700);
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { go(cur() + +b.dataset.crt); }); });
  dots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  var raf = 0; tr.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  var dx = null, sx = 0, sl0 = 0, moved = false;
  tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; dx = e.pointerId; sx = e.clientX; sl0 = tr.scrollLeft; moved = false; });
  window.addEventListener('pointermove', function (e) { if (dx !== e.pointerId) return; var d = e.clientX - sx; if (!moved && Math.abs(d) > 6) { moved = true; tr.classList.add('is-drag'); } if (moved) { e.preventDefault(); tr.scrollLeft = sl0 - d; } });
  window.addEventListener('pointerup', function (e) { if (dx !== e.pointerId) return; dx = null; if (!moved) return; tr.classList.remove('is-drag'); var d = e.clientX - sx, p = Math.round(sl0 / step()); go(Math.abs(d) > step() * .15 ? p + (d < 0 ? Math.max(1, Math.round(-d / step())) : -Math.max(1, Math.round(d / step()))) : p); });
  tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
  window.addEventListener('resize', build); build();
})();

/* копирование ИНН / ОГРНИП */
[].forEach.call(document.querySelectorAll('[data-cp]'), function (b) {
  b.addEventListener('click', function () {
    var t = b.parentNode.querySelector('dd').textContent;
    try { navigator.clipboard.writeText(t); } catch (e) {}
    b.classList.add('is-ok'); clearTimeout(b.t); b.t = setTimeout(function () { b.classList.remove('is-ok'); }, 1600);
  });
});
