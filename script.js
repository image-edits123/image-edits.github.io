/* Shared by index.html and imageedits.html.
   Titles, cards, photos and buttons rise into view the first time you scroll to them. */
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('js');

  document.addEventListener('DOMContentLoaded', function () {
    var items = document.querySelectorAll(
      '.hero h1, .hero-intro, .hero .btn-row, .section-head > *, .card, .photo, .poses li, .contact h2, .contact p, .contact .btn-row'
    );

    var watcher = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.animationDelay = Math.min(order++, 6) * 90 + 'ms';
        entry.target.classList.add('in-view');
        watcher.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    items.forEach(function (item) {
      item.classList.add('reveal');
      watcher.observe(item);
    });
  });
})();
