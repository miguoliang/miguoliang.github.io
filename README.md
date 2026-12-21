# miguoliang.com

Personal site of **Mi Guoliang**（米国梁）: [https://miguoliang.com](https://miguoliang.com).

- **AI 网摘** — daily Chinese clippings of AI application techniques and industry trends
- **Portfolio** — Production AI Agent Architect / AI Engineering Efficiency

## Stack

- [Astro](https://astro.build) — static site, RSS, sitemap
- [Pagefind](https://pagefind.app) — client-side search, indexed after `astro build`

## Development

```sh
npm install
npm run dev
```

Dev server: `http://localhost:4321`.

| Command | Action |
| --- | --- |
| `npm run dev` | Local preview |
| `npm run build` | Validate clipping links, build the site, then index search with Pagefind |
| `npm run preview` | Serve `./dist/` locally |
| `npx astro check` | Type-check `.astro` / `.ts` |
| `npm run test:pick` | Unit tests for daily-clip discovery |

Live site deploys from `main` to GitHub Pages.
