# Agent notes

- 产品名：**Feynman Speak**。目标：12 周日常口语可对话。
- 设计：`docs/superpowers/specs/2026-11-30-feynman-speak-design.md`
- 运行时数据只读 `curriculum/*.json`；`app/public/curriculum` 由 `npm run build/dev` 复制，勿手改。
- 站点：根目录 `npm run install:app && npm run dev`（base `/english-learning/`）。
- 进度 key：`feynman-speak-progress`（localStorage）；支持导出/导入。
- `legacy/` 是旧个人草稿，不进运行时。
- 精炼优先：不加账号、AI 后端、仪表盘堆砌。
