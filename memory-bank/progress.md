# progress.md

## 2026-05-07 — **MVP 全案收尾** + Step 9 正式关闭

- **结论**：`implementation-plan.md` 路线 B（Step 1–6、8、9）视为 **交付闭环**；**`mvp-complete-archive.md`** 为全案索引；Step 9 见 **`step9-deploy-archive.md`** §8。
- **线上**：Vercel 生产 **Visit 验收通过**；生产域名以 **Project → Domains** 为准（勿将密钥写入仓库）。
- **GitHub**：若本地仍有未推送提交（含文档与 `pnpm-lock` 移除），需 **Push** 后远程与 Vercel 自动部署一致。

## 2026-05-07 — Step 9：Vercel 部署指引存档（文档交付）

- **内容**：**`memory-bank/step9-deploy-archive.md`** — Root Directory（`焕新盒子`）、`BLOB_READ_WRITE_TOKEN`、Dashboard / CLI、上线验收与隐私口径；**`焕新盒子/.env.example`**。
- **`implementation-plan.md`** §9.1 标注「文档与指引已交付」；实际上线须在 Vercel + GitHub 由所有者点完绑定与 env。
- **后续**：首次部署成功后可将生产域名记在本文件或存档附录。

## 2026-05-07 — Step 8 **正式关闭**（Playwright 轻量冒烟）

- **状态**：`implementation-plan.md` §8.1 标注关闭；**`step8-e2e-archive.md`** 写入关闭日期、验收与排错（双终端 dev、`turbopack.root`）。
- **代码**：`焕新盒子/next.config.mjs` 增加 **`turbopack.root`**，减少 Turbopack 误判 workspace 导致 Playwright `webServer exited early`。
- **验收**：本地 `焕新盒子/` 下 **`npm run test:e2e`** 通过（须先 `npx playwright install chromium` 若未装浏览器）。

## 2026-05-06 — Step 8：Playwright **轻量**冒烟（草案）

- **内容**：仅 **`e2e/smoke.spec.ts`** 一条；**无** `data-testid`、**无** generate 失败 mock；`playwright.config.ts`：`workers: 1`、`localhost`。
- **文档**：`implementation-plan.md` §8.1 改为轻量验收；**`step8-e2e-archive.md`** 重写；`architecture.md` / `tech-stack.md` §5.3 同步。

## 2026-05-06 — 文档：补充 GitHub 托管 + Vercel Git 集成（推荐）

- **`implementation-plan.md`**：关键决策新增「代码托管」；§9.1 补充 GitHub、Vercel Root Directory（`焕新盒子`）。  
- **`tech-stack.md`** §7、`architecture.md` 概览：与上文一致。

## 2026-05-06 — 上传：服务端代传 Blob（同源 `/api/upload-image`）

- **问题**：客户端 `upload()` 直连 Blob，境内常见 **CORS 预检失败 / 0% 卡住**。  
- **方案**：`app/api/upload-image/route.ts` + 上传页 **XHR** → 同源接口 → **`put` private**；单张 **≤4MB**；`photo-uploader` 文案同步。  
- **存档**：**`memory-bank/upload-server-proxy-archive.md`**；`architecture.md`（数据流、API 表、坑位）、`implementation-plan.md` §2 补充。  
- **注意**：**线上 Vercel** 验收最准；本地 dev 仍走本机 `put()` 出网。

## 2026-05-06 — Step 7 多快照历史：**已从 MVP 移除**（非暂缓未完）

- **原因**：轻量化 MVP；去掉 `refresh-history.ts`、结果页写历史、导航「历史记录」。  
- **现状**：`/history` 仅为**说明页**；最近一次方案仍在 **`draft`**（`lastResults` + hash）。**不再有**「localStorage 必做 10 条」的 MVP 义务。  
- **文档**：`implementation-plan.md` 顶部决策 / §0.2 黄金路径 / §7 / §8 E2E / §9 隐私口径已改为与代码一致；`step6-results-page-archive.md` 后续迭代段已同步。

## 2026-05-06 — Step 6 正式关闭 + 存档

