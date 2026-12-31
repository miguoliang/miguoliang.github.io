---
title: 对照源码拆 Supabase：内部服务直连 Postgres，连接池只挡外部流量
summary: 产品页上的一套后端，源码里是若干独立服务共用一台 Postgres；自托管时 Studio、Auth、Realtime、Storage 全部直连 db:5432，Supavisor 只接外部客户端。
order: 1
---

# 对照源码拆 Supabase：内部服务直连 Postgres，连接池只挡外部流量

[软件工程世界观：从需求到交付](/principles/software-worldview) 里说，架构设计的核心是边界：每个模块什么该干、什么不该干。读开源系统最有用的，不是看它宣传自己是一套后端即服务，而是看流量实际从哪进、服务之间到底接不接、哪些连接必须直达数据库。

2026-12-31 我对过 `supabase/supabase` 主仓（`3795c0d`）和几个核心子仓当时的提交。下面只写源码里能钉死的结构。

## 统一网关只挡外部，内部全部直连 Postgres

自托管拓扑里，外部 HTTP 进 **Envoy**（`api-gw:8000`），外部 Postgres 协议进 **Supavisor**（主机 `5432` / `6543`）。Studio 已经从 Next.js 迁到 **TanStack Start + Nitro**：自托管 Docker 里，Nitro 自己托管 `.output/public` 静态资源和 `/api/*` BFF；托管云上则是 Vercel CDN 托管静态资源和 SPA 壳。

反直觉的是 `docker/docker-compose.yml`。自托管模式下，**没有任何内部服务走 Supavisor**。Studio、Auth（`supabase_auth_admin`）、PostgREST（`authenticator`）、Realtime（`supabase_admin`）、Storage（`supabase_storage_admin`）、Meta、Edge Functions，连 Supavisor 自己的 `_supabase` 元数据库，全部直连 `db:5432`。连接池只接外部客户端。

<figure class="handbook-diagram">
<img class="diagram-light" src="/images/diagrams/supabase-boundaries-light.webp" alt="外部客户端走两条门：HTTP 进 Envoy，Postgres 协议进 Supavisor；内部服务全部直连 Postgres :5432，不经过连接池。" width="1600" height="900" decoding="async" />
<img class="diagram-dark" src="/images/diagrams/supabase-boundaries-dark.webp" alt="外部客户端走两条门：HTTP 进 Envoy，Postgres 协议进 Supavisor；内部服务全部直连 Postgres :5432，不经过连接池。" width="1600" height="900" decoding="async" />
<figcaption>外部走 Envoy 和 Supavisor 两扇门；内部服务直连 Postgres，连接池不在这条路上。</figcaption>
</figure>

看起来像一个产品，源码里是一摞独立进程共用一台 Postgres。Postgres 才是总线，网关和连接池都只挡在对外的那一侧。

## Auth：独立 Go 进程，启动就要跑迁移

Auth 仓是 `supabase/auth` `v2.201.0`（`95779f4`，2026-12-29）。它从已归档的 `netlify/gotrue` fork 出来（GoTrue 于 2026 年 12 月归档），2024 年初改名，环境变量前缀仍是 `GOTRUE_`。

实现是单个 Go 二进制：`go-chi v5` 做 HTTP，`gobuffalo/pop v6` 加 `pgx` 访问库，`golang-jwt v5` 发 JWT。算法上同时支持 HS256，以及非对称的 RS256 / ES256 / EdDSA / AWS KMS，并暴露 `/.well-known/jwks.json`。另有 7 个 Auth Hooks；OAuth 2.1 Server 仍是 beta。从 `v2.198.0` 起，受限的 OAuth / AI Agent token 不能改资料、不能动 MFA / Passkeys、不能登出。

它为什么必须直连 Postgres：启动时跑 `auth_migrations` 这套 DDL，而且 `indexworker` 用的是会话级 `pg_try_advisory_lock`。这两件事都过不了事务池。

## Realtime：每个租户两套独立的 WAL 槽

Realtime 是 `supabase/realtime` `v2.198.0`（`c652d11`，2026-12-30），Elixir 1.19 + Phoenix 1.8。每个租户不是共用一个复制槽，而是两套彼此独立的 WAL 复制。

