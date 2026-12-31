// Dark mode button. The choice is remembered for the next visit.
const page = document.documentElement;
const themeButton = document.querySelector('.theme');
const showTheme = () => themeButton.setAttribute('aria-pressed', page.classList.contains('dark'));
showTheme();

themeButton.addEventListener('click', () => {
  const dark = page.classList.toggle('dark');
  showTheme();
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
});

// Keeps the choice in step when a visitor uses the Back button
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  try { page.classList.toggle('dark', localStorage.getItem('theme') === 'dark'); } catch {}
  showTheme();
});

// Animations for index.html and pictures.html. Skipped for visitors who ask for reduced motion.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('[data-scramble]').forEach(scramble);
  fadeOnScroll();
}

// Shuffles the letters, then settles them from the first word to the last.
function scramble(el) {
  const LENGTH = 1800; // milliseconds
  const text = el.textContent;
  const groups = ['fijlrt', 'mw', 'abcdeghknopqsuvxyz']; // swap letters of similar width so words don't collide
  const random = (c) => {
    const group = groups.find((g) => g.includes(c.toLowerCase())) || groups[2];
    return group[Math.floor(Math.random() * group.length)];
  };

  const spoken = document.createElement('span'); // what screen readers hear
  spoken.className = 'screen-reader';
  spoken.textContent = text;
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');

  let position = 0;
  const words = text.split(' ').map((word, i) => {
    if (i) visual.append(' ');
    const box = document.createElement('span');
    const real = document.createElement('b');
    const shuffled = document.createElement('i');
    box.className = 'word';
    real.textContent = word;
    box.append(real, shuffled);
    visual.append(box);
    const start = position;
    position += word.length + 1;
    return { word, shuffled, start };
  });
  el.replaceChildren(spoken, visual);

  const began = performance.now();
  let last = 0;
  function frame(now) {
    const progress = (now - began) / LENGTH;
    if (progress >= 1) { el.textContent = text; return; }
    if (now - last > 50) {
      last = now;
      const settled = Math.max(0, (progress - 0.25) / 0.75) * text.length;
      for (const { word, shuffled, start } of words) {
        shuffled.textContent = [...word].map((c, i) => {
          if (start + i < settled || !/[a-z]/i.test(c)) return c;
          return c === c.toUpperCase() ? random(c).toUpperCase() : random(c);
        }).join('');
      }
    }
    requestAnimationFrame(frame);
  }
  frame(began + 51);
}

// Fades in anything that starts below the first screen, once, as it scrolls into view.
function fadeOnScroll() {
  const items = document.querySelectorAll('.section > h2, .section > .intro, .site, .project, .service, .photo, .edits figcaption, .quote > *');
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('seen');
      watcher.unobserve(target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const item of items) {
    if (item.getBoundingClientRect().top < innerHeight) continue;
    item.classList.add('fade');
    watcher.observe(item);
  }
}