- **状态**：`implementation-plan.md` §6（6.1 Tab + 对比 · 6.2 复制反馈 · 6.3 再生成）**正式关闭**；实现已在先前迭代交付，本次补齐文档闭环。
- **存档**：**`memory-bank/step6-results-page-archive.md`**（范围、文件映射、`generate-input-hash` / draft 缓存行为、人工验收清单、与 Step 7 边界）。
- **同步**：`architecture.md`（结果页职责表述、`step6-results-page-archive.md` 索引、计划快照表拆 Step 6 / Step 7）；`implementation-plan.md`（Step 6 关闭说明、Step 5 缓存指纹 **`v:13`** 表述）。

## 2026-05-06 — 少女心/可爱：浅粉点睛 + 关键词扩展（`generate-input-hash` v13）

- **正文**：粉系词扩展（蜜桃/樱花/雾粉/浅粉等）；第二轨增加 **可爱、软萌、甜妹、萌萌** 等；`playful` 标签 **+0.1** `dreamyPinkWeight`（封顶 1）。  
- **点睛**：`dreamyPinkWeight ≥ 0.22` 时再收敛到 **高明度、中低饱和** 浅粉色相带，避免第三格仍偏黄芥末。  
- **缓存**：**`v: 13`**。

## 2026-05-06 — 色卡中文描述：修正紫/蓝分界（`palette-color-label`）

- **问题**：HSL 约 **268°–298°**（如 **`#B45EDF`**）曾被标成「蓝」，实为 **蓝紫/紫**。  
- **修复**：拆出 **蓝 / 蓝紫 / 紫 / 玫红** 分段；`buildGenerateInputHash` **`v: 12`**。

## 2026-05-06 — 存档：暂不接入 LLM；梦幻/少女规则增强

- **决策全文**：`memory-bank/intent-color-no-llm.md`。  
- **代码**：`IntentPaletteBias.dreamyPinkWeight`；关键词 **粉/公主/梦幻/少女风/…**；`computeRoomColorAxis` 在高权重时 **略减贴锚**、略提饱和/明度；`paletteAnchoredVariant` **辅色按套区分**、**点睛向粉系 hub 混合**（仅小面积点睛链，主色仍锚房间）。  
- **缓存**：`buildGenerateInputHash` **`v: 11`**。

## 2026-05-06 — 已选 **A2 + B2** 并落地（配色略拉开 + `#HEX ·` 描述命名）

