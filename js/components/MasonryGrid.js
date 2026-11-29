import { el, ratioOf } from '../util.js';
import { Card } from './Card.js';

/* Gallery-style masonry:
   • wide pieces (banners, landscapes) automatically take 2 columns
   • a random handful of other pieces are "featured" at 2 columns too (4+ column screens)
   • featured picks are made once per page load, so they change on refresh but stay put while browsing
   • each piece goes into the lowest free spot, keeping column bottoms close together */
const WIDE = 1.7;          // aspect ratio (width / height) from which a piece counts as wide
const FEATURE_CHANCE = 0.16; // share of other pieces that get featured per page load

const featured = new Map();
const isFeatured = (d) => {
  if (!featured.has(d.id)) featured.set(d.id, Math.random() < FEATURE_CHANCE);
  return featured.get(d.id);
};

function spanFor(d, n) {
  const r = ratioOf(d);
  if (r && r >= WIDE) return Math.min(2, n);
  const sharpEnough = !d.width || d.width >= 700 || /\.svg$/i.test(d.image);
  return n >= 4 && sharpEnough && isFeatured(d) ? 2 : 1;
}

// Pure layout maths. items: [{ span, h }] in order. Returns pixel positions.
export function pack(items, n, colw, gap) {
  const tol = colw * 0.12; // how uneven two columns may be before a wide piece is placed across them
  const heights = new Array(n).fill(0);
  const pos = new Array(items.length);
  const queue = items.map((it, i) => ({ ...it, i }));
  const put = (q, s) => {
    const top = Math.max(...heights.slice(s, s + q.span));
    pos[q.i] = { col: s, y: top };
    for (let c = s; c < s + q.span; c++) heights[c] = top + q.h + gap;
  };

  while (queue.length) {
    const c = heights.indexOf(Math.min(...heights)); // lowest column
    let pick = -1, start = c;

    // 1) a wide piece (from the next few) that sits flush across the lowest column
    const look = Math.min(queue.length, 12);
    for (let i = 0; i < look && pick < 0; i++) {
      const q = queue[i];
      if (q.span < 2) continue;
      for (let s = Math.max(0, c - q.span + 1); s <= Math.min(c, n - q.span); s++) {
        const w = heights.slice(s, s + q.span);
        if (Math.max(...w) - Math.min(...w) <= tol) { pick = i; start = s; break; }
      }
    }
    // 2) otherwise the next single-column piece fills the lowest column
    if (pick < 0) { pick = queue.findIndex((q) => q.span < 2); start = c; }
    // 3) only wide pieces left and none fit flush: use the least wasteful spot
    if (pick < 0) {
      pick = 0;
      const q = queue[0];
      let best = Infinity;
      for (let s = 0; s <= n - q.span; s++) {
        const w = heights.slice(s, s + q.span), top = Math.max(...w);
        const score = w.reduce((a, h) => a + (top - h), 0) + top * 0.001;
        if (score < best) { best = score; start = s; }
      }
    }
    put(queue[pick], start);
    queue.splice(pick, 1);
  }
  return { pos, height: Math.max(0, Math.max(...heights) - gap), spread: Math.max(...heights) - Math.min(...heights) };
}

// Tries several orders of the same pieces and keeps the one whose column bottoms end closest together.
// The orders come from a seeded generator, so the same screen size always gives the same layout.
const SEED = Math.floor(Math.random() * 2 ** 32); // new every page load
export function packBest(items, n, colw, gap, tries = 80) {
  let a = SEED;
  const rand = () => { // mulberry32
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let best = null;
  for (let t = 0; t < tries; t++) {
    const order = items.map((_, i) => i);
    if (t) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const r = pack(order.map((i) => items[i]), n, colw, gap);
    if (!best || r.spread < best.spread - 1e-6) {
      const pos = new Array(items.length);
      order.forEach((orig, k) => { pos[orig] = r.pos[k]; });
      best = { pos, height: r.height, spread: r.spread };
      if (best.spread < colw * 0.1) break;
    }
  }
  return best;
}

export function MasonryGrid(designs) {
  const cards = designs.map((d) => ({ d, node: Card(d), known: !!ratioOf(d) }));
  const grid = el('div', { class: 'masonry' });
  grid.append(...cards.map((c) => c.node));
  let last = '';

  const layout = (force = false) => {
    const W = grid.clientWidth;
    if (!W) return;
    const root = getComputedStyle(document.documentElement);
    const n = parseInt(root.getPropertyValue('--cols'), 10) || 2;
    const gap = parseFloat(root.getPropertyValue('--gap')) || 16;
    const key = `${W}|${n}|${gap}`;
    if (!force && key === last) return;
    last = key;

    const colw = (W - (n - 1) * gap) / n;
    const spans = cards.map((c) => spanFor(c.d, n));
    cards.forEach((c, i) => { c.node.style.width = `${spans[i] * colw + (spans[i] - 1) * gap}px`; });
    const items = cards.map((c, i) => ({ span: spans[i], h: c.node.offsetHeight }));
    const { pos, height } = packBest(items, n, colw, gap);
    cards.forEach((c, i) => {
      c.node.style.left = `${pos[i].col * (colw + gap)}px`;
      c.node.style.top = `${pos[i].y}px`;
    });
    grid.style.height = `${height}px`;
  };

  // Designs without a known size only get their real height once the image has loaded.
  let queued = false;
  const relayout = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; layout(true); });
  };
  cards.filter((c) => !c.known).forEach((c) => {
    const img = c.node.querySelector('img');
    img?.addEventListener('load', relayout);
    img?.addEventListener('error', relayout);
  });

  new ResizeObserver(() => layout()).observe(grid); // runs on first display and on every resize
  return grid;
}
