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
    .querySelectorAll('.card,.background article,.about h2')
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

// Кольцевая навигация. Без JavaScript все проекты доступны списком.
function setupWheel(section) {
  const track = section.querySelector('.promotion-list');
  const slides = [...track.children];
  if (slides.length < 2) return;

  const controls = section.querySelector('.wheel-controls');
  const nextLink = section.querySelector('.continue-case');
  const title = (i) => slides[i].querySelector('h3').textContent.trim();
  const wrap = (i) => (i + slides.length) % slides.length;
  let current = 0;
  let animations = [];
  const markers = slides.map((slide, i) => {
    slide.hidden = i !== current;
    const button = document.createElement('button');
    button.setAttribute('aria-label', title(i));
    button.setAttribute('aria-controls', track.id);
    button.addEventListener('click', () => move(i - current));
    controls.querySelector('.markers').append(button);
    return button;
  });

  function refresh() {
    markers.forEach((button, i) => button.setAttribute('aria-current', String(i === current)));
    controls.querySelector('.count').textContent = current + 1 + ' / ' + slides.length;
    controls.querySelector('[role=status]').textContent =
      'Кейс ' + (current + 1) + ' из ' + slides.length + '. ' + title(current);
    nextLink.querySelector('strong').textContent = title(wrap(current + 1));
  }

  function move(step) {
    if (!step) return;
    animations.forEach((animation) => animation.cancel());
    const previous = slides[current];
    current = wrap(current + step);
    const active = slides[current];
    slides.forEach((slide) => {
      slide.classList.remove('leaving');
      slide.hidden = slide !== active;
      slide.inert = slide !== active;
    });
    refresh();
    if (!motion.matches || !active.animate) return;
    previous.hidden = false;
    previous.classList.add('leaving');
    const sign = Math.sign(step);
    const side = (direction) => ({
      transform:
        'perspective(1200px) translateX(' +
        direction * 100 +
        '%) rotateY(' +
        direction * 16 +
        'deg) scale(.93)',
      opacity: 0.15,
    });
    const center = {
      transform: 'perspective(1200px) translateX(0) rotateY(0deg) scale(1)',
      opacity: 1,
    };
    const options = { duration: 480, easing: 'cubic-bezier(.22,.72,.24,1)' };
    const exit = previous.animate([center, side(-sign)], options);
    animations = [exit, active.animate([side(sign), center], options)];
    exit.onfinish = () => {
      if (animations[0] !== exit) return;
      previous.hidden = true;
      previous.classList.remove('leaving');
      animations = [];
    };
  }
  controls.querySelector('.prev').addEventListener('click', () => move(-1));
  controls.querySelector('.next').addEventListener('click', () => move(1));
  nextLink.addEventListener('click', () => {
    move(1);
    controls.querySelector('.next').focus({ preventScroll: true });
    section.scrollIntoView({ behavior: motion.matches ? 'smooth' : 'instant' });
  });
  section.addEventListener('keydown', (event) => {
    if (event.target.closest('select, input') || event.altKey || event.ctrlKey || event.metaKey)
      return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let start;
  track.addEventListener(
    'touchstart',
    (event) => {
      start =
        !event.target.closest('select, input') && event.touches.length === 1
          ? event.touches[0]
          : null;
    },
    { passive: true },
  );
  track.addEventListener(
    'touchend',
    (event) => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
  document.querySelectorAll('[data-show]').forEach((link) => {
    link.addEventListener('click', () => {
      const index = slides.findIndex((slide) => slide.dataset.project === link.dataset.show);
      if (index >= 0) move(index - current);
    });
  });
  document.querySelector('a[href="#power-bi"]').addEventListener('click', () => {
    showProjects('data');
    history.replaceState({ filter: 'data' }, '');
  });
  section.classList.add('is-wheel');
  section.setAttribute('aria-roledescription', 'Карусель');
  controls.hidden = nextLink.hidden = false;
  refresh();
}
setupWheel(document.getElementById('promotion'));

// Локальный макет заявки без передачи данных.
const issue = document.querySelector('#issue');
const preview = document.querySelector('.demo-result');
function previewRequest() {
  preview.textContent = 'Стиральная машина · ' + issue.value + '. Отправка отключена.';
}
issue.addEventListener('change', () => {
  document.querySelector('.mock strong').textContent = 'Машина ' + issue.value.toLowerCase() + '?';
  preview.textContent = 'Вы выбрали другую неисправность. Обновите предпросмотр.';
});
document.querySelector('.demo-action').addEventListener('click', previewRequest);