- **A2**：`paletteAnchoredVariant` 向暖/冷/中性目标混合略增；辅色角度与扰动略增；`capHueDeviationFromAnchor` **54°→62°**；jitter 略增。  
- **B2**：`焕新盒子/lib/palette-color-label.ts`；色卡 `name` 为 **`#RRGGBB · HSL 规则中文描述**；文艺词库已移除；`recipeKeywords` 用描述尾段。  
- **UI**：`palette-card` 色块下方允许换行展示长名称。  
- **缓存**：`buildGenerateInputHash` **`v: 10`**。  
- **决策档**：`memory-bank/pending-choices-palette.md` 已填决策记录。

## 2026-05-06 — 配色差异化 & 色卡命名：待定选项已存档

- 选项清单（含 A1–A3、B1–B3）：**`memory-bank/pending-choices-palette.md`**。请你回复组合（如 **`A2 + B2`**）后再改生成器与 UI。
- 决策填写在同一文件底部的「决策记录」表。

## 2026-05-06 — 存档：改版前配色逻辑快照（`generate-input-hash` v7）

> 以下为用户要求「intent 更强驱动 + 中性套颜色改进」**之前**的约定，便于回溯。

- **方案 B**：`computeRoomColorAxis` 以环境锚点为主，`hueToward(hA, hA+intentDelta, ~0.38)`，`intentDelta` 约 ±20°（`hueShift*0.36` + `textSteer` ±11°）；饱和 `satDelta*0.38`。
- **`computeIntentPaletteBias`**：标签 `TAG_PALETTE_BIAS` + 少量正文 keyword；`hueShift` 封顶 ±54；全文哈希仅间接参与 `textHue`。
- **三套**：warm/cool 小步拉向 46°/210°；**neutral 沿用 `axis.h` + 降饱和**，易与提取色糊成一团。
- **辅色**：相对主色 bump ±14～16°。
- **缓存**：`buildGenerateInputHash` **`v: 7`**。

## 2026-05-06 — intent 强驱动配色 + 中性套意愿偏移（`v: 8`）

- **`computeRoomColorAxis`**：`textSteer` 放大；`intentDelta` ±42°、`hueShift*0.58`；锚点混合 **~0.54**；饱和 `satDelta*0.58`、明度跟 `lightDelta` 权重上调。
- **`computeIntentPaletteBias`**：场景/色相 keyword（书房、卧室、童、绿/蓝/紫/粉、高级质感等）；`hueShift` ±72、`satDelta` ±0.52；原有词条略加重。
- **neutral**：主色 **`hueToward(axis.h, axis.h+neuSteer)`**，饱和不降回「贴墙灰」；辅色 bump **19°**。
- **`capHueDeviationFromAnchor`**：**54°**；点睛饱和跟 `satDelta` 略加强。
- **缓存**：**`v: 8`**。

## 2026-05-06 — Step 5 完成（生成 API · 契约 · 强校验）

**边界**：Step 5 = **服务端** `POST /api/generate` + `refresh-generate` 产出与合规；**结果页排版与交互** = **Step 6**（见下一节）。

- **契约**：3 套 `warm` / `cool` / `neutral`；palette、`instructions`（≤2）、psychology、balance、keywords、budget 明细与合计 ≤200；**`guideSteps`**（按预算行规则生成，`why` 可留作 LLM 扩展）。
- **请求**：`confirmedBaseColors`、`intentText`、`intentMoodTags`、**`regenerateSeed`**（参与 `numSeed`，再生成与首次区分）。
- **合规**：禁用词替换、物品白/黑名单、`fixPalette` 质感名粗检、`finalizeRecipe` 预算缩放。
- **缓存指纹**：`buildGenerateInputHash` **`v: 9`**（含 `guideSteps` 契约迭代）。
- **参考实现**：`焕新盒子/app/api/generate/route.ts`、`焕新盒子/lib/generate-api.ts`（响应类型）、`焕新盒子/lib/refresh-generate.ts`、`焕新盒子/lib/generate-input-hash.ts`。

## 2026-05-06 — `guideSteps` 数据上线（Step 5）与 `v: 9`

- **`RefreshRecipe.guideSteps`**：由 `generateRecipesValidated` 在 `finalizeRecipe` 之后填充。
- **`instructions`**：仍两条，供旧缓存与无 `guideSteps` 路径回退。
- **`guide-steps-llm.ts`**：占位，未接线 LLM。

## 2026-05-06 — Step 6.2–6.3：复制反馈 + 一键全部词 + 再生成体验

- **`copy-text.ts` + `CopyChip`**：仅成功时短暂对勾；失败时文案 + 手动复制提示。
- **`BulkKeywordCopyButton`**：小红书 / 淘宝 **各一键复制全部关键词**（换行分隔）。
- **`numSeed`**：`regenerateSeed === 0` 不变；`>0` 时用 `seed × 1_000_003` 强化再生成差异。
- **结果页**：再生成进行中禁用按钮与文案；成功后 **约 3s 横幅**「已换新一版…」。
- **`palette-showcase`**：对比条展示 **`budget` / `budgetTotal`**。

## 2026-05-06 — Step 6.1：结果卡布局定稿（依赖 Step 5 字段）

**说明**：本节仅为 **前端展示**；**`guideSteps` 的内容生成属 Step 5**。

- **焕新指令**：有 `guideSteps` 时 **全宽、按预算行依次列出**；单卡仅展示 **加什么 / 怎么放**（`why` 仍在 JSON）；**md+** 两列横排正文。
- **美学原理**：置于指令 **下方** 全宽；**色彩心理** / **空间平衡** **md+ 左右并排**。
- **相关提交**：`d809a6f`、`660c70a`、`e43daae`；文档归档 **`28868ad`**。
- **验收**：`/create/results` 三套 Tab 正常；静态 `RECIPES` 无 `guideSteps` 时仍为两条编号指令。

## 2026-04-22 — Step 1（多路由骨架 + 守门 + draft）完成并验证

- **完成内容**
  - 新增多路由步骤页空壳：`/create/upload`、`/create/base-colors`、`/create/intent`、`/create/results`，以及占位历史页：`/history`。
  - 实现“严格一步步”守门：缺少前置数据时，访问后续路由会自动带回前一步并提示缺少项。
  - 实现 localStorage 草稿（draft）存储：跨路由与刷新不丢失 `photoBlobUrl / confirmedBaseColors / intentText / intentMoodTag / lastResults`。
  - 首页新增入口链接到 `/create/upload`，便于从现有 v0 landing 进入新流程。
  - 体验修复：
    - 首页不再平铺展示旧的 “studio / results” UI，只保留落地页 + 新流程入口。
    - draft 更新后外壳立即同步（无需刷新即可解锁“下一步”）。
    - 意愿标签支持多选，并扩充了标签集合。

- **验证结果（人工）**
  - 路由均可打开且不 404。
  - 不能跳过：直接访问 `/create/results` 会被带回前一步并提示缺少信息。
  - 刷新不丢：在 `/create/intent` 输入文本或选择标签后刷新，数据仍存在；返回 `/create/base-colors` 底色仍存在。

- **相关提交**
  - `2977a23`（多路由骨架 + draft 守门）
  - `3e7bb1d`（npm lockfile）
  - `53b9e01`（落地页清理 + 步骤页组件隔离 + 更精确的守门重定向）
  - `d27e78e`（draft 实时同步 + 标签多选）

## 2026-04-24 — Step 2（图片上传：Vercel Blob 私有存储 + 代理预览）已通过验收

- **完成内容**
  - Vercel Blob 上传改为私有：`put(..., { access: "private" })`
  - 新增私有图片代理读取：`GET /api/blob` 流式返回图片供前端预览
  - 上传页预览走代理：draft 保存私有 Blob URL，但 `<img>` 使用 `/api/blob?...`，保证刷新后仍可预览
  - 体验修复：点击“全部重置”后，上传页预览也会回到初始状态（不残留旧图）
  - 首页入口调整：主 CTA “开始我的焕新”直达 `/create/upload`，移除重复入口

- **验收结果（人工，用户确认通过）**
  - 上传成功后可预览，且“下一步”立即解锁
  - 刷新 `/create/upload` 后仍可预览（通过 `/api/blob`）
  - 图片 `img src` 命中 `/api/blob?...`（未直接访问 `*.private.blob.vercel-storage.com`）
  - “全部重置”后预览清空并回到初始上传态

- **相关提交**
  - `e2dd22f`（私有 Blob 上传 + `/api/blob` 代理预览）
  - `1fb4883`（首页 CTA 简化）
  - `50dc5e9`（重置时同步清空上传预览）

## 2026-05-06 — Step 3（底色候选提取 + 校正）闭环，并完成体验与稳定性修复

> 供后续开发者快速对齐：**底色步骤已按 `implementation-plan.md` §3 的主线实现**；§3.3「识别失败 → 预设色系」仍属计划内增强（当前靠取色/重试/手动校正兜底）。

### 功能与实现要点（Step 3）

- **自动候选（Top3 语义）**：`app/create/base-colors/page.tsx` 内基于 canvas 的聚类 + 按簇权重与色相距选最多 3 色；质感名由 `TEXTURE_NAME_SEEDS` 就近匹配生成（非固定词典全表）。
- **交互**：图片点击取色（吸管，`source: "pick"`）；候选卡片点选进入「已确认」1–3 个；已确认区可改 hex / 文案名；候选可删除；`baseColorCandidates` / `confirmedBaseColors` 写入 `draft`。
- **与 Step 2 衔接**：预览统一走 `/api/blob?url=...`；底色页用已解码的 `<img>` 做 `createImageBitmap`，避免重复请求原图。
- **提取跳过逻辑**：`extractKey === 0` 且 draft 里已有 `baseColorCandidates` 时跳过自动覆盖，避免刷新误冲掉用户数据。

### 稳定性与框架行为（必读）

- **Hydration**：首帧 `photoSrc` / `candidates` / `confirmed` 初值为空（与 SSR 一致），仅在 `useEffect` + `subscribeDraftUpdated` 中从 `loadDraft()` 恢复；避免「服务端无 localStorage vs 客户端有草稿」导致 Recoverable Error。
- **图片 `onLoad` 竞态**：曾用 `useEffect` 在 `photoSrc` 变化后强行 `setImgLoaded(false)`，对缓存图会与先到的 `onLoad` 打架，导致遮罩永久盖住画面。现用 **`imgRequestKey` / `imgDecodedKey`**（`photoSrc#extractKey`）判定是否已解码，并对 `<img>` 使用稳定 **`key`**；`onError` 清空 decoded。
- **预览裁切体验**：上传页 `components/photo-uploader.tsx` 与底色页预览改为 **`object-contain` + `max-h-[min(72vh,720px)]`**；上传页「已识别」条移至**图片下方**，不再叠图。