- **Postgres Changes**：`wal2json`，再加 100ms 的 SQL 轮询。`ReplicationPoller` 调 `realtime.list_changes()`，再 `realtime.apply_rls()`。每个租户单线程。官方的建议是订阅数过大约 3,000 就改用 Broadcast。
- **Broadcast from Database**：`pgoutput` v2 流式复制（`ReplicationConnection`），盯的是按天分区的 `realtime.messages`。Broadcast Replay 在 2026-12-11 到了 GA：私有频道、最多 100 条、窗口 72 小时，用来重放 AI Agent 的步骤。

多节点时，`:syn` 保证每个租户的 `Connect` 和 `CDC` 是单例。跨节点 pubsub 不是 PG2，而是自己写的 `Realtime.GenRpcPubSub`（`gen_rpc`），再加上 `Forum.Muster` 做定向路由。

它绕开 Supavisor 的原因很硬：它要独占流复制连接（`CREATE_REPLICATION_SLOT` / `START_REPLICATION`），而 `replication` 不在 Supavisor 启动选项的白名单里。

## Storage：应用层做对象版本，不碰 S3 原生平版本

Storage 是 `supabase/storage` `v1.112.54`（`d43d1b2`，2026-12-30）。运行时是 Node ≥26、TypeScript 7、Fastify 5。2026 年 6 月去掉了 Knex，改直接用 `pg`。对象后端只认两种：`s3`（AWS / MinIO / RustFS / R2）和 `file`。

它直连 Postgres（`supabase_storage_admin`），从不调用 `pg-meta` 或 PostgREST。RLS 用事务作用域的 `set_config(..., true)`，这件事本身和事务池是兼容的；但迁移和 `pg-boss` 队列依赖会话级 advisory lock，所以仍然直连。

对象版本是应用层做的：整对象复制到 `${tenantId}/${bucketId}/${objectName}/${version}`，版本号是 UUIDv4，没有 delta，也没有去重。元数据记在 `storage.objects`（`archived_at`、`is_delete_marker`、`is_versioned`）。正因为不依赖 S3 原生平版本，`file` 后端也能用。`/s3` 协议入口会拒绝 `versionId` 和 `?versions`。

## 计算层：Edge Functions 是 HTTP 触发的 V8，Compute 补长任务

Edge Functions 在 `supabase/edge-runtime` `v1.85.0`（`d40020c`，2026-12-29）。Rust 写的运行时：Tokio + 打过补丁的 `deno_core` + V8，分 Main / User / Event Worker，代码打包成 ESZIP。所有触发在底下都是 HTTP：Webhooks / Cron 走 `pg_net`，队列走 `pgmq` pull，Auth Hooks 也是 HTTP。托管限额是 256 MB 内存、2s CPU，墙钟时间 Free 150s / Pro+ 400s。可以拿它跑无状态的 Streamable HTTP 应用层 MCP Server，鉴权走 Auth 的 OAuth 2.1，数据权限走 RLS。

另一块是 2026-10-27 进 Private Alpha 的 Supabase Compute（`us-west-2`）：隔离的 Linux 微虚拟机，可缩到零、恢复小于 1 秒，规格是 2 GB / 1 vCPU 或 4 GB / 2 vCPU，能跑 Node、Deno 或任意 Dockerfile。还没有持久盘，也没有公布 GA 日期和价格。它补的是 Edge Functions 扛不住的长任务和完整 Linux 环境。

## Supavisor：事务模式能解析 SQL，却故意不提供 statement 模式

连接池是 Supavisor `v2.10.6`（`main` 上的开发版是 `2.11.0-dev` `a51e2e3`）。Elixir 1.20 / OTP 29。数据面是 `Ranch` 接 TCP（`SO_REUSEPORT`），控制面是 Phoenix `:4000`。Postgres 线协议解析是纯 Elixir；另外用 **Rust NIF**（`Rustler` + `libpg_query`）专门解析 SQL，用来在事务模式里抓会话状态泄漏。

多租户查找顺序：启动选项 `reference` 优先，其次用户名按最后一个点切开成 `user.tenant`，再不行就用 TLS SNI 精确匹配。每个 `{type, tenant, user, mode, db, search_path, upstream_tls}` 组合由 `:syn` 保证一个 `TenantSupervisor`。隔离粒度是 BEAM 进程，不是容器：每个 ClientHandler / DbHandler 堆上限 90 MB。

