type Tool = [name: string, url: string, english: string, german: string];
export type Inventory = { en: string; de: string; tools: Tool[] };

export const inventory: Inventory[] = [
  {
    en: 'In the browser', de: 'Im Browser', tools: [
      ['HTML', 'https://html.spec.whatwg.org/', 'The story, navigation and still images work without scripts.', 'Text, Navigation und Standbilder funktionieren ohne Skripte.'],
      ['CSS', 'https://developer.mozilla.org/docs/Web/CSS', 'Keeps the paper, text and portrait in their own spaces on different screens.', 'Ordnet Papier, Text und Porträt passend zur Bildschirmgröße an.'],
      ['TypeScript', 'https://www.typescriptlang.org/docs/', 'Defines the landmarks, brush paths and color palette.', 'Beschreibt die Motive, Pinselstriche und Farbpalette.'],
      ['JavaScript', 'https://developer.mozilla.org/docs/Web/JavaScript', 'Connects scroll position to the drawing and the portrait reveal.', 'Verknüpft die Scrollposition mit der Zeichnung und dem Porträtwechsel.'],
      ['Canvas 2D', 'https://developer.mozilla.org/docs/Web/API/Canvas_API', 'Draws separate layers for pigments, underpainting and outlines.', 'Zeichnet Pigmente, Untermalung und Konturen auf getrennte Ebenen.'],
      ['WebGL 2', 'https://registry.khronos.org/webgl/specs/latest/2.0/', 'Replays the strokes in either direction and caches dry paint.', 'Spielt die Pinselstriche in beide Richtungen ab und speichert getrocknete Farbe zwischen.'],
      ['GLSL', 'https://www.khronos.org/opengles/', 'Short graphics programs model paper grain, wet edges and the pressure of the pen.', 'Kleine Grafikprogramme simulieren Papierkörnung, feuchte Farbränder und den Druck der Feder.'],
    ],
  },
  {
    en: 'Making and testing', de: 'Entwicklung und Tests', tools: [
      ['Zed', 'https://zed.dev/docs/', 'The editor for the code and drawing instructions.', 'Der Editor für den Code und die Zeichenanweisungen.'],
      ['GPT-6.3 Astra', 'https://developers.openai.com/api/docs/models', 'Helped plan the site, write code and copy, and review rendered frames. No image model generates the painting.', 'Hat bei Planung, Code, Texten und der Prüfung der Einzelbilder geholfen. Das Aquarell entsteht ohne Bildgenerator.'],
      ['Impeccable', 'https://impeccable.style/docs', 'Its layout, typography and critique guides informed the design review.', 'Die Leitfäden zu Layout, Typografie und Designkritik halfen bei der Gestaltung.'],
      ['Git', 'https://git-scm.com/doc', 'Records each revision of the drawing and the site.', 'Hält die Änderungen an Zeichnung und Website fest.'],
      ['mise', 'https://mise.jdx.dev/', 'Selects the local runtime for the build and tests.', 'Wählt die lokale Laufzeit für Build und Tests.'],
      ['Node.js', 'https://nodejs.org/api/', 'Builds both languages and serves the local preview.', 'Erzeugt beide Sprachversionen und liefert die lokale Vorschau aus.'],
      ['npm', 'https://docs.npmjs.com/', 'Installs locked dependencies and runs the build scripts.', 'Installiert festgeschriebene Paketversionen und startet die Build-Skripte.'],
      ['esbuild', 'https://esbuild.github.io/', 'Bundles TypeScript into small browser scripts.', 'Bündelt TypeScript zu kompakten Browser-Skripten.'],
      ['Playwright', 'https://playwright.dev/docs/intro', 'Checks scroll reversal, keyboard controls, languages and static fallbacks.', 'Testet Rückwärtsscrollen, Tastatursteuerung, Sprachen und statische Alternativen.'],
      ['Chromium', 'https://www.chromium.org/developers/', 'Renders the stills from the same code as the live painting.', 'Erzeugt die Standbilder aus demselben Code wie das animierte Aquarell.'],
      ['ImageMagick', 'https://imagemagick.org/command-line-tools/', 'Crops the photographs locally and removes their metadata.', 'Schneidet die Fotos lokal zu und entfernt ihre Metadaten.'],
      ['FFmpeg', 'https://ffmpeg.org/documentation.html', 'Encoded a video of the painting for review.', 'Hat die Animation zur Prüfung als Video exportiert.'],
      ['Nushell', 'https://www.nushell.sh/book/', 'Runs local checks and image preparation commands.', 'Führt lokale Prüfungen und Befehle zur Bildvorbereitung aus.'],
    ],
  },
  {
    en: 'Planned delivery', de: 'Geplante Veröffentlichung', tools: [
      ['Cloudflare Workers Static Assets', 'https://developers.cloudflare.com/workers/static-assets/', 'Will serve the prebuilt files. The painting runs on the visitor’s device.', 'Soll die fertigen Dateien ausliefern. Das Aquarell entsteht auf dem Gerät der Besucher.'],
      ['Cloudflare DNS', 'https://developers.cloudflare.com/dns/', 'Connects domain names to services.', 'Verbindet Domainnamen mit Diensten.'],
      ['Custom Domains', 'https://developers.cloudflare.com/workers/configuration/routing/custom-domains/', 'Will connect both hostnames to one site with managed HTTPS certificates.', 'Sollen beide Hostnamen mit einer Website samt automatisch verwalteten HTTPS-Zertifikaten verbinden.'],
      ['URL Rewrite Rules', 'https://developers.cloudflare.com/rules/transform/url-rewrite/', 'Will select the German files for ?lang=de without changing the public address.', 'Sollen bei ?lang=de die deutschen Dateien auswählen, ohne die sichtbare Adresse zu ändern.'],
      ['Terraform', 'https://developer.hashicorp.com/terraform/docs', 'Will manage infrastructure separately from page updates.', 'Soll die Infrastruktur getrennt von Seiteninhalten verwalten.'],
      ['Cloudflare provider', 'https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs', 'Translates the infrastructure configuration into Cloudflare resources.', 'Übersetzt die Infrastrukturkonfiguration in Cloudflare-Ressourcen.'],
      ['Wrangler', 'https://developers.cloudflare.com/workers/wrangler/', 'Will publish only the checked static build.', 'Soll ausschließlich den geprüften statischen Build veröffentlichen.'],
      ['1Password CLI', 'https://developer.1password.com/docs/cli/', 'Provides temporary authorization without putting secrets in the site.', 'Ermöglicht zeitlich begrenzten Zugriff, ohne Zugangsdaten in die Website einzubetten.'],
    ],
  },
];
