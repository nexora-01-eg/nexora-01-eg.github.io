/* Meret Journeys — site behaviour.
   Vanilla only, no dependencies. Everything degrades: without JavaScript the
   pages read and navigate normally and the enquiry form falls back to a
   direct email or WhatsApp link. */
(function () {
  'use strict';

  /* ---------- header state ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.querySelector('.menu');
  if (toggle && menu) {
    var close = function () {
      menu.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      document.body.classList.toggle('is-locked', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- quiet reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* ---------- journey filters ---------- */
  var filterRoot = document.querySelector('[data-filters]');
  if (filterRoot) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-journey]'));
    var state = { length: 'all', style: 'all' };
    var countEl = document.querySelector('[data-count]');
    var empty = document.querySelector('[data-empty]');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var okLength = state.length === 'all' || card.getAttribute('data-length') === state.length;
        var okStyle = state.style === 'all' || card.getAttribute('data-style') === state.style;
        var visible = okLength && okStyle;
        card.hidden = !visible;
        if (visible) shown++;
      });
      if (countEl) {
        var ar = document.documentElement.lang === 'ar';
        countEl.textContent = shown === 1
          ? (ar ? 'رحلة واحدة' : 'One journey')
          : (ar ? shown + ' رحلات' : shown + ' journeys');
      }
      if (empty) empty.hidden = shown !== 0;
    }

    filterRoot.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.getAttribute('data-filter');
        state[group] = btn.getAttribute('data-value');
        filterRoot.querySelectorAll('[data-filter="' + group + '"]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        apply();
      });
    });
    apply();
    document.addEventListener('meret:lang', apply);
  }

  /* ---------- enquiry form ---------- */
  var form = document.querySelector('[data-enquiry]');
  if (form) {
    var EMAIL = form.getAttribute('data-email') || 'hello@meretjourneys.com';
    var WHATSAPP = form.getAttribute('data-whatsapp') || '201000000000';
    var status = form.querySelector('[data-status]');

    var params = new URLSearchParams(window.location.search);
    var want = params.get('journey');
    var journeySelect = form.querySelector('[name="journey"]');
    if (want && journeySelect) {
      Array.prototype.forEach.call(journeySelect.options, function (opt) {
        if (opt.value === want) journeySelect.value = want;
      });
    }

    function field(name) { return form.querySelector('[name="' + name + '"]'); }
    function val(name) { var el = field(name); return el ? el.value.trim() : ''; }
    function markInvalid(el, bad) {
      if (!el) return;
      var wrap = el.closest('.field');
      if (wrap) wrap.classList.toggle('is-invalid', bad);
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
    }
    function validate() {
      var ok = true;
      ['name', 'email', 'message'].forEach(function (name) {
        var el = field(name);
        if (!el) return;
        var empty = !el.value.trim();
        var badEmail = name === 'email' && el.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
        markInvalid(el, empty || badEmail);
        if (empty || badEmail) ok = false;
      });
      return ok;
    }
    function summary() {
      var lines = ['Name: ' + val('name'), 'Email: ' + val('email')];
      if (val('phone')) lines.push('Phone / WhatsApp: ' + val('phone'));
      lines.push('Journey: ' + (journeySelect && journeySelect.selectedIndex >= 0 ? journeySelect.options[journeySelect.selectedIndex].text : 'Not sure yet'));
      if (val('month')) lines.push('When: ' + val('month'));
      if (val('travellers')) lines.push('Travellers: ' + val('travellers'));
      lines.push('', val('message'));
      return lines.join('\n');
    }
    function subject() {
      var j = journeySelect && journeySelect.selectedIndex >= 0 ? journeySelect.options[journeySelect.selectedIndex].text : 'Enquiry';
      return 'Enquiry — ' + j;
    }
    function go(kind) {
      var ar = document.documentElement.lang === 'ar';
      if (!validate()) {
        if (status) status.textContent = ar
          ? 'أضف اسمك وبريداً صحيحاً ورسالة قصيرة.'
          : 'Please add your name, a valid email and a short message.';
        var firstBad = form.querySelector('.is-invalid .input, .is-invalid .textarea');
        if (firstBad) firstBad.focus();
        return;
      }
      if (status) status.textContent = kind === 'email'
        ? (ar ? 'جارٍ فتح تطبيق البريد بالاستفسار…' : 'Opening your email app with the enquiry filled in…')
        : (ar ? 'جارٍ فتح واتساب بالاستفسار…' : 'Opening WhatsApp with the enquiry filled in…');
      if (kind === 'email') {
        window.location.href = 'mailto:' + EMAIL +
          '?subject=' + encodeURIComponent(subject()) +
          '&body=' + encodeURIComponent(summary());
      } else {
        window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(subject() + '\n\n' + summary()), '_blank', 'noopener');
      }
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); go('email'); });
    form.querySelectorAll('[data-send]').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); go(btn.getAttribute('data-send')); });
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
