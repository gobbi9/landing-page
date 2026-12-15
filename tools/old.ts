import en from './old/en.json' with { type: 'json' };
import de from './old/de.json' with { type: 'json' };
import pt from './old/pt.json' with { type: 'json' };
import type { Revision } from './revision.ts';

export const archiveLanguages = ['en', 'de', 'pt'] as const;
type Locale = typeof archiveLanguages[number];
type Copy = typeof en;
const translations: Record<Locale, Copy> = { en, de, pt };
const archiveYears = '2017-2021';

export function archivePath(lang: Locale): string {
  return lang === 'en' ? '/old/' : `/old/${lang}/`;
}

const jobs = [
  ['cstx', '2021-05', '2021-09'], ['codefrog', '2017-08', '2021-04'],
  ['softdecc', '2015-10', '2016-08'], ['capgov', '2014-04', '2015-03'],
] as const;
const schools = [
  ['ufrj', '2012-10', '2018-06'], ['tum', '2015-09', '2016-08'], ['cefet', '2008-02', '2010-11'],
] as const;
const skills = {
  professional: { java: 100, devops: 90, git: 90, js: 80, sql: 50, server: 50, html_css: 40, node: 20 },
  personal: { punctuality: 100, dedicatedness: 100, efficiency: 90, organization: 80, leadership: 50, communicativeness: 50, entrepreneurship: 40 },
  language: { pt: 100, de: 90, en: 80 },
};
const projects = [
  ['itbi', '1', '2016-12-14'], ['cg', '1 2', '2016-11-23'], ['cv', '2', '2017-06-24'],
] as const;
const certificates = [
  ['spring', 'f06c', '2016-04'], ['c1', 'f1ab', '2015-08'], ['python', 'f121', '2014-02', '2015-06'],
] as const;
const hobbies = ['f120', 'f17c', 'f001', 'f11b', 'f108', 'f008', 'f26c', 'f1ab', 'f206'];
const social = [
  ['LinkedIn', 'f08c', 'https://www.linkedin.com/in/gobbi9'],
  ['Xing', 'f168', 'https://xing.to/gobbi'],
  ['Twitter', 'f099', 'https://twitter.com/_gobbi'],
  ['GitHub', 'f09b', 'https://github.com/gobbi9'],
  ['Bitbucket', 'f171', 'https://bitbucket.org/gobbi9'],
  ['GitLab', 'f296', 'https://gitlab.com/gobbi9'],
];

function icon(code: string): string {
  return `<i aria-hidden="true">&#x${code};</i>`;
}

function date(value: string, lang: Locale): string {
  const format: Intl.DateTimeFormatOptions = { timeZone: 'UTC', year: 'numeric', month: '2-digit' };
  if (value.length > 7) format.day = '2-digit';
  return `<time datetime="${value}">${new Date(value).toLocaleDateString(lang, format)}</time>`;
}

function timeline<Key extends string>(entries: readonly (readonly [Key, string, string])[],
    labels: Record<Key, { title: string; place: string; description: string }>, lang: Locale): string {
  return `<div class="timeline">${entries.map(([key, start, end]) => {
    const item = labels[key];
    return `<article id="${key}" class="card">
      <h3>${item.title}</h3>
      <div class="position">${item.place}<br>${date(start, lang)} – ${date(end, lang)}</div>
      <p>${item.description}</p>
    </article>`;
  }).join('')}</div>`;
}

function skillCards(copy: Copy['skills']): string {
  return (Object.keys(skills) as (keyof typeof skills)[]).map(group => `
    <article class="card dark">
      <h3>${copy.label[group]}</h3>
      ${Object.entries(skills[group]).map(([key, value]) => `<div class="skill">
        ${copy[key as keyof typeof copy]} <span>${value}%</span>
        <div class="track"><div style="width:${value}%"></div></div>
      </div>`).join('')}
    </article>`).join('');
}

function portfolio(copy: Copy['portfolio'], lang: Locale): string {
  const filters = (['all', '1', '2'] as const).map(key =>
    `<button data-filter="${key}" aria-pressed="${key === 'all'}">${copy.category[key]}</button>`);
  const cards = projects.map(([key, categories, release]) => {
    const project = copy[key];
    return `<a class="card project" id="${key}" data-categories="${categories}" href="/old/${key}-detail.webp" aria-haspopup="dialog">
      <img src="/old/${key}.webp" loading="lazy" alt="${project.title}">
      <span>${project.title}<small>${copy.show_details} ${icon('f002')}</small></span>
    </a>
    <dialog aria-labelledby="${key}-title" id="${key}-details">
      <form method="dialog"><button aria-label="${copy.close}">×</button></form>
      <div class="detail">
        <img src="/old/${key}-detail.webp" loading="lazy" alt="${project.title}">
        <div><h3 id="${key}-title">${project.title}</h3>
          <dl><dt>${project.date_label}</dt><dd>${date(release, lang)}</dd>
            ${'backend' in project ? `<dt>${project.backend_label}</dt><dd>${project.backend}</dd>` : ''}
            <dt>${project.frontend_label}</dt><dd>${project.frontend}</dd>
            ${'template' in project ? `<dt>${project.template_label}</dt><dd>${project.template}</dd>` : ''}
          </dl>
          <p>${project.description}</p>
        </div>
      </div>
    </dialog>`;
  });
  return `<div class="filters">${filters.join('')}</div><div class="columns">${cards.join('')}</div>`;
}

