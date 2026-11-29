import { designs, categories, profile } from '../data/designs.js';
import { onRoute, slugify } from './router.js';
import { el, icon } from './util.js';
import { SearchBar } from './components/SearchBar.js';
import { CategoryTabs } from './components/CategoryTabs.js';
import { MasonryGrid } from './components/MasonryGrid.js';
import { DesignDetail } from './components/DesignDetail.js';
import { Recommendations } from './components/Recommendations.js';

// Always start at the top (otherwise the browser restores the old scroll position on refresh)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// New random order on every page load; stays fixed until the next refresh.
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const feed = shuffle(designs);

const view = document.getElementById('view');
const tabsHost = document.getElementById('tabs');

/* ---------- State (no DOM in here) ---------- */
const state = {
  route: { name: 'home', category: null },
  query: '',
  listHash: '#/',                       // where Esc / Back returns to
  listIds: feed.map((d) => d.id),       // order used by arrow-key navigation
};

function visibleDesigns() {
  const cat = categories.find((c) => slugify(c) === state.route.category);
  const words = state.query.toLowerCase().split(/\s+/).filter(Boolean);
  return feed.filter((d) => {
    if (cat && d.category !== cat) return false;
    const hay = [d.title, d.category, ...d.tags, ...d.tools].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/* ---------- Views (state in, DOM out) ---------- */
const empty = (title, text) => el('div', { class: 'empty' }, el('h2', {}, title), el('p', {}, text));

const views = {
  home() {
    const list = visibleDesigns();
    state.listIds = list.map((d) => d.id);
    document.title = profile.name;
    return list.length
      ? MasonryGrid(list)
      : empty('No designs found', state.query ? `Nothing matches “${state.query}”. Try another word or clear the search.` : 'Nothing here yet.');
  },
  design() {
    const d = designs.find((x) => x.id === state.route.id);
    if (!d) return empty('Design not found', 'This link may be old. Head back to the home feed.');
    document.title = `${d.title} · ${profile.name}`;
    const back = el('a', { class: 'back', href: state.listHash }, 'Back');
    back.insertAdjacentHTML('afterbegin', icon('back'));
    return el('div', {}, back, DesignDetail(d), Recommendations(d, designs));
  },
  about() {
    document.title = `About · ${profile.name}`;
    const art = profile.portrait
      ? el('img', { class: 'page__art', src: profile.portrait, alt: `Illustration by ${profile.name}`, width: 1800, height: 1273 })
      : null;
    return el('section', { class: 'page' },
      el('h1', {}, profile.name), el('p', {}, profile.tagline), el('p', {}, profile.bio), art);
  },
  contact() {
    document.title = `Contact · ${profile.name}`;
    const copy = el('button', {
      class: 'btn', type: 'button',
      onclick: async () => {
        try { await navigator.clipboard.writeText(profile.email); copy.textContent = 'Copied ✓'; }
        catch { copy.textContent = 'Copy failed'; }
        setTimeout(() => (copy.textContent = 'Copy address'), 1600);
      },
    }, 'Copy address');

    return el('section', { class: 'page contact' },
      el('h1', {}, 'Let’s make something together.'),
      el('p', { class: 'contact__lead' }, 'Available for freelance and studio projects. Tell me what you have in mind and I’ll get back to you.'),
      el('div', { class: 'contact__email' },
        el('span', { class: 'contact__label' }, 'Email'),
        el('a', { class: 'contact__address', href: `mailto:${profile.email}` }, profile.email),
        el('div', { class: 'contact__actions' },
          el('a', { class: 'btn btn--primary', href: `mailto:${profile.email}` }, 'Send an email'),
          copy)),
      el('h2', { class: 'contact__label' }, 'Find me online'),
      el('ul', { class: 'contact__links' }, profile.links.map((l) =>
        el('li', {}, el('a', { class: 'contact__link', href: l.url, rel: 'noopener', target: '_blank' },
          l.label, el('span', { 'aria-hidden': 'true' }, '↗'))))));
  },
};

let fadeTimer;
function render(animate = false) {
  const { route } = state;
  const isHome = route.name === 'home';
  tabsHost.hidden = !isHome;
  if (isHome) tabsHost.replaceChildren(CategoryTabs(categories, route.category));
  document.querySelectorAll('.sidebar [data-route]').forEach((a) => {
    if (a.dataset.route === route.name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const paint = () => {
    view.replaceChildren(views[route.name]());
    view.classList.remove('is-fading', 'is-entering');
    void view.offsetWidth;
    view.classList.add('is-entering');
  };
  clearTimeout(fadeTimer);
  if (animate) { view.classList.add('is-fading'); fadeTimer = setTimeout(paint, 150); } else paint();
}

/* ---------- Wiring ---------- */
const logo = document.getElementById('logo-letter');
if (profile.avatar) {
  logo.textContent = '';
  logo.append(el('img', { src: encodeURI(profile.avatar), alt: '' }));
} else {
  logo.textContent = profile.name[0];
}
document.querySelectorAll('[data-icon]').forEach((n) => (n.innerHTML = icon(n.dataset.icon)));

function setQuery(q) {
  state.query = q;
  search.input.value = q;
  if (state.route.name === 'home') render();
  else location.hash = '#/';
}
const search = SearchBar({ value: state.query, onInput: setQuery });
document.getElementById('search').append(search);

view.addEventListener('click', (e) => {
  const tag = e.target.closest('[data-tag]');
  if (tag) setQuery(tag.dataset.tag);
});

onRoute((route) => {
  const prev = state.route;
  state.route = route;
  if (route.name === 'home') state.listHash = location.hash || '#/';
  const animate = route.name === 'home' && prev.name === 'home' && prev.category !== route.category;
  render(animate);
  scrollTo({ top: 0 });
});

// Keyboard: Esc returns to the list, ← / → move between designs
addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea')) { if (e.key === 'Escape') e.target.blur(); return; }
  if (state.route.name !== 'design' || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape') { location.hash = state.listHash; return; }
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const ids = state.listIds.includes(state.route.id) ? state.listIds : feed.map((d) => d.id);
  const next = ids[ids.indexOf(state.route.id) + (e.key === 'ArrowRight' ? 1 : -1)];
  if (next) location.hash = `#/design/${next}`;
});

/* ---------- Dark mode ---------- */
const toggle = document.getElementById('theme-toggle');
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  toggle.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  toggle.setAttribute('aria-pressed', theme === 'dark');
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch {}
applyTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
toggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('theme', next); } catch {}
});
