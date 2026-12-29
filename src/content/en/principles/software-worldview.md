---
title: "A software engineering worldview: from chaos to delivery"
summary: "The messier things are, and the worse the code, the more you have to steady yourself and keep a clear head: don't start with what is wrong now. Start with what this thing ought to look like when it is right."
order: 1
---

# A software engineering worldview: from chaos to delivery

I've been doing this work for 17 years. I rarely walk into a project where the conditions are all in place and we start from zero. Most of the time, what I inherit is a system that is already in trouble.

The method below was not worked out in an ideal setting. It helps when things are going well. It helps even more when requirements are out of control, the deadline is tight, and the legacy is heavy. The messier the situation, and the worse the code, the more you have to steady yourself and keep a clear head: **don't start by asking what is wrong right now. Start by asking what this thing ought to look like when it is right.** Once that right shape is standing there as a reference, you can look back at the present and tell root causes from symptoms.

Often the old system is past saving. Under the constraints you actually have, the job is close to rebuilding a correct structure from scratch.

## 1. Requirements are chaos by nature

Software takes the flow of information in the real world, the business rules, and the decision logic, abstracts them, and freezes them into a computation that can run — so that a requirement can be met.

And real requirements come with chaos already in them: they keep changing, you can't see them all, and complexity grows in a nonlinear way. Home renovation makes this obvious. Before anyone starts, people only say they want it to "feel comfortable to live in" — the lights should work, the water should be hot, there should be somewhere to put things. Once you open the walls, the layout, the wiring, the storage, and the budget are tangled together, and people keep changing their minds while the work is going on. Nobody can hand you a list on day one that will never change. That is what software is dealing with. As more of the world gets computerized, a system is no longer taking on a single problem. It is taking on a knot of problems, plus a pile of mixed-in conditions.

So before you write software, the first step is not picking a technology. It is taking the chaos apart — that is system analysis. The order is clear: read the problem first, then set the trunk.

## 2. Read the problem, set the trunk: the bridge from business to technology

When I face that knot of chaos, I read the problem first. A renovation does not start by knocking down walls. You first have to see the **conditions** and the **goal**: the floor plan, the budget, and who lives there are the conditions; how this household actually needs to live is the goal. Software is the same. Breaking things down comes later. First you identify the main problem the system has to solve, stand that up as the trunk, and draw a hard line between "the core value" and "the supporting needs you cannot skip."

The trunk is the one thing that, if you pulled it out, the whole matter would collapse. In a renovation, the trunk is the main layout and the circulation. Lock those first. Midway someone says "add a bar counter." Set it aside. Don't let it hijack the structure. Software is the same. In a CRM, the core value is customer information. That is the trunk. Access control is supporting work you cannot skip, but it is not the trunk.

Once the trunk is standing, you hang the other requirements on it, module by module, level by level. The top-down hanging itself will surface contradictions, gaps, and fake requirements, and the relationships among requirements become visible as you go. Some asks sound urgent. They are really just a sentence that got inserted for the moment. The details and additions out on the leaves will keep changing. But the map made of the core goal and the main modules has already, more or less, set the **system boundary** and **each module's boundary**. What is in, what is out, and how far each module goes — that map can already answer those questions.

<figure class="handbook-diagram">
<img class="diagram-light" src="/images/diagrams/worldview-trunk-en-light.webp" alt="Reading the problem and setting the trunk: chaotic requirements go through that reading, givens and goal are separated, the core trunk is pulled out, then modules are hung top-down and the boundaries are pinned." width="960" height="1632" decoding="async" />
<img class="diagram-dark" src="/images/diagrams/worldview-trunk-en-dark.webp" alt="Reading the problem and setting the trunk: chaotic requirements go through that reading, givens and goal are separated, the core trunk is pulled out, then modules are hung top-down and the boundaries are pinned." width="960" height="1632" decoding="async" />
<figcaption>Read the problem and pull out the trunk first. Then hang the modules on it and pin the boundaries.</figcaption>
</figure>

Up to this point, none of the work has anything to do with technology. It is still the most important step in bridging business and technology.

## 3. What engineering receives is a tree, not chaos

Once you have crossed that bridge, engineering is no longer looking at a knot of chaos. It is looking at a tree with a clear trunk and clear edges.

