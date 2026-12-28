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
    const featured = data.items.filter(item => item.featured).sort((a, b) => a.priority - b.priority);
    function sourceLink(url, name, cls) {
      const a = element('a', '', cls);
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const arrow = element('span', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      a.append(element('bdi', name), arrow);
      return a;
    }
    for (const item of featured) {
      const text = item.translations[language] || item.translations['zh-Hant'];
      const card = element('div', '', 'press-home-card');
      card.dataset.topic = item.id;
      const image = element('img');
      Object.assign(image, { src: item.image, alt: text.alt || '', loading: 'lazy', decoding: 'async', width: 1280, height: 720 });
      const figure = element('figure', '', 'press-home-picture');
      figure.append(image, element('figcaption', text.credit, 'press-home-credit'));
      const meta = element('div', '', 'press-home-meta');
      const date = element('time', item.date);
      date.dateTime = item.date;
      date.dir = 'ltr';
      meta.append(element('bdi', text.media), date);
      const outlets = element('div', '', 'press-home-outlets');
      const first = sourceLink(item.url, locale.cta, 'press-home-primary');
      first.setAttribute('aria-label', text.title + ' — ' + text.media);
      outlets.append(first);
      if (item.id === 'remice' && item.related?.length) {
        const cna = item.related[0];
        outlets.append(sourceLink(cna.url, cna.media[language], 'press-home-secondary'));
      }
      const title = element('h3', text.phrases ? '' : text.title);
      for (const phrase of text.phrases || []) title.append(element('bdi', phrase, 'press-phrase'));
      card.append(figure, meta, title, outlets);
      grid.append(card);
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
