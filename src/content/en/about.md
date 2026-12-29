# About Mi Guoliang

Software engineer and systems architect for 17+ years, based in Changsha.

This is not a blog that updates in chronological order. I use this site as a personal handbook: engineering principles, ways of looking at systems, and cases from real work. I am not good at writing at length. What I leave here are judgments I have tested again and again in actual projects.

## 17 years, the points that mattered

- **2009 – 2011 · Tencent (Software Engineer)**: Where the engineering basics started, and where I first worked on large systems with other people.
- **2011 – 2015 · Founder Securities (Technical Director)**: Technical management for financial systems, and building the core ones.
- **2015 – 2022 · 牧米 (Technical Director)**: Seven years leading a team. I owned the work of taking complex industrial systems — silicon storage logistics and trading in Yunnan among them — from nothing to something that could keep evolving.
- **2022 – 2024 · 四方天箭 (Systems Architecture Expert)**: Led the rebuild of complex data systems, including a knowledge graph. Later joined the company's technical decision committee as a systems architecture expert, reviewing architecture and technology choices across projects.
- **2024 – 2025 · Hunan Fanlian Xin'an / 湖南泛联新安 (Chief Architect)**: Led a cloud-native microservice stack, a private high-availability architecture on an internal network (including on-site rollout), and the engineering of an AI tool for speeding up development (DTCoder).
- **2025 – 2026 · 长沙蜜獾信息科技 (Senior Architect)**: Led the architecture rebuild of a multi-tenant securities-backed lending system (SBL 5.5) and delivered a configuration-center system that covers every environment.

## The kind of problem I usually take on

What I am often handed is an old system whose boundaries are unclear, whose history is heavy, and whose coupling has already run away. I don't patch along the old holes. I sort out the trunk first, then rebuild a structure that can still evolve, inside the constraints that actually exist. Some of those projects are close to doing it from scratch.

Another kind of problem is business difference grown into the code: one branch per customer, more than anyone can change or test. I pull the high-frequency change out of the code and turn it into data and rule contracts that stay under control. Integrating several parties' systems is similar — it is not enough to draw an architecture diagram. You have to pin the API contracts, put up an isolation and translation layer and a fault-tolerance loop, and get a private high-availability deployment actually running.

The messier the situation, the less you can patch along the old holes. The hard part of architecture is not the principle. It is the tradeoff: the ruler for a split is controlling entropy, closing against what is settled, opening toward what will change. The order is organize first, then tolerate faults, then deliver — pile on complexity before the structure is standing, and the system only runs away faster. A sense of boundary matters more than flexibility. "It can do anything," with no edge, always ends as something nobody can change.

## Contact

- Email: `boymgl@qq.com`
- GitHub: [github.com/miguoliang](https://github.com/miguoliang)
