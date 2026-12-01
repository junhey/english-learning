# Design: Feynman Speak（3 个月口语对话）

**Status**: APPROVED（用户选 C：内容库 + 轻量前端；要求精炼；目标三个月可日常对话）  
**Date**: 2026-11-30  
**Repo**: junhey/english-learning

## 目标

12 周、每天约 50–70 分钟，达到**日常口语可对话**（自我介绍、购物/问路、讲述经历、表达观点、简单假设与协商）。

月度验收：

| 月 | 里程碑 |
|----|--------|
| M1 | 3 分钟自我介绍，停顿可控 |
| M2 | 5 分钟话题演讲（观点+理由+例子） |
| M3 | 10–15 分钟自由对话 |

## 参考（精炼取舍）

| 项目 | 借鉴 |
|------|------|
| [feynman-learning-skill](https://github.com/xiaowen-pm/feynman-learning-skill) | 四步、约 20 分钟、主动外化 |
| [learn-with-feynman](https://github.com/lemonbombfall/learn-with-feynman) | 定界→外化→诊断→重构，每轮只盯一个缺口 |
| [kouyu](https://github.com/maverickgao8848/kouyu) | 引导开口 + 本地复习工作台 |
| [Practicer](https://github.com/commjoen/Practicer) / [english_words](https://github.com/tavor118/english_words) | Vite 静态站、JSON 课程、localStorage、GitHub Pages |

**不做**：AI 后端、账号系统、Anki 同步、过度仪表盘。真人对话用外链指引（HelloTalk / iTalki）。

## 产品形态（C）

1. **内容库** `curriculum/`：12 周 JSON（场景、短语、费曼提示、示范讲解）、核心词表、里程碑。
2. **轻量站** `app/`：Vite + TypeScript，三页够用——今日课、费曼练习、进度。可 `npm run build` → GitHub Pages。

保留现有 `daily-tasks/` 等 Markdown 作为详细素材；站点以 `curriculum/*.json` 为唯一运行时数据源。

## 每日流程（精炼 4 块）

1. **Input** 10′ — 听/跟读 1 段（i+1）
2. **Feynman** 15–20′ — 四步教回去
3. **Speak** 15′ — 当日话题开口（可录音自检）
4. **Review** 10′ — 间隔复习短语（本地 SRS 极简）

费曼四步（对应当日一个可教单元）：

1. **Bound** 定界：今天只讲清一件事  
2. **Teach** 外化：用简单英语讲给「12 岁小孩」听  
3. **Gap** 诊断：对照 checklist / 示范，标出卡住的一点  
4. **Rebuild** 重构：换一个新情境再讲一遍

## 课程骨架（12 周 → 对话能力）

- **W1–4 Foundation**：自我介绍、家庭爱好、日常饮食购物、交通天气、工作学习健康 + 音标/连读基础  
- **W5–8 Expansion**：过去经历、观点建议、比较因果、假设未来 + Week2 起真人对话指引  
- **W9–12 Mastery**：复杂观点、文化话题、冲突/商务轻场景、自由对话冲刺  

每周 7 天：5 个新场景日 + 1 个复习日 + 1 个里程碑/录音日。

## 数据契约（精炼）

```ts
// curriculum/weeks/w01.json
{
  week: 1,
  phase: "foundation",
  theme: "Meet & Greet",
  days: [{
    id: "w01d01",
    title: "...",
    scene: "...",
    phrases: [{ en, zh, tip? }],
    input: { type: "listen|shadow", prompt, resourceHint },
    feynman: { bound, teachPrompt, gapChecklist: string[], modelExplain, rebuildPrompt },
    speakTask: string
  }]
}
```

进度：`localStorage` key `feynman-speak-progress`（完成日、streak、费曼缺口笔记）。

## 成功标准（今晚交付）

- [ ] `curriculum/` 含 12 周可学数据 + 核心词 + milestones  
- [ ] `app/` 可 `npm run dev` / `npm run build`，三页可用  
- [ ] README 说明目标、方法、本地启动、Pages 部署、三个月路径  
- [ ] 仓库可公开分享给学习者直接使用  

## 非目标

多语言 UI、语音评分 API、社区、付费墙。
