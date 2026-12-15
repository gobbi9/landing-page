import { inventory } from './inventory.ts';
import type { Revision } from './revision.ts';
import { career, education, type Translate } from './career.ts';
import { rioComplete } from '../src/art/session.ts';

export const languages = ['en', 'de'] as const;
export type Language = typeof languages[number];
export const routes = ['/', '/cv/', '/stack/'] as const;
export type Route = typeof routes[number];
const origin = 'https://gobbi.info';
const name = 'Guilherme Gobbi';
const email = 'g@gobbi.info';
const profiles = { GitHub: 'https://github.com/gobbi9', LinkedIn: 'https://www.linkedin.com/in/gobbi9' };
const model = 'GPT-6.3 Astra';


export function address(route: Route, lang: Language): string {
  return route + (lang === 'de' ? '?lang=de' : '');
}

function copy(lang: Language) {
  const t: Translate = (english, german) => lang === 'de' ? german : english;
  const job = t('Software developer', 'Softwareentwickler');
  const title = t('Full-stack & cloud engineering', 'Fullstack & Cloud-Betrieb');
  const stack = t('How this site was built', 'So entstand diese Website');
  const cv = t('CV', 'Lebenslauf');

  const intro = t('I started programming at 13. Since 2014, I’ve built software for government, logistics and healthcare.',
    'Mit 13 begann ich zu programmieren. Seit 2014 entwickle ich Software für Verwaltung, Logistik und Gesundheit.');
  const today = t('At DUX Healthcare I build React frontends and Kotlin services for digital therapies and run them on AWS.',
    'Bei DUX Healthcare entwickle ich React-Frontends und Kotlin-Dienste für digitale Therapien und betreibe sie auf AWS.');
  const projects = [
    {
      company: 'JITpay', id: 'work', progress: .64, city: 'Braunschweig', dates: '2021–2023',
      heading: t('Fuel cards, from transaction to invoice', 'Von der Tankkarte zur Rechnung'),
      problem: t('A fuel purchase starts with a card and ends on an invoice. In between, the billing system needs transaction data from external providers.',
        'Ein Tankvorgang beginnt mit der Karte und landet auf einer Rechnung. Dazwischen braucht das Abrechnungssystem Transaktionsdaten von externen Anbietern.'),
      work: t('At JITpay I worked on the Angular interface and three Kotlin services that managed fuel cards and billing. I migrated the card and transaction service from Java to Kotlin and connected providers through REST APIs.',
        'Bei JITpay arbeitete ich am Angular-Frontend und an drei Kotlin-Diensten für die Verwaltung und Abrechnung von Tankkarten. Den Dienst für Karten und Transaktionen migrierte ich von Java zu Kotlin und band Anbieter über REST-APIs an.'),
      result: t('I also wrote unit and integration tests and maintained the pipelines that deployed those services to Kubernetes on AWS.',
        'Außerdem schrieb ich Unit- und Integrationstests und pflegte die Pipelines, die diese Dienste auf Kubernetes in AWS auslieferten.'),
    },
    {
      company: 'DUX Healthcare', id: 'dux', progress: .945, city: 'Karlsruhe', dates: t('2026–present', 'seit 2026'),
      heading: t('Running digital therapies', 'Digitale Therapien im Betrieb'),
      problem: t('For a digital therapy, how the software handles health data matters as much as what patients see on screen.',
        'Bei einer digitalen Therapie zählt neben der Bedienung auch, wie die Software mit Gesundheitsdaten umgeht.'),
      work: t('I build Kotlin backend services and React interfaces, operate the AWS infrastructure with Kubernetes and use load tests to find and improve slow backend operations.',
        'Ich entwickle Kotlin-Dienste und React-Oberflächen, betreibe die AWS-Infrastruktur mit Kubernetes und nutze Lasttests, um langsame Abläufe im Backend zu finden und zu verbessern.'),
      result: t('I also turn recurring development tasks into reusable instructions for AI coding agents, so I can run the same workflow again on the next change.',
        'Für wiederkehrende Entwicklungsaufgaben schreibe ich außerdem Anleitungen für KI-Agenten. So kann ich denselben Ablauf bei der nächsten Änderung wiederverwenden.'),
    },
  ];
  return { t, job, title, stack, cv, intro, today, projects, roles: career(t) };
}

