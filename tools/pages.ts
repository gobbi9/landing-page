import { inventory } from './inventory.ts';
import { rioComplete } from '../src/art/session.ts';

export const languages = ['en', 'de'] as const;
export type Language = typeof languages[number];
export const routes = ['/', '/stack/'] as const;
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
  const t = (english: string, german: string): string => lang === 'de' ? german : english;
  const job = t('Software developer', 'Softwareentwickler');
  const title = t('From Rio to Germany', 'Von Rio nach Deutschland');
  const stack = t('How this site was built', 'So entstand diese Website');
  const intro = t('I’m a software developer. I’ve automated invoice processing, and today I build software for digital therapies.',
    'Ich bin Softwareentwickler. Ich habe die Rechnungserfassung automatisiert und entwickle heute Software für digitale Therapien.');
  const projects = [
    {
      company: 'CSTx', id: 'work', progress: .75,
      heading: t('Entering invoices once', 'Rechnungen nur einmal erfassen'),
      problem: t('The invoice data was already in the ERP system. The Windows applications that needed it still expected someone to type it in.',
        'Die Rechnungsdaten lagen bereits im ERP-System. In den bestehenden Windows-Anwendungen mussten sie trotzdem von Hand eingetragen werden.'),
      work: t('I built an Angular interface and a Spring Boot service that read the ERP data. With WinAppDriver, the software could fill in the existing forms automatically.',
        'Ich entwickelte eine Angular-Oberfläche und einen Spring-Boot-Dienst, der die ERP-Daten auslas. Über WinAppDriver konnte die Software die vorhandenen Formulare automatisch ausfüllen.'),
      result: t('The Windows applications stayed in place. The repeated typing went away.',
        'Die Windows-Anwendungen blieben im Einsatz. Das erneute Abtippen entfiel.'),
    },
    {
      company: 'DUX Healthcare', id: 'dux', progress: .845,
      heading: t('Running digital therapies', 'Digitale Therapien im Betrieb'),
      problem: t('The software behind a digital therapy has to handle health data securely, including when many people use it at once.',
        'Die Software hinter einer digitalen Therapie muss Gesundheitsdaten sicher verarbeiten, auch wenn viele Menschen sie gleichzeitig nutzen.'),
      work: t('I build Kotlin services and React interfaces, run them on Kubernetes in AWS and use load tests to find and improve slow backend operations.',
        'Ich entwickle Kotlin-Dienste und React-Oberflächen, betreibe sie mit Kubernetes auf AWS und nutze Lasttests, um langsame Abläufe im Backend zu finden und zu verbessern.'),
      result: t('I also turn recurring development tasks into reusable instructions for AI coding agents, so I can run the same workflow again on the next change.',
        'Für wiederkehrende Entwicklungsaufgaben schreibe ich außerdem Anleitungen für KI-Agenten. So kann ich denselben Ablauf bei der nächsten Änderung wiederverwenden.'),
    },
  ];
  return { t, job, title, stack, intro, projects };
}

type Copy = ReturnType<typeof copy>;

function portrait({ t }: Copy): string {
  return `<div class="portraits">${(['then', 'now'] as const).map(time => {
    const label = time === 'then' ? t('Then', 'Damals') : t('Now', 'Heute');
    return `<figure class="${time}"><img src="/portraits/${time}.webp" srcset="/portraits/${time}-small.webp 120w, /portraits/${time}.webp 268w" sizes="(max-width: 700px) 54px, 78px" width="268" height="298" alt="${t('Portrait of', 'Porträt von')} ${name}, ${label.toLowerCase()}"><figcaption>${label}</figcaption></figure>`;
  }).join('')}<span class="waterline" aria-hidden="true"></span></div>`;
}

function header(c: Copy, lang: Language, route: Route): string {
  const { t, job } = c;
  const home = route === '/';
  return `<a class="skip" href="#main">${t('Skip to content', 'Zum Inhalt')}</a>
    <header><div class="wrap masthead">
      ${home ? portrait(c) : ''}
      <a class="signature" href="${home ? '#top' : address('/', lang)}">${name}<span>${job}</span></a>
      <nav aria-label="${t('Main', 'Hauptnavigation')}">${home ? `
        <a href="#journey">${t('Journey', 'Werdegang')}</a>
        <a href="#work">${t('Work', 'Projekte')}</a>
        <a href="#contact">${t('Contact', 'Kontakt')}</a>` : `
        <a href="${address('/', lang)}">← Portfolio</a>`}
      </nav>
      <div class="languages" role="group" aria-label="${t('Language', 'Sprache')}">${languages.map(l =>
        `<a lang="${l}" hreflang="${l}" aria-label="${l === 'de' ? 'Deutsch' : 'English'}" href="${route}?lang=${l}"${l === lang ? ' aria-current="page"' : ''}>${l.toUpperCase()}</a>`
      ).join('<span aria-hidden="true">/</span>')}</div>
    </div></header>`;
}

