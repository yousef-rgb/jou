/* Progressive motion layer. Everything here is optional: without it the site behaves as before. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement, replay = false, busy = false;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card,.vcard');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });

  function onScreen(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; }
  function nameItems(section) {
    var list = [].filter.call(section.querySelectorAll('[data-search-id]'), onScreen).slice(0, 24);
    list.forEach(function (el) { el.style.viewTransitionName = 'i-' + el.dataset.searchId.replace(/[^\w-]/g, '_'); });
    return list;
  }
  function clear(list) { list.forEach(function (el) { el.style.viewTransitionName = ''; }); }

  function filter(btn, section) {
    var named = nameItems(section);
    root.classList.add('vt-run');
    var t = document.startViewTransition(function () {
      clear(named);
      replay = true; btn.click(); replay = false;
      return wait(60).then(function () { named = nameItems(section); });
    });
    t.finished.finally(function () { clear(named); root.classList.remove('vt-run'); busy = false; });
  }

  function open(item, thumb) {
    var big;
    thumb.style.viewTransitionName = 'media';
    var t = document.startViewTransition(function () {
      thumb.style.viewTransitionName = '';
      replay = true; item.click(); replay = false;
      return wait(30).then(function () {
        var o = document.querySelector('.overlay');
        if (!o) return;
        o.dataset.vt = '1';
        big = o.querySelector('.lb-img');
        if (!big) return;
        big.style.viewTransitionName = 'media';
        return Promise.race([big.decode().catch(function () {}), wait(600)]);
      });
    });
    t.finished.finally(function () { if (big) big.style.viewTransitionName = ''; busy = false; });
  }

  addEventListener('click', function (e) {
    if (replay || reduce.matches || !document.startViewTransition || e.button || !e.target.closest) return;
    var chip = e.target.closest('button.chip[aria-pressed]');
    var item = e.target.closest('#design [data-search-id], #certs [data-search-id]');
    var section = chip && chip.closest('section');
    var thumb = item && item.querySelector('img');
    if (!(section || thumb)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    if (section) filter(chip, section); else open(item, thumb);
  }, true);

  function glider() {
    var nav = document.querySelector('header nav');
    if (!nav || !nav.querySelector('.nav-link')) return setTimeout(glider, 200);
    var line = document.createElement('i'), hover = null;
    line.className = 'nav-glider'; line.setAttribute('aria-hidden', 'true');
    nav.appendChild(line); nav.classList.add('has-glider');
    function place() {
      var a = hover || nav.querySelector('.nav-link.is-active');
      line.style.opacity = a ? 1 : 0;
      if (!a) return;
      line.style.width = a.offsetWidth - 20 + 'px';
      line.style.translate = a.offsetLeft + 10 + 'px 0';
    }
    nav.addEventListener('pointerover', function (e) { hover = e.target.closest('.nav-link'); place(); });
    nav.addEventListener('pointerleave', function () { hover = null; place(); });
    new MutationObserver(function (m) { if (m.some(function (x) { return x.target !== line; })) place(); })
      .observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true });
    new ResizeObserver(place).observe(nav);
    place();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', glider); else glider();
})();
