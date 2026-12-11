(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav: border on scroll
  var nav = document.querySelector('[data-nav]');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.getElementById('menu');
  var setMenu = function (open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };
  toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Reveal on scroll + counters + steps line
  var countUp = function (el) {
    var end = +el.getAttribute('data-count');
    if (reduce || !end) { el.textContent = end; return; }
    var t0 = null;
    var tick = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 900, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };

  var items = document.querySelectorAll('.reveal, [data-steps]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-steps')) { el.classList.add('on'); }
        else {
          var sibs = el.parentElement.querySelectorAll(':scope > .reveal');
          var i = Array.prototype.indexOf.call(sibs, el);
          el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms';
          el.classList.add('in');
          var c = el.querySelector('[data-count]');
          if (c) countUp(c);
        }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in', 'on'); });
  }

  // Tabs
  var tabs = document.querySelector('[data-tabs]');
  if (tabs) {
    var btns = Array.prototype.slice.call(tabs.querySelectorAll('[role="tab"]'));
    var ind = tabs.querySelector('.tab-ind');
    var moveInd = function (b) {
      ind.style.setProperty('--x', b.offsetLeft + 'px');
      ind.style.setProperty('--w', b.offsetWidth + 'px');
    };
    var select = function (b, focus) {
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      moveInd(b);
      if (focus) b.focus();
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (n) { e.preventDefault(); select(btns[(i + n + btns.length) % btns.length], true); }
      });
    });
    var cur = function () { return tabs.querySelector('[aria-selected="true"]'); };
    moveInd(cur());
    window.addEventListener('resize', function () { moveInd(cur()); });
    if (document.fonts) document.fonts.ready.then(function () { moveInd(cur()); });
  }

  if (reduce) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine) return;

  // Hero parallax (mouse)
  var hero = document.querySelector('.hero');
  var vis = document.querySelector('[data-parallax]');
  if (hero && vis) {
    var raf = 0;
    hero.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = hero.getBoundingClientRect();
        vis.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        vis.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', function () {
      vis.style.setProperty('--px', 0);
      vis.style.setProperty('--py', 0);
    });
  }

  // Spotlight on feature cards
  document.querySelectorAll('[data-spot]').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });
})();
