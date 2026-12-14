const menu = document.querySelector('.menu');
const navigation = document.getElementById('navigation');
function toggleMenu(show) {
  menu.setAttribute('aria-expanded', String(show));
  navigation.classList.toggle('open', show);
}
menu.addEventListener('click', () => toggleMenu(!navigation.classList.contains('open')));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) toggleMenu(false); });
const filters = document.querySelector('.filters');
const cards = [...document.querySelectorAll('.card')];
filters.hidden = false;
function showProjects(filter) {
  filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  cards.forEach(card => { card.hidden = filter !== 'all' && card.dataset.type !== filter; });
  document.getElementById('filter-result').textContent = 'Показано проектов: ' + cards.filter(card => !card.hidden).length;
}
filters.addEventListener('click', e => {
  if (!e.target.dataset.filter) return;
  const filter = e.target.dataset.filter;
  showProjects(filter);
  history.replaceState({filter}, '');
});
showProjects(history.state?.filter || 'all');

const waves = document.getElementById('waves');
for (let i=0; i<=48; i++) {
  const t = i/48;
  const line = document.createElementNS('http://www.w3.org/2000/svg','path');
  line.setAttribute('d',`M 210 ${440+120*t} C 610 ${270+310*t}, 722 ${445-475*t}, 998 ${215+58*t} S 1270 ${-10+490*t}, 1510 ${25+104*t}`);
  waves.appendChild(line);
}

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');
function reveal(element, index) {
  if (!motion.matches) return;
  element.style.setProperty('--delay', (index % 3) * 70 + 'ms');
  element.classList.add('enter');
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach(({target}, index) => {
      reveal(target, index);
      observer.unobserve(target);
    });
  }, {threshold:.04});
  document.querySelectorAll('.card,.background article,.about h2').forEach(el => observer.observe(el));
}
document.addEventListener('animationend', e => {
  if (e.animationName==='appear') e.target.classList.remove('enter');
});
filters.addEventListener('click', e => {
  if (!e.target.dataset.filter || !motion.matches) return;
  const visible = cards.filter(el => !el.hidden);
  cards.forEach(el => el.classList.remove('enter'));
  requestAnimationFrame(() => requestAnimationFrame(() => visible.forEach(reveal)));
});
cards.forEach(card => {
  const surface = card.querySelector('.visual');
  card.addEventListener('pointermove', e => {
    if (!motion.matches || !hover.matches) return;
    const rect = card.getBoundingClientRect();
    surface.style.setProperty('--px', ((e.clientX-rect.left)/rect.width-.5)*8+'px');
    surface.style.setProperty('--py', ((e.clientY-rect.top)/rect.height-.5)*7+'px');
  });
  card.addEventListener('pointerleave', () => {
    surface.style.removeProperty('--px');
    surface.style.removeProperty('--py');
  });
});
