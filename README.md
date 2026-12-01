# Feynman Speak

**3 个月，把英语口语练到能日常对话。**  
方法精炼：**听进去 → 费曼讲出来 → 当场开口 → 间隔复习。**

参考：[Feynman Learning Skill](https://github.com/xiaowen-pm/feynman-learning-skill) 的四步外化、[kouyu](https://github.com/maverickgao8848/kouyu) 的引导开口、[Practicer](https://github.com/commjoen/Practicer) 的 Vite + JSON + GitHub Pages 形态。

## 你将达到什么

| 时间 | 验收 |
|------|------|
| Month 1 | 3 分钟自我介绍，停顿可控 |
| Month 2 | 5 分钟话题演讲（观点 + 理由 + 例子） |
| Month 3 | 10–15 分钟自由对话 |

每天约 **50–70 分钟**，共 **12 周 / 84 课**。

## 每日四步（不要加戏）

1. **Input**（10′）跟读一段 i+1 材料  
2. **Feynman**（15–20′）定界 → 用简单英语教一遍 → 对照缺口 → 换情境再讲  
3. **Speak**（15′）当日话题开口（可手机录音）  
4. **Review**（10′）复习短语块  

Week 2 起每周至少 **2–3 次真人对话**（HelloTalk / iTalki），站点只给任务，不替代真人。

## 仓库结构

```
curriculum/          # 内容库（站点唯一数据源）
  weeks/w01–w12.json
  vocab/core.json
  milestones.json
app/                 # 轻量练习站（Vite + TS）
docs/superpowers/    # 设计与计划
daily-tasks/         # 旧版详案 Markdown（可选深读）
```

## 本地使用

```bash
cd app
npm install
npm run dev
```

站点四页：**今日课** · **费曼** · **复习**（300 口语块极简间隔） · **进度**。

构建：

```bash
cd app && npm run build && npm run preview
```

GitHub Pages：推送 `main` 后由 Actions 发布（`base` 为 `/english-learning/`）。仓库需在 Settings → Pages 选择 GitHub Actions。当前仓库若仍为 Private，需先设为 Public（或用 private Pages）才能给别人打开链接。

## 费曼四步怎么用在口语上

不是背课文，而是**今天只讲清一件事**：

1. **Bound** 定界：例如「如何用英语点餐并改单」  
2. **Teach** 外化：假装讲给 12 岁小孩听（简单词、完整意思）  
3. **Gap** 诊断：对照 checklist，只修最卡的一点  
4. **Rebuild** 重构：换到「咖啡店高峰、对方听不清」再讲一遍  

懂了却说不出 = 还没外化。本项目强迫你每天外化一次。

## 公开分享

克隆或 Fork 后直接跑 `app/`；把仓库设为 Public，打开 Pages 即可把链接发给学习者。进度存在浏览器 `localStorage`（`feynman-speak-progress`），不上传服务器。

## License

MIT（课程文案可自由用于个人学习；对外再分发请保留出处）。