### 验收结果（人工，产品方确认 Step 3 完成）

- 上传后进底色：自动候选可出；确认 1–3 个可进入意愿；刷新底色数据不丢；取色与重试可用；整图预览不裁切（主观体验可接受）。

### 文档与流程（本轮）

- 更新 `memory-bank/architecture.md`：修正历史路径、补齐各文件职责与 Step 状态；新增**写代码前必读**与**里程碑后更新架构**的约定（并落 Cursor rule）。
- 本轮相关提交（节选）：`5747f61`（hydration）、`a332b4a`/`3b74006`（存档点）、`13d0b34`（完整图 + 状态条位置）及更早已合入的底色提取链（如 `32c5546`、`2fda324` 等）。

## 2026-05-06 — Step 4（意愿输入）按实施计划 §4 收尾

### 完成内容

- **`MOOD_TAGS` 单一数据源**：`焕新盒子/lib/sample-data.ts` 收录 PRD 核心 5 项 + 扩展标签（含 `hint`）；导出类型 `MoodTagId`。
- **`/create/intent`**：改用 `MOOD_TAGS`；标题改为「Step 3 / 意愿输入」；用户向说明与「文字优先、标签为辅」提示；`subscribeDraftUpdated` 与其它步骤一致可实时同步草稿；`canNext` 仍为「trim 后非空文字 **或** ≥1 标签」。
- **`create-step-shell`**：默认副文案改为面向用户的草稿说明；支持可选 `description` 覆盖。
- **`intent-composer`**（旧 studio）：补齐扩展标签的 `MOOD_COLORS` 与 fallback。
- **文档**：`design-document.md` §4.2、`implementation-plan.md` §4.1、`architecture.md` 与标签策略对齐。

