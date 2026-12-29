# Handbook diagrams

SVG sources for the figures in `/principles/software-worldview`. The article itself serves 2× `.webp` (light and dark) from `public/images/diagrams/`.

The sketchbook look is composed from `compose.mjs` (Rough.js paths, icons, palette) into `process.svg`, `trunk.svg`, `entropy.svg`, and `steps.svg`. One diagram, one idea: generous whitespace, never pile text or let a stroke cross a label. Then from the repo root:

```sh
node diagrams/render.mjs
```

That regenerates the SVGs and rasterizes them. Requires Google Chrome or Chromium, `roughjs`, and `sharp` (pulled in by Astro).
