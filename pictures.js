// Opens pictures full screen. Without JavaScript, each link simply opens the picture file.
const links = [...document.querySelectorAll('.photo')];
const viewer = document.querySelector('.viewer');
const picture = viewer.querySelector('img');
const count = viewer.querySelector('p');
let current = 0;

function show(i) {
  current = (i + links.length) % links.length;
  picture.src = links[current].href;
  picture.alt = links[current].querySelector('img').alt;
  count.textContent = `${current + 1} of ${links.length}`;
}

links.forEach((link, i) => link.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  show(i);
  viewer.showModal();
}));

viewer.querySelector('.prev').addEventListener('click', () => show(current - 1));
viewer.querySelector('.next').addEventListener('click', () => show(current + 1));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});
viewer.addEventListener('close', () => links[current].focus());
