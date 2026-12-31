# Handbook diagrams

SVG sources for the figures in `/principles/software-worldview`. The article itself serves 2× `.webp` (light and dark) from `public/images/diagrams/`.

The older sketchbook look is composed from `compose.mjs` (Rough.js paths, icons, palette) into `process.svg`, `trunk.svg`, `entropy.svg`, and `steps.svg`. One diagram, one idea: generous whitespace, never pile text or let a stroke cross a label. Then from the repo root:

```sh
node diagrams/render.mjs
```

That regenerates those four SVGs and rasterizes them. Do not run it to refresh the article’s 1600×900 whiteboard figures.

Section 3 mind maps (`需求`, `限制`, `服务拆分`) are a single pipeline: FreeMind `.mm` tree data in `diagrams/mindmaps/` (labels and `POSITION` only — no coordinates or styles) plus one shared renderer.

```sh
npm run render:mindmaps
```

That writes `diagrams/mindmaps/{req,constraints,split}.svg` and `public/images/diagrams/worldview-arch-{cut,constraints,split}-{light,dark}.webp`. Requires Google Chrome or Chromium, `roughjs`, and `sharp` (pulled in by Astro).
