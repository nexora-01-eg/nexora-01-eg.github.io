/* Meret Journeys — English / Arabic switch.
   Every translatable leaf element carries data-ar (Arabic text).
   Images carry data-ar-alt, form fields data-ar-ph, controls data-ar-aria.
   The choice is remembered; without JavaScript the site stays English. */
(function () {
  'use strict';
  var KEY = 'meret-lang';

  function stored() {
    try { return localStorage.getItem(KEY) || 'en'; } catch (e) { return 'en'; }
  }

  function apply(lang) {
    var ar = lang === 'ar';
    var root = document.documentElement;
    root.lang = ar ? 'ar' : 'en';
    root.dir = ar ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-ar]').forEach(function (el) {
      if (!el.hasAttribute('data-en')) {
        el.setAttribute('data-en', el.innerHTML);
      }
      var next = ar ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (el.innerHTML !== next) el.innerHTML = next;
    });

    document.querySelectorAll('[data-ar-alt]').forEach(function (el) {
      if (!el.hasAttribute('data-alt-en')) el.setAttribute('data-alt-en', el.getAttribute('alt') || '');
      el.setAttribute('alt', ar ? el.getAttribute('data-ar-alt') : el.getAttribute('data-alt-en'));
    });

    document.querySelectorAll('[data-ar-ph]').forEach(function (el) {
      if (!el.hasAttribute('data-ph-en')) el.setAttribute('data-ph-en', el.getAttribute('placeholder') || '');
      el.setAttribute('placeholder', ar ? el.getAttribute('data-ar-ph') : el.getAttribute('data-ph-en'));
    });

    document.querySelectorAll('[data-ar-aria]').forEach(function (el) {
      if (!el.hasAttribute('data-aria-en')) el.setAttribute('data-aria-en', el.getAttribute('aria-label') || '');
      el.setAttribute('aria-label', ar ? el.getAttribute('data-ar-aria') : el.getAttribute('data-aria-en'));
    });

    document.querySelectorAll('[data-lang-label]').forEach(function (el) {
      el.textContent = ar ? 'English' : 'العربية';
    });

    if (root.getAttribute('data-ar-title')) {
      if (!root.getAttribute('data-title-en')) root.setAttribute('data-title-en', document.title);
      document.title = ar ? root.getAttribute('data-ar-title') : root.getAttribute('data-title-en');
    }
    var meta = document.querySelector('meta[name="description"]');
    if (meta && root.getAttribute('data-ar-desc')) {
      if (!meta.getAttribute('data-desc-en')) meta.setAttribute('data-desc-en', meta.getAttribute('content'));
      meta.setAttribute('content', ar ? root.getAttribute('data-ar-desc') : meta.getAttribute('data-desc-en'));
    }
    document.dispatchEvent(new CustomEvent('meret:lang', { detail: { lang: lang } }));
  }

  function set(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply(lang);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-lang-toggle]') : null;
    if (!btn) return;
    e.preventDefault();
    set(document.documentElement.lang === 'ar' ? 'en' : 'ar');
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(stored()); });
  } else {
    apply(stored());
  }
})();
