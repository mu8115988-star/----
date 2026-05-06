# progress.md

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
- `c529496`（Step 4 **正式验收**记入 progress / implementation-plan / architecture；intent 标签容器 class 收尾）
