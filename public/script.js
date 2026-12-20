/* Flow Mama — homepage behaviour.
   Header gains a shadow on scroll and loses its transparent state over the hero.
   The burger opens a full-screen menu. Footer year is filled in. */
(function () {
  'use strict';

  var header = document.querySelector('header');
  var sheet = document.getElementById('mobmenu');
  var burger = document.getElementById('burger');

  /* --- header state on scroll --- */
  function onScroll() {
    if (!header) return;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    var scrolled = y > 12;
    header.classList.toggle('scrolled', scrolled);
    header.classList.toggle('athop', !scrolled);
  }
  if (header) {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- full-screen menu --- */
  function setMenu(open) {
    if (!sheet) return;
    sheet.classList.toggle('open', open);
    sheet.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger) burger.addEventListener('click', function () { setMenu(true); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-close-menu]'), function (el) {
    el.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* --- footer year --- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* --- smooth scroll for in-page links --- */
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.pushState(null, '', id);
    });
  });
})();