type Copy = ReturnType<typeof copy>;

function portrait({ t }: Copy, currentOnly: boolean): string {
  const portraits = [['then', t('Then', 'Damals')], ['braunschweig', '2017'], ['now', t('Now', 'Heute')]];
  return `<div class="portraits">${(currentOnly ? portraits.slice(-1) : portraits).map(([time, label]) => {
    return `<figure class="${time}"><img src="/portraits/${time}.webp" srcset="/portraits/${time}-small.webp 120w, /portraits/${time}.webp 268w" sizes="(max-width: 700px) 54px, 78px" width="268" height="298" alt="${t('Portrait of', 'Porträt von')} ${name}, ${label.toLowerCase()}">${currentOnly ? '' : `<figcaption>${label}</figcaption>`}</figure>`;
  }).join('')}<span class="waterline" aria-hidden="true"></span></div>`;
}

function header(c: Copy, lang: Language, route: Route): string {
  const { t, job, cv } = c;
  const home = route === '/';
  const dark = t('Dark mode', 'Dunkelmodus');
  return `<a class="skip" href="#main">${t('Skip to content', 'Zum Inhalt')}</a>
    <header><div class="wrap masthead">
      ${route === '/stack/' ? '' : portrait(c, !home)}
      <a class="signature" href="${home ? '#top' : address('/', lang)}">${name}<span>${job}</span></a>
      <nav aria-label="${t('Main', 'Hauptnavigation')}">${home ? `
        <a href="#experience">${t('Experience', 'Erfahrung')}</a>
        <a href="#work">${t('Work', 'Projekte')}</a>` : `<a href="${address('/', lang)}">← Portfolio</a>`}
        <a href="${address('/cv/', lang)}"${route === '/cv/' ? ' aria-current="page"' : ''}>${cv}</a>
        <a href="${home ? '' : address('/', lang)}#contact">${t('Contact', 'Kontakt')}</a>
      </nav>
      <div class="languages" role="group" aria-label="${t('Language', 'Sprache')}">${languages.map(l =>
        `<a lang="${l}" hreflang="${l}" aria-label="${l === 'de' ? 'Deutsch' : 'English'}" href="${route}?lang=${l}"${l === lang ? ' aria-current="page"' : ''}>${l.toUpperCase()}</a>`
      ).join('<span aria-hidden="true">/</span>')}</div>
      <button type="button" id="theme" hidden aria-label="${dark}" title="${dark}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g></svg></button>
    </div></header>`;
}

const cities = ['rio', 'braunschweig', 'karlsruhe'] as const;
type City = typeof cities[number];

function still({ t }: Copy, city: City, watercolor = false): string {
  const alt = {
    rio: t('Rio’s hillside homes below Christ the Redeemer on Corcovado.', 'Häuser am Hang in Rio unter der Christusstatue auf dem Corcovado.'),
    braunschweig: t('The bronze Brunswick Lion against half-timbered houses on Burgplatz.', 'Der Braunschweiger Löwe vor Fachwerkhäusern am Burgplatz.'),
    karlsruhe: t('The central tower and yellow facade of Karlsruhe Palace.', 'Mittelturm und gelbe Fassade des Karlsruher Schlosses.'),
  };
  const titles = { rio: 'Rio de Janeiro', braunschweig: 'Braunschweig', karlsruhe: 'Karlsruhe' };
  const sizes = { rio: [640, 778], braunschweig: [1700, 1341], karlsruhe: [2048, 793] };
  const [width, height] = watercolor ? [2160, 1120] : sizes[city];
  const src = watercolor ? `/${city}.webp` : `/places/${city}.webp`;
  return `<figure class="still"><picture>${watercolor ? `<source media="(max-width: 680px)" srcset="/${city}-tall.webp">` : ''}<img data-place="${city}" src="${src}" width="${width}" height="${height}" alt="${alt[city]}"${watercolor ? ' loading="lazy"' : ''}></picture><figcaption>${titles[city]}</figcaption></figure>`;
}

