// Tiny hash router. Routes: #/  #/category/<slug>  #/design/<id>  #/about  #/contact
export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function parseRoute(hash = location.hash) {
  const [a, b] = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (a === 'category' && b) return { name: 'home', category: b };
  if (a === 'design' && b) return { name: 'design', id: b };
  if (a === 'about' || a === 'contact') return { name: a };
  return { name: 'home', category: null };
}

export function onRoute(handler) {
  addEventListener('hashchange', () => handler(parseRoute()));
  handler(parseRoute());
}
