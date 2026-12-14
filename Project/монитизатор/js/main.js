/* =========================================================
   Монетизатор · Новосибирск — скрипты сайта
   ========================================================= */

// Куда отправлять заявки. По умолчанию — send.php (пересылает в Telegram,
// настройки внутри файла). Можно заменить на адрес Formspree, вебхук CRM и т.п.
const FORM_ENDPOINT = 'send.php';

document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Год в подвале ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Шапка при прокрутке ---------- */
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобильное меню ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const closeMenu = () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
  };
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Появление блоков при прокрутке ---------- */
  const revealTargets = document.querySelectorAll(
    '.benefit, .about__text, .about__side, .steps__head, .step, .results__title, .result, .organizer__photo, .organizer__text, .faq__grid > div:first-child, .faq__item, .signup__text, .form'
  );
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach((el, i) => {
      el.classList.add('reveal');
      if (el.classList.contains('step')) el.style.transitionDelay = `${(i % 6) * 70}ms`;
      io.observe(el);
    });
  }

  /* ---------- Маска телефона +7 (___) ___-__-__ ---------- */
  const phone = document.querySelector('input[name="phone"]');
  const formatPhone = value => {
    let d = value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = d.slice(1);
    let out = '+7';
    if (p.length > 0) out += ' (' + p.slice(0, 3);
    if (p.length >= 3) out += ')';
    if (p.length > 3) out += ' ' + p.slice(3, 6);
    if (p.length > 6) out += '-' + p.slice(6, 8);
    if (p.length > 8) out += '-' + p.slice(8, 10);
    return out;
  };
  phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 '; });
  phone.addEventListener('blur', () => { if (phone.value.replace(/\D/g, '').length <= 1) phone.value = ''; });
  phone.addEventListener('input', () => { phone.value = formatPhone(phone.value); });

  /* ---------- Отправка формы ---------- */
  const form = document.getElementById('signup-form');
  const msg = document.getElementById('form-msg');
  const nameInput = form.querySelector('input[name="name"]');
  const consent = form.querySelector('input[name="consent"]');
  const submitBtn = form.querySelector('button[type="submit"]');

  const setMsg = (text, type) => {
    msg.textContent = text;
    msg.className = 'form__msg' + (type ? ' is-' + type : '');
  };

  [nameInput, phone].forEach(el => el.addEventListener('input', () => el.classList.remove('is-invalid')));
  consent.addEventListener('change', () => consent.closest('.consent').classList.remove('is-invalid'));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    setMsg('');

    const name = nameInput.value.trim();
    const digits = phone.value.replace(/\D/g, '');
    let ok = true;

    if (name.length < 2) { nameInput.classList.add('is-invalid'); ok = false; }
    if (digits.length !== 11) { phone.classList.add('is-invalid'); ok = false; }
    if (!consent.checked) { consent.closest('.consent').classList.add('is-invalid'); ok = false; }

    if (!ok) {
      setMsg('Пожалуйста, укажите имя, телефон полностью и подтвердите согласие.', 'error');
      return;
    }

    // Защита от ботов: скрытое поле должно остаться пустым
    if (form.website.value) return;

    submitBtn.disabled = true;
    submitBtn.style.opacity = '.7';

    const data = { name, phone: phone.value, page: location.href };

    // Если сайт открыт локально (двойным кликом по файлу), сервера нет — просто показываем успех
    if (location.protocol === 'file:') {
      console.info('[Монетизатор] Демо-режим, заявка не отправлена:', data);
      return success();
    }

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      success();
    } catch (err) {
      console.error(err);
      setMsg('Не удалось отправить заявку. Попробуйте ещё раз или напишите организатору напрямую.', 'error');
      submitBtn.disabled = false;
      submitBtn.style.opacity = '';
    }

    function success() {
      form.classList.add('is-sent');
      setMsg(`Спасибо, ${name}! Заявка принята — мы свяжемся с вами и расскажем о ближайшей игре.`, 'success');
    }
  });
});
