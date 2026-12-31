# Handbook diagrams

SVG sources for the figures in `/principles/software-worldview`. The article itself serves 2× `.webp` (light and dark) from `public/images/diagrams/`.

The older sketchbook look is composed from `compose.mjs` (Rough.js paths, icons, palette) into `process.svg`, `trunk.svg`, `entropy.svg`, and `steps.svg`. One diagram, one idea: generous whitespace, never pile text or let a stroke cross a label. Then from the repo root:

```sh
node diagrams/render.mjs
```

That regenerates those four SVGs and rasterizes them. Do not run it to refresh the article’s 1600×900 whiteboard figures — those webp files were redrawn separately.

The Section 3 service-splitting diagram is a whiteboard 1600×900 mind map (same horizontal 脑图 language as the 需求 / 限制 figures):

```sh
node diagrams/arch-split.mjs
```

That writes `arch-split.svg` and `public/images/diagrams/worldview-arch-split-{light,dark}.webp`. Requires Google Chrome or Chromium, `roughjs`, and `sharp` (pulled in by Astro).
