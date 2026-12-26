/* Mohamed Sadek · /work/ — v3 behaviour layer
   no dependencies · ~5 KB · respects prefers-reduced-motion */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  root.setAttribute('data-v3','1');

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduce = mq.matches;

  /* ---------- 1. scroll progress ---------- */
  var bar = document.querySelector('.prog i');
  var nav = document.querySelector('.nav');
  var lastY = -1, ticking = false;

  function onScrollFrame() {
    var y = window.pageYOffset || root.scrollTop;
    var h = Math.max(1, (document.documentElement.scrollHeight || document.body.scrollHeight) - window.innerHeight);
    if (bar) {
      var p = Math.min(1, Math.max(0, y / h));
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    if (nav) nav.classList.toggle('is-stuck', y > 12);
    updateCurrent();
    lastY = y;
    ticking = false;
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScrollFrame);
  }
  function setNavH() {
    if (nav) root.style.setProperty('--navh', nav.offsetHeight + 'px');
  }
  setNavH();
  window.addEventListener('load', setNavH);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScrollFrame();

  /* ---------- 2. mobile drawer ---------- */
  var navList = document.querySelector('.nav nav');
  var navIn = document.querySelector('.nav .nav-in');
  if (navList && navIn) {
    var links = [].slice.call(navList.querySelectorAll('a'));
    if (links.length) {
      var burger = document.createElement('button');
      burger.type = 'button';
      burger.className = 'burger';
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-controls', 'navDrawer');
      burger.setAttribute('aria-label', 'Open menu');
      burger.innerHTML = '<span></span><span></span><span></span>';
      var tools = navIn.querySelector('.nav-tools') || navIn;
      tools.appendChild(burger);

      var drawer = document.createElement('div');
      drawer.className = 'drawer';
      drawer.id = 'navDrawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', 'Menu');
      drawer.setAttribute('data-open', 'false');

      links.forEach(function (a, i) {
        var c = document.createElement('a');
        c.href = a.getAttribute('href');
        if (a.classList.contains('active')) c.className = 'active';
        var num = document.createElement('b');
        num.textContent = ('0' + (i + 1)).slice(-2);
        c.appendChild(num);
        c.appendChild(document.createTextNode(a.textContent.trim()));
        c.style.transitionDelay = (0.05 + i * 0.035) + 's';
        drawer.appendChild(c);
      });

      var foot = document.createElement('div');
      foot.className = 'drawer-foot';
      foot.innerHTML = '<a href="/cv/">CV</a><a href="mailto:mohamed_sadek07@outlook.com">Email</a><a href="https://github.com/nexora-01-eg" target="_blank" rel="noopener">GitHub</a>';
      drawer.appendChild(foot);

      document.body.appendChild(drawer);
      root.classList.add('drawer-ready');

      var lastFocus = null;
      function openDrawer() {
        lastFocus = document.activeElement;
        drawer.setAttribute('data-open', 'true');
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', 'Close menu');
        document.body.classList.add('drawer-open');
        var first = drawer.querySelector('a');
        if (first) setTimeout(function () { first.focus(); }, 60);
      }
      function closeDrawer() {
        drawer.setAttribute('data-open', 'false');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Open menu');
        document.body.classList.remove('drawer-open');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }
      burger.addEventListener('click', function () {
        if (burger.getAttribute('aria-expanded') === 'true') closeDrawer(); else openDrawer();
      });
      drawer.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') closeDrawer();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && drawer.getAttribute('data-open') === 'true') closeDrawer();
        if (e.key === 'Tab' && drawer.getAttribute('data-open') === 'true') {
          var f = [].slice.call(drawer.querySelectorAll('a'));
          if (!f.length) return;
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth >= 900 && drawer.getAttribute('data-open') === 'true') closeDrawer();
      });
    }
  }

  /* ---------- 3. reveal on scroll ---------- */
  var revealSel = '.rv, .rv-l, .rv-s, .reveal';
  var revealItems = [].slice.call(document.querySelectorAll(revealSel));

  // stagger children inside a group unless they carry their own delay
  [].slice.call(document.querySelectorAll('[data-stagger]')).forEach(function (group) {
    var kids = [].slice.call(group.children);
    kids.forEach(function (k, i) {
      if (!k.style.getPropertyValue('--d')) k.style.setProperty('--d', (i * 0.07).toFixed(2) + 's');
    });
  });

  if (reduce || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  } else {
    // anything already on screen shows at once, so nothing is blank on load
    var vh = window.innerHeight || 800;
    revealItems.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add('in');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealItems.forEach(function (el) { io.observe(el); });
    // safety net: nothing stays invisible
    setTimeout(function () {
      [].slice.call(document.querySelectorAll('.rv:not(.in),.rv-l:not(.in),.rv-s:not(.in),.reveal:not(.in)'))
        .forEach(function (el) { el.classList.add('in'); });
    }, 2600);
  }

  /* ---------- 4. count-up numbers ---------- */
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    if (reduce) { el.textContent = target + suffix; return; }
    var start = null, dur = 900;
    var from = Math.round(target * 0.62);
    el.textContent = from + suffix;
    setTimeout(function () { el.textContent = target + suffix; }, dur + 260);
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (target - from) * eased) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCount);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (c) { cio.observe(c); });
    }
  }

  /* ---------- 5. image fade-in ---------- */
  [].slice.call(document.querySelectorAll('img.shot')).forEach(function (img) {
    if (img.complete && img.naturalWidth) { img.classList.add('is-loaded'); return; }
    img.addEventListener('load', function () { img.classList.add('is-loaded'); }, { once: true });
    img.addEventListener('error', function () { img.classList.add('is-loaded'); }, { once: true });
  });

  /* ---------- 6. section index active state ---------- */
  var indexLinks = [].slice.call(document.querySelectorAll('.idx a, .rail a'));
  var secList = [];
  if (indexLinks.length) {
    var map = {};
    indexLinks.forEach(function (a) {
      var id = (a.getAttribute('href') || '').replace('#', '');
      if (id) { (map[id] = map[id] || []).push(a); }
    });
    secList = Object.keys(map).map(function (id) {
      var el = document.getElementById(id);
      return el ? { el: el, links: map[id] } : null;
    }).filter(Boolean);
  }

  var lastCurrent = null;
  function updateCurrent() {
    if (!secList || !secList.length) return;
    var mark = (window.pageYOffset || root.scrollTop) + window.innerHeight * 0.32;
    var current = null;
    for (var i = 0; i < secList.length; i++) {
      var top = secList[i].el.getBoundingClientRect().top + (window.pageYOffset || root.scrollTop);
      if (top - 110 <= mark) current = secList[i];
    }
    if (current === lastCurrent) return;
    lastCurrent = current;
    indexLinks.forEach(function (a) { a.classList.remove('is-current'); });
    if (current) current.links.forEach(function (a) { a.classList.add('is-current'); });
  }

  /* ---------- 7. subtle pointer tilt on the portrait ---------- */
  var tilt = document.querySelector('[data-tilt]');
  if (tilt && !reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var raf = null;
    tilt.addEventListener('pointermove', function (e) {
      var r = tilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        tilt.style.transform = 'perspective(900px) rotateX(' + (-y * 3).toFixed(2) + 'deg) rotateY(' + (x * 3).toFixed(2) + 'deg)';
        raf = null;
      });
    });
    tilt.addEventListener('pointerleave', function () {
      tilt.style.transform = '';
    });
  }

  /* ---------- 8. header reveal on first paint ---------- */
  window.requestAnimationFrame(function () {
    document.body.classList.add('is-ready');
    root.classList.add('is-ready');
  });
})();
