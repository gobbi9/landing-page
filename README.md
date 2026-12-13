# From Rio to Germany — art proof

Open `dist/index.html` in a WebGL 2 browser. Scroll in either direction, drag the progress control, or focus it and use the arrow keys, Home and End. With reduced motion, disabled JavaScript or unavailable WebGL, the two landscapes appear as stills.

## Rebuild and review

Use Node.js 26 and npm. The build runs the renderer in Playwright's Chromium headless shell to export both views in landscape and portrait. Only the initial install needs network access.

```nu
mise exec -- npm ci
mise exec -- npx playwright install chromium --only-shell
mise exec -- npm run build
mise exec -- npm test
open dist/index.html
```

`npm test` runs against the last build. It captures 0%, 25%, 50%, 75% and 100% at 390 × 844, 768 × 1024 and 1440 × 900 CSS pixels in `proof-frames/`. It checks pixel equality on reversal and midpoint reload, exercises touch or wheel scrolling and keyboard input, and checks the stills after context loss and with missing capabilities. Frame intervals are local headless measurements, not physical device benchmarks.

## Drawing

- `src/art/rio.ts` and `src/art/bavaria.ts` place the landmarks. `brush.ts` and `air.ts` provide seeded pen strokes, pigment shapes, clouds and foliage.
- `src/art/wall.ts` pairs sections of the roofline and parapet. The shared foreground moves independently of the mountain and palace.
- `src/painting.ts` caches the separate pigment and ink layers. `src/shaders.ts` computes the paper texture once per size, shades the washes at reduced resolution and composites the ink at the display scale.

The build and review images are local outputs, not source assets. No reference photos are needed to build or view the proof.
