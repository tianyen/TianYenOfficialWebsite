(() => {
  'use strict';
  const carousel = document.querySelector('.press-carousel');
  const data = window.TianYenPress;
  if (!carousel || !data) return;

  const lang = document.documentElement.lang;
  const rtl = document.documentElement.dir === 'rtl';
  const stories = data.items.filter(item => item.featured).sort((a, b) => a.priority - b.priority);
  if (stories.length < 2 || stories.some(item => !item.translations[lang])) return;
  const stage = carousel.querySelector('.press-stage');
  const first = stage.querySelector('.lead');
  const controls = carousel.querySelector('.press-controls');
  const segments = controls.querySelector('.press-steps');
  const toggle = controls.querySelector('.press-toggle');
  const number = controls.querySelector('.press-count strong');
  const status = carousel.querySelector('.press-status');
  const digits = n => String(n).padStart(2, '0');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const direction = rtl ? -1 : 1;
  const duration = 7000;
  let current = 0;
  let paused = motion.matches;
  let visible = true;
  let hover = false;
  let timer;
  let finger = null;

  // Keep the server-rendered first photo and its high-resolution source set.
  const slides = stories.map((story, index) => {
    const text = story.translations[lang];
    const slide = story.id === first.dataset.feature ? first : first.cloneNode(true);
    const img = slide.querySelector('img');
    if (slide !== first) {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.fetchPriority = 'low';
      img.decoding = 'async';
      img.src = story.image;
    }
    img.alt = text.alt;
    slide.dataset.feature = story.id;
    slide.setAttribute('aria-label', (index + 1) + ' / ' + stories.length + ' · ' + text.media);
    slide.querySelector('.eyebrow bdi').textContent = text.media;
    const heading = slide.querySelector('h2');
    heading.textContent = text.phrases ? '' : text.title;
    for (const phrase of text.phrases || []) {
      const part = document.createElement('bdi');
      part.className = 'press-phrase';
      part.textContent = phrase;
      heading.append(part);
    }
    slide.querySelector('p').textContent = text.excerpt;
    const date = slide.querySelector('time');
    date.textContent = date.dateTime = story.date;
    slide.querySelector('.press-credit').textContent = text.credit;
    const link = slide.querySelector('.press-primary');
    link.href = story.url;
    link.setAttribute('aria-label', text.title + ' — ' + text.media);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'press-step';
    button.setAttribute('aria-label', segments.dataset.label + ' ' + (index + 1) + ' · ' + text.media + ' — ' + text.title);
    button.title = text.media;
    button.addEventListener('click', () => show(index, true));
    segments.append(button);
    return { slide, button, text, link };
  });

  function schedule() {
    clearTimeout(timer);
    if (!paused && visible && !document.hidden && !hover && !finger) {
      timer = setTimeout(() => show(current + 1), duration);
    }
  }

  function setPaused(value) {
    paused = value;
    toggle.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? toggle.dataset.start : toggle.dataset.stop);
    schedule();
  }

  function show(index, manual = false) {
    const fromLink = slides[current].link === document.activeElement;
    current = (index + slides.length) % slides.length;
    slides.forEach(({ slide, button }, i) => {
      const active = i === current;
      slide.inert = !active;
      slide.setAttribute('aria-hidden', String(!active));
      if (active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    number.textContent = digits(current + 1);
    if (manual) {
      setPaused(true);
      const { link, text } = slides[current];
      if (fromLink) link.focus({ preventScroll: true });
      status.textContent = text.media + ' — ' + text.title;
    } else schedule();
  }

  stage.replaceChildren(...slides.map(entry => entry.slide));
  controls.querySelector('.press-count span').textContent = digits(slides.length);
  controls.querySelector('.press-prev').addEventListener('click', () => show(current - 1, true));
  controls.querySelector('.press-next').addEventListener('click', () => show(current + 1, true));
  toggle.addEventListener('click', () => setPaused(!paused));
  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? direction : -direction), true);
  });
  carousel.addEventListener('focusin', event => {
    if (event.target !== toggle) setPaused(true);
  });

  // A horizontal gesture changes the story. Taps still open the original article.
  stage.addEventListener('touchstart', event => {
    finger = event.touches.length === 1 ? event.touches[0] : null;
    schedule();
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    const start = finger;
    finger = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    const dy = start.clientY - end.clientY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (event.cancelable) event.preventDefault();
      show(current + Math.sign(dx) * direction, true);
    } else schedule();
  }, { passive: false });
  stage.addEventListener('touchcancel', () => { finger = null; schedule(); }, { passive: true });

  stage.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hover = true; schedule(); }
  });
  stage.addEventListener('pointerleave', () => { hover = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { if (motion.matches) setPaused(true); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(carousel);
  }

  controls.hidden = false;
  setPaused(paused);
  show(0);
})();
