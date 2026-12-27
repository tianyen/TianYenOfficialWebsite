(() => {
  'use strict';
  const root = document.getElementById('root');
  const data = window.TianYenPress;
  if (!root || !data) return;
  const language = document.documentElement.lang;
  const locale = data.locales[language] || data.locales['zh-Hant'];
  const prefix = language === 'en' ? 'en-' : language === 'ar' ? 'ar-' : '';
  const perspectiveHref = `/${prefix}perspectives.html`;
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  function makeStrip() {
    const section = element('section', '', 'pv-section press-home');
    section.id = 'press';
    section.setAttribute('aria-labelledby', 'press-title');
    const wrap = element('div', '', 'preview-wrap');
    const heading = element('h2', locale.title);
    heading.id = 'press-title';
    wrap.append(heading);
    const grid = element('div', '', 'press-home-grid');
    for (const item of data.items.filter(item => item.featured)) {
      const text = item.translations[language] || item.translations['zh-Hant'];
      const link = element('a', '', 'press-home-card');
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const image = element('img');
      Object.assign(image, { src: item.image, alt: '', loading: 'lazy', width: 1280, height: 720 });
      const meta = element('div', '', 'press-home-meta');
      const date = element('time', item.date);
      date.dateTime = item.date;
      date.dir = 'ltr';
      meta.append(element('bdi', text.media), date);
      link.append(image, meta, element('h3', text.title), element('p', text.excerpt));
      grid.append(link);
    }
    const all = element('a', locale.all, 'pv-button press-home-all');
    all.href = locale.href;
    wrap.append(grid, all);
    section.append(wrap);
    return section;
  }
  function insertPress() {
    // Observe only while idle: our own insertions must not schedule another pass.
    observer.disconnect();
    try {
      for (const container of root.querySelectorAll('header nav, footer')) {
        const anchor = container.querySelector(`a[href="${perspectiveHref}"]`);
        if (anchor && !container.querySelector(`a[href="${locale.href}"]`)) {
          const link = element('a', locale.title);
          link.href = locale.href;
          anchor.after(link);
        }
      }
      const perspectives = root.querySelector('#perspectives');
      if (perspectives && !root.querySelector('#press')) perspectives.after(makeStrip());
    } finally {
      observer.observe(root, { childList: true, subtree: true });
    }
  }
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => { scheduled = false; insertPress(); });
  });
  insertPress();
})();
