import { el, formatDate, ratioOf } from '../util.js';
import { slugify } from '../router.js';

// Sections with no content (empty description, tools, etc.) are hidden.
export function DesignDetail(d) {
  const ratio = ratioOf(d);
  const img = el('img', { alt: d.alt || `${d.title} – ${d.category} design`, decoding: 'async' });
  img.src = d.image;
  const tools = d.tools || [];
  const tags = d.tags || [];
  return el('article', { class: 'detail' },
    el('div', { class: 'detail__media', style: ratio ? `aspect-ratio:${ratio}` : null }, img),
    el('div', { class: 'detail__info' },
      el('a', { class: 'chip chip--category', href: `#/category/${slugify(d.category)}` }, d.category),
      el('h1', {}, d.title),
      d.date ? el('p', { class: 'detail__date' }, el('time', { datetime: d.date }, formatDate(d.date))) : null,
      d.pdf ? el('p', {}, el('a', { class: 'chip', href: d.pdf, target: '_blank', rel: 'noopener' }, 'View full PDF ↗')) : null,
      d.description ? el('p', {}, d.description) : null,
      d.philosophy ? [el('h2', {}, 'Design philosophy'), el('p', {}, d.philosophy)] : null,
      tools.length ? [el('h2', {}, 'Tools used'), el('ul', { class: 'chips' }, tools.map((t) => el('li', { class: 'chip' }, t)))] : null,
      tags.length ? [el('h2', {}, 'Tags'), el('ul', { class: 'chips' }, tags.map((t) =>
        el('li', {}, el('button', { class: 'chip', type: 'button', 'data-tag': t }, `#${t}`))))] : null,
    ));
}