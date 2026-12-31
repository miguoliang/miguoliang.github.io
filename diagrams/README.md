# Handbook diagrams

SVG sources for handbook figures. Articles serve 2× `.webp` (light and dark) from `public/images/diagrams/`. `/principles/software-worldview` uses the worldview diagrams; `/notes/supabase` uses `supabase-overview`.

Worldview sketch sources are composed from `compose.mjs`; Supabase whiteboard sources from `supabase.mjs`. One diagram, one idea: generous whitespace, never pile text or let a stroke cross a label. Then from the repo root:

```sh
node diagrams/render.mjs
node diagrams/render.mjs supabase-overview
```

That regenerates the SVGs and rasterizes them. Passing slugs renders only those figures. Requires Google Chrome or Chromium, `roughjs`, and `sharp` (pulled in by Astro).
