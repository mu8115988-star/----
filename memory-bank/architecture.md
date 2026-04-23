# architecture.md

## 当前架构概览（MVP · 路线 B：Next.js 多路由步骤）

### 核心原则
- **前端负责体验与草稿**：多路由步骤页 + localStorage draft 保证刷新/返回不丢。
- **后端负责“永远合规”**：后续 Step 5 会新增 Route Handlers（生成 + 强校验），确保永远返回合规的 3 套方案。

### 关键目录与文件（现状）

#### `焕新盒子/app/`
- **作用**：Next.js App Router 的路由入口。
- **说明**：landing 在 `焕新盒子/app/page.tsx`，主 CTA 直接进入 `/create/upload`。

#### `焕新盒子/app/create/*/page.tsx`
- **作用**：创建流程的 4 个步骤页（严格一步步，不能跳过）。
- **当前状态**：占位实现，用于先验证“多路由 + 守门 + 草稿”机制；后续步骤会替换为真实上传/提色/生成。
- **步骤**
  - `焕新盒子/app/create/upload/page.tsx`：上传步骤（Vercel Blob 私有上传 + 代理预览）。
  - `前端/app/create/base-colors/page.tsx`：底色步骤占位（临时选择 1–3 个底色，后续接 Top3 自动提取+校正）。
  - `前端/app/create/intent/page.tsx`：意愿输入步骤（文本≤140 + 标签，占位但已写入 draft）。
  - `前端/app/create/results/page.tsx`：结果步骤占位（临时“生成一次占位结果”，后续接 `/api/generate`）。

#### `焕新盒子/app/history/page.tsx`
- **作用**：历史记录页（占位）。
- **后续**：Step 7 会实现 localStorage 保存最近 10 条记录，并支持“一键恢复到结果页”。

#### `焕新盒子/components/create-step-shell.tsx`
- **作用**：步骤页通用壳组件。
- **职责**
  - 统一布局（标题、说明、上一步/下一步/重置）
  - 守门逻辑：缺条件时自动 `replace` 回前一步
  - 下一步按钮禁用与“缺什么”提示

#### `焕新盒子/lib/draft.ts`
- **作用**：localStorage draft 的唯一读写入口。
- **职责**
  - `loadDraft/saveDraft/patchDraft/clearDraft`
  - `canEnterStep`：定义每一步进入的最小条件（用于严格守门）
  - `subscribeDraftUpdated`：订阅 draft 更新事件，使外层壳组件可实时刷新状态（避免“上传后必须刷新才能下一步”）

### 图片存储与预览（Step 2 已验收通过）
- **存储**：Vercel Blob（Private Store）
- **上传**：`POST /api/upload`（`焕新盒子/app/api/upload/route.ts`）使用 `put(..., { access: "private" })`
- **预览/读取**：`GET /api/blob`（`焕新盒子/app/api/blob/route.ts`）使用 `get(..., { access: "private" })` 流式返回图片
- **前端策略**：
  - draft 里保存的仍是 `photoBlobUrl`（私有 Blob URL）
  - `<img>` 实际显示使用 `/api/blob?...` 代理 URL，保证“刷新后仍能预览”

