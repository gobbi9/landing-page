# From Rio to Germany · Von Rio nach Deutschland

A bilingual static portfolio with a scroll-driven WebGL 2 watercolor. The cover shows Rio. Follow the story to repaint the landscape, or select **Play painting** to watch the complete 38-second sequence from blank paper. Scrolling interrupts playback. With reduced motion, unavailable WebGL or disabled scripts, the two paintings and portraits are separate stills.

## Rebuild and review

Use Node.js 26 and npm. The build runs the renderer in Playwright's Chromium headless shell to export both views in landscape and portrait. Only the initial install needs network access.

```nu
mise exec -- npm ci
mise exec -- npx playwright install chromium --only-shell
mise exec -- npm run build
mise exec -- npm test
mise exec -- npm run preview
```

`npm run preview` builds and serves `dist/` on a loopback port, prints the address and opens the default browser on macOS. Use Ctrl-C to stop. Use this preview instead of opening `dist/index.html` directly: `/` and `/stack/` select the German documents only when the first `lang` parameter is exactly `de`. The URL stays unchanged.

`npm test` checks the last site build for unexpected files and private contact information, then exercises playback, portrait reversal, keyboard access, deep links, language switching, metadata and fallbacks at phone, tablet and desktop sizes. Screenshots go to `proof-frames/`.

- `tools/pages.ts` contains the approved copy, public facts, language links and discovery files.
- `tools/inventory.ts` describes the shared tool list. Planned delivery services are labeled separately until verified.
- `src/portraits/` contains only cropped WebP derivatives. The private CV and original photos are not needed to build.

## Standalone art proof

On macOS, `mise exec -- npm run proof` builds and opens `proof-frames/proof/index.html` without modifying `dist/`. Scroll in either direction or use the slider and arrow keys, Home and End.

`mise exec -- npm run test:proof` rebuilds the proof. It captures 15 stops at 390 × 844, 768 × 1024 and 1440 × 900 CSS pixels in `proof-frames/`. Compare the sketch (14%), first warm marks (16%), plaster (25%), finished Rio (37%), test glazes (44%), Bavarian hills and trees before the castle (56%), new towers (65–75%) and final painting (100%). It checks pixel equality on reversal and midpoint reload, exercises play/pause, touch, wheel and keyboard input, and checks the stills after context loss and with missing capabilities. Frame intervals are local headless measurements, not physical device benchmarks.

## Drawing

- `src/art/rio.ts` and `src/art/bavaria.ts` place the landmarks. `brush.ts` and `air.ts` provide seeded pen strokes, pigment shapes, clouds and foliage.
- `src/art/session.ts` choreographs the sketch, color trials, overpainting and final accents. `src/art/strokes.ts` turns each path into a variable-width ribbon timed by distance along the stroke.
- `src/art/wall.ts` pairs sections of the roofline and parapet. The shared foreground moves independently of the mountain and palace.
- `src/painting.ts` caches dry strokes and replays the wet ones at the current progress. `src/shaders.ts` accumulates the four pigment loads, shades the washes at reduced resolution and composites timed ink at display scale.

The build and review images are local outputs, not source assets. No reference photos are needed to build or view the proof.
