// Peak UpTime: mobile menu, back-to-top button, resource filters.
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.site-nav a, .header-cta').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var top = document.getElementById('to-top');
  if (top) {
    var onScroll = function () { top.hidden = (window.scrollY || document.documentElement.scrollTop) < 600; };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var chips = document.querySelectorAll('.chips button');
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      document.querySelectorAll('.res-card').forEach(function (card) {
        card.hidden = !(f === 'all' || card.getAttribute('data-cat') === f);
      });
    });
  });
})();
