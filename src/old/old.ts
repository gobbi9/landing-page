const menu = document.querySelector<HTMLDetailsElement>('.compact')!;
const summary = menu.querySelector('summary')!;
document.addEventListener('click', event => {
  if (menu.open && event.target instanceof Element && !summary.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    summary.focus();
  }
});
menu.addEventListener('focusout', event => {
  if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget)) menu.open = false;
});

const projects = document.querySelectorAll<HTMLAnchorElement>('.project');
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
function filter(category: string): void {
  for (const button of filters) button.setAttribute('aria-pressed', String(category === button.dataset.filter));
  for (const project of projects) {
    project.hidden = category !== 'all' && !project.dataset.categories!.split(' ').includes(category);
  }
}
for (const button of filters) button.addEventListener('click', () => filter(button.dataset.filter!));

for (const project of projects) {
  const dialog = document.querySelector<HTMLDialogElement>(`#${project.id}-details`)!;
  project.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  // An intro link must still reach a project after its category was hidden.
  document.querySelector(`.intro a[href="#${project.id}"]`)?.addEventListener('click', () => filter('all'));
}

const topLink = document.querySelector<HTMLAnchorElement>('.top')!;
const header = document.querySelector('header')!;
new IntersectionObserver(([entry]) => {
  topLink.hidden = entry.isIntersecting;
}).observe(header);
