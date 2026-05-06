# architecture.md

## 开发流程约定（强制）

**在编写或修改 `焕新盒子/` 下任何代码之前，你必须完整阅读：**

1. `memory-bank/architecture.md`（本文件：目录、数据流、文件职责、已知坑）
2. `memory-bank/design-document.md`（产品 PRD：必做/不做、文案与业务规则）

**每完成一个重大功能或里程碑之后，你必须更新：**

- `memory-bank/architecture.md` — 同步文件职责、路由状态、数据契约、架构决策与排错备注（若本文件未反映现状，视为文档欠债）。

**建议同步（非强制但强烈推荐）：**

- `memory-bank/progress.md` — 记录完成内容、验收方式、关键提交
- `memory-bank/implementation-plan.md` — 勾选或标注对应 Step 的完成情况与缺口

人机协作提示：若在 Cursor 中开发，仓库内 `.cursor/rules/refresh-box-memory-bank.mdc` 会再次提醒上述约定。

---

## 当前架构概览（MVP · 路线 B：Next.js 多路由步骤）

**应用根目录**：`焕新盒子/`（Next.js App Router + TypeScript）。仓库根下另有 `memory-bank/` 存放单一事实来源文档。

### 核心原则

- **前端负责体验与草稿**：多路由步骤页 + `localStorage` draft，刷新与返回不丢关键字段。
- **后端负责「永远合规」（计划中）**：Step 5 将引入生成用 Route Handlers + 强校验器；当前结果页仍多为静态示例数据。

### 创建流程与数据流（简化）

```text
/create/upload          → draft.photoBlobUrl（私有 Blob URL）
        ↓
/create/base-colors     → draft.baseColorCandidates, draft.confirmedBaseColors（1–3）
        ↓
/create/intent          → draft.intentText, draft.intentMoodTags
        ↓
/create/results         → 计划：draft.lastResults；现状：UI 多来自 lib/sample-data
```

图片展示：draft 存 Blob URL；**`<img src>` 使用** `GET /api/blob?url=…` **代理**，避免私有域名直连与 hydratation/刷新丢失预览。

---

## 关键文件与职责（按路径）

### 路由与页面 — `焕新盒子/app/`

| 路径 | 作用 |
|------|------|
| `app/layout.tsx` | 全局布局、字体与主题挂载点 |
| `app/page.tsx` | 落地页；主 CTA 进入 `/create/upload` |
| `app/create/upload/page.tsx` | **Step 1**：客户端直传 Vercel Blob → `patchDraft({ photoBlobUrl })`；嵌入 `PhotoUploader` |
| `app/create/base-colors/page.tsx` | **Step 2/3（计划 Step 3）**：自动提色、点击取色、确认 1–3 底色、写回 draft；含 hydration-safe 挂载读盘与 `imgDecodedKey` 逻辑 |
| `app/create/intent/page.tsx` | **Step 3（实施计划 §4）**：意愿输入；已验收。`hideReset`。氛围标签 **`mounted` 后渲染**；`subscribeDraftUpdated`。标签数据源 `MOOD_TAGS` |
| `app/create/results/page.tsx` | **Step 4（计划 Step 6）**：结果壳；内嵌 `PaletteShowcase`（当前仍为静态 `RECIPES`） |
| `app/history/page.tsx` | **占位**；计划 Step 7：最近 10 条 + 恢复 draft 跳转 results |

### API — `焕新盒子/app/api/`

| 路径 | 作用 |
|------|------|
| `api/upload/route.ts` | 服务端 `put(..., { access: "private" })` 或使用客户端 upload 流程时的配合端点（以当前实现为准） |
| `api/blob/route.ts` | 私有 Blob **代理**：`get` 流式输出图片供 `<img>` 与 `createImageBitmap` 使用 |

### 组件 — `焕新盒子/components/`

| 路径 | 作用 |
|------|------|
| `create-step-shell.tsx` | 步骤通用外壳：标题区、可选 `description`、守门重定向、`nextGuard`、`subscribeDraftUpdated` 刷新下一步按钮 |
| `photo-uploader.tsx` | 上传区：拖拽/选择、`object-contain` 预览、换一张、底部状态文案（不与画面重叠） |
| `palette-showcase.tsx` | 结果 Tab + 对比卡片；数据源目前为 `RECIPES` |
| `palette-card.tsx` | 单套方案卡片（palette / 指令 / 预算 / 复制区等） |
| `base-color-detector.tsx` | **遗留/展示向**组件（旧 studio 风）；**主线底色逻辑以 `app/create/base-colors/page.tsx` 为准** |
| `site-header.tsx`、`hero-canvas.tsx` | 营销/视觉区域 |
| `create-studio.tsx` | 旧的一体化工作室演示；非创建流程主路径 |
| `ui/*` | shadcn 风格 primitives；改动机一般随功能页，不在此逐一维护说明 |

### 库与类型 — `焕新盒子/lib/`

| 路径 | 作用 |
|------|------|
| `draft.ts` | **`Draft` 类型**、`STORAGE_KEY`、`loadDraft` / `patchDraft` / `clearDraft`、`canEnterStep`、`subscribeDraftUpdated` |
| `sample-data.ts` | 静态 `RECIPES`、`MOOD_TAGS`（意愿标签单一数据源）、示例意图与检测色；**结果页占位数据** |
| `utils.ts` | `cn()` 等与 shadcn 配套的通用工具 |

### 文档 — `memory-bank/`（仓库根）

| 路径 | 作用 |
|------|------|
| `design-document.md` | PRD：范围、规则、验收口径 |
| `implementation-plan.md` | 分 Step 实施清单与验证测试 |
| `tech-stack.md` | 技术选型 |
| `architecture.md` | 本文件：架构 + **强制阅读习惯** |
| `progress.md` | 按日期的里程碑与提交索引 |

---

## 实现状态与计划缺口（快照）

| 计划块 | 状态 |
|--------|------|
| Step 1–2 多路由 + draft + Blob | 已交付 |
| Step 3 底色提取与校正 | **主路径已交付**；`implementation-plan.md` §3.3 **预设色系**可后续补 |
| Step 4 意愿（§4） | **已交付并已验收**（2026-05-06）；`/create/intent`、`MOOD_TAGS`、草稿与 Hydration 修复；生成仍待 Step 5 |
| Step 5 生成 API + 强校验 | **未接**；`lastResults` 待接线 |
| Step 6–7 结果差异化 / 历史 | 部分 UI 有，`/history` 仍为占位 |

---

## 已知实现细节与坑位

1. **不要在客户端组件的 `useState( () => loadDraft() )` Initializer 里读 localStorage** — 会与 SSR 首帧不一致导致 Hydration 报错；应首帧空值 + `useEffect` 同步。
2. **不要用 `useEffect` 在 `photoSrc` 变化后无条件覆盖「已加载」** — 缓存图 `onLoad` 可能早于 effect，导致加载遮罩卡死；用 **decoded key** 或与 URL 绑定的 `key`。
3. **`object-cover` + 固定 `aspect-ratio`** 会裁切竖图；产品向预览已改为 **`object-contain` + 视口高度上限**。
4. **`title=""` 与 Hydration**：不要给按钮等元素设**空字符串** `title`（SSR 与客户端对「空属性」序列化可能不一致）；无提示时用 `undefined` 省略属性。意愿页氛围标签在 **`mounted` 后再渲染**，避免首帧依赖与扩展干扰导致选中态不一致。
