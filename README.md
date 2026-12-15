# From Rio to Germany · Von Rio nach Deutschland

Guilherme Gobbi’s bilingual portfolio, public CV and technology notes. Three original WebGL 2 watercolors follow the journey from Rio to Braunschweig and Karlsruhe. Select **Play journey** to watch the 38-second sequence from blank paper. Scrolling interrupts playback. The portraits follow the cities, from the younger Rio photo through the 2017 CV portrait in Braunschweig to the current Karlsruhe headshot. With reduced motion, unavailable WebGL or disabled scripts, all three places and portraits appear as stills. The site follows the system color scheme and remembers a manual override locally.

## Rebuild and review

Use Git, Node.js 26 and npm. Inspect `mise.toml` before trusting and installing its pinned tools. Git is required to stamp the exact revision in `/version.json` and all HTML pages. The build runs the renderer in Playwright's Chromium headless shell to export each watercolor in landscape and portrait. Only the initial install needs network access.

```nu
mise exec -- npm ci
mise exec -- npx playwright install chromium --only-shell
mise exec -- npm run build
mise exec -- npm test
mise exec -- npm run preview
```

`npm run preview` builds and serves `dist/` on a loopback port, prints the address and opens the default browser on macOS. Use Ctrl-C to stop. Use this preview instead of opening `dist/index.html` directly: `/`, `/cv/` and `/stack/` select the German documents only when the first `lang` parameter is exactly `de`. The URL stays unchanged.

`npm test` checks the last site build for unexpected files and private contact information, then exercises playback, portrait reversal, keyboard access, deep links, language switching, metadata and fallbacks at phone, tablet and desktop sizes. Screenshots go to `proof-frames/`.

- `tools/pages.ts` contains the approved copy, public facts, language links and discovery files.
- `tools/career.ts` contains only allowlisted professional, educational and language details. The CV is HTML, not a copy or download of the private CV.
- `tools/inventory.ts` describes the shared tool list. Planned delivery services are labeled separately until verified.
- `src/portraits/` contains only cropped WebP derivatives. The private CV and original photos are not needed to build.

## Archived CV

Type `old` on any current page to visit the 2017–2021 CV archive. The shortcut ignores text fields and modifier shortcuts. Direct links work without JavaScript at `/old/` (English), `/old/de/` (German) and `/old/pt/` (Portuguese). The archive stays out of the navigation and sitemap and requests no indexing.

`tools/old.ts` renders three static documents from the reviewed translations in `tools/old/`. The original site used the Decent Material CV design by Mohammad Asif at Ravelweb. The port loads its own styles, script, WebP images, Roboto and Font Awesome only under `/old/`. Font credits and license texts are in [src/old/fonts.txt](src/old/fonts.txt).

The current HTML CV replaces the old PDF download. Certificate descriptions are text only. Keep all private documents out of the repository and public build. The contact form is a display copy with sending disabled. The archive has no server, map, CAPTCHA or third-party embeds.

## Public source and reuse

Keep local planning documents and history backups in `.private/`. This directory is ignored by Git and excluded from the website build. Share only the reviewed Git history, not a copy of the working directory or its `.git` folder.

The localized footer links to [the public source](https://github.com/gobbi9/landing-page) by default. Set `PUBLIC_SOURCE_URL` at build time to override it with another public GitHub repository URL, or set it to an empty string to hide it for a private preview. The profile link is independent of the repository link.

No blanket license is granted for the original code, illustrations, text or portraits. The reference photographs have separate licenses below. A public repository is not permission to reuse the author’s identity or portraits.

## Local deployment checks

See [INFRASTRUCTURE.md](INFRASTRUCTURE.md) for the separate Terraform and Wrangler workflows, the local dry run, authorization boundaries and release verification. `mise exec -- npm run test:release` exercises the guardrails with test doubles only.

## Standalone art proof

On macOS, `mise exec -- npm run proof` builds and opens `proof-frames/proof/index.html` without modifying `dist/`. Scroll in either direction or use the slider and arrow keys, Home and End.

`mise exec -- npm run test:proof` rebuilds the proof. It captures 18 stops at 390 × 844, 768 × 1024 and 1440 × 900 CSS pixels in `proof-frames/`. Compare the sketch (14%), first warm marks (16%), finished Rio (37%), Burgplatz (47%), Brunswick Lion (65%), garden (77%) and Karlsruhe Palace (100%). A pixel test checks that the background remains dry while each landmark is painted. It checks pixel equality on reversal and midpoint reload, exercises play/pause, touch, wheel and keyboard input, and checks the stills after context loss and with missing capabilities. Frame intervals are local headless measurements, not physical device benchmarks.

## Drawing

- `src/art/rio.ts` places the Rio landmarks. `brush.ts` and `air.ts` provide seeded pen strokes, pigment shapes, clouds and foliage.
- `src/art/session.ts` choreographs the sketch, color trials, overpainting and final accents. `src/art/strokes.ts` turns each path into a variable-width ribbon timed by distance along the stroke.
- `src/art/terraces.ts` draws the Rio foreground terraces. `src/art/braunschweig.ts` and `src/art/karlsruhe.ts` define separate background, sketch and subject geometry for the German scenes.
- `src/painting.ts` caches dry strokes and replays the wet ones at the current progress. `src/shaders.ts` shades the washes at reduced resolution and composites the timed ink layers at display scale. No photographic data enters WebGL.

## Photographs

Reference images in `src/places/` are served locally on the technology page only. Their licenses are independent of the software. All three were converted to WebP and stripped of metadata. The German images were also cropped and resized.

- `rio.webp`: [Favela com Cristo ao fundo](https://www.flickr.com/photos/41919410@N07/9125835499/) by caoscarioca, via [TourbyTransit](https://www.tourbytransit.com/rio-de-janeiro/things-to-do/Favelas), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The full photograph appears on the technology page; the watercolor is drawn separately.
- `braunschweig.webp`: [Braunschweiger Löwe](https://commons.wikimedia.org/wiki/File:Braunschweiger_L%C3%B6we_-_Braunschweig,_Germany_-_DSC04542.JPG) by Daderot, [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- `karlsruhe.webp`: [Karlsruher Schloss, Frontansicht](https://commons.wikimedia.org/wiki/File:Karlsruher_Schloss,_Frontansicht.jpg) by Nixus Minimax. Original and adaptation licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
