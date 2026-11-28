import { el, icon } from '../util.js';

export function SearchBar({ value = '', onInput }) {
  const input = el('input', {
    type: 'search', placeholder: 'Search designs by title, tag or tool', 'aria-label': 'Search designs',
    autocomplete: 'off', value,
    oninput: () => onInput(input.value),
  });
  const glass = el('span', { class: 'search__icon' });
  glass.innerHTML = icon('search');
  const form = el('form', { class: 'search', role: 'search', onsubmit: (e) => e.preventDefault() }, glass, input);
  form.input = input;
  return form;
}
