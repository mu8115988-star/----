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

**应用根目录**：`焕新盒子/`（Next.js App Router + TypeScript）。仓库根下另有 `memory-bank/` 存放单一事实来源文档。**部署**：推荐 **GitHub** 托管 + Vercel Import（Root Directory 指向 **`焕新盒子`**）；详见 `implementation-plan.md` §9 与 `tech-stack.md` §7。

### 核心原则

- **前端负责体验与草稿**：多路由步骤页 + `localStorage` draft，刷新与返回不丢关键字段。
- **后端负责「永远合规」**：`POST /api/generate` + `lib/refresh-generate.ts` 规则生成；禁用词替换、预算缩放 ≤200、物品黑白名单等。**结果页默认走接口返回**，仅在「非加载、非错误且无三套数据」时回落 `RECIPES`（离线/孤立预览兜底）。
- **生成配色策略（产品方案 B，已落地）**：**环境锚点 + 显著意愿调制**（`computeRoomColorAxis`：`intentText` keyword / `intentMoodTags` / `textHue`）；warm / cool / neutral 为 **色轴上气质偏移**；**neutral** 亦按意愿 `neuSteer` 偏色相，避免贴提取灰；辅色 **17°～19°** 分叉；`capHueDeviationFromAnchor` **54°**。**未读像素图**。实拍圆点按 **`object-contain` 内实际绘制区域**定位。

### 创建流程与数据流（简化）

```text
/create/upload          → **同源** `POST /api/upload-image`（multipart）→ 服务端 `put` 至 Vercel Blob → `draft.photoBlobUrl`（避免浏览器直连 Blob）
        ↓
/create/base-colors     → draft.baseColorCandidates, draft.confirmedBaseColors（1–3）
        ↓
/create/intent          → draft.intentText, draft.intentMoodTags
        ↓
/create/results         → `POST /api/generate`（输入 hash + `lastRegenerateSeed` 命中草稿时可跳过请求）；成功写入 `draft.lastResults`、`lastGenerateInputHash`
```

图片展示：draft 存 Blob URL；**`<img src>` 使用** `GET /api/blob?url=…` **代理**，避免私有域名直连与 hydratation/刷新丢失预览。

---

## 关键文件与职责（按路径）

### 路由与页面 — `焕新盒子/app/`

| 路径 | 作用 |
|------|------|
| `app/layout.tsx` | 全局布局、字体与主题挂载点 |
| `app/page.tsx` | 落地页；主 CTA 进入 `/create/upload` |
| `app/create/upload/page.tsx` | **Step 1**：`XMLHttpRequest` → `/api/upload-image` 代传 Blob；`patchDraft({ photoBlobUrl })`；`PhotoUploader` |
| `app/create/base-colors/page.tsx` | **Step 2/3（计划 Step 3）**：自动提色、点击取色、确认 1–3 底色、写回 draft；含 hydration-safe 挂载读盘与 `imgDecodedKey` 逻辑 |
| `app/create/intent/page.tsx` | **Step 3（实施计划 §4）**：意愿输入；已验收。`hideReset`。氛围标签 **`mounted` 后渲染**；`subscribeDraftUpdated`。标签数据源 `MOOD_TAGS` |
| `app/create/results/page.tsx` | **Step 6（已关闭）**：拉取/缓存生成结果；`PaletteShowcase` 接 API 数据；再生成与横幅；`hideReset`。存档见 `step6-results-page-archive.md` |
| `app/history/page.tsx` | **说明页**：无多快照列表与恢复；`/history` 可访问；草稿即最近一次结果（原 Step 7 **未纳入 MVP**） |

### API — `焕新盒子/app/api/`

| 路径 | 作用 |
|------|------|
| `api/upload/route.ts` | 旧版 **客户端** `upload()` 拿 token 用；主路径已改 `upload-image` |
| `api/upload-image/route.ts` | **主路径**：`multipart/form-data` → `@vercel/blob` `put`（private）；单张 ≤4MB；`nodejs` runtime |
| `api/blob/route.ts` | 私有 Blob **代理**：`get` 流式输出图片供 `<img>` 与 `createImageBitmap` 使用 |
| `api/generate/route.ts` | **生成**：校验 body → `generateRecipesValidated` → `GenerateApiSuccessBody`（3 套 warm/cool/neutral） |

