---
title: "A multi-engine security scanning platform: from synchronous waiting to async contracts, a translation layer, and a vulnerability graph"
summary: The place a systems-integration project most easily runs away is never that one sub-tool cannot be written. It is that the platform never stood up a boundary and a spec.
order: 3
---

# A multi-engine security scanning platform: from synchronous waiting to async contracts, a translation layer, and a vulnerability graph

This is [A software engineering worldview: from chaos to delivery](/en/principles/software-worldview) landed, all the way through, in integrating several security-scanning engines. The place a systems-integration project most easily runs away is never that one sub-tool cannot be written. It is that the platform never stood up a boundary and a spec. When the platform is forced to accommodate each tool's synchronous runtime, drifting formats, and the development pace of outside organizations, the whole thing will not run.

## Why it would not run when I arrived

The company itself was not in the platform business. It had taken on a large number of scanning modules in a large security-testing project, so the integration-platform work came in with them. The system had to scan binary files and source files from several angles and test them for security — static analysis, unit tests, fuzzing, composition analysis, vulnerability discovery, and other heterogeneous tools — and it was supposed to accumulate a vulnerability knowledge graph.

When I arrived, the project had already been going 1–2 years, had never reached a deliverable standard, and the previous chief architect had left. After I took it apart, the system in fact would not run.

The old system used one API to dispatch a job, then sat and waited synchronously for every sub-tool API to return. That is not an async architecture at all. Long-running work like fuzzing and vulnerability discovery is slow to build in the first place, and it was only integrated later. Early on they only ran the fast jobs. Mid-project acceptance was passed by stuffing data into the database by hand, which hid the injury in the architecture. It only fully surfaced just before final acceptance. Run it, and it died.

The tools could more or less run on their own, but they failed easily, and the time they took varied wildly. Output formats were completely heterogeneous, and each tool's own version kept changing, so aggregating results was very hard. Besides the internal modules, scanning tools from outside organizations had to be wired in. Everyone's schedule was different, and joint debugging was a long argument. The vulnerability knowledge graph that had been planned was still blank when I arrived.

## Stand the platform boundary up first

I did not keep patching the old synchronous API. I stood the boundary between the platform and the subsystems up first, and went on in the order "organize first, then tolerate faults, then deliver."

Once I understood what each subsystem was for, the platform published a unified API spec, and turned joint debugging from a point-to-point argument back into a contract problem. A subsystem had to provide a job-accepting API and a status-query API. Ownership of parameters was written down too: which parameters the platform generates, which parameters the subsystem must pass back unchanged. On the platform side we defined a callback API and a heartbeat. Outside organizations only had to line up with the spec.

We could not wait on their development pace. I mocked every subsystem, in full, on the platform side. The point was not a fake demo. It was to verify the platform's own critical capabilities on their own: job lifecycle, dispatch, result reporting, and whether compensation held up in failure cases. The platform had to close its own loop first. Only then could it take a real tool.

Then I dropped the single-API synchronous wait, and switched to async dispatch, heartbeat, status query, callback, plus compensation. Slow jobs like fuzzing and vulnerability discovery, and tools that failed easily, were isolated in their own lifecycles. One point going slow or going down no longer took the whole scanning chain with it.

Heterogeneous results from many tools and many versions will still change. Here I stayed closed to what is settled and open to what will change: the platform core only recognizes one unified standard result format. Data translation is peeled off entirely into its own layer (adapter / translator). After a tool reports in, it is routed by tool type and version to the matching translator, then the platform core API is called to store and aggregate. After that, if any scanning tool upgrades or changes its output format, the only thing you touch is the matching translator. The platform core logic and APIs do not change.

The vulnerability knowledge graph was blank. I did not bring in another specialist graph database. I reused the PostgreSQL three-table model (`vertex`, `edge`, `vertex_property`) plus `scope` that had already been proven. On the business side it accumulates two layers of relation: software / firmware ↔ component, and component ↔ vulnerability. Queries fall naturally inside two hops. That avoids the operations and transaction burden of a specialist graph database, and it sits together with the platform's own business tables.

## After final acceptance

The whole chain of heterogeneous tools — including long-running fuzzing and vulnerability discovery — ran stably, passed final acceptance, and was delivered. The earlier state of stuffing data into the database by hand to get through a review ended there.

This PostgreSQL three-table knowledge-graph approach later landed in a new business domain with no resistance, and it was reused across companies. Standing the abstraction up first, then building on it, is something you can take with you.