The basic principle of technical architecture is **high cohesion, low coupling**. Things that belong together sit together; things that don't should not be welded shut. Electrical, plumbing, masonry, and carpentry each own their scope, and they hand off through standard drawings and reserved outlets. Moving one socket should not mean tearing down half a wall. The hard part is not reciting the principle. The hard part is **the tradeoff**. You cannot just split things mechanically.

The ruler for that tradeoff is controlling entropy. Entropy means mess multiplies on its own. If people start running exposed wires and rerouting pipes on the fly, halfway through nobody knows what is inside the walls. Modules are the same. Change piles up inside them. If you don't draw a line, the mess seeps from one end to the other. Different modules gain entropy at different speeds. The core move is to set rules, set boundaries, and govern them separately, **keeping entropy inside the module**, so that high-frequency change does not contaminate the stable core.

The rule for handling change is: close against what is settled, open toward what will change. Load-bearing walls and concealed wiring and plumbing are the foundation; changing them is expensive, so you close over them and freeze them. Furniture, lighting, and finishes sit behind standard outlets, so they can change anytime — don't weld them to the wall. Freeze the stable core goal and the contracts that close over it. Isolate the leaves that keep evolving, and leave openings for them to grow.

<figure class="handbook-diagram">
<img class="diagram-light" src="/images/diagrams/worldview-entropy-en-light.webp" alt="The boundary between what is settled and what will change: the stable core is closed to what is settled, the outer layer is open to change, a contract closes over the middle, and entropy stops at the boundary instead of leaking inward." width="960" height="1128" decoding="async" />
<img class="diagram-dark" src="/images/diagrams/worldview-entropy-en-dark.webp" alt="The boundary between what is settled and what will change: the stable core is closed to what is settled, the outer layer is open to change, a contract closes over the middle, and entropy stops at the boundary instead of leaking inward." width="960" height="1128" decoding="async" />
<figcaption>Keep what is settled in the core. Leave change on the outside. The contract holds entropy at the boundary.</figcaption>
</figure>

## 4. The order of landing: organize first, then tolerate faults, then deliver

Turning architecture into a running system takes three steps, and you cannot reverse the order. A renovation follows the same order: lock the drawings and the sequence first, then talk about the rest.

1. **Organize first**: get the modules and the functions into the right shape, and make the smallest system. If the drawings and the sequence are not standing, everything after that is rework.
2. **Then tolerate faults**: fault tolerance extends that smallest system. It is not complexity you pile on before the structure is standing. In a renovation, separate circuit breakers and inspection hatches keep one fault from taking down the whole house — that is as far as the picture needs to go. In software, that is async, retry, and compensation.
3. **Then deliver**: delivery is the finished thing after that extension. Before anyone moves in, run the pressure tests and the electrical checks in stages, and only then live there.

<figure class="handbook-diagram">
<img class="diagram-light" src="/images/diagrams/worldview-steps-en-light.webp" alt="Three steps, in order: organize first — set the rules and the boundaries; then tolerate faults — async, retry, compensate, degrade; then deliver — verify, canary, make it reversible. The order cannot be reversed." width="960" height="1512" decoding="async" />
<img class="diagram-dark" src="/images/diagrams/worldview-steps-en-dark.webp" alt="Three steps, in order: organize first — set the rules and the boundaries; then tolerate faults — async, retry, compensate, degrade; then deliver — verify, canary, make it reversible. The order cannot be reversed." width="960" height="1512" decoding="async" />
<figcaption>Get the smallest system organized first. Then stack fault tolerance. Deliver last. The order cannot be reversed.</figcaption>
</figure>

---

How this set of principles landed in a multi-tenant financial system is in [Multi-tenant securities-backed lending (SBL 5.5) and the configuration-center rebuild](/en/cases/sbl-config-center). How it landed in rebuilding a knowledge-graph foundation is in [Rebuilding a knowledge graph: a three-table PostgreSQL model and a storage abstraction instead of a specialist graph](/en/cases/knowledge-graph-pg-refactor). How it landed in integrating multiple security-scanning engines is in [A multi-engine security scanning platform: from synchronous waiting to async contracts, a translation layer, and a vulnerability graph](/en/cases/security-integration-platform).
