# Handbook diagrams

SVG sources for the figures in `/principles/software-worldview` and `/en/principles/software-worldview`. Chinese files are `trunk.svg`, `entropy.svg`, `steps.svg`. English files are `*-en.svg`. The articles serve 2× `.webp` (light and dark) from `public/images/diagrams/` — English rasters are named `*-en-light.webp` / `*-en-dark.webp`.

Edit the `.svg` files (they use the site CSS variables). Then from the repo root:

```sh
node diagrams/render.mjs
```

Requires Google Chrome or Chromium, and `sharp` (installed with Astro). Keep labels inside the boxes with padding; after changing copy, re-render and check 1280px and 375px in both themes so nothing clips.