function landscape({t}: Copy): string {
  return `<figure class="landscape" hidden>
    <canvas role="img" aria-label="${t('Three watercolors of Rio, the Brunswick Lion and Karlsruhe Palace, painted as you scroll.', 'Beim Scrollen entstehen drei Aquarelle: Rio, der Braunschweiger Löwe und das Karlsruher Schloss.')}"></canvas>
    <figcaption class="art-controls">
      <span class="location" data-crossing="${t('Atlantic crossing', 'Über den Atlantik')}">Rio de Janeiro</span>
      <span class="trace" aria-hidden="true"></span>
      <button type="button" data-play="${t('Play journey', 'Reise abspielen')}" data-pause="Pause" data-resume="${t('Resume', 'Fortsetzen')}">${t('Play journey', 'Reise abspielen')}</button>
    </figcaption>
  </figure>`;
}

function contacts(): string {
  return `<a class="email" href="mailto:${email}">${email}</a>
    <div class="profiles">${Object.entries(profiles).map(([label, url]) => `<a href="${url}">${label} <span aria-hidden="true">↗</span></a>`).join('')}</div>`;
}

function portfolio(c: Copy, lang: Language): string {
  const { t, intro, today } = c;
  const cv = address('/cv/', lang);
  const full = t('Full CV', 'Lebenslauf');
  return `<main class="portfolio wrap" id="main">
    ${landscape(c)}
    <div class="story">
      <section class="opening" data-paint="${rioComplete}">
        <p class="chapter">${t('Brazil & Germany', 'Brasilien & Deutschland')} <span>2014–${t('present','heute')}</span></p>
        <h1>${c.title.replace(' & ', ' <span>&amp;</span><br> ')}</h1>
        <p>${intro}</p><p>${today}</p>
        <div class="actions"><a class="primary" href="${cv}">${full} <span aria-hidden="true">→</span></a><a href="#work">${t('Projects', 'Projekte')} ↓</a><a href="#contact">${t('Contact', 'Kontakt')}</a></div>
      </section>
      ${still(c, 'rio', true)}
      <section id="experience" data-paint=".399">
        <h2>${t('Experience', 'Berufserfahrung')}</h2>
        <ol class="timeline">${c.roles.map(role => `<li><span>${role.years}</span><strong>${role.company}</strong><span>${role.city.split(' · ')[0]}</span></li>`).join('')}</ol>
        <a href="${cv}">${t('Roles, projects and education', 'Aufgaben, Projekte und Ausbildung')} →</a>
      </section>
      <section id="journey" data-paint=".485">
        <p class="chapter">Rio de Janeiro → ${t('Munich', 'München')} → Braunschweig</p>
        <h2>${t('From Rio to Germany', 'Von Rio nach Deutschland')}</h2>
        <p>${t('I grew up in a low-income part of Rio de Janeiro. At school, programming meant writing Pascal and learning how data structures worked. By the time I started computer science at the Universidade Federal do Rio de Janeiro (UFRJ), I could already code.', 'Ich bin in einem einkommensschwachen Viertel von Rio de Janeiro aufgewachsen. Schon in der Schule lernte ich Pascal und Datenstrukturen kennen. Als ich mein Informatikstudium an der Universidade Federal do Rio de Janeiro (UFRJ) begann, konnte ich bereits programmieren.')}</p>
        <p>${t('I spent several years of university doing internships. The first was at CAPGov in Rio. During my exchange at the Technical University of Munich I joined SoftDeCC, my first experience working abroad.', 'Während des Studiums habe ich mehrere Jahre in Praktika gearbeitet. Mein erstes war bei CAPGov in Rio. Während meines Austauschs an der Technischen Universität München kam ich zu SoftDeCC und arbeitete zum ersten Mal im Ausland.')}</p>
        <p>${t('At CodeFrog in Braunschweig, I went from testing software to developing the API gateway for mobile apps, automating deployments and monitoring services in production.', 'Bei CodeFrog in Braunschweig führte mein Weg vom Softwaretest zur Entwicklung eines API-Gateways für mobile Apps. Ich automatisierte Deployments und überwachte die Dienste im Betrieb.')}</p>
      </section>
      ${c.projects.map(({company, city, dates, id, progress, heading, problem, work, result}, i) => `${still(c, cities[i+1], true)}<section id="${id}" data-paint="${progress}">
        <p class="chapter">${company} · ${city} <span>${dates}</span></p>
        <h2>${heading}</h2><p>${problem}</p><p>${work}</p><p>${result}</p>
      </section>`).join('')}
      <section id="contact" data-paint="1">
        <h2>${t('Get in touch', 'Kontakt')}</h2>
        <p>${t('For roles or project enquiries, email me directly.', 'Für Stellenangebote oder Projektanfragen erreichen Sie mich per E-Mail.')}</p>
        ${contacts()}
        <p class="note">${t('I built this page with TypeScript and WebGL. Each brushstroke follows your scroll position.', 'Diese Seite habe ich mit TypeScript und WebGL gebaut. Die Pinselstriche folgen der Scrollposition.')} <a href="${address('/stack/', lang)}">${c.stack}</a></p>
      </section>
    </div>
  </main>`;
}