function still(c: Copy, city: 'rio' | 'bavaria', tall = false): string {
  const alt = city === 'rio' ? c.t('Rio’s hillside homes below Christ the Redeemer on Corcovado.', 'Häuser am Hang in Rio unter der Christusstatue auf dem Corcovado.')
    : c.t('The ochre towers of Schloss Hohenschwangau above the garden wall in Bavaria.', 'Die ockerfarbenen Türme von Schloss Hohenschwangau über der Gartenmauer in Bayern.');
  return `<picture>${tall ? `<source media="(max-width: 680px)" srcset="/${city}-tall.webp">` : ''}<img src="/${city}.webp" width="2160" height="1120" alt="${alt}"${tall || city === 'bavaria' ? ' loading="lazy"' : ''}></picture>`;
}

function landscape(c: Copy): string {
  const { t } = c;
  return `<figure class="landscape" hidden>
    <canvas role="img" aria-label="${t('An ink and watercolor painting changes from the hills of Rio de Janeiro to Schloss Hohenschwangau in Bavaria.', 'Ein Aquarell mit Tuschezeichnung verwandelt die Hügel von Rio de Janeiro in Schloss Hohenschwangau in Bayern.')}"></canvas>
    <figcaption class="art-controls">
      <span class="location" data-rio="Rio de Janeiro" data-crossing="${t('Atlantic crossing', 'Über den Atlantik')}" data-bavaria="${t('Hohenschwangau, Bavaria', 'Hohenschwangau, Bayern')}">Rio de Janeiro</span>
      <span class="trace" aria-hidden="true"></span>
      <button type="button" data-play="${t('Play painting', 'Aquarell abspielen')}" data-pause="Pause" data-resume="${t('Resume', 'Fortsetzen')}">${t('Play painting', 'Aquarell abspielen')}</button>
    </figcaption>
  </figure>`;
}

function headline(c: Copy): string {
  return `${c.t('From', 'Von')} <span class="marked">Rio<svg aria-hidden="true" viewBox="0 0 150 16" preserveAspectRatio="none"><path d="M1 13 Q51 -1 145 4 Q102 5 89 8 Q110 5 149 7 L146 9 Q69 7 7 16Z"/><path d="M9 9 Q65 -3 140 3 Q73 0 9 11Z"/></svg></span><br> ${c.t('to Germany', 'nach Deutschland')}`;
}

function portfolio(c: Copy, lang: Language): string {
  const { t, intro } = c;
  return `<main class="portfolio wrap" id="main">
    ${landscape(c)}
    <div class="story">
      <section class="opening" data-paint="${rioComplete}">
        <h1>${headline(c)}</h1>
        <p>${intro}</p>
        <div class="actions"><a class="primary" href="#work">${t('Selected work', 'Meine Projekte')} <span aria-hidden="true">↓</span></a>
        <a href="#contact">${t('Get in touch', 'Kontakt aufnehmen')}</a></div>
      </section>
      <figure class="still">${still(c, 'rio', true)}<figcaption>Rio de Janeiro</figcaption></figure>
      <section id="journey" data-paint=".4">
        <p class="chapter">01 &nbsp; / &nbsp; Rio de Janeiro</p>
        <h2>${t('Where I started', 'Meine Anfänge')}</h2>
        <p>${t('I grew up in a low-income part of Rio de Janeiro. In the same city, I studied computer science at the Universidade Federal do Rio de Janeiro (UFRJ).',
          'Ich bin in einem einkommensschwachen Viertel von Rio de Janeiro aufgewachsen. In derselben Stadt habe ich an der Universidade Federal do Rio de Janeiro (UFRJ) Informatik studiert.')}</p>
        <p>${t('An exchange took me to the Technical University of Munich. It was my first step from studying in Brazil to working in Germany.',
          'Ein Austauschstudium führte mich an die Technische Universität München. Das war mein erster Schritt vom Studium in Brasilien ins Berufsleben in Deutschland.')}</p>
      </section>
      <section id="braunschweig" data-paint=".54">
        <p class="chapter">02 &nbsp; / &nbsp; Braunschweig</p>
        <h2>${t('From testing to running software', 'Vom Testen zum Betrieb')}</h2>
        <p>${t('In Braunschweig, I started out testing software at CodeFrog. I went on to work on the API gateway that connected mobile apps to backend services.',
          'In Braunschweig habe ich bei CodeFrog als Softwaretester angefangen. Später arbeitete ich am API-Gateway, das mobile Apps mit den Diensten im Backend verband.')}</p>
        <p>${t('I automated tests and deployments and monitored the APIs. Testing had taught me to look for what could go wrong. Now I could change the code and follow it into production.',
          'Ich automatisierte Tests und Deployments und überwachte die APIs. Beim Testen hatte ich gelernt, nach möglichen Fehlern zu suchen. Jetzt konnte ich den Code selbst ändern und bis in den Betrieb begleiten.')}</p>
      </section>
      ${c.projects.map(({ company, id, progress, heading, problem, work, result }, i) => `<section id="${id}" data-paint="${progress}">
        <p class="chapter">0${i+3} &nbsp; / &nbsp; ${t('Selected work', 'Projekte')} &nbsp; · &nbsp; ${company}</p>
        <h2>${heading}</h2><p>${problem}</p><p>${work}</p><p>${result}</p>
      </section>`).join('')}
      <figure class="still">${still(c, 'bavaria', true)}<figcaption>${t('Schloss Hohenschwangau, Bavaria', 'Schloss Hohenschwangau, Bayern')}</figcaption></figure>
      <section id="contact" data-paint="1">
        <p class="chapter">05 &nbsp; / &nbsp; ${t('Today', 'Heute')}</p>
        <h2>${t('Get in touch', 'Kontakt aufnehmen')}</h2>
        <p>${t('Is there a manual step in your software that people repeat every day? I’d love to hear how it works.',
          'Gibt es in Ihrer Software einen Arbeitsschritt, den jemand jeden Tag von Hand wiederholt? Schreiben Sie mir, wie er abläuft.')}</p>
        <a class="email" href="mailto:${email}">${email}</a>
        <div class="profiles">${Object.entries(profiles).map(([label, url]) => `<a href="${url}">${label} <span aria-hidden="true">↗</span></a>`).join('')}</div>
        <p class="note">${t('The watercolor is another example of my work. TypeScript describes each stroke, and WebGL paints it as you scroll.', 'Auch dieses Aquarell ist eine Arbeitsprobe. TypeScript beschreibt die Pinselstriche, WebGL malt sie beim Scrollen.')} <a href="${address('/stack/', lang)}">${c.stack}</a></p>
      </section>
    </div>
  </main>`;
}

