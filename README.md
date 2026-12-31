# miguoliang.com

Personal engineering handbook of **Mi Guoliang**（米国梁）: [https://miguoliang.com](https://miguoliang.com).

This is not a chronological blog. Pages are organized by theme:

- **/** — index
- **[/principles](https://miguoliang.com/principles/)** — 方法论
- **[/cases](https://miguoliang.com/cases/)** — 案例库
- **[/notes](https://miguoliang.com/notes/)** — 拆解
- **[/about](https://miguoliang.com/about/)** — 关于

Add a new entry by dropping a Markdown file into `src/content/principles/`, `src/content/cases/`, or `src/content/notes/` with:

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
