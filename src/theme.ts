const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
let preference: string | null = null;
try {
  preference = localStorage.getItem('theme');
} catch { /* A blocked storage API should not prevent a session-only choice. */ }

function apply(): void {
  const dark = preference === 'dark' || (preference !== 'light' && system.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('#theme')?.setAttribute('aria-pressed', String(dark));
  dispatchEvent(new Event('themechange'));
}

apply();
system.addEventListener('change', apply);
addEventListener('pageshow', apply);
addEventListener('storage', event => {
  if (event.key === 'theme') {
    preference = event.newValue;
    apply();
  }
});
// Reserve the illustrated layout before the body is parsed. Let visitors
// read the text even if the deferred journey script is slow to arrive.
if (document.currentScript?.hasAttribute('data-journey') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  root.classList.add('loading', 'skeleton');
  setTimeout(() => root.classList.remove('skeleton'), 1500);
}
document.addEventListener('DOMContentLoaded', () => {
  // If the deferred script failed, restore the stills and all three portraits.
  root.classList.remove('skeleton');
  if (!document.body.classList.contains('painting')) root.classList.remove('loading');
  const toggle = document.querySelector<HTMLButtonElement>('#theme')!;
  toggle.hidden = false;
  apply();
  toggle.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply();
    try { localStorage.setItem('theme', preference); } catch { /* Session only. */ }
  });
});
