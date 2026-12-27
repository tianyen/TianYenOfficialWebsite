(() => {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const entries = [...document.querySelectorAll('[data-category]')];
  function applyFilter() {
    const requested = location.hash.slice(1);
    const category = filters.some(link => link.dataset.filter === requested) ? requested : 'all';
    for (const entry of entries) entry.hidden = category !== 'all' && entry.dataset.category !== category;
    for (const link of filters) {
      if (link.dataset.filter === category) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', applyFilter);
  applyFilter();
})();
