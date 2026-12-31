---
title: Supabase 架构拆解：从网关、独立服务到 Postgres 底座
summary: 做 MVP 几乎都用它的 Postgres。点进仓库才看清：HTTP 进 Envoy，SQL 进连接池，里面是一摞独立服务，内部都直连 Postgres。
order: 4
kind: open-source
featuredDiagram: supabase-overview
---

# Supabase 架构拆解：从网关、独立服务到 Postgres 底座

我做 MVP 几乎都是用它的 Postgres。Auth、Storage、Realtime、Edge Functions 也是开箱就有的，一套开源后端平台，不用自己从零拼。用久了就想拆开看看，底下到底是怎么接起来的，也对着 [软件工程世界观：从需求到交付](/principles/software-worldview) 走了一遍。

点进 `supabase/supabase` 主仓（`3795c0d`，2026-12-31），又对过几个核心子仓当时的提交，才发现不是「一套后端」，而是四层叠在一起：谁在敲门、请求进哪扇门、门后面有哪些进程、底下那台库怎么接。Auth、Realtime、Supavisor 各自内部怎么转，以后单独拆。这篇先把总图走通。

<figure class="handbook-diagram handbook-diagram-breakout">
<img class="diagram-light" src="/images/diagrams/supabase-overview-light.webp" alt="Supabase 四层总图，从上到下：外部入口、Scoped MCP 与 Envoy 网关、八个上游服务、连接池与双层存储底座。" width="2560" height="1300" decoding="async" />
<img class="diagram-dark" src="/images/diagrams/supabase-overview-dark.webp" alt="Supabase 四层总图，从上到下：外部入口、Scoped MCP 与 Envoy 网关、八个上游服务、连接池与双层存储底座。" width="2560" height="1300" decoding="async" />
<figcaption>四层总图，从上往下：入口 → 网关 → 上游服务 → 存储底座。HTTP 进 Envoy，内部服务直连 Postgres。</figcaption>
</figure>

## 请求从哪进

外面三类入口：开发者浏览器、业务客户端和工具（SDK / CLI v3）、还有 AI Agent。它们都不直接敲各服务的门。

顺着一条 HTTP 往下跟，落到 **Envoy**（`api-gw:8000`）。自托管里这就是统一 API 网关。Agent 多一跳：先过 **Scoped MCP**，再进网关。自托管的 `/mcp` 其实是 Envoy 转到 Studio 的一条路由；托管云另有独立 MCP 入口。总图按产品面上的路径来画，两种部署没有拆成两张。

SQL 不走这扇门。外部 Postgres 协议另进连接池，底座层再看。网关只挡外部 HTTP，内部服务不绕它。

## 门后面是一摞进程

Envoy 把 HTTP 分到 Studio、pg-meta、PostgREST、Auth、Realtime、Storage、Edge Functions。点进各自仓库，语言和技术栈都不一样。Studio 给人看和配，pg-meta 管库的元数据，PostgREST 把表暴露成 HTTP，Auth 管身份，Realtime 推变化，Storage 管对象，Edge Functions 跑短任务。**Compute** 是托管云上的 Private Alpha，图上和它们并列，补的是长任务，并不在自托管 Envoy 的 upstream 名单里。

**Studio** 已经从 Next.js 迁到 **TanStack Start + Nitro**。自托管 Docker 里，Nitro 自己托管 `.output/public` 静态资源和 `/api/*` BFF；托管云上则是 Vercel CDN 托管静态资源和 SPA 壳。Studio 对内直连 pg-meta，对外仍走 Envoy。

**pg-meta** 是库表、角色、迁移这类元数据的 API，不经过 PostgREST。**PostgREST**（Haskell）拿 `authenticator` 角色连库，把 Postgres 表和 RLS 直接变成 REST。

**Auth** 跟到 `supabase/auth` `v2.201.0`（`95779f4`，2026-12-29）。它从已归档的 `netlify/gotrue` fork 出来，2024 年初改名，环境变量前缀仍是 `GOTRUE_`。单个 Go 二进制，发 JWT，也做 Auth Hooks 和仍处 beta 的 OAuth 2.1 Server。它为什么直连 Postgres：启动要跑 `auth_migrations`，`indexworker` 还用会话级 advisory lock——这两件事过不了事务池。

**Realtime** 是 `supabase/realtime` `v2.198.0`（`c652d11`，2026-12-30），Elixir 1.19 + Phoenix 1.8。每个租户两套独立的 WAL 复制槽：Postgres Changes 走 `wal2json`，Broadcast from Database 走 `pgoutput` 盯 `realtime.messages`。它要独占流复制连接（`CREATE_REPLICATION_SLOT` / `START_REPLICATION`），所以也不经连接池。

**Storage** 是 `supabase/storage` `v1.112.54`（`d43d1b2`，2026-12-30），Node ≥26、Fastify 5，对象后端只认 `s3` 和 `file`。元数据在 Postgres，文件在对象存储。它直连 `supabase_storage_admin`，从不调用 pg-meta 或 PostgREST。

**Edge Functions** 跟到 `supabase/edge-runtime` `v1.85.0`（`d40020c`），Rust 写的运行时：Tokio + 打过补丁的 `deno_core` + V8。所有触发在底下都是 HTTP。托管限额 256 MB 内存、2s CPU，墙钟时间 Free 150s / Pro+ 400s。

**Compute** 是 2026-10-27 进 Private Alpha 的 Linux 微虚拟机（`us-west-2`），可缩到零、恢复小于 1 秒，规格 2 GB / 1 vCPU 或 4 GB / 2 vCPU，能跑 Node、Deno 或任意 Dockerfile。还没有持久盘，也没有公布 GA 日期和价格。它补的是 Edge Functions 扛不住的长任务和完整 Linux 环境。

这里有个一开始没想到的细节。打开 `docker/docker-compose.yml`：自托管时 Studio、Auth、PostgREST、Realtime、Storage、Meta、Edge Functions，连连接池自己的元数据库，全部直连 `db:5432`。上游服务不经过连接池。

## 底下才看见库

第四层才看见总线。Postgres 在中间；对象文件不进库，走 S3 或本地磁盘。旁边几块各补一件事，不是互相替换。

**Supavisor** 只接外部 SQL 客户端（主机 `5432` / `6543`），把多租户连接池挡在库前面。内部服务不走它。内部怎么解析协议、为什么没有 statement 模式，这里不展开。

**PostgreSQL** 是核心库。高频更新表的膨胀可以用 **OrioleDB**（undo-log 引擎，2026-10-28 Public Beta）。**Multigres**（原 Vitess 核心团队，2026-10-29 Platform Private Alpha）则编排标准 Postgres 做跨 AZ HA，水平分片还没上，逻辑复制和 Realtime 也还不支持。Multigres 和 OrioleDB 目前互斥，一个项目不能两个都开。

**Turso**（2026-10-02 收购）是 SQLite 的 Rust 重写，用来扛「一个 agent 一个库」这种可挂起的轻量库；Postgres 兼容的文件工作进了 Supabase Spark。图上 Turso 画成虚线框，表示它是底座上的沙箱位，不是运行时插在 Postgres 前面的一跳。

四层对完，对外就是两扇门：HTTP 进 Envoy，SQL 进连接池。门后面是一摞语言各异的独立进程，内部都直连 Postgres。
