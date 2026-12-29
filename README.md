# miguoliang.com

Personal engineering handbook of **Mi Guoliang**（米国梁）: [https://miguoliang.com](https://miguoliang.com).

This is not a chronological blog. Pages are organized by theme. Chinese is the default at the root; English lives under `/en/` with the same slugs.

- **/** and **[/en/](https://miguoliang.com/en/)** — index
- **[/principles](https://miguoliang.com/principles/)** · **[/en/principles](https://miguoliang.com/en/principles/)** — 方法论 / Principles
- **[/cases](https://miguoliang.com/cases/)** · **[/en/cases](https://miguoliang.com/en/cases/)** — 案例库 / Cases
- **[/about](https://miguoliang.com/about/)** · **[/en/about](https://miguoliang.com/en/about/)** — 关于 / About

Add a new entry by dropping a Markdown file into `src/content/principles/` or `src/content/cases/` with:

```yaml
---
title: "标题"
summary: "列表页用的一句判断"
order: 2
---
```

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
