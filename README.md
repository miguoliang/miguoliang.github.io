# miguoliang.com

Personal site of **Mi Guoliang**（米国梁）: [https://miguoliang.com](https://miguoliang.com).

As of **2026-12-27** the site is a **static archive**:

- **个人技术档案** — Production AI Agent Architect / AI Engineering Efficiency ([/about/](https://miguoliang.com/about/))
- **《AI 网摘停站复盘》** — why daily publishing stopped ([/postmortem/](https://miguoliang.com/postmortem/))
- **历史归档（2026.09–2026.12）** — existing AI 网摘 dailies and clippings, kept at their original URLs

Daily generation, X posting, and WeChat sync are stopped. Do not add new daily clippings.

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
| `npm run build` | Validate clipping source URLs, build, index search, then check in-site links |
| `npm run preview` | Serve `./dist/` locally |
| `npx astro check` | Type-check `.astro` / `.ts` |
| `npm run test:pick` | Unit tests for daily-clip discovery (historical) |

Live site deploys from `main` to GitHub Pages.
