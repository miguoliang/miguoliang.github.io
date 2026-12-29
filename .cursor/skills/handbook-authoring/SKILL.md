---
name: handbook-authoring
description: >-
  Author principles and case studies for miguoliang.com, a non-chronological
  personal engineering handbook. Use when adding or editing 方法论, 案例库,
  principles, cases, or the about page.
---

# 手册内容规范（miguoliang.com）

站点是米国梁的个人工程手册，**不是博客，不按时间流组织**。用户可见文案保持平实自然，像在讲一件事是怎么想清楚的：用「案例 / 案例库」，不用「战例 / 战例库」，也不用口号式或军事化表达。

中文是默认语言，路由在根路径。英文在 `/en/` 下，**slug 与中文完全相同**。不要把中文页挪走，也不要改已有中文 URL。

## 不要做的事

- 不要写日刊、网摘、标签云、RSS、评论、订阅表单
- 不要加发布日期、按日期排序的首页
- 不要发明事实、不要补通用鸡汤；改写时保留全部技术细节与数字
- 不要在案例页写公司名，不要把 `/about` 或 `/en/about` 上的泛联（Hunan Fanlian Xin'an / Fanlian）链到安全检测平台案例，不要写涉密项目代号
- 不要做生硬的逐字英译。英文要像作者在用英语讲同一件事：冷静、落地、第一人称，前提 → 身边类比 → 下一步
- 不要动 `public/CNAME`（`miguoliang.com`）和 `.github/workflows/deploy.yml`
- 不要删 `public/apps/good-family/privacy-policy.html`

## 双语结构

| 语言 | 内容 | 路由 |
| --- | --- | --- |
| 中文（默认） | `src/content/principles/<slug>.md` | `/principles/<slug>` |
| 中文 | `src/content/cases/<slug>.md` | `/cases/<slug>` |
| 中文 | `src/content/about.md` | `/about` |
| English | `src/content/en/principles/<slug>.md` | `/en/principles/<slug>` |
| English | `src/content/en/cases/<slug>.md` | `/en/cases/<slug>` |
| English | `src/content/en/about.md` | `/en/about` |

列表页：`/` 与 `/en/`，`/principles` 与 `/en/principles`，`/cases` 与 `/en/cases`。导航、页脚、404、主题按钮的文案在 `src/lib/i18n.ts`。语言切换链到**同一篇**的另一种语言，不要链回首页。

`<html lang>` 为 `zh-CN` 或 `en`。内容页的 `<head>` 要带 `hreflang="zh-CN"`、`hreflang="en"`、`hreflang="x-default"`（x-default 指向中文对应页），href 与 canonical 一样带尾斜杠。GitHub Pages 只有根上的 `404.html`：不要做 `/en/404` 这种会返回 200 的页面；缺失的 `/en/...` 由客户端按路径改 chrome 和 title/meta。

中文正文里的站内链接用 `/principles/...`、`/cases/...`。英文正文用 `/en/principles/...`、`/en/cases/...`。两种语言的 slug 必须一致，例如 `software-worldview`、`sbl-config-center`、`knowledge-graph-pg-refactor`、`security-integration-platform`。

## 新增一篇

两种语言都要写，同一 `slug`、同一 `order`。

```yaml
---
title: "标题"
summary: "列表页用的一句判断，尽量用作者原句"
order: 2
---
```

`order` 越小越靠前。

正文保持作者语气：判断先行，术语保留，不补通用鸡汤。行文要流畅自然，像在讲故事，能看出思考过程——先写看到了什么、怎么判断、为什么做出这个取舍。机械的「标签：内容」条目和口号式小标题改成叙述；短列表、表格、示意图只留给真正需要对照的结构（流程、分层、表结构）。

英文导航用 Principles / Cases / About，不要用「战例」的英译。

## 抽象概念要先让人点头

方法论里的抽象概念（审题、主干、高内聚低耦合、熵增、对确定封闭 / 对变化开放、先组织再容错再交付等）不要只丢术语。先把判断说清楚，立刻用一句身边的、读者会点头的日常例子把前提坐实，然后再推下一步：前提 → 日常类比（让人同意）→ 下一论点。例子要短、要具体，不要写成口号或一串比喻。

`software-worldview` 通篇只用**家里装修**这一条线，中英文同一套，不要再另起应用题、文章中心句、厨房、书桌、做饭。线是：开工前只说「住得舒服」→ 先锁定户型/预算/家庭（条件）和怎么住（目标），锁主布局和动线，别让「再加个吧台」挤占结构 → 水电泥木各管各的、走图纸和接口 → 承重墙与暗埋水电封闭，家具灯饰走接口可换 → 临时明线和改管会让墙里不可见 → 先锁图纸和工序；容错只点到分路和检修口（故障隔离），然后直接回到软件的异步、重试、补偿，不要把比喻做满；入住前分段打压、通电。

## 示意图

不要把 SVG 直接嵌进 Markdown。源文件放在仓库根目录的 `diagrams/`（不进 `public/`），渲染成 2x 的 `.webp`，浅色、深色各一份，放到 `public/images/diagrams/`。中文源文件是 `trunk.svg` / `entropy.svg` / `steps.svg`；英文是 `*-en.svg`，渲染结果为 `*-en-light.webp` / `*-en-dark.webp`。

正文用 `<figure class="handbook-diagram">` 引用图片，用 `.diagram-light` / `.diagram-dark` 跟随站点的 `data-theme` 切换。浅色、深色两张图写同一段 `alt`，不要给暗色图加 `aria-hidden`——`display: none` 会藏起未显示的那张，暗色模式下仍要能读到描述。改字或做英文版时，改 SVG 源文件后从仓库根目录运行 `node diagrams/render.mjs` 重新出图。英文标签要具体、落地（例如 Diagram 1：`Customer Mgmt`、`Analytics Reports`、`External Integrations`、`Access Control`、`Performance SLAs`，虚线 `Ad-hoc Requests`），留足 padding，在 1280px 与 375px、浅色与深色下都不能裁切。

## 校验

```
npx astro check
npm run build
```