### 验收结果（人工）

1. **仅文字**：输入带实际字符的一句话 →「下一步」可用；只输入空格 → 不可用。  
2. **仅标签**：不写字，选 1 个或以上标签 → 可用。  
3. **两者兼具**：文字 + 标签 → 可用。  
4. **全空**：无字且无标签 → 不可用，提示「请写一句话或选择至少 1 个氛围标签」。  
5. **字数**：超过 140 字无法继续输入（`maxLength`）。  
6. **持久化**：填写后刷新 `/create/intent`，或与别页互跳后再回来，内容仍在。  
7. **标签列表**：与 `lib/sample-data.ts` 中 `MOOD_TAGS` 条数一致；悬停可见 `hint`。  
8. **壳文案**：步骤页标题下为面向用户的草稿说明，而非「第 1 步骨架」类开发占位。

### 正式验收通过（2026-05-06）

- 按上文清单完成 **Step 4（实施计划 §4）** 整体验收，**结论：通过**。  
- **体验决议**：继续保留跨访问的 `localStorage` 草稿（刷新/返回不丢）；「每次从站点进来都想全新开始」不作为当前里程碑需求，若要做可在首页 CTA 层单开「重新开始」交互。  
- **稳定性备注**：意愿页 Hydration 经「下一步按钮 `title` 禁用外不传空串」「氛围标签仅在客户端 `mounted` 后渲染」「标签容器使用与 SSR 一致的 class（去掉易与旧构建不一致的 `min-h`）」及 **重启 `npm run dev`** 后，本地验证通过。

### 相关提交

- `66a4c14`（Step 4 意愿页、`MOOD_TAGS`、shell 文案、memory-bank）
- `f71b25c`（意愿页隐藏「全部重置」）
- `1309d26`（Hydration：`create-step-shell` 的 `title`、意愿 `mounted` 标签区）
- `e4d39ac`（Step 4 **正式验收**记入 progress / implementation-plan / architecture；intent 标签容器 class 收尾）

## 2026-05-06 — Step 5（生成 API + 规则引擎 + 结果接线）交付

### 完成内容

- **契约与类型**：`RefreshRecipe` 扩展可选 `budgetBreakdown` / `budgetTotal`；`BudgetLineItem`。
- **草稿**：`lastGenerateInputHash`、`lastRegenerateSeed`；`lib/generate-input-hash.ts` 统一指纹。
- **生成与校验**：`lib/refresh-generate.ts` — 三套 warm/cool/neutral（**方案 B**：确认底色锚点 + HSL 气质偏移）、`regenerateSeed` 扰动、禁用词替换、物品黑白名单、预算预设 + `scaleBudget`（总计 cap **200**）。
- **API**：`POST /api/generate` 校验 body → `generateRecipesValidated`。
- **结果页**：`/create/results` 缓存命中跳过请求；失败可重试；**再生成** 递增 seed 并刷新；`PaletteShowcase` / `PaletteCard` 展示拆分预算。
- **UX**：加载中或错误时不展示示例 `RECIPES`，避免误判。

