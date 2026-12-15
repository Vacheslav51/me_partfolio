'use strict';

// Мобильное меню
const menu = document.querySelector('.menu');
const navigation = document.getElementById('navigation');

function setMenuOpen(show) {
  menu.setAttribute('aria-expanded', String(show));
  navigation.classList.toggle('open', show);
}
menu.addEventListener('click', () => setMenuOpen(!navigation.classList.contains('open')));
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) setMenuOpen(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    setMenuOpen(false);
    menu.focus();
  }
});
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('header')) setMenuOpen(false);
});

// Фильтрация проектов
const filters = document.querySelector('.filters');
const cards = [...document.querySelectorAll('.card')];
const filterButtons = filters.querySelectorAll('[data-filter]');
const filterResult = document.getElementById('filter-result');
filters.hidden = false;

function showProjects(filter) {
  filterButtons.forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter)),
  );
  cards.forEach((card) => {
    card.hidden = filter !== 'all' && card.dataset.type !== filter;
  });
  filterResult.textContent = 'Показано проектов: ' + cards.filter((card) => !card.hidden).length;
}
showProjects(history.state?.filter || 'all');

// Линии на фоне портрета
const waves = document.getElementById('waves');
const waveSegments = 48;
for (let i = 0; i <= waveSegments; i++) {
  const t = i / waveSegments;
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute(
    'd',
    `M 210 ${440 + 120 * t} C 610 ${270 + 310 * t}, 722 ${445 - 475 * t}, 998 ${215 + 58 * t} S 1270 ${-10 + 490 * t}, 1510 ${25 + 104 * t}`,
  );
  waves.appendChild(line);
}

// Появление разделов при прокрутке
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');

function reveal(element, index) {
  if (!motion.matches) return;
  element.style.setProperty('--delay', (index % 3) * 70 + 'ms');
  element.classList.add('enter');
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach(({ target }, index) => {
          reveal(target, index);
          observer.unobserve(target);
        });
    },
    { threshold: 0.04 },
  );
  document
    .querySelectorAll('.card,.background article,.about h2,.case')
    .forEach((el) => observer.observe(el));
}
document.addEventListener('animationend', (e) => {
  if (e.animationName === 'appear') e.target.classList.remove('enter');
});
// Смена фильтра и повторное появление карточек.
filters.addEventListener('click', (event) => {
  const filter = event.target.closest('[data-filter]')?.dataset.filter;
  if (!filter) return;

  showProjects(filter);
  history.replaceState({ filter }, '');
  if (!motion.matches) return;
  cards.forEach((card) => card.classList.remove('enter'));
  // Между снятием и возвратом класса браузер должен отрисовать один кадр.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      cards.filter((card) => !card.hidden).forEach(reveal);
    }),
  );
});

// Небольшое смещение обложек вслед за курсором.
cards.forEach((card) => {
  if (!card.matches('a')) return;
  const surface = card.querySelector('.visual');
  card.addEventListener('pointermove', (e) => {
    if (!motion.matches || !hover.matches) return;
    const rect = card.getBoundingClientRect();
    surface.style.setProperty('--px', ((e.clientX - rect.left) / rect.width - 0.5) * 8 + 'px');
    surface.style.setProperty('--py', ((e.clientY - rect.top) / rect.height - 0.5) * 7 + 'px');
  });
  card.addEventListener('pointerleave', () => {
    surface.style.removeProperty('--px');
    surface.style.removeProperty('--py');
  });
});
