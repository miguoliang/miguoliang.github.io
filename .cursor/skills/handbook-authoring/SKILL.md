---
name: handbook-authoring
description: >-
  Author principles and case studies for miguoliang.com, a non-chronological
  personal engineering handbook. Use when adding or editing 方法论, 案例库,
  principles, cases, or the about page.
---

# 手册内容规范（miguoliang.com）

站点是米国梁的个人工程手册，**不是博客，不按时间流组织**。用户可见文案保持平实自然，像在讲一件事是怎么想清楚的：用「案例 / 案例库」，不用「战例 / 战例库」，也不用口号式或军事化表达。

## 不要做的事

- 不要写日刊、网摘、标签云、RSS、评论、订阅表单
- 不要加发布日期、按日期排序的首页
- 不要发明事实、不要补通用鸡汤；改写时保留全部技术细节与数字
- 不要在案例页写公司名，不要把 `/about` 上的泛联链到安全检测平台案例，不要写涉密项目代号
- 不要动 `public/CNAME`（`miguoliang.com`）和 `.github/workflows/deploy.yml`
- 不要删 `public/apps/good-family/privacy-policy.html`
- 不要写死相对年限如「17 年」「17 年+」，统一写成从 2009 年开始；背景不要写含糊的「做技术」，写成「技术架构」或「软件研发与技术架构」（例如「从 2009 年入行做软件研发与技术架构」「2009 年起」）
- 不要新增 `/notes` 或独立的「拆解」栏目；对照开源源码的文章放进案例库，标 `kind: open-source`

## 新增一篇

| 类型 | 路径 | 路由 |
| --- | --- | --- |
| 方法论 | `src/content/principles/<slug>.md` | `/principles/<slug>` |
| 案例 | `src/content/cases/<slug>.md` | `/cases/<slug>` |

```yaml
---
title: "标题"
summary: "列表页用的一句判断，尽量用作者原句"
order: 2
kind: personal
featuredDiagram: worldview-seven-links
---
```

`kind` 只用于案例库：`personal` 显示「个人案例」，`open-source` 显示「开源项目」。`featuredDiagram` 可选。有代表性示意图时填写 `public/images/diagrams/<slug>-{light,dark}.webp` 的 basename，首页和列表页会用 `object-contain` 预览，不要裁切。没有图的条目保持纯文字，不要放空占位框。

`order` 越小越靠前。跨文互链用站内路径，例如 `/principles/software-worldview`、`/cases/sbl-config-center`、`/cases/knowledge-graph-pg-refactor`、`/cases/security-integration-platform`、`/cases/supabase`。

开源项目是对照开源系统源码看模块边界的文章，不是按日期写的网摘。不发明数字，版本和提交钉在读到的源码上。

正文保持作者语气：判断先行，术语保留，不补通用鸡汤。行文要流畅自然，像在讲故事，能看出思考过程——先写看到了什么、怎么判断、为什么做出这个取舍。机械的「标签：内容」条目和口号式小标题改成叙述；短列表、表格、示意图只留给真正需要对照的结构（流程、分层、表结构）。

## 抽象概念要先让人点头

方法论里的抽象概念（审题、主干、高内聚低耦合、熵增、对确定封闭 / 对变化开放、先组织再容错再交付等）不要只丢术语。先把判断说清楚，立刻用一句身边的、读者会点头的日常例子把前提坐实，然后再推下一步：前提 → 日常类比（让人同意）→ 下一论点。例子要短、要具体，不要写成口号或一串比喻。

## 示意图

不要把 SVG 直接嵌进 Markdown。源文件放在仓库根目录的 `diagrams/`（不进 `public/`），渲染成 2x 的 `.webp`，浅色、深色各一份，放到 `public/images/diagrams/`。正文用 `<figure class="handbook-diagram">` 引用图片，用 `.diagram-light` / `.diagram-dark` 跟随站点的 `data-theme` 切换。浅色、深色两张图写同一段 `alt`，不要给暗色图加 `aria-hidden`——`display: none` 会藏起未显示的那张，暗色模式下仍要能读到描述。改字或做英文版时，改 SVG 源文件后从仓库根目录运行 `node diagrams/render.mjs` 重新出图。

一图只讲一件事，留白充足，绝不堆字和压线。

## 校验

```
npm run build
```
