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
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector<HTMLButtonElement>('#theme')!;
  toggle.hidden = false;
  apply();
  toggle.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply();
    try { localStorage.setItem('theme', preference); } catch { /* Session only. */ }
  });
});