### 验证建议（人工）

1. 走完 upload → base-colors → intent → results，三套与预算展示正常。  
2. 刷新 results：同输入同 seed 应从草稿恢复，不重复打接口（可按网络面板确认）。  
3. 「再生成」后三套文案/色板应有可见变化（种子驱动）；换一组确认底色后 hex 应整体跟随锚点变化。  
4. 断网或失败：仅提示与重试，不出现三套演示数据。

### 备注

- 仓库内 `npx tsc --noEmit` 可能仍因既有 `components/ui/form.tsx` 与 `react-hook-form` 类型导出不一致而失败，与 Step 5 新增文件无关；以页面运行与 `next build` 策略为准。

### 相关提交

- 本轮 Step 5 文件尚在**工作区未提交**；合入后在此补记提交 SHA。

## 2026-05-06 — 收回方案 B：房间色轴 + 三套小偏移（存档）

- **问题**：偏好远桩 + 强 `hueToward` / `ensureDistinctMainHue` 使三套与「同一锚点气质」脱节。  
- **调整**：`computeRoomColorAxis`（锚点为主、意愿/标签轻调制）→ warm/cool/neutral **仅小步**推向 46°/210° 或降饱和；`capHueDeviationFromAnchor(44°)` 防飘太远；辅色 **±14°～16°** 相对主色分叉。  
- 草稿指纹 **`v: 7`**。

## 2026-05-06 — 配色意愿优先 + 标签/正文驱动（存档）

- **`computeIntentPaletteBias`**：`MOOD_TAGS` 映射色相/饱和/明度倾向；正文 **keyword**（暖、清爽、极简等）叠加；`hashIntentTextHue` 稳定参与偏好扇区。
- **主色**：`variantPreferenceHue`（暖/冷/中性桩 + bias）→ `hueToward(env, prefer, ~0.88)` → **`ensureDistinctMainHue`**（与环境锚点最少约 34°–49°）；辅色/点睛 **只跟主色** 链式衍生。
- 草稿指纹 **`v: 5`** 刷新缓存。

## 2026-05-06 — 实拍圆点映射 + 推荐色远离墙色（存档）

- **实拍示意**：`RecipeScenePreview` 按 `object-contain` **真实绘制矩形**计算圆点像素坐标（`ResizeObserver` + `naturalWidth`）；去掉粗描边与硬阴影。
- **配色**：锚点方案仍协调环境色，但主色 **更强推向暖/冷向或中性分裂色相**，饱和用「锚点 × 低权重 + 常量」抬高，点睛色相偏移加大；草稿指纹 **`v: 4`** 刷新缓存。

## 2026-05-06 — 指令对齐预算 + 实拍叠色示意（存档）

- **指令**：`refresh-generate` 中焕新指令改为 **`buildInstructionsFromBudget`**，预算明细中的 **每一项物品名（含数量）均写入第 1 条「换什么」**；第 2 条固定为 **「为什么」**（意图 + 环境底色 + 白名单/不大改）。
- **结果页 UI**：`RecipeScenePreview` 在用户上传图（`/api/blob`）上叠 **主/辅/点睛** 三色呼吸圆点（非物体识别）；`PaletteCard` 文案与脚注同步。
- **缓存**：`generate-input-hash` 草稿指纹 **`v: 3`**，避免沿用旧 `lastResults` 与新指令逻辑不一致。

## 2026-05-06 — 产品方案 B：锚点色盘 + 三套气质（存档）

- **决策**：保留 warm / cool / neutral 三套，但**不再使用三套独立固定色池**；改为由 **`confirmedBaseColors` hex 的 RGB 平均** 得环境锚点，再在同一锚点上做 HSL 气质偏移（暖向琥珀、冷向灰绿月白、中性降饱和），辅色/点睛由锚点衍生。
- **实现**：`焕新盒子/lib/refresh-generate.ts` 内 `averageAnchorHex`、`paletteAnchoredVariant` 等；**不读照片像素**，与上传图的关系仍通过用户确认的底色间接绑定。
- **文档**：`memory-bank/architecture.md` 核心原则已记一笔。
