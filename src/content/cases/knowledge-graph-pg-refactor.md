---
title: 知识图谱重构：用 PostgreSQL 三表模型与存储抽象替代专用图谱
summary: 面对固定交付工期，老系统到底该修还是推倒重来？核心判据不是代码丑不丑，而是底座有没有结构性硬伤。
order: 2
---

# 知识图谱重构：用 PostgreSQL 三表模型与存储抽象替代专用图谱

> 本文是 [软件工程世界观：从混沌到交付](/principles/software-worldview) 在知识图谱重构中的一次完整落地。面对固定交付工期，老系统到底该修还是推倒重来？核心判据不是代码丑不丑，而是**底座有没有结构性硬伤**——当修改旧系统的沉没时间必然拖死交付时，果断重建反而是唯一可控的路。
>
> 另一个被普遍高估的迷思是「做知识图谱就必须上 Neo4j 这类专用图数据库」。当图谱需要嵌入业务系统、且查询深度可控时，关系型数据库在**业务兼容性、联合查询与事务一致性**上具有天然优势。

## 一、接手时的混沌与硬伤

四方天箭这个知识图谱项目在我接手前已经做了一年，始终没有拿出能交付给客户的东西，最后实在来不及了才由我上阵接手。客户对系统有三个明确要求：**检索性能**、**属性扩展性**、**查询灵活度**，且剩余交付时间已经锁死。

但公司原有的知识图谱系统存在根本性的架构硬伤，无法通过打补丁满足：

- **强耦合的扩展代价**：客户需求一变、每增加一个属性，就要修改 SDK 并重新建库。
- **沉没时间失控**：每次重新建库极其耗时，极度消耗人力与工期。在交付时间锁死的前提下，继续在原底座上修补，光反复改 SDK 和重建库就足以把项目拖垮。
- **查询能力天花板**：原有图谱在灵活筛选与检索性能上天然受限，继续堆代码无法突破底座上限。

## 二、按原则重建正确形态

判断清楚「时间不值得」且症结在底座硬伤后，我直接废弃了公司原有知识图谱，用 **PostgreSQL** 重新设计了一套领域模型与存储架构：

1. **三张完全结构化的表（不用 JSONB）**：将领域模型收敛为三个核心抽象——**本体（`vertex`）**、**关系（`edge`）**、**属性（`vertex_property`）**。用行级稀疏存储替代强结构化宽表，同时全部保留关系型数据库的结构化索引能力。
2. **输入侧约束，存储侧稳定**：稀疏属性最大的风险是演变成脏数据垃圾场。我的取舍是**在输入侧做校验和规范约束，而不是把约束写死在存储表结构上**。这样业务属性的变化全部在应用层解决，彻底不碰数据库结构，更不需要改 SDK 或重建库。
3. **引入 `scope` 字段并纳入复合唯一键**：在**关系表**和**属性表**上都增加 `scope` 字段。它同时解决两件事：
   - **数据可见性控制**：让不同视角下的筛选更灵活；
   - **上下文语义表达**：能够描述更丰富的业务事实，例如「本体 A 与本体 B 在某个特定条件（`scope`）下的关系或属性」。
4. **明确的多跳查询边界**：支持多跳查询，但**硬性限制单次查询最多两跳**。不去拿关系型数据库硬扛无边界的深度图遍历，而是用清晰的边界感换取可控的关联查询性能、跨业务表联合查询能力以及事务一致性。
5. **抽出统一存储接口规范**：在实现上定义了一套标准存储接口，把上层领域模型与底层引擎彻底解耦。底层可以是 PostgreSQL，也可以换成 MongoDB 或其他满足规范的引擎（理论上也能接回公司图谱，只是原图谱部分能力天然不支持）。

### 核心三表模型示意

```sql
CREATE TABLE vertex (
    id           VARCHAR(255) PRIMARY KEY,
    name         VARCHAR(255) NOT NULL,
    type         VARCHAR(255) NOT NULL,
    version      INT          NOT NULL,
    date_created TIMESTAMP,
    date_updated TIMESTAMP
);

CREATE TABLE edge (
    id            BIGINT       PRIMARY KEY,
    in_vertex_id  VARCHAR(255) NOT NULL REFERENCES vertex (id),
    out_vertex_id VARCHAR(255) NOT NULL REFERENCES vertex (id),
    name          VARCHAR(255) NOT NULL,
    scope         VARCHAR(255) NOT NULL,
    version       INT          NOT NULL,
    date_created  TIMESTAMP,
    date_updated  TIMESTAMP,
    UNIQUE (in_vertex_id, out_vertex_id, name, scope)
);

CREATE TABLE vertex_property (
    id             BIGINT       PRIMARY KEY,
    vertex_id      VARCHAR(255) NOT NULL REFERENCES vertex (id),
    scope          VARCHAR(255) NOT NULL,
    property_key   VARCHAR(255) NOT NULL,
    property_value VARCHAR(255) NOT NULL,
    version        INT          NOT NULL,
    date_created   TIMESTAMP,
    date_updated   TIMESTAMP,
    UNIQUE (vertex_id, scope, property_key)
);
```

## 三、交付结果

- **极简团队 3 个月按期交付**：整个重构由我带着 **1 名后端实习生 + 1 名前端初级开发**在 3 个月内完成并按期交付，且配齐了全套**单元测试与集成测试**——后续团队非常敢改代码、敢上线，没有沦为「不敢动」的新历史债。
- **边际交付成本断崖式下降**：这套系统后来陆续交付了多个客户，几乎只需要一个人改一下前端界面即可上线，后台和底层架构几乎不用动，剩下的基本只有部署成本。
- **把变化关进应用层**：后续新增或调整属性只需在应用输入侧处理，不再触发改 SDK 与全量重建库。
- **保留长期演进退路**：存储层通过规范接口解耦，系统不再被单一引擎的缺陷绑死。
