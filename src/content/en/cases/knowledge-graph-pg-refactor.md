---
title: "Rebuilding a knowledge graph: a three-table PostgreSQL model and a storage abstraction instead of a specialist graph"
summary: Facing a fixed delivery date, should you repair the old system or start over? The test is not whether the code is ugly. It is whether the foundation has a structural injury.
order: 2
---

# Rebuilding a knowledge graph: a three-table PostgreSQL model and a storage abstraction instead of a specialist graph

This is [A software engineering worldview: from chaos to delivery](/en/principles/software-worldview) landed, all the way through, in a knowledge-graph rebuild. Facing a delivery date that was already locked, should you repair the old system or start over? What I used to decide was not whether the code was ugly. It was whether the foundation had a structural injury. When the time you would sink into changing the old system was bound to kill the delivery, rebuilding was the only path still under control.

Another claim that gets more credit than it deserves: to do a knowledge graph you must use a specialist graph database like Neo4j. When the graph has to sit inside a business system, and the query depth is under control, a relational database is a better fit — for working with the business, for joining queries, and for transactional consistency.

## After the deadline locked, decide whether it can be repaired

This knowledge-graph project had already been going for a year before it came to me, and it still had nothing you could hand to a customer. Time had run out. That is when it landed here. The customer had three clear requirements of the system: retrieval performance, room to extend attributes, and flexibility of query. The remaining delivery time was already locked.

The company's existing knowledge-graph system had a structural injury in the architecture. Patching would not produce what we needed. Every time the customer's needs changed, every new attribute, you had to change the SDK and rebuild the database. Each rebuild ate a great deal of time, people, and calendar. With the delivery date locked, staying on the old foundation and patching — just the cycle of changing the SDK and rebuilding the database — was enough to wreck the project. The old graph already had a ceiling on flexible filtering and retrieval performance. Piling more code on top of it would not break through what the foundation could do.

At that point the judgment was already clear: the time was not worth spending on the old foundation. The problem was the injury, not the code on the surface.

## Rebuilding the foundation on PostgreSQL

So I discarded the company's existing knowledge graph and designed a new domain model and storage architecture on PostgreSQL.

The domain model collapsed into three core abstractions: the entity (`vertex`), the relation (`edge`), and the attribute (`vertex_property`). All three tables are fully structured. No JSONB. Row-level sparse storage took the place of a rigidly structured wide table, and every structured-index capability of a relational database was kept.

The largest risk with sparse attributes is that they slowly become a dump of dirty data. The tradeoff I made was: put the constraints on the input side, as validation and rules, instead of freezing them into the storage table. Business-attribute changes are then all handled in the application layer. You never touch the database structure, and you never have to change the SDK or rebuild the database. The storage side stays stable. Change is shut in the application layer.

I added `scope` on both the relation table and the attribute table, and folded it into the composite unique key. It does two jobs at once. One is controlling data visibility, so filtering from different viewpoints stays flexible. The other is expressing meaning in context — for example "the relation or attribute of entity A and entity B under a particular condition (`scope`)."

Multi-hop queries are supported, but a single query is hard-capped at two hops. I do not ask a relational database to carry unbounded deep graph walks. I trade a clear boundary for association-query performance you can control, joins across business tables, and transactional consistency.

In the implementation I also pulled out a standard storage interface, and unhooked the domain model above it from the engine below. The bottom can be PostgreSQL, or MongoDB, or another engine that meets the spec. In theory it could also plug back into the company's original graph. Some of that graph's capabilities simply are not there.

### The three-table model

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

## After we handed it over in three months

The whole rebuild was me with 1 backend intern and 1 junior frontend developer. We finished it in 3 months and delivered on time, with a full set of unit tests and integration tests. After that the team was reasonably willing to change the code and ship it. It did not become a new pile of history that nobody dared to touch.

This system later went to several customers in turn. It was almost enough for one person to change the frontend and go live. The backend and the underlying architecture barely moved. What remained was mostly the cost of deploying. Adding or adjusting attributes later is also handled only on the application input side. It no longer triggers an SDK change or a full database rebuild.

The storage layer is already decoupled through the spec interface. The system is no longer tied to the defects of a single engine, so there is still a way out if the engine has to change.
