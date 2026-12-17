---
title: "GitHub Copilot Evals：先写验收再写 skill；会议纪要转待办必须有负责人，过一次不够再跑三遍"
description: "Ronnie Geraghty、Kay Venkatrajan：用 Copilot Evals 把周报、会议纪要转待办这类反复活写成可跑的验收。先空 skill 再写评测，失败要分清 skill 还是评测；同一套用例再比模型的对错、耗时、token 和额度。"
url: "https://blog.github.com/ai-and-ml/github-copilot/how-to-use-evals-to-make-github-copilot-more-effective"
source: "GitHub Blog (AI & ML)"
pubDate: 2026-12-16
edition: "2026-12-17"
editionType: daily
tags: ["应用技巧", "GitHub Copilot"]
author: "Ronnie Geraghty, Kay Venkatrajan"
---

### 结论

[GitHub](https://blog.github.com/ai-and-ml/github-copilot/how-to-use-evals-to-make-github-copilot-more-effective) 这篇不是再教你写一条更长的提示词。**Ronnie Geraghty** 和 **Kay Venkatrajan** 写的是：你已经用 **skill**（给 Copilot 的可复用说明书，通常是一份 `SKILL.md`）让它干周报、把会议纪要收成待办、审 pull request 描述这类反复活，但换一份笔记、换一个模型，它还会漏负责人、把讨论当成任务、或编一个纪要里没有的截止日期。**Eval**（评测）就是把「什么叫做对」写成可重复跑的检查：跑任务，对照你期望的结果。他们用「会议纪要转待办」当例子：每条待办必须有负责人，没有就写 `Owner needed`，不要猜。先写一个几乎空的 skill，再写 eval，再让 skill 去过评测；过一次不够，再跑三遍看稳不稳。同一套用例还可以拿来比三个模型的对错、耗时、**token**（模型读写的文本片段）和 Copilot AI 额度。人仍决定什么叫合格，以及评测花出去的额度值不值。

### 要点

- **先点名一件你每周都在纠正的活，再写可判断的成功标准，不要先堆 skill 指令。** 原文点名的活是写周报、把会议纪要收成待办、审 PR 描述。你可以自己点名，也可以让 Copilot 翻最近会话：哪几件事你总在重复说明、总在改结果。标准要具体到「拿着一份输出，能说它过还是不过」。原文把「写短一点」改成「五条以内」：后者可以数，前者只能感觉。会议纪要那条活写得很死：列出每个人答应做的事；有截止日期就带上；讨论不要混进待办；没有负责人就标 `Owner needed`，不要猜。评测会吃 Copilot AI 额度；默认不先跑，你可以先看工具、权限和费用再批。

- **Eval 测的是 skill，所以先建一个几乎空的 skill，再写评测。** 空 skill 只有名字和一句描述，还没有操作说明。这样你先知道「过关长什么样」，再写指令。评测有两块：**stimuli**（测试用例：一份真实输入配一条请求）和 **graders**（每条用例下的判分规则）。用例要从你的真活里挑，至少含一次你曾经改过的结果，比如某条任务没有负责人。请求里不要写出 skill 的名字，让 Copilot 自己判断该不该加载——和平时干活一样。少一条硬性要求，对应的 grader 必须失败；措辞不同、多带了一点输入里已有的细节，正确结果仍应通过。

- **失败先分清是 skill 不好，还是评测写歪了，不要一失败就改指令。** 过严、含糊、测的不是你的真活，或评测根本没跑起来，都可能报失败。原文让 Copilot 逐条讲：该改 skill，还是该改 eval。只有标准或真活对不上时，才动 grader 或用例。一次只改一处，再跑，在 **GitHub Copilot Evals Canvas**（用来起草、保存、跑评测和看结果的画板）里把这次和上次并排看。有帮助就留下，没帮助就撤。过关之后立刻检查两件作弊：grader 被放松了，或测试用例里的细节被抄进了 skill。两种都会让一份弱 skill 看起来很好。

- **过一次不够；同一套评测再用来比模型的质量、速度和成本。** 模型输出会晃，原文建议过关后再跑三遍。某次失败，回到上一层修。技能可能在一个模型上全过，换一个就漏要求。固定用例、skill、grader 和其他设置，只换模型，看：哪些 grader 过了、有没有加载 skill（没加载也可能碰巧答对）、每条用例花了多久、用了多少 token、花了多少额度。费率不同，token 接近，额度仍可能差一截。每个模型只跑一次不够，尤其两个看起来差不多的时候。改 skill 去迁就某一个模型之后，还要用你希望它能干活的每一个模型再测：帮了这一个，可能伤了那一个。可选练习：在同一套 grader 仍过的前提下，把平均输入加输出 token 砍至少 **20%**。

### 怎么做

面向已经在用 GitHub Copilot skill 处理反复活，却只能靠聊天里一次次纠正的 junior：不必复制会议纪要这个名字，按同一组顺序挡一遍。VS Code 扩展、VS Code Agents、Visual Studio、GitHub Copilot app、Copilot CLI 都可以走这条路；先按原文的 GitHub Copilot Evals 入门装好工具，并打开、信任你要保存 skill 和评测的本地项目文件夹。

1. **点名一件结果你自己能判断的反复活。** 周报、纪要转待办、PR 描述都行。把你平时用的提示、现成 skill，加上两三份真实输入（含一次你改过的结果）交给 Copilot，让它起草任务说明：什么时候需要、你提供什么、你要收回什么、必须有什么、最好有什么、缺信息时不许猜。你改到每条标准都能对着一份输出打勾。

2. **先建空 skill，再让 Copilot 用 GitHub Copilot Evals 写评测。** 新 skill 只给名字和一句描述，先不要写操作步骤。已有 skill 就基于刚才那份任务说明写 eval。挑像你真活的用例；确认漏硬性要求会失败、措辞不同仍可通过、请求里没有 skill 名。若从空 skill 起步，可以先跑一轮，看没有说明书时 Copilot 自己能扛多少。

3. **再写 skill，跑评测，对着 Canvas 看输出，不要只看绿灯。** 对空 skill 说：现在写 skill 并跑评测。对已有 skill 说：用我的 skill 跑评测。grader 过了，弱答案仍可能漏网，所以要读模型实际写了什么。

4. **失败时一次只改一处，过关后再跑三遍。** 先问 Copilot：这条失败该动 skill 还是 eval。确认改动对上你的成功标准，再跑。过关后检查 grader 有没有被放松、skill 有没有背答案。再跑三遍；不稳就继续修。

5. **用同一套评测比你常用的三个模型，并按真活补用例。** 看对错、是否加载 skill、耗时、token 和额度，每个模型多跑几次再选。新模型发布时，把现成 eval 再跑一遍。真活里又撞上新情况，把它加成新的 stimulus 和 grader。团队要共享时，GitHub 的 plugin marketplace 模板可以把 skill 和 eval 放进同一个仓库；**Evals Action** 还能在支持的 pull request 上跑评测，合入前先看这次改 skill 有没有把验收跑坏。

### 关键图表

```mermaid
flowchart TD
    A["点名反复活: 周报 / 纪要转待办 / 审 PR 描述"] --> B["写下可判断的成功标准"]
    B --> C["空 skill: 只有名字和一句描述"]
    C --> D["写 eval: stimuli 用例 + graders 判分"]
    D --> E["写或改 skill, 跑评测"]
    E --> F{"grader 过、输出也对?"}
    F -->|否: 先分清改 skill 还是改 eval| E
    F -->|是| G["再跑三遍, 看有没有放松 grader 或背答案"]
    G --> H["同一套评测比三个模型: 对错 / 耗时 / token / 额度"]
    H --> I["人决定日常用哪个模型, 真活里的新情况补进 eval"]
```

*GitHub 原文的用法：先冻结「什么叫做对」，再写 skill；评测既用来打磨说明书，也用来比较模型的质量、速度和成本*