### 组件 — `焕新盒子/components/`

| 路径 | 作用 |
|------|------|
| `create-step-shell.tsx` | 步骤通用外壳：标题区、可选 `description`、守门重定向、`nextGuard`、`subscribeDraftUpdated` 刷新下一步按钮 |
| `photo-uploader.tsx` | 上传区：拖拽/选择、`object-contain` 预览、换一张、底部状态文案（不与画面重叠） |
| `palette-showcase.tsx` | 结果 Tab + 对比卡片；**加载中/错误时不展示示例**，有三套接口数据时用接口数据 |
| `palette-card.tsx` | 单套方案卡片（palette / 指令 / 预算 / 复制区等）；若 `recipe.guideSteps` 有值则全宽逐框列出，卡内「加什么 / 怎么放」在 md+ 横排；其下「美学原理」全宽，色彩心理 / 空间平衡 md+ 两列并排；否则沿用 `instructions` |
| `recipe-scene-preview.tsx` | 结果卡：草稿 `photoBlobUrl` → `/api/blob` 实拍图 + 三色示意动效圆点 |
| `base-color-detector.tsx` | **遗留/展示向**组件（旧 studio 风）；**主线底色逻辑以 `app/create/base-colors/page.tsx` 为准** |
| `site-header.tsx`、`hero-canvas.tsx` | 营销/视觉区域 |
| `create-studio.tsx` | 旧的一体化工作室演示；非创建流程主路径 |
| `ui/*` | shadcn 风格 primitives；改动机一般随功能页，不在此逐一维护说明 |

### 库与类型 — `焕新盒子/lib/`

| 路径 | 作用 |
|------|------|
| `palette-color-label.ts` | **B2 色卡名**：`#HEX · HSL 中文描述`；`keywordHueSnippetFromPaletteName` 供搜索词去 HEX |
| `copy-text.ts` | `copyPlainText`：剪贴板封装，供 `CopyChip` / 一键复制 |
| `draft.ts` | **`Draft` 类型**、`STORAGE_KEY`、`loadDraft` / `patchDraft` / `clearDraft`、`canEnterStep`、`subscribeDraftUpdated` |
| `sample-data.ts` | 静态 `RECIPES`（兜底）、`MOOD_TAGS`、类型 `RefreshRecipe` / `BudgetLineItem` 等 |
| `generate-input-hash.ts` | 生成输入指纹（底色 + 意愿 + `regenerateSeed`），用于跳过重复请求；契约版本字段 `v` 变更会触发重新请求（含 `guideSteps` 上线后 bump） |
| `generate-api.ts` | **`POST /api/generate` 响应类型**（`GenerateApiSuccessBody` / `GenerateApiErrorBody`），与 Step 5 契约对齐 |
| `refresh-generate.ts` | 服务端生成与校验：**方案 B**；**`dreamyPinkWeight`（梦幻/少女/公主/可爱等 keyword + `playful` 标签小幅加成，非 LLM）** 调节贴锚与点睛粉轨；权重 ≥ 约 0.22 时点睛强制 **高明度浅粉带**；辅色按套差异化；见 `intent-color-no-llm.md` |
| `guide-steps-llm.ts` | **占位**：未来 LLM 生成 `guideSteps` 的接线说明（当前未调用） |
| `utils.ts` | `cn()` 等与 shadcn 配套的通用工具 |

### 文档 — `memory-bank/`（仓库根）

| 路径 | 作用 |
|------|------|
| `design-document.md` | PRD：范围、规则、验收口径 |
| `implementation-plan.md` | 分 Step 实施清单与验证测试 |
| `tech-stack.md` | 技术选型 |
| `intent-color-no-llm.md` | **存档**：配色不接入 LLM、仅规则迭代与 `dreamyPinkWeight` 轨说明 |
| `step6-results-page-archive.md` | **存档**：Step 6 结果页（Tab/对比/复制/再生成）范围、文件映射、验收清单与关闭日期 |
| `step8-e2e-archive.md` | **存档**：Step 8 **已关闭** — Playwright 轻量冒烟（`smoke.spec.ts`、排错、`turbopack.root`） |
| `step9-deploy-archive.md` | **存档**：Step 9 Vercel 部署（**已关闭**）、Root Directory、`BLOB_READ_WRITE_TOKEN`、验收与 §8 关闭说明 |
| `mvp-complete-archive.md` | **存档**：路线 B **MVP 全案收尾**（Step 1–6·8·9、已知缺口、境内访问备注） |
| `upload-server-proxy-archive.md` | **存档**：上传改为同源 `/api/upload-image` + 服务端 `put`（境内免浏览器直连 Blob） |
| `architecture.md` | 本文件：架构 + **强制阅读习惯** |
| `progress.md` | 按日期的里程碑与提交索引 |

