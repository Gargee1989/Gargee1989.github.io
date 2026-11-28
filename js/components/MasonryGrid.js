import { el, ratioOf } from '../util.js';
import { Card } from './Card.js';

// Masonry that puts each card into the currently shortest column, so column bottoms stay
// within one card of each other. Needs width/height per design (see make_previews.py).
const GAP = 0.06; // card gap as a fraction of column width (about 16px / 280px)

const colCount = () =>
  parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cols'), 10) || 2;

export function MasonryGrid(designs) {
  const cards = designs.map((d) => ({ node: Card(d), h: 1 / (ratioOf(d) || 1) + GAP }));
  const grid = el('div', { class: 'masonry' });
  let cols = 0;

  const layout = () => {
    const n = colCount();
    if (n === cols) return;
    cols = n;
    const columns = Array.from({ length: n }, () => el('div', { class: 'masonry__col' }));
    const heights = new Array(n).fill(0);
    for (const c of cards) {
      const i = heights.indexOf(Math.min(...heights));
      columns[i].append(c.node);
      heights[i] += c.h;
    }
    grid.replaceChildren(...columns);
  };

  layout();
  new ResizeObserver(layout).observe(grid); // re-flow when the column count changes
  return grid;
}