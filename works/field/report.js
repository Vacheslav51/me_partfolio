'use strict';

const viewer = document.querySelector('#viewer');
const canvas = document.querySelector('.canvas');
const fullImage = document.querySelector('#large');
const scale = document.querySelector('#scale');
const tabs = [...document.querySelectorAll('[data-view]')];
const pages = [...document.querySelectorAll('figure')];
let currentPage;

function showPage(id) {
  currentPage = pages.find((page) => page.id === id) || pages[0];
  pages.forEach((page) => {
    page.hidden = page !== currentPage;
  });
  tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === currentPage.id)));
}
showPage(location.hash.slice(1));
tabs.forEach((button) => button.addEventListener('click', () => showPage(button.dataset.view)));

function setZoom(big, x = 0.5, y = 0.5) {
  canvas.classList.toggle('big', big);
  scale.textContent = big ? 'Вписать' : 'Увеличить';
  if (big) {
    canvas.scrollLeft = fullImage.offsetWidth * x - canvas.clientWidth / 2;
    canvas.scrollTop = fullImage.offsetHeight * y - canvas.clientHeight / 2;
  }
}

function openViewer() {
  const img = currentPage.querySelector('img');
  fullImage.src = img.src;
  fullImage.width = Number(img.getAttribute('width'));
  fullImage.height = Number(img.getAttribute('height'));
  fullImage.alt = img.alt;
  document.querySelector('#view-title').textContent = tabs.find(
    (b) => b.dataset.view === currentPage.id,
  ).textContent;
  viewer.showModal();
  setZoom(false);
}
document
  .querySelectorAll('#expand,.picture')
  .forEach((button) => button.addEventListener('click', openViewer));
document.getElementById('close').addEventListener('click', () => viewer.close());
scale.addEventListener('click', () => setZoom(!canvas.classList.contains('big')));
fullImage.addEventListener('click', (e) => {
  const bounds = fullImage.getBoundingClientRect();
  // Учитываем свободное пространство при object-fit: contain.
  const ratio = fullImage.width / fullImage.height;
  const width = Math.min(bounds.width, bounds.height * ratio);
  const height = width / ratio;
  setZoom(
    !canvas.classList.contains('big'),
    0.5 + (e.clientX - bounds.left - bounds.width / 2) / width,
    0.5 + (e.clientY - bounds.top - bounds.height / 2) / height,
  );
});
