# architecture.md

## 当前架构概览（MVP · 路线 B：Next.js 多路由步骤）

### 核心原则
- **前端负责体验与草稿**：多路由步骤页 + localStorage draft 保证刷新/返回不丢。
- **后端负责“永远合规”**：后续 Step 5 会新增 Route Handlers（生成 + 强校验），确保永远返回合规的 3 套方案。

### 关键目录与文件（现状）

#### `前端/app/`
- **作用**：Next.js App Router 的路由入口。
- **说明**：当前 v0 的 landing 仍在 `前端/app/page.tsx`，并新增了“进入创建流程”的入口链接。

#### `前端/app/create/*/page.tsx`
- **作用**：创建流程的 4 个步骤页（严格一步步，不能跳过）。
- **当前状态**：占位实现，用于先验证“多路由 + 守门 + 草稿”机制；后续步骤会替换为真实上传/提色/生成。
- **步骤**
  - `前端/app/create/upload/page.tsx`：上传步骤占位（临时输入图片 URL，后续接 Vercel Blob 上传）。
  - `前端/app/create/base-colors/page.tsx`：底色步骤占位（临时选择 1–3 个底色，后续接 Top3 自动提取+校正）。
  - `前端/app/create/intent/page.tsx`：意愿输入步骤（文本≤140 + 标签，占位但已写入 draft）。
  - `前端/app/create/results/page.tsx`：结果步骤占位（临时“生成一次占位结果”，后续接 `/api/generate`）。

#### `前端/app/history/page.tsx`
- **作用**：历史记录页（占位）。
- **后续**：Step 7 会实现 localStorage 保存最近 10 条记录，并支持“一键恢复到结果页”。

#### `前端/components/create-step-shell.tsx`
- **作用**：步骤页通用壳组件。
- **职责**
  - 统一布局（标题、说明、上一步/下一步/重置）
  - 守门逻辑：缺条件时自动 `replace` 回前一步
  - 下一步按钮禁用与“缺什么”提示

#### `前端/lib/draft.ts`
- **作用**：localStorage draft 的唯一读写入口。
- **职责**
  - `loadDraft/saveDraft/patchDraft/clearDraft`
  - `canEnterStep`：定义每一步进入的最小条件（用于严格守门）
  - `subscribeDraftUpdated`：订阅 draft 更新事件，使外层壳组件可实时刷新状态（避免“上传后必须刷新才能下一步”）

