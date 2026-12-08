---
title: "LangChain：内部 GTM Agent 要发邮件就给销售开工单；客服把同类可验收工单交给 Agent 关单"
description: "LangChain 内部 GTM Agent 帮销售做外呼、回进线和盯账号，发邮件和 LinkedIn 要人批就开一张工单。客服侧人开工单、Agent 关单，用来量 ROI。"
url: "https://www.langchain.com/blog/unreasonable-effectiveness-of-ticketing-systems-for-agents"
source: "LangChain Blog"
pubDate: 2026-12-06
edition: "2026-12-08"
editionType: daily
tags: ["应用技巧", "Agents"]
author: "Harrison Chase"
---

### 结论

[LangChain](https://www.langchain.com/blog/unreasonable-effectiveness-of-ticketing-systems-for-agents) 这篇不是再发一遍「给 Agent 换一个更会聊的窗口」。**Harrison Chase** 写的是他们已经怎么处理「Agent 在干活，人和 Agent 却对不齐这张活做完没有」。工单听起来像旧工具，原文把它写成沟通方式：谁开、谁做，决定这张单解决的是「怎样算做完」、等人批准，还是把长活拆开。已经发生的用法写在原文里：LangChain 内部 **GTM Agent**（获客那条线：外呼、回进线、盯账号）后台一直跑，发邮件和 LinkedIn 要人批就给每位销售开一张待办；客服侧人开工单、Agent 关单，因为活同类、独立、人容易列也容易验收，关单就能量 **ROI**（投入有没有换来结果）；**Factory** 的 **workstreams**（工作流：Agent 自己盯长目标，还会派子 Agent）则让 Agent 给自己或子 Agent 开工单，用来记住长活拆成了哪些件。发给客户的邮件、关掉的客服单，仍由人看过再定。

### 要点

- **先拆掉「要自动化就要另做一套指挥台」这层，不是再换一个更会写回复的模型。** 原文写 Databricks 的 **Ali Ghodsi** 谈企业怎么让 Agent 进内部流程：各家流程不同，但适合下手。钥匙是工单——要自动化，先给它开一张单，做完就关。客服已经有工单，所以 Agent 容易接进去；没有现成系统的，也可以新开一套。人还是决定哪张单能关的人。

- **人开工单、Agent 去做：要同类、独立、人容易列清单也容易验收，不要一上来丢给它没人能判对错的活。** 原文说这一格现在跑得最好的是客服。**Decagon** 是原文点名的客服 Agent 公司。工单让「做完」看得见，才能把结果和 ROI 对上，也才有一个可以反复改进 Agent 的指标。这格解决的是评测和规格：这件事怎样算做完、做对。

- **Agent 开工单、人去做：给后台一直跑、敏感动作要人点头的 Agent 用，不要让它卡在聊天窗里等你回。** LangChain 内部 GTM Agent 帮销售做外呼、回进线、盯账号；它主动、一直在跑，但还不是完全自治。发邮件、发 LinkedIn 仍要人在环。每位销售有一块看板，只看 Agent 卡在自己身上的待办。这格解决的是异步等人点头：Agent 不等你坐在对话框里，把要批的动作写成工单。

- **Agent 给 Agent 开工单：给会盯长目标、还会派子 Agent 的系统用，不要把整段长活塞进同一段上下文。** Factory 的 workstreams 里，Agent 推进长目标时会派子 Agent。活只记在上下文里对不齐。于是给 Agent 自己一套工单：进展中给自己或子 Agent 开单，主要给系统用、不是给人看。这格解决长活状态和 Agent 之间的沟通。

- **四种不是固定身份。** 原文写 GTM 团队希望：人先帮 Agent 做完前几张单，Agent 从中学会，开始自己关单，走进 Agent 给 Agent 做的那一格。

### 怎么做

面向已经让 Agent 做外呼或客服，却还在聊天窗里对不齐「这张活做完没有、要不要人批」的 junior：不必复制 Linear、Decagon 或 Factory 这个名字，按同一组顺序挡一遍。

1. **先点名一件真实的活。** 「客服里大量同类、人能验收的问询」「销售外呼写好了，发出去要人批」「长目标会派子 Agent，上下文记不住拆了哪些件」。写成对方能听懂的一句话：沟通走工单，发给客户或关掉的单必须人点头。这是应用问题，不是再做一个指挥台。

2. **先写清谁开、谁做，不要先挑工具名。** 人开、Agent 做：适合同类、独立、容易验收（客服）。Agent 开、人做：适合后台一直跑、发邮件这类要人批的动作（GTM）。Agent 开、Agent 做：适合长活和子 Agent（Factory 的 workstreams）。谁开谁做决定这张单解决的是评测、等人批准，还是把长活拆开。

3. **要自动化就开工单，做完就关，不要另做一套只有 Agent 看得懂的状态。** 原文对 Ali Ghodsi 那句的用法是：企业内部流程各家不同，工单是同一把钥匙。客服已经有工单的，把 Agent 接进去；没有的，可以新开。关单是验收，不是聊天记录里的「我做完了」。

4. **用关单来量，不要只看 Agent 说自己做完了。** 客服那一格原文写得很直：工单让做过的活看得见，才能对上 ROI，也才有一个可以反复改进的指标。GTM 那一格验收的是销售看板上「卡在我这儿要批的邮件」能不能处理完，不是对话框还开着。

5. **人还是放行的人。** Agent 可以关客服单、起草外呼、给子 Agent 拆活。哪封邮件能发出去、哪张客服单能关、哪条长目标能继续派活，仍由负责人看过再定。

### 关键图表

![工单按谁开、谁做分成四格：客服是人开 Agent 做，LangChain GTM Agent 是 Agent 开人批](https://cdn.prod.website-files.com/65c81e88c254bb0f97633a71/6b15df6c13f121e02623af94_6b15df009cd9141ebe34e1a8_ticketing-systems-matrix.png)
*LangChain 原文的四格：客服把同类可验收的工单交给 Agent 关单，用来量 ROI；内部 GTM Agent 要发邮件、发 LinkedIn 就给销售开待办；Factory 的 workstreams 让 Agent 给自己或子 Agent 开工单。发给客户的内容仍由人看过再定*
