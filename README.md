# miguoliang.com

Personal engineering handbook of **Mi Guoliang**（米国梁）: [https://miguoliang.com](https://miguoliang.com).

This is not a chronological blog. Pages are organized by theme:

- **/** — index
- **[/principles](https://miguoliang.com/principles/)** — 方法论
- **[/cases](https://miguoliang.com/cases/)** — 案例库
- **[/about](https://miguoliang.com/about/)** — 关于

Add a new entry by dropping a Markdown file into `src/content/principles/` or `src/content/cases/` with:

```yaml
---
title: "标题"
summary: "列表页用的一句判断"
order: 2
kind: personal
featuredDiagram: worldview-seven-links
---
```

Cases require `kind`: `personal`（个人案例）or `open-source`（开源项目）. `featuredDiagram` is optional. When set, it is the basename of a light/dark pair in `public/images/diagrams/<slug>-{light,dark}.webp`, shown as an uncropped preview on the homepage and list pages.

## Stack

- [Astro](https://astro.build) — static site and sitemap
- GitHub Pages — deploy from `main` to the custom domain `miguoliang.com`

## Development

```sh
npm install
npm run dev
```

Dev server: `http://localhost:4321`.

| Command | Action |
| --- | --- |
| `npm run dev` | Local preview |
| `npm run build` | Build, then check in-site links |
| `npm run preview` | Serve `./dist/` locally |
| `npx astro check` | Type-check `.astro` / `.ts` |
