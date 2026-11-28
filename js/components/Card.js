import { el, ratioOf } from '../util.js';

export function Card(d) {
  const ratio = ratioOf(d);
  const done = (e) => e.target.classList.add('is-loaded');
  const img = el('img', {
    alt: d.alt || `${d.title} – ${d.category} design`,
    loading: 'lazy', decoding: 'async', onload: done, onerror: done,
  });
  img.src = d.image;

  const more = el('button', {
    class: 'card__more', type: 'button', 'aria-label': `Copy link to ${d.title}`, title: 'Copy link',
    onclick: async () => {
      const url = location.href.split('#')[0] + `#/design/${d.id}`;
      try { await navigator.clipboard.writeText(url); more.textContent = '✓'; } catch { more.textContent = '!'; }
      setTimeout(() => (more.textContent = '…'), 1200);
    },
  }, '…');

  return el('article', { class: 'card' },
    el('a', { class: 'card__link', href: `#/design/${d.id}`, 'aria-label': `Open ${d.title}` },
      el('div', { class: 'card__media', style: ratio ? `aspect-ratio:${ratio}` : null }, img,
        el('div', { class: 'card__overlay' }, el('span', { class: 'card__title' }, d.title)))),
    more);
}
