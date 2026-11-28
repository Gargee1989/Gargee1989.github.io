import { el } from '../util.js';
import { slugify } from '../router.js';

export function CategoryTabs(categories, activeSlug) {
  const tab = (label, href, active) => el('a', { href, 'aria-current': active ? 'page' : null }, label);
  const nav = el('nav', { class: 'tabs', 'aria-label': 'Categories' },
    tab('All', '#/', !activeSlug),
    categories.map((c) => tab(c, `#/category/${slugify(c)}`, slugify(c) === activeSlug)));
  requestAnimationFrame(() => nav.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }));
  return nav;
}
