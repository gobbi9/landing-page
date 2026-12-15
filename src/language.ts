import './easter-egg.ts';

function updateLinks(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')) {
    const target = new URL(link.href);
    const values = new URLSearchParams(location.search);
    if (link.hreflang) {
      values.set('lang', link.hreflang);
      target.hash = location.hash;
    } else if (document.documentElement.lang === 'de') {
      values.set('lang', 'de');
    } else {
      values.delete('lang');
    }
    target.search = values.toString();
    link.setAttribute('href', target.pathname + target.search + target.hash);
  }
}

addEventListener('hashchange', updateLinks);
addEventListener('pageshow', updateLinks);
updateLinks();
