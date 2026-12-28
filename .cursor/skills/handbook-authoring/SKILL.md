---
name: handbook-authoring
description: >-
  Author principles and case studies for miguoliang.com, a non-chronological
  personal engineering handbook. Use when adding or editing 方法论, 战例库,
  principles, cases, or the about page.
---

# 手册内容规范（miguoliang.com）

站点是米国梁的个人工程手册，**不是博客，不按时间流组织**。

## 不要做的事

- 不要写日刊、网摘、标签云、RSS、评论、订阅表单
- 不要加发布日期、按日期排序的首页
- 不要改写作者原文去「润色」或补空话
- 不要动 `public/CNAME`（`miguoliang.com`）和 `.github/workflows/deploy.yml`
- 不要删 `public/apps/good-family/privacy-policy.html`

## 新增一篇

| 类型 | 路径 | 路由 |
| --- | --- | --- |
| 方法论 | `src/content/principles/<slug>.md` | `/principles/<slug>` |
| 战例 | `src/content/cases/<slug>.md` | `/cases/<slug>` |

```yaml
---
title: "标题"
summary: "列表页用的一句判断，尽量用作者原句"
order: 2
---
```

`order` 越小越靠前。跨文互链用站内路径，例如 `/principles/software-worldview`、`/cases/sbl-config-center`、`/cases/knowledge-graph-pg-refactor`、`/cases/security-integration-platform`。

正文保持作者语气：判断先行，术语保留，不补通用鸡汤。

## 校验

```
npm run build
```
