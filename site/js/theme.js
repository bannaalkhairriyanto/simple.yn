/* Light/dark switch. Runs in <head> before paint to avoid a flash. */
(function () {
  'use strict';
  const KEY = 'simpleyn.theme';
  const root = document.documentElement;
  /* Marks that scripts run, so CSS may hide .reveal sections until they animate in. */
  root.classList.add('js');

  function stored() {
    try {
      const value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (error) {
      return null;
    }
  }

  function apply(theme) {
    if (theme) root.setAttribute('data-theme', theme);
    else root.removeAttribute('data-theme');
    const button = document.getElementById('theme-toggle');
    if (button) {
      const dark = (theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
      button.title = dark ? 'Tema terang' : 'Tema gelap';
    }
  }

  apply(stored());

  document.addEventListener('DOMContentLoaded', function () {
    const button = document.getElementById('theme-toggle');
    if (!button) return;
    apply(stored());
    button.addEventListener('click', function () {
      const dark = root.getAttribute('data-theme') === 'dark' ||
        (!root.hasAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
      const next = dark ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch (error) { /* storage blocked: still switch for this page */ }
      apply(next);
    });
  });

  /* Public pages do not load Supabase. If a stored session exists, the nav's
     "Masuk" link becomes a way back to the dashboard so a signed-in user is not
     told to sign in again. Cosmetic only: /app/ pages still check the session. */
  document.addEventListener('DOMContentLoaded', function () {
    const link = document.querySelector('.nav-right a[href="/login.html"]');
    if (!link) return;
    let signedIn = false;
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        if (/^sb-[a-z0-9]+-auth-token$/.test(localStorage.key(i) || '')) { signedIn = true; break; }
      }
    } catch (error) { return; }
    if (!signedIn) return;
    link.textContent = 'Ke dashboard';
    link.href = '/app/';
  });

  /* Sections rise once as they scroll into view. Content stays visible when
     the observer is missing or the user prefers reduced motion. */
  document.addEventListener('DOMContentLoaded', function () {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    const show = function (node) { node.classList.add('is-in'); };
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        show(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (node) {
      /* Anything already inside the first viewport is shown immediately. */
      const box = node.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.92) show(node);
      else observer.observe(node);
    });
  });
}());
