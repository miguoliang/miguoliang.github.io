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
---
```

`order` 越小越靠前。跨文互链用站内路径，例如 `/principles/software-worldview`、`/cases/sbl-config-center`、`/cases/knowledge-graph-pg-refactor`、`/cases/security-integration-platform`。

正文保持作者语气：判断先行，术语保留，不补通用鸡汤。行文要流畅自然，像在讲故事，能看出思考过程——先写看到了什么、怎么判断、为什么做出这个取舍。机械的「标签：内容」条目和口号式小标题改成叙述；短列表、表格、示意图只留给真正需要对照的结构（流程、分层、表结构）。

## 校验

```
npm run build
```
