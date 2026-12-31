---
title: 知识图谱重构：用 PostgreSQL 三表模型与存储抽象替代专用图谱
summary: 面对固定交付工期，老系统到底该修还是推倒重来？核心判据不是代码丑不丑，而是底座有没有结构性硬伤。
order: 2
kind: personal
---

# 知识图谱重构：用 PostgreSQL 三表模型与存储抽象替代专用图谱

本文是 [软件工程世界观：从需求到交付](/principles/software-worldview) 在知识图谱重构中的一次完整落地。面对已经锁死的交付工期，老系统到底该修还是推倒重来？我用来判断的不是代码丑不丑，而是底座有没有结构性硬伤。当改旧系统要沉没掉的时间必然把交付拖死时，重建反而是唯一可控的路。

另一个被普遍高估的说法是：做知识图谱就必须上 Neo4j 这类专用图数据库。当图谱需要嵌进业务系统、而且查询深度可控时，关系型数据库在业务兼容性、联合查询和事务一致性上更合适。

## 工期锁死之后，先判断能不能修

这个知识图谱项目在我接手前已经做了一年，始终没有拿出能交给客户的东西。时间不够了，才转到我这里。客户对系统有三个明确要求：检索性能、属性扩展性、查询灵活度。剩下的交付时间已经锁死。

公司原有的知识图谱系统有根本性的架构硬伤，打补丁补不出来。客户需求一变、每增加一个属性，就要改 SDK 并重新建库。每次重新建库都极其耗时，人力和工期会被吃掉。交付时间已经锁死，继续在原底座上修补，光是反复改 SDK、重建库，就足以把项目拖垮。原有图谱在灵活筛选和检索性能上本来就有天花板，再往上堆代码也突破不了底座的上限。

看到这里，判断其实已经清楚：时间不值得耗在旧底座上，症结在硬伤，不在表面代码。

## 用 PostgreSQL 重做底座

于是我直接废弃了公司原有知识图谱，用 PostgreSQL 重新设计了一套领域模型与存储架构。

领域模型收敛成三个核心抽象：本体（`vertex`）、关系（`edge`）、属性（`vertex_property`）。三张表都是完全结构化的，不用 JSONB。用行级稀疏存储替代强结构化宽表，同时把关系型数据库的结构化索引能力全部留下来。

稀疏属性最大的风险，是慢慢变成脏数据的垃圾场。我的取舍是：约束放在输入侧做校验和规范，而不是写死在存储表结构上。这样业务属性的变化全部在应用层解决，彻底不碰数据库结构，更不需要改 SDK 或重建库。存储侧保持稳定，变化被关在应用层。

关系表和属性表上都加了 `scope`，并纳入复合唯一键。它同时做两件事。一是控制数据可见性，让不同视角下的筛选更灵活；二是表达上下文语义，比如「本体 A 与本体 B 在某个特定条件（`scope`）下的关系或属性」。

多跳查询是支持的，但单次查询最多两跳，这是硬限制。我不拿关系型数据库去扛没有边界的深度图遍历，而是用清楚的边界，换可控的关联查询性能、跨业务表联合查询，以及事务一致性。

实现上又抽出一套标准存储接口，把上层领域模型和底层引擎解开。底层可以是 PostgreSQL，也可以换成 MongoDB，或其他满足规范的引擎。理论上也能接回公司原有图谱，只是原图谱有一部分能力天然不支持。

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

## 三个月交出去之后

整个重构由我带着 1 名后端实习生和 1 名前端初级开发，在 3 个月内完成并按期交付，而且配齐了全套单元测试与集成测试。后来团队改代码、上线都比较敢，没有变成一套不敢动的新历史债。

这套系统后来陆续交给多个客户。几乎只需要一个人改一下前端界面就能上线，后台和底层架构几乎不用动，剩下的基本只有部署成本。后续新增或调整属性，也只在应用输入侧处理，不再触发改 SDK 和全量重建库。

存储层已经通过规范接口解耦，系统不再被单一引擎的缺陷绑死，后面要换引擎也还有退路。