function resume(c: Copy, lang: Language): string {
  const {t} = c;
  return `<main class="resume wrap" id="main">
    <a class="back" href="${address('/', lang)}">← Portfolio</a>
    <div class="cv-intro"><div><h1>${c.cv}</h1><p>${c.intro} ${c.today}</p></div><div>${contacts()}</div></div>
    <section><h2>${t('Experience', 'Berufserfahrung')}</h2>
    ${c.roles.map(role => `<article><div><strong>${role.dates}</strong><br>${role.city}</div><div><h3>${role.company}</h3><h4>${role.title}</h4><p>${role.work}</p><p class="skills">${role.tools}</p></div></article>`).join('')}
    </section>
    <section><h2>${t('Education', 'Ausbildung')}</h2>${education(t)}</section>
    <section><h2>${t('Languages', 'Sprachen')}</h2><p>${t('Portuguese is my native language. I speak and write German and English fluently.', 'Portugiesisch ist meine Muttersprache. Deutsch und Englisch spreche und schreibe ich fließend.')}</p></section>
    <a class="primary" href="${address('/', lang)}#contact">${t('Get in touch', 'Kontakt aufnehmen')} →</a>
  </main>`;
}

function technology(c: Copy, lang: Language): string {
  const { t, stack } = c;
  return `<main class="making wrap" id="main">
    <a class="back" href="${address('/', lang)}">← Portfolio</a>
    <h1>${stack}</h1>
    <p>${t('Rio starts with pen strokes on blank paper. Each stroke has a path, a width and a time. In Braunschweig the timbered houses dry before the bronze lion takes shape. In Karlsruhe the garden comes before the palace. The photos below are visual references, not textures. All three drawings are made in code.', 'Rio beginnt mit Federstrichen auf leerem Papier. Jeder Strich hat einen Verlauf, eine Breite und einen Zeitpunkt. In Braunschweig trocknen die Fachwerkhäuser, bevor der Löwe Gestalt annimmt. In Karlsruhe entsteht zuerst der Garten, dann das Schloss. Die Fotos unten dienen als Vorlagen, nicht als Texturen. Alle drei Zeichnungen entstehen im Code.')}</p>
    <div class="comparison">${cities.map(city => still(c, city)).join('')}</div>
    <div class="credits" id="photos"><h2>${t('Photographs', 'Fotos')}</h2>
      <p><a href="https://www.flickr.com/photos/41919410@N07/9125835499/">Favela com Cristo ao fundo</a> · caoscarioca, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> · <a href="https://www.tourbytransit.com/rio-de-janeiro/things-to-do/Favelas">TourbyTransit</a>.<br>
      <a href="https://commons.wikimedia.org/wiki/File:Braunschweiger_L%C3%B6we_-_Braunschweig,_Germany_-_DSC04542.JPG">Braunschweiger Löwe</a> · Daderot, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>.<br>
      <a href="https://commons.wikimedia.org/wiki/File:Karlsruher_Schloss,_Frontansicht.jpg">Karlsruher Schloss, Frontansicht</a> · Nixus Minimax, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.<br>${t('All three images were converted to WebP. The German photographs were cropped and resized. The Karlsruhe adaptation is also licensed under CC BY-SA 4.0.', 'Alle drei Fotos wurden in WebP konvertiert. Die beiden Aufnahmen aus Deutschland wurden zugeschnitten und verkleinert. Die Bearbeitung des Karlsruhe-Fotos steht ebenfalls unter CC BY-SA 4.0.')}</p>
    </div>
    ${inventory.map(group => `<section><h2>${group[lang]}</h2><div>
      <dl>${group.tools.map(([label, url, en, de]) => `<div><dt><a href="${url}">${label} <span aria-hidden="true">↗</span></a></dt><dd>${t(en, de)}</dd></div>`).join('')}</dl></div></section>`).join('')}
    <a class="primary" href="${address('/', lang)}">← ${t('Back to the portfolio', 'Zurück zum Portfolio')}</a>
  </main>`;
}