---

## 实现状态与计划缺口（快照）

| 计划块 | 状态 |
|--------|------|
| Step 1–2 多路由 + draft + Blob | **已交付**；上传主路径为 **`/api/upload-image` 服务端代传**（见 **`upload-server-proxy-archive.md`**） |
| Step 3 底色提取与校正 | **主路径已交付**；`implementation-plan.md` §3.3 **预设色系**可后续补 |
| Step 4 意愿（§4） | **已交付并已验收**（2026-05-06）；`/create/intent`、`MOOD_TAGS`、草稿与 Hydration 修复 |
| Step 5 生成 API + 强校验 | **已完成**（2026-05-06）：`POST /api/generate`、`refresh-generate`（方案 B + **A2/B2** + **梦幻意愿规则轨**）、`palette-color-label`（蓝/蓝紫分界）、`generate-input-hash` **v:13** 起；未做整图视觉模型 |
| Step 6 结果页 | **已正式关闭（2026-05-06）**：见 **`step6-results-page-archive.md`**（Tab/对比/复制/再生成、草稿 hash 缓存策略） |
| Step 7 多快照历史 | **未纳入当前 MVP**（已移除实现）；`/history` 仅为说明页；见 `implementation-plan.md` §7 |
| Step 8 E2E | **已正式关闭（2026-05-07 · 轻量）**：`焕新盒子/e2e/smoke.spec.ts` + `playwright.config.ts`；非 CI 门禁；见 **`step8-e2e-archive.md`** |
| Step 9 部署 | **已正式关闭（2026-05-07）**：Vercel 生产验收通过；**`焕新盒子` Root** + **`BLOB_READ_WRITE_TOKEN`**；见 **`step9-deploy-archive.md`**、**`mvp-complete-archive.md`** |
| **MVP 全案** | **已收尾（2026-05-07）**：索引 **`mvp-complete-archive.md`**；Step 7 未纳入；§3.3 预设色系等为可选后续 |

---

## 已知实现细节与坑位

1. **不要在客户端组件的 `useState( () => loadDraft() )` Initializer 里读 localStorage** — 会与 SSR 首帧不一致导致 Hydration 报错；应首帧空值 + `useEffect` 同步。
2. **不要用 `useEffect` 在 `photoSrc` 变化后无条件覆盖「已加载」** — 缓存图 `onLoad` 可能早于 effect，导致加载遮罩卡死；用 **decoded key** 或与 URL 绑定的 `key`。
3. **`object-cover` + 固定 `aspect-ratio`** 会裁切竖图；产品向预览已改为 **`object-contain` + 视口高度上限**。
4. **`title=""` 与 Hydration**：不要给按钮等元素设**空字符串** `title`（SSR 与客户端对「空属性」序列化可能不一致）；无提示时用 `undefined` 省略属性。意愿页氛围标签在 **`mounted` 后再渲染**，避免首帧依赖与扩展干扰导致选中态不一致。
5. **上传与网络**：**线上 Vercel** 上用户浏览器只打同源 **`/api/upload-image`**；**本地 dev** 时 `put()` 仍在本机发出，若本机访问 Blob 不稳，不代表线上失败——验收以部署环境为准（详见 **`upload-server-proxy-archive.md`**）。
6. **E2E（Playwright）**：轻量冒烟已随 Step 8 关闭；须 **`npx playwright install chromium`**；`baseURL` 用 **localhost**；`webServer` 早退时可先手动 `npm run dev` 再 `npm run test:e2e`。`next.config.mjs` 的 **`turbopack.root`** 减轻多 lockfile 误判。详见 **`step8-e2e-archive.md`**。
