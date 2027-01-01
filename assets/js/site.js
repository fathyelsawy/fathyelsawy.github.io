/* Paper collage portfolio — motion + accordion. No libraries.
   Everything animated here is transform or opacity only. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceQuery.matches;
  var canHover = window.matchMedia('(hover: hover)').matches;

  /* ---------- hero letters: stagger index ---------- */
  var letters = document.querySelectorAll('.name .lt');
  for (var i = 0; i < letters.length; i++) letters[i].style.setProperty('--i', i);

  /* ---------- work accordion ---------- */
  var items = [].slice.call(document.querySelectorAll('.acc-item'));

  function setOpen(item, open) {
    var btn = item.querySelector('.acc-b');
    var panel = item.querySelector('.acc-panel');
    if (!btn || !panel) return;
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) panel.removeAttribute('inert');
    else panel.setAttribute('inert', '');
  }

  items.forEach(function (item) {
    var btn = item.querySelector('.acc-b');
    var panel = item.querySelector('.acc-panel');
    if (!btn || !panel) return;
    if (!item.classList.contains('is-open')) panel.setAttribute('inert', '');
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      if (!isOpen) {
        items.forEach(function (other) {
          if (other !== item && other.classList.contains('is-open')) setOpen(other, false);
        });
      }
      setOpen(item, !isOpen);
    });
  });

  /* ---------- reveals ---------- */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    reveals.forEach(function (el, i) {
      el.style.setProperty('--rr', (i % 2 ? -1.1 : 0.9) + 'deg');
      io.observe(el);
    });
  }

  /* ---------- hero parallax: two depths, transform only ---------- */
  var layers = [];
  [['.disc', 0.06], ['.hero-photo', -0.035]].forEach(function (pair) {
    var el = document.querySelector(pair[0]);
    if (el) layers.push({ el: el, k: pair[1] });
  });

  if (layers.length && !reduce) {
    var ticking = false, last = 0;
    var apply = function () {
      ticking = false;
      var y = window.pageYOffset;
      for (var j = 0; j < layers.length; j++) {
        var d = y * layers[j].k;
        layers[j].el.style.transform = 'translate3d(0,' + d.toFixed(2) + 'px,0)';
      }
    };
    var onScroll = function () {
      last = Date.now();
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    apply();
  }

  /* ---------- keep the letter animation from replaying on reduced-motion change ---------- */
  var onPref = function () {
    reduce = reduceQuery.matches;
    if (reduce && layers.length) {
      for (var j = 0; j < layers.length; j++) layers[j].el.style.transform = '';
    }
  };
  if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onPref);
  else if (reduceQuery.addListener) reduceQuery.addListener(onPref);

  /* ---------- marquee: pause while the page is not visible ---------- */
  var band = document.querySelector('.marquee-in');
  if (band) {
    document.addEventListener('visibilitychange', function () {
      band.style.animationPlayState = document.hidden ? 'paused' : '';
    });
  }

  /* ---------- mark the page as enhanced ---------- */
  root.classList.add('is-ready');
})();
