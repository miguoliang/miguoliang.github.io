# Handbook diagrams

SVG sources for handbook figures. Articles serve 2× `.webp` (light and dark) from `public/images/diagrams/`. `/principles/software-worldview` uses the worldview diagrams; `/cases/supabase` uses `supabase-overview`.

Worldview sketch sources are composed from `compose.mjs`; Supabase whiteboard sources from `supabase.mjs`. One diagram, one idea: generous whitespace, never pile text or let a stroke cross a label. Then from the repo root:

```sh
node diagrams/render.mjs
node diagrams/render.mjs supabase-overview
```

That regenerates the SVGs and rasterizes them. Passing slugs renders only those figures. Do not run it to refresh the article’s 1600×900 Section 3 mind maps.

Section 3 mind maps share one renderer (`diagrams/mindmap.mjs`) and FreeMind `.mm` trees in `diagrams/mindmaps/` (labels and `POSITION` only — no coordinates or styles). The published `需求` / `限制` webps are the original hand-drawn assets on `main` and must not be overwritten.

```sh
npm run render:mindmaps
```

That writes `diagrams/mindmaps/{req,constraints,split}.svg` and rasterizes only `public/images/diagrams/worldview-arch-split-{light,dark}.webp`. Requires Google Chrome or Chromium, `roughjs`, and `sharp` (pulled in by Astro).