function contact(copy: Copy['contact'], site: string): string {
  return `<div class="contact">
    <address class="card dark">
      <a href="mailto:g@gobbi.info">${icon('f0e0')} g@gobbi.info</a>
      <a href="${site}">${icon('f0ac')} gobbi.info</a>
      <span>${icon('f041')} ${copy.location}</span>
    </address>
    <form class="card" method="dialog" autocomplete="off">
      <label>${copy.name}<input type="text"></label>
      <label>${copy.subject}<input type="text"></label>
      <label>${copy.email}<input type="email"></label>
      <label>${copy.message}<textarea rows="3"></textarea></label>
      <p>${copy.notice}</p>
      <button class="action" disabled type="button">${icon('f1d8')} ${copy.send}</button>
    </form>
  </div>`;
}

// All text and inline links are reviewed, local fragments from the 2021 site.
export function archivePage(lang: Locale, version: Revision): string {
  const c = translations[lang];
  const query = lang === 'de' ? '?lang=de' : '';
  const links = {
    header: c.header.about, experience: c.header.experience, skills: c.header.skills,
    education: c.header.education, portfolios: c.header.portfolio, achievement: c.header.achievements,
    interest: c.header.interests, contact: c.header.contact,
  };
  const nav = Object.entries(links).map(([id, title]) => `<a href="#${id}">${title}</a>`).join('');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <meta name="git-commit" content="${version.commit}">
  <meta name="git-tag" content="${version.tag ?? ''}">
  <meta name="git-dirty" content="${version.dirty}">
  <title>Guilherme Gobbi — ${c.archive} ${archiveYears}</title>
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/old/old.css">
  <script defer src="/old/old.js"></script>
</head>
<body>
  <div class="splash" aria-hidden="true">${c.introducing}<span>Guilherme Gobbi</span></div>
  <nav>
    <div class="wide">${nav}</div>
    <details class="compact">
      <summary aria-label="${c.menu}">${icon('f0c9')}</summary>
      <div><strong>Guilherme Gobbi</strong>${nav}</div>
    </details>
  </nav>
  <header id="header">
    <h1><a href="/${query}" title="${c.home}">Guilherme Gobbi</a></h1>
    <p>${c.header.status}</p>
  </header>
  <main>
    <div class="card intro">
      <img src="/old/portrait.webp" alt="Guilherme Gobbi" width="170" height="251">
      <div class="social">${social.map(([label, code, url]) =>
        `<a href="${url}" aria-label="${label}" title="${label}">${icon(code)}</a>`).join('')}</div>
      <p>${c.about.intro}</p>
      <div class="actions">
        <a class="action" href="/cv/${query}">${icon('f0f6')} ${c.about.current}</a>
        <a class="action" href="#contact">${icon('f1d8')} ${c.about.contact}</a>
      </div>
    </div>
    <section id="experience">
      <h2>${c.experience.title}</h2>${timeline(jobs, c.experience, lang)}
    </section>
    <section id="skills">
      <h2>${c.skills.title}</h2><div class="columns">${skillCards(c.skills)}</div>
    </section>
    <section id="education">
      <h2>${c.education.title}</h2>${timeline(schools, c.education, lang)}
    </section>
    <section id="portfolios"><h2>${c.portfolio.title}</h2>${portfolio(c.portfolio, lang)}</section>
    <section id="achievement">
      <h2>${c.certificates.title}</h2>
      <div class="columns">${certificates.map(([key, code, from, to]) => `
        <details class="card award">
          <summary><span>${c.certificates[key].title}</span>${icon(code)}
            ${date(from, lang)}${to ? ' – ' + date(to, lang) : ''}${icon('f078')}
          </summary>
          <p>${c.certificates[key].description}</p>
        </details>`).join('')}
      </div>
    </section>
    <section id="interest">
      <h2>${c.interests.title}</h2>
      <div class="card interests">
        <p>${c.interests.description}</p>
        <ul>${c.interests.items.map((item, index) => `<li>${icon(hobbies[index])}${item}</li>`).join('')}</ul>
      </div>
    </section>
    <section id="contact"><h2>${c.contact.title}</h2>${contact(c.contact, '/' + query)}</section>
  </main>
  <footer id="footer" class="dark">
    <div>${archiveLanguages.map(l => `<a href="${archivePath(l)}" lang="${l}" hreflang="${l}"${lang === l ? ' aria-current="page"' : ''}>${c.footer[l]}</a>`).join('')}</div>
    <p>${c.archive} ${archiveYears} · <a href="/${query}">${c.home}</a></p>
  </footer>
  <a class="top" href="#header" aria-label="${c.header.about}">${icon('f062')}</a>
</body>
</html>`;
}
