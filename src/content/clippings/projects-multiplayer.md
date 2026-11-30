---
title: "Cursor：值班换人还要给 Agent 补现场；内部团队用多人 Project，接手的 coordinator 已知道在飞的活"
description: "Cursor 工程师用多人 Project 跑值班：交接时 coordinator 先核对，已知道在飞的活、没人管的问题和 Linear。进行中的活可直接交给接手的人的 Agent。"
url: "https://cursor.com/blog/projects-multiplayer"
source: "Cursor"
pubDate: 2026-11-10
edition: "2026-11-30"
editionType: daily
tags: ["应用技巧", "Cursor"]
author: "Aryaman Khandelwal"
---

### 结论

[Cursor](https://cursor.com/blog/projects-multiplayer) 这篇不是再发一遍「给 Agent 加一个共享文件夹」。**Aryaman Khandelwal** 写的是他们自己已经怎么处理「值班换人，接手的人还要给自己的 Agent 重新讲一遍现场」。9 月上线的 **Projects** 是一个人指挥一队 Agent；现在 **multiplayer**（多人）：把同事请进同一个 Project，一起计划、开发和上线。验收写在原文里：好几支内部团队已经用共享 Project 跑 **on-call**（值班：轮流盯线上问题）。最近有工程师从同事手里接班，他的 **coordinator**（协调者：不写代码、只调度别的 Agent 的那只）先核对现状，已经知道哪些活还在飞、哪些问题没人管、哪些事故和笔记要交接，以及该盯哪些频道、**Linear** 看板和线程。进行中的活还可以直接交出去，接手的人的 Agent 接着干。人还是决定这次值班能不能交出去的人。

### 要点

- **先拆掉「每人各养一份 Agent 上下文，换班就从零补」这层，不是再换一个更会记笔记的模型。** 原文把卡住的点写得很具体：Agent 的上下文现在按人隔离，新同事得先自己建一份，才能把 Agent 派上。Project 里每人仍有自己跟 coordinator、干活 Agent 的一对一聊天；另外加一层共享上下文，放需求、图、规格和设计稿。这层建一次，跟着团队的活变厚。一个人聊天里定下来的事，Project 里每只 Agent 都能读到。新人被请进来时，现场已经配好，不用再讲一遍。人还是决定哪份规格能进共享层的人。

- **值班交接要验收「接手的 coordinator 已经知道现场」，不要只看「两人进了同一个房间」。** 原文写他们自己最明显的用法就是值班：好几支团队把轮值放进共享 Project。有工程师接同事的班，coordinator 先核对，再接着干。它已经知道在飞的活、没人管的问题、要交接的事故和笔记，以及该盯的频道、Linear 和线程。进行中的活可以整段交出去。人还是决定这次班能不能交、哪条事故还要人跟的人。

- **两个人同时改同一块时，让双方的 coordinator 先对齐顺序，不要等最后撞 PR。** 原文举了两件日常：工程师在产品页加评论，设计师同时在改这页，两边的 coordinator 先发现重叠，评论直接做进新设计，后面不用返工；你的功能在读库，同事在改表结构，两边的 Agent 先定先做哪一步，避免收尾才撞上 **merge conflict**（合并冲突：两份改动改了同一处，合不进去）。共享任务板要能看到谁在做、各人的 Agent 在干什么、每条任务背后的 **PR**（拉取请求：给同事审的改动）。人还是决定哪条 PR 能合的人。

### 怎么做

面向已经能让自己的 Agent 改仓库，却还要在值班换班、跨职能并行时给下一只 Agent 重新讲现场的 junior：不必复制 Cursor Projects 这个名字，按同一组顺序挡一遍。

1. **先点名一件会在换人或并行时丢上下文的真活。** 「值班交班，接手的人还要给 Agent 补哪些问题没人管」「产品页一边加评论、一边改设计，收尾才发现要返工」。写成对方能听懂的一句话：共享现场和起草可以自动，交班和合并必须人点头。这是应用问题，不是再换一个更会记笔记的模型。

2. **先把需求、图、规格和任务板放到下一只 Agent 也能读的共享层，不要只丢一句「你看一下值班」。** 原文的入口是左侧导航新建 Project，再邀请同事。每人仍保留自己的聊天；共享层放需求文档、图、技术规格和设计稿。没有这些，接班只会变成另一段无法核对的摘要。

3. **用一次真的交接或一次并行改动验收，不要只看「两人能进同一个 Project」。** 「接手的 coordinator 有没有先核对再接着干」「在飞的活、没人管的问题、Linear 和频道有没有带上」「产品页和库表这种重叠，有没有在撞 PR 之前对齐顺序」。原文验收值班的是：接班的人的 coordinator 已经知道现场；进行中的活可以整段交给接手的人的 Agent。

4. **人还是放行的人。** Agent 可以读共享上下文、盯频道和看板、对齐重叠的活、接着干交过来的任务。这次班能不能交、哪条事故还要人跟、哪条 PR 能合，仍由负责人看过再定。

### 关键图表

![Cursor Projects：工程师、设计师和 PM 各有 coordinator，共享计划、文档、设计和任务](https://ptht05hbb1ssoooe.public.blob.vercel-storage.com/assets/uploads/projects-mp-UBYHzU2mlANxiKl3n44qnRePiRTOgt.jpg)
*Cursor 原文配图：多人 Project 里，同事和各自的 coordinator、干活 Agent 共用一层计划、文档、设计和任务。值班交接时，接手的 coordinator 已经知道在飞的活*
