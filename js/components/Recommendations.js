import { el } from '../util.js';
import { MasonryGrid } from './MasonryGrid.js';

// Same category first, then by number of shared tags. Excludes the current design.
export function Recommendations(design, all, limit = 12) {
  const list = all
    .filter((d) => d.id !== design.id)
    .map((d) => ({ d, score: (d.category === design.category ? 100 : 0) + d.tags.filter((t) => design.tags.includes(t)).length }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.d);
  if (!list.length) return document.createDocumentFragment();
  return el('section', { class: 'more', 'aria-labelledby': 'more-title' },
    el('h2', { id: 'more-title' }, 'More like this'), MasonryGrid(list));
}
