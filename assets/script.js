// Menu mobile, année du pied de page, bouton de réservation collant
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    function setOpen(open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    }
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }


  // Sélecteur de langue : mémorise le choix et garde l'ancre (#section) de la page
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('lang', a.getAttribute('data-lang')); } catch (e) {}
      if (location.hash && a.getAttribute('href').indexOf('#') < 0) a.setAttribute('href', a.getAttribute('href') + location.hash);
    });
  });

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Le bouton collant apparaît une fois le haut de page passé, et disparaît sur l'appel final
  var sticky = document.querySelector('.sticky-cta');
  var hero = document.querySelector('.hero');
  var final = document.querySelector('.final');
  if (sticky && hero && 'IntersectionObserver' in window) {
    document.body.classList.add('has-sticky');
    var heroVisible = true, finalVisible = false;
    var update = function () {
      var on = !heroVisible && !finalVisible;
      sticky.classList.toggle('show', on);
      sticky.setAttribute('aria-hidden', on ? 'false' : 'true');
      var a = sticky.querySelector('a'); if (a) a.tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }).observe(hero);
    if (final) new IntersectionObserver(function (e) { finalVisible = e[0].isIntersecting; update(); }).observe(final);
  }
})();
