/* Shared by index.html and imageedits.html.
   Titles, cards, photos and buttons rise into view the first time you scroll to them.
   Anything marked data-flicker shuffles through random letters before it settles. */
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('js');

  var FLICKER_TIME = 2000; // how long the letters shuffle, in milliseconds
  var FLICKER_STEP = 60;   // how often they change

  // Swap each letter for one of similar width, so shuffled words don't bump into each other
  var SIMILAR = ['ijl', 'ftr', 'mw', 'acesvxyzk', 'bdghnopqu', 'IJ', 'MW', 'ABCDEFGHKLNOPQRSTUVXYZ'];
  function randomLetter(letter) {
    var set = SIMILAR.filter(function (group) { return group.indexOf(letter) > -1; })[0];
    return set[Math.floor(Math.random() * set.length)];
  }

  function flicker(element) {
    var original = element.innerHTML;
    var shown = document.createElement('span');
    shown.setAttribute('aria-hidden', 'true');
    shown.innerHTML = original;

    // Screen readers get the real words the whole time
    var spoken = document.createElement('span');
    spoken.className = 'screen-reader';
    spoken.innerHTML = original;

    element.innerHTML = '';
    element.appendChild(spoken);
    element.appendChild(shown);

    // Wrap every word so it can hold its width while its letters change
    var texts = [], walker = document.createTreeWalker(shown, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) texts.push(walker.currentNode);
    var words = [];
    texts.forEach(function (text) {
      var pieces = document.createDocumentFragment();
      text.nodeValue.split(/(\s+)/).forEach(function (piece) {
        if (!piece.trim()) { pieces.appendChild(document.createTextNode(piece)); return; }
        var word = document.createElement('span');
        word.className = 'flicker-word';
        word.textContent = piece;
        words.push({ box: word, text: piece });
        pieces.appendChild(word);
      });
      text.parentNode.replaceChild(pieces, text);
    });
    words.forEach(function (word) { word.width = word.box.getBoundingClientRect().width; });
    words.forEach(function (word) { if (word.width) word.box.style.width = word.width + 'px'; });

    var total = words.reduce(function (sum, word) { return sum + word.text.length; }, 0);
    var start = performance.now(), last = -FLICKER_STEP;

    function draw(now) {
      var time = now - start;
      if (time >= FLICKER_TIME) { element.innerHTML = original; return; }
      if (time - last >= FLICKER_STEP) {
        last = time;
        // Everything shuffles for the first half, then settles from left to right
        var settled = Math.max(0, time / FLICKER_TIME - 0.5) * 2 * total, count = 0;
        words.forEach(function (word) {
          word.box.textContent = word.text.replace(/[\s\S]/g, function (letter) {
            return count++ < settled || !/[a-z]/i.test(letter) ? letter : randomLetter(letter);
          });
        });
      }
      requestAnimationFrame(draw);
    }
    element.classList.add('started');
    draw(start);
  }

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
      if (item.matches('[data-flicker]') || item.querySelector('[data-flicker]')) return;
      item.classList.add('reveal');
      watcher.observe(item);
    });

    // Start the flicker once the font is ready and the text is on screen
    var flickerWatcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        flickerWatcher.unobserve(entry.target);
        flicker(entry.target);
      });
    });
    var fontReady = document.fonts ? document.fonts.ready : Promise.resolve();
    var waitedEnough = new Promise(function (done) { setTimeout(done, 800); });
    Promise.race([fontReady, waitedEnough]).then(function () {
      document.querySelectorAll('[data-flicker]').forEach(function (item) { flickerWatcher.observe(item); });
    });
  });
})();