function heading(c: Copy, route: Route): string {
  return route === '/' ? c.title : route === '/cv/' ? c.cv : c.stack;
}

export function page(route: Route, lang: Language, version: Revision, repository = 'https://github.com/gobbi9/landing-page'): string {
  if (repository && !/^https:\/\/github\.com\/[a-zA-Z0-9-]+\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(repository)) {
    throw new Error('Expected an HTTPS GitHub repository URL without credentials, query strings or fragments');
  }
  const c = copy(lang), home = route === '/';
  const metadata = { '@context': 'https://schema.org', '@type': 'Person', name, jobTitle: c.job, email,
    url: origin + address('/', lang), sameAs: Object.values(profiles), description: c.intro };
  const description = home ? c.intro : route === '/cv/' ? c.t('Experience, technical projects, education and languages.', 'Berufserfahrung, technische Projekte, Ausbildung und Sprachen.') : c.t('How the illustrated portfolio works, from brush geometry to the bilingual static build.', 'Wie das illustrierte Portfolio funktioniert, von der Pinselgeometrie bis zur zweisprachigen statischen Website.');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="git-commit" content="${version.commit}">
  <meta name="git-tag" content="${version.tag ?? ''}">
  <meta name="git-dirty" content="${version.dirty}">
  <title>${name} · ${heading(c, route)}</title>
  <meta name="description" content="${name}. ${description}">
  <link rel="canonical" href="${origin}${address(route, lang)}">
  ${[...languages, 'x-default'].map(l => `<link rel="alternate" hreflang="${l}" href="${origin}${address(route, l === 'de' ? 'de' : 'en')}">`).join('\n  ')}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script src="/theme.js"${home ? ' data-journey' : ''}></script>
  <link rel="stylesheet" href="/site.css">
  <script type="application/ld+json">${JSON.stringify(metadata)}</script>
  <script defer src="/language.js"></script>${home ? '\n  <script defer src="/journey.js"></script>' : ''}
</head>
<body id="top">
  ${header(c, lang, route)}
  ${home ? portfolio(c, lang) : route === '/cv/' ? resume(c,lang) : technology(c, lang)}
  <footer class="wrap"><a href="${address(route === '/stack/' ? '/' : '/stack/', lang)}">${route === '/stack/' ? c.t('Back to the portfolio', 'Zurück zum Portfolio') : c.stack}</a>
    ${home ? `<a href="${address('/stack/', lang)}#photos">${c.t('Photo credits', 'Bildnachweise')}</a>` : ''}
    ${repository ? `<a class="source" href="${repository}">${c.t('Source on GitHub', 'Quellcode auf GitHub')} ↗</a>` : ''}
    <span>${model}</span></footer>
</body>
</html>`;
}

export function discovery(): Record<string, string> {
  const links = routes.flatMap(route => languages.map(lang => ({ route, lang, url: origin + address(route, lang) })));
  return {
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${links.map(({url}) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
    'llms.txt': `# ${name}\n\n> ${copy('en').intro} ${copy('en').today}\n\n${copy('en').projects.map(p => `- ${p.company}: ${p.work}`).join('\n')}\n\n## Pages\n\n${links.map(({route, lang, url}) => `- [${heading(copy(lang),route)} (${lang})](${url})`).join('\n')}\n`,
  };
}
