---
name: ai-clip-authoring
description: >-
  Author and edit AI 网摘 clippings for miguoliang-site (Astro). Covers content
  scope, pyramid-style Chinese writing for junior engineers, single-diagram
  rules, mermaid/source images, frontmatter schema, and build/link validation.
  Use when adding or editing clippings, 网摘, 摘抄, clip pages, or AI article
  summaries on this site.
---

# AI 网摘内容规范（miguoliang-site）

**停更（2026-12-27）**：站点已进入静态封存，不要再写新日刊、不要再跑自动发现/发帖。本 skill 只用于修订已有剪藏。停站说明见 `/postmortem/`。

## 站点定位

- **品牌**：AI 网摘 · 应用技巧 · 行业趋势
- **收录范围**：AI **应用技巧**、**行业趋势**（产品/工程/商业观察）
- **日刊（自 2026-10-03）**：必须是 **应用故事**——谁在真实工作里用 AI 解决什么问题，以及这如何提高效率、提高质量、或降低成本
- **不收录（日刊主文）**：学术论文、纯理论、无实践指向的研究；**模型路由内部**、**沙箱/安全理论**、**状态机**、**训练方法**、其他专家向基础设施
- **语言**：**仅中文**。不要双语对照，不要 `## 原文` 英文栏
- **来源链接**：frontmatter `url` + 页面/卡片上显示 **「来源」**（不是「原文」）

已上线的日刊（含 **2026-10-01**、**2026-10-02**）不要改写、不要下线。

## 内容结构（金字塔 + Junior 可读）

正文**不要**用 `## 导读` / `## 摘要` 作总标题。直接从下面四层开始（均为 `###`）：

```markdown
### 结论
[2–3 句：先给答案，说明为什么重要]

### 要点
- **判断句。** 展开说明：术语是什么、常见误区、简短例子
- …（3–5 条，每条「加粗结论 + 解释」）

### 怎么做
[分步写清做什么、为什么、注意什么；面向 junior engineer]

### 关键图表
[每篇尽量一张图；图注说明图在论证什么]
```

可选：`## 正文` —— **仅当**有导读未覆盖的补充材料时才加；否则省略（页面不渲染空正文区）。

### 叙述原则

| 要 | 不要 |
|----|------|
| 结论先行，论据支撑 | 同一意思在表、要点、正文里重复三遍 |
| 解释术语（diff、Linter、增强型 LLM…） | 极简短语堆砌，junior 读不懂 |
| 一张图说清就不放第二张 | 流程图 + 时序图画同一件事 |
| 可执行的「怎么做」 | 车轱辘话、空话 |

### 配图规则

1. **原文有关键图** → 保留外链（优先 CDN 直链），一张或少量真正关键的即可
2. **原文无关键图** → 从正文提炼 **一张** Mermaid（flowchart / sequence / activity），必须 make sense
3. Mermaid 写法：正文里用 ` ```mermaid ` 代码块；构建链路由 `astro-mermaid` + `src/lib/markdown.ts` 的 `preprocessMermaid` 处理

## Frontmatter

路径：`src/content/clippings/<slug>.md`

```yaml
---
title: "文章标题"
description: "列表卡片用的一句话，说清价值"
url: "https://..."          # 必须可访问，构建会校验
source: "来源名"
pubDate: 2026-07-05
edition: "2026-07-05"       # 日刊 YYYY-MM-DD
editionType: daily
tags: ["应用技巧", "..."]
author: "作者或机构"
---
```

## 技术要点（改代码时）

| 项 | 位置 |
|----|------|
| 集合 schema | `src/content/config.ts` → `clippings` |
| 正文解析 | `src/lib/clipping-body.ts` → `splitClippingBody()` |
| 渲染 | `ClipDigest.astro`（主内容）、`ClipArticle.astro`（仅有 `## 正文` 时） |
| 详情页 | `src/pages/clip/[...slug].astro` |
| 链接校验 | `scripts/check-clipping-links.mjs`；`npm run build` 会先跑校验 |
| 搜索 | Pagefind，`data-pagefind-body` 标记 |

## 新增一篇网摘的检查清单

```
- [ ] url 真实可访问（npm run check:links）
- [ ] 范围属于应用技巧或行业趋势；日刊须是应用故事（谁用 AI 解决真实工作问题，以及效率/质量/成本），不是路由/沙箱/状态机/训练/专家向基础设施
- [ ] 结构：结论 → 要点 → 怎么做 → 关键图表（无「导读」标题）
- [ ] 全文中文，无 ## 原文
- [ ] 关键图表 ≤ 1 张（原图或 Mermaid 二选一为主，不重复）
- [ ] 面向 junior：术语有解释，步骤可跟做
- [ ] description 可用于首页/日刊卡片
- [ ] npm run build 通过
```

## 不要破坏的存量

- `public/apps/good-family/privacy-policy.html`（和谐家庭隐私政策，独立 URL，勿删改除非用户要求）

## 示例

完整范文见 [examples.md](examples.md)。

## 每日自动发现（白名单）

**全自动，无需本地电脑。** 运营 Cloud Agent 每天从白名单发现一篇 **应用故事**，按本 skill 写网摘，校验后推 `main` 部署。

### 一次性配置（GitHub 仓库 Settings）

**Secrets → Actions** 添加：

| Secret | 说明 |
|--------|------|
| **`CURSOR_API_KEY`** | [Cursor Dashboard → Integrations](https://cursor.com/dashboard/integrations) 创建 |

不再需要 `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`。

可选 **Variable**：`CLIP_CURSOR_MODEL`（默认 `composer-2.5`）

### 日刊选题（自 2026-10-03）

自动日刊（Cloud Agent 写到 `main`）必须选 **应用故事**，不要选专家向基础设施当当天主摘。

**要选**

- 有具体使用者（团队、岗位、产品用户）在真实工作里用 AI
- 能说清解决了什么活，以及效率 / 质量 / 成本怎么变

**不要选（主文）**

- 模型路由内部（Auto Router、如何给请求打分选模型）
- 沙箱 / 安全理论（隔离、蠕虫、评测逃逸）
- 状态机、训练方法、MoE kernel、权重/checkpoint 等专家向基础设施

`scripts/prepare-daily-candidate.mjs` 会按标题/摘要/正文片段丢掉上述类型，并优先应用故事。若脚本 SKIP，或候选仍是路由/沙箱/训练：**不要硬写**，从白名单另选一篇应用故事；当天没有合格稿就停，不要用基础设施凑一篇。写作形状不变：`### 结论` → `### 要点` → `### 怎么做` → `### 关键图表`，全文中文。

### 云端流水线

日刊由运营 Cloud Agent 直接推 `main`（`.github/workflows/daily-clip.yml` 仅手动备份）。

| 步骤 | 说明 |
|------|------|
| 发现 | `scripts/prepare-daily-candidate.mjs` 从白名单选一篇应用故事 |
| 写作 | 读本 skill + 候选 JSON；形状见上文 |
| 校验 | `npm run check:links` |
| 发布 | commit 推 `main` |

不要跑 **Daily clip (auto)** workflow 来发当天日刊。

### 白名单

`config/clip-sources.json`

### 本地调试

```bash
npm run prepare:candidate    # 写出 data/daily-candidate.json 或 SKIP
npm run discover:clips       # 只看候选列表
```

本地用 Cursor 写文需安装 CLI 并 export `CURSOR_API_KEY`，再跑 `node scripts/build-cursor-prompt.mjs | agent -p --force`.