function technology(c: Copy, lang: Language): string {
  const { t, stack } = c;
  return `<main class="making wrap" id="main">
    <h1>${stack}</h1>
    <p>${t('Look at the sunlit roofs in Rio and the wall below the castle. They share one line. I paired the corners, then moved the points between them as you scroll. The blue wash covers what can’t be reused.',
      'Die sonnigen Dächer in Rio und die Mauer unter dem Schloss teilen sich eine Linie. Ich habe die Ecken einander zugeordnet. Beim Scrollen bewegen sich die Punkte dazwischen. Eine blaue Lasur bedeckt, was sich nicht übernehmen lässt.')}</p>
    <div class="comparison">${(['rio', 'bavaria'] as const).map((city, index) => `<figure>${still(c, city)}<figcaption>${index ? t('The same line as a battlement', 'Dieselbe Linie als Zinnen') : t('The stepped roofs in Rio', 'Die gestaffelten Dächer in Rio')}</figcaption></figure>`).join('')}</div>
    ${inventory.map(group => `<section><h2>${group[lang]}</h2><div>
      <dl>${group.tools.map(([label, url, en, de]) => `<div><dt><a href="${url}">${label} <span aria-hidden="true">↗</span></a></dt><dd>${t(en, de)}</dd></div>`).join('')}</dl></div></section>`).join('')}
    <a class="primary" href="${address('/', lang)}">← ${t('Back to the portfolio', 'Zurück zum Portfolio')}</a>
  </main>`;
}

export function page(route: Route, lang: Language): string {
  const c = copy(lang), home = route === '/';
  const metadata = { '@context': 'https://schema.org', '@type': 'Person', name, jobTitle: c.job, email,
    url: origin + address('/', lang), sameAs: Object.values(profiles), description: c.intro };
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${home ? `${name} · ${c.job} · ${c.title}` : `${c.stack} · ${name}`}</title>
  <meta name="description" content="${home ? `${name}. ${c.intro}` : c.t('How the ink and watercolor portfolio works, from brush geometry to the bilingual static build.', 'Wie das Aquarell-Portfolio funktioniert, von der Pinselgeometrie bis zur zweisprachigen statischen Website.')}">
  <link rel="canonical" href="${origin}${address(route, lang)}">
  ${[...languages, 'x-default'].map(l => `<link rel="alternate" hreflang="${l}" href="${origin}${address(route, l === 'de' ? 'de' : 'en')}">`).join('\n  ')}
  <link rel="stylesheet" href="/site.css">
  <script type="application/ld+json">${JSON.stringify(metadata)}</script>
  <script defer src="/language.js"></script>${home ? '\n  <script defer src="/journey.js"></script>' : ''}
</head>
<body id="top">
  ${header(c, lang, route)}
  ${home ? portfolio(c, lang) : technology(c, lang)}
  <footer class="wrap"><a href="${address(home ? '/stack/' : '/', lang)}">${home ? c.stack : c.t('Back to the portfolio', 'Zurück zum Portfolio')}</a>
    <span>${model}</span></footer>
</body>
</html>`;
}

export function discovery(): Record<string, string> {
  const links = routes.flatMap(route => languages.map(lang => ({ route, lang, url: origin + address(route, lang) })));
  return {
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${links.map(({url}) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
    'llms.txt': `# ${name}\n\n> ${copy('en').intro}\n\n${copy('en').projects.map(p => `- ${p.company}: ${p.work}`).join('\n')}\n\n## Pages\n\n${links.map(({route, lang, url}) => `- [${route === '/' ? copy(lang).title : copy(lang).stack} (${lang})](${url})`).join('\n')}\n`,
  };
}
