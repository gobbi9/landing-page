# From Rio to Germany — art proof

On macOS, run `mise exec -- npm run proof` from this directory to rebuild and open the proof in the default browser. If already built, `open dist/index.html` is enough. No server is needed.

Start on blank paper. Select **Play painting** for a 38-second run, or scroll or scrub in either direction. Manual input interrupts playback. The progress slider supports arrow keys, Home and End. With reduced motion, disabled JavaScript or unavailable WebGL, the two finished landscapes appear as stills.

## Rebuild and review

Use Node.js 26 and npm. The build runs the renderer in Playwright's Chromium headless shell to export both views in landscape and portrait. Only the initial install needs network access.

```nu
mise exec -- npm ci
mise exec -- npx playwright install chromium --only-shell
mise exec -- npm run build
mise exec -- npm test
open dist/index.html
```

`npm test` runs against the last build. It captures 15 stops at 390 × 844, 768 × 1024 and 1440 × 900 CSS pixels in `proof-frames/`. Compare the sketch (14%), first warm marks (16%), plaster (25%), finished Rio (37%), test glazes (44%), Bavarian hills and trees before the castle (56%), new towers (65–75%) and final painting (100%). It checks pixel equality on reversal and midpoint reload, exercises play/pause, touch, wheel and keyboard input, and checks the stills after context loss and with missing capabilities. Frame intervals are local headless measurements, not physical device benchmarks.

## Drawing

- `src/art/rio.ts` and `src/art/bavaria.ts` place the landmarks. `brush.ts` and `air.ts` provide seeded pen strokes, pigment shapes, clouds and foliage.
- `src/art/session.ts` choreographs the sketch, color trials, overpainting and final accents. `src/art/strokes.ts` turns each path into a variable-width ribbon timed by distance along the stroke.
- `src/art/wall.ts` pairs sections of the roofline and parapet. The shared foreground moves independently of the mountain and palace.
- `src/painting.ts` caches dry strokes and replays the wet ones at the current progress. `src/shaders.ts` accumulates the four pigment loads, shades the washes at reduced resolution and composites timed ink at display scale.

The build and review images are local outputs, not source assets. No reference photos are needed to build or view the proof.
