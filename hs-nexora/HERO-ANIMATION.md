# Homepage hero — one-shot logo physics

Implemented directly in the existing website, 27 November 2026. No replacement artwork, other page redesign, backend changes, or new dependencies.

## Motion

- Begins after the existing loader releases and `/brand/lockup.webp` decodes.
- 300 ms held above the hero composition, followed by a 900 ms constant-acceleration gravity fall.
- Three energy-losing contact-spring rebounds: 14% of displayed image height over 300 ms; 5% over 220 ms; 1.2% over 120 ms.
- A final 350 ms under-damped spring response (mass 1, stiffness 500, damping 32), followed by an exact zero translation indefinitely. Total physical sequence: 2.19 seconds, excluding the existing loader and image decoding.
- Framer Motion drives one elapsed-time MotionValue; the physical model evaluates the accelerated drop and analytic damped-spring responses. The clock is linear; logo position is not. Collision positions are continuous.
- Artwork receives only vertical translation and an initial fade: no image scaling, squashing, rotation, aspect-ratio change, or layout-property animation.
- Actual collision timestamps drive the restrained gold pulse, expanding platform rings, and eight tiny nearby gold motes. Platform compression is capped at 1.8%, on the support only. Orbit light, creative tiles, and ambient particles enter at staggered intensities.
- The original responsive width/top/left rules determine the final logo placement. Removed logo scroll-margin parallax; the old CSS float is explicitly disabled for this hero.
- The logo stops completely after settling. Original background idle animations remain.
- Reduced motion displays the original logo immediately at rest and disables impact effects.

## Files

- `src/components/HeroScene.jsx`: isolated existing hero composition, image readiness, lifecycle, single animation driver and supporting effects.
- `src/animation/logoPhysics.js`: pure physical model and synchronized collision sampling.
- `src/App.jsx`: imports the extracted scene and passes existing loader readiness; other sections are untouched.
- `src/styles.css`: appended scoped hero-only effects and idle-logo override; original responsive layout rules preserved.
- `tests/logo-physics.test.js`: 6 exact mathematical model checks.
- `tests/hero.spec.js`: 6 Chromium checks for normal/reduced motion, four screen widths, rigid geometry, collision response, stable final layout and no scroll/parent-rerender replay.

## Executed verification

- Production build: passed.
- Node/API/validation/physics tests: 30 passed.
- Existing portfolio/order/admin browser tests: all 31 passed.
- Hero browser tests: all 6 passed (37 browser tests total across the executed suites).
- First five hero browser tests also passed in the Vite development build with React StrictMode enabled.
- No browser page errors in tested hero states; no horizontal page overflow at 320, 390, 768 or 1440 px.
- SHA-256 baseline comparison before documentation changes: only existing `src/App.jsx` and `src/styles.css` changed. Two new hero implementation files and two new test files were added. No existing source file was removed. All brand assets, order/admin modules, server, configuration, package files and other components were byte-unchanged.

Automated Chromium checks do not constitute Safari/Firefox/device-hardware verification. Existing live Supabase activation status is unchanged by this hero-only update.
