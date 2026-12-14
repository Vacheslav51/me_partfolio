const viewer = document.querySelector('#viewer');
const canvas = document.querySelector('.canvas');
const large = document.querySelector('#large');
const scale = document.querySelector('#scale');
const tabs = [...document.querySelectorAll('[data-view]')];
const pages = [...document.querySelectorAll('figure')];
let current;
function show(id) {
  current = pages.find(page => page.id === id) || pages[0];
  pages.forEach(page => {page.hidden = page !== current;});
  tabs.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.view === current.id)));
}
show(location.hash.slice(1));
tabs.forEach(button => button.addEventListener('click', () => show(button.dataset.view)));
function resize(big, x=.5, y=.5) {
  canvas.classList.toggle('big', big);
  scale.textContent = big ? 'Вписать' : 'Увеличить';
  if(big) {
    canvas.scrollLeft = large.offsetWidth * x - canvas.clientWidth/2;
    canvas.scrollTop = large.offsetHeight * y - canvas.clientHeight/2;
  }
}
function expand() {
  const img = current.querySelector('img');
  large.src = img.src;
  large.width = 2560; large.height = 1440;
  large.alt = img.alt;
  document.querySelector('#view-title').textContent = tabs.find(b=>b.dataset.view===current.id).textContent;
  viewer.showModal();
  resize(false);
}
document.querySelectorAll('#expand,.picture').forEach(button => button.addEventListener('click', expand));
document.getElementById('close').addEventListener('click', () => viewer.close());
scale.addEventListener('click', () => resize(!canvas.classList.contains('big')));
large.addEventListener('click',e => {
  const r = large.getBoundingClientRect();
  const width = Math.min(r.width,r.height*16/9);
  const height = width*9/16;
  resize(!canvas.classList.contains('big'), .5+(e.clientX-r.left-r.width/2)/width,.5+(e.clientY-r.top-r.height/2)/height);
});
