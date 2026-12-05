// Shows the parts of a section whose data-at lists beat n (data-on), and marks the section with data-beat.
export function setBeat(root: Element, n: number) {
  if (root.getAttribute('data-beat') === String(n)) return;
  root.setAttribute('data-beat', String(n));
  for (const el of root.querySelectorAll<HTMLElement>('[data-at]')) el.toggleAttribute('data-on', el.dataset.at!.split(' ').includes(String(n)));
  // data-pick: always shown, highlighted on its beats (a sidebar row).
  for (const el of root.querySelectorAll<HTMLElement>('[data-pick]')) el.toggleAttribute('data-picked', el.dataset.pick!.split(' ').includes(String(n)));
}

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const paused = () => document.documentElement.classList.contains('paused');
