'use strict';

const cardTitles = [
  'Знакомство',
  'Один день штаба',
  'Мурманская область',
  'Аналитика кампании',
  'Программа «Я в деле»',
  'Контакты',
];

const viewer = document.querySelector('.viewer');
const slide = viewer.querySelector('#slide');
const counter = viewer.querySelector('#count');
const previousButton = viewer.querySelector('#prev');
const nextButton = viewer.querySelector('#next');
const swipeThreshold = 50;

let currentIndex = 0;
let touchStartX;

function changeCard(step) {
  const total = cardTitles.length;
  currentIndex = (currentIndex + step + total) % total;
  const number = currentIndex + 1;

  slide.src = `assets/card-${number}.webp`;
  slide.alt = `Карточка ${number}. ${cardTitles[currentIndex]}`;
  counter.textContent = `${String(number).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  // Пересчёт раскладки позволяет повторно запустить анимацию смены карточки.
  slide.classList.remove('flip');
  void slide.offsetWidth;
  slide.classList.add('flip');
}

previousButton.addEventListener('click', () => changeCard(-1));
nextButton.addEventListener('click', () => changeCard(1));

viewer.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
    return;
  }

  event.preventDefault();
  changeCard(event.key === 'ArrowLeft' ? -1 : 1);
});

slide.addEventListener('touchstart', (event) => {
  touchStartX = event.touches[0].clientX;
});

slide.addEventListener('touchend', (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > swipeThreshold) {
    changeCard(distance < 0 ? 1 : -1);
  }
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );

  document.querySelectorAll('.case, .projectgrid, .deck h2').forEach((element) => {
    observer.observe(element);
  });
}