连接池实现是 fork 过的 `supabase/poolboy`，LIFO。对外只暴露 `session`（5432）和 `transaction`（6543），**没有 `statement` 模式**。共享连接池同时还是 IPv6 默认数据库的 IPv4 入口；Pro+ 的专用连接池是同机部署的 PgBouncer。

水平扩展用 `libcluster` + `:syn`，同 AZ 按 `:erlang.phash2(tenant)` 放置。控制面跨节点走 Erlang RPC，数据面走内部 TCP `12100–12107` 代理，不走 Erlang 分布式消息。

一个能把协议取舍说清楚的例子是 `supabase/supavisor#1320`。事务模式里的命名预处理语句，代码里已经做了（服务端名是 `sv_` 加上 SHA-256 摘要），但默认关掉。原因是 `ClientHandler` 在转发时会急着改客户端侧的映射，而响应是 `DbHandler` 直接写回客户端 socket 的。如果一条 pipeline 在 `Sync` 之前中止，跳过了 `Close('S')` 和后续的替换 `Parse`，下一次 `Bind` 就会静默执行错误的 SQL。同步等待会伤延迟；事后再撤销，又会和正在进来的 pipeline 消息抢跑。这种协议缝，正是它不把 statement 模式对外打开的原因。

## 数据底座是三条毕业路径，不是一张替换图

底层不是「下一个引擎替换上一个」，而是三条并行的毕业路径。

第一条是 2026-10-02 收购的 Turso，以及它进到 Supabase 里的 Spark。Turso Database 是 SQLite 的 Rust 重写，2026 年 12 月时是 `0.8.x` / `0.9` RC，加了 MVCC 并发写（`BEGIN CONCURRENT`）。一台服务器上可以挂起数百万个 SQLite 库，用来扛「一个 agent 一个库」这种负载。Supabase 看到大约每月 400 万个新库，其中 70% 是 AI Agent 建的。Turso 自己仍是独立的 SQLite 平台；Postgres 兼容的文件工作进了 Supabase Spark。

第二条是标准 Postgres 加 OrioleDB。OrioleDB 用 undo-log 存储引擎处理高频更新表的膨胀和 VACUUM，2026-10-28 进 Public Beta。

第三条是 `multigres/multigres`。Apache 2.0，Go，原 YouTube Vitess 核心团队（Sugu Sougoumarane、Deepthi Sigireddi）在做。**它不是 Postgres 的 fork**，而是编排标准 Postgres：`Multigateway` 做无状态 PG 线协议代理，`Multipooler` 按查询自动探测池化模式，`Multiorch` 做共识故障转移。2026-10-29 进 Supabase Platform Private Alpha，能在数秒内拉起 3 节点跨 AZ HA。边界也要写清楚：水平分片的目标是 2027 年，现在还没上；逻辑复制和 Supabase Realtime 还不支持；Multigres 和 OrioleDB 是分开的，目前互斥，一个项目不能两个都开。

<figure class="handbook-diagram">
<img class="diagram-light" src="/images/diagrams/supabase-data-tiers-light.webp" alt="数据底座三条毕业路径：Turso / Spark 的可挂起 SQLite，标准 Postgres 加 OrioleDB，以及编排标准库的 Multigres。分片尚未上线。" width="1600" height="900" decoding="async" />
<img class="diagram-dark" src="/images/diagrams/supabase-data-tiers-dark.webp" alt="数据底座三条毕业路径：Turso / Spark 的可挂起 SQLite，标准 Postgres 加 OrioleDB，以及编排标准库的 Multigres。分片尚未上线。" width="1600" height="900" decoding="async" />
<figcaption>三条毕业路径并行，不是一张互相替换的终态图。Multigres 的分片还没上线，且与 OrioleDB 互斥。</figcaption>
</figure>

把这些拼回去，Supabase 的切割方式和产品页上的「一个后端」差得很远。对外是 Envoy 和 Supavisor 两扇门；对内是一摞语言各异的独立进程，因为迁移、advisory lock、复制槽这些会话级能力，必须直连 Postgres。连接池、网关、Studio 都是边界上的适配，不是总线本身。数据底座则按负载类型分三条路走，并且把还没上线的能力——分片、Realtime on Multigres——明确标成未完成，而不是画进一张终态图里。
