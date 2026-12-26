const nav = document.querySelector('#nav');
const menu = document.querySelector('.menu');
const dialog = document.querySelector('dialog');
const article = document.querySelector('article');
const progress = document.querySelector('.progress');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? menu.dataset.close : menu.dataset.open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});
document.querySelector('#top').addEventListener('click', () => window.scrollTo(0, 0));
if (article) {
  const meter = () => {
    const length = article.getBoundingClientRect().bottom + scrollY - innerHeight;
    progress.style.width = Math.min(100, 100 * scrollY / Math.max(1, length)) + '%';
  };
  window.addEventListener('scroll', meter, { passive: true });
  window.addEventListener('resize', meter);
  window.addEventListener('load', meter);
  meter();

  const ref = document.referrer && new URL(document.referrer);
  const category = article.querySelector('.eyebrow');
  if (ref && ref.origin === location.origin && ref.pathname === category.pathname) {
    for (const a of document.querySelectorAll('[data-return]')) a.href = category.href;
    document.querySelector('.crumb span:last-child').textContent = category.dataset.back;
  }
  for (const button of document.querySelectorAll('.photo,.season')) {
    button.addEventListener('click', () => {
      const src = button.querySelector('img');
      const image = dialog.querySelector('img');
      image.src = src.src;
      image.alt = src.alt;
      dialog.showModal();
      dialog.scrollTo(0, 0);
    });
  }
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
}
