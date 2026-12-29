# Handbook diagrams

SVG sources for the figures in `/principles/software-worldview`. The article itself serves 2× `.webp` (light and dark) from `public/images/diagrams/`.

Edit the `.svg` files (they use the site CSS variables). Then from the repo root:

```sh
node diagrams/render.mjs
```

Requires Google Chrome or Chromium, and `sharp` (installed with Astro).
