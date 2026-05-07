# 焕新盒子（Refresh Box）技术栈建议（PC Web MVP / Vercel / 无大模型）

> 目标：**简单但健壮**。先用规则/模板把“上传→底色校正→生成 3 套方案→复制关键词→再生成”的闭环跑通；未来接入大模型时，不推翻架构，只替换生成器实现。

## 1. 关键产品约束（决定技术选型）
来自 [`design-document.md`](design-document.md)：
- **PC Web 优先**（面向桌面浏览器使用）。
- **图片上传** + **底色识别结果可见且可校正**（吸管取色/候选色名联动），失败需兜底为手动取色/预设色系。
- **一次生成 3 套方案**（暖/冷/中性），每套结构固定：Palette / ≤2 条 Insights / Explanation（心理+平衡）/ Hooks（小红书+淘宝）。
- **强校验**：每套预算 ≤200、禁用词过滤、Palette 必须“质感命名”。
- **必须一键复制**：小红书灵感词、淘宝购物词。
- **匿名使用**：MVP 不做登录；“再生成”复用既有底色与意愿输入。

## 2. 推荐总体架构（最小后端 + 强类型契约）

### 2.1 架构概览
- **前端（浏览器）**：负责上传预处理、取色校正 UI、表单与结果展示、复制、localStorage 缓存。
- **后端（Vercel Serverless / Next Route Handler）**：负责规则生成、强校验与兜底（保证永远返回可用的 3 套方案）。

```mermaid
flowchart TD
  user[User_PCWeb] --> upload[UploadPhoto]
  upload --> preprocess[ClientImagePreprocess]
  preprocess --> baseColor[BaseColorAutoExtract]
  baseColor --> review[BaseColorReviewAndCorrect]
  review --> intent[IntentInput]
  intent --> api[POST_api_generate]
  api --> engine[RuleEngine]
  engine --> validator[ConstraintValidator]
  validator --> api
  api --> result[ResultPage_3Plans]
  result --> copy[CopyHooksToClipboard]
  result --> regenerate[Regenerate]
  regenerate --> api
```

### 2.2 为什么需要“最小后端”
即使 MVP 不接大模型，也建议有一个生成 API：
- **一致性**：规则库/禁用词/预算校验集中维护。
- **健壮性**：避免前端被绕过或不同浏览器计算差异导致不满足“3 套+预算≤200”等硬规则。
- **可扩展性**：未来接 LLM，只替换生成器，API 契约与校验器不变。

## 3. 技术栈选型（推荐）

### 3.1 前端与全栈框架
- **Next.js（App Router）**：页面 + Route Handlers 同仓，Vercel 一键部署。
- **React 18 + TypeScript**：强类型保证 `Plan` 契约稳定，减少拼装错误。

### 3.2 UI 与交互
- **Tailwind CSS**：PC 端布局（左右分栏、信息密度更高的卡片/表格）开发快，样式可控。
- **Radix UI（推荐）或 Headless UI**：用其无样式组件实现弹窗/Toast/Tab（3 套方案切换）更稳；PC 端重点用好 Dialog/Popover/Tooltip。
- **图标**：Lucide React（轻量、统一）。

#### PC 端交互建议（影响实现但不增加复杂度）
- **信息密度**：结果页建议支持“方案 Tab + 对比视图”（可选），方便横向对比 3 套方案。
- **复制**：PC 端更依赖键盘与鼠标，复制按钮需要明确的 hover/disabled 状态与复制成功 toast。

### 3.3 表单与校验
- **React Hook Form**：输入（140 字、标签选择、场景选择）低开销。
- **Zod**：在前端与后端共用 schema（请求/响应/Plan 校验），提升健壮性。

### 3.4 数据请求与缓存
二选一（都可）：  
- **原生 fetch + React state**：最简单（MVP 推荐）。  
- **TanStack Query**：如果需要重试/缓存/并发态管理更强（可选）。

### 3.5 图像与颜色能力（前端优先）
- **Canvas/OffscreenCanvas**（浏览器端）：
  - 上传后压缩到合理尺寸（例如最长边 1280px）降低内存与上传耗时
  - **吸管取色**：在 `BaseColorReview` 页实现点击取色（读像素）
- **自动候选底色提取（轻量）**：
  - 先做简单稳妥方案：从缩略图采样 + 过滤高饱和/高亮极端点 → 取出现频率最高的 1–3 个色作为候选
  - 复杂聚类（k-means）留到后续；MVP 关键是“可校正”
- **颜色命名映射**：
  - 用内置色名字典（几十到几百条“质感命名”+hex）做最近邻匹配（ΔE 或近似 RGB 距离）

### 3.6 生成引擎（MVP：规则/模板）
- **Rule Engine（纯 TS 模块）**：输入 `BaseColorConfirmed + Intent`，输出 3 个 `Plan`（warm/cool/neutral）。
- **模板库（数据驱动）**：
  - `paletteTemplates`: 每个温区若干套（含“质感命名+hex”）
  - `itemTemplates`: 物品类型白名单 + 材质词 + 预算区间 + 替代品
  - `hooksTemplates`: 小红书句式、淘宝三元组拼装规则
- **兜底策略**：
  - 若预算超限：自动替换为更低价模板/替代物品
  - 若禁用词触发：自动替换表达或回退到安全模板

### 3.7 强校验（必须存在）
- **Constraint Validator（服务端必跑，前端可复跑）**：
  - 3 套方案数量与温区分布（warm/cool/neutral 各 1）
  - `insights.length ≤ 2`
  - `estimatedBudgetCny ≤ 200`
  - 禁用词过滤
  - Palette 命名“质感命名”规则（禁止纯色名）

> 设计原则：**生成器可以不完美，但校验器必须可靠**。校验失败就触发降级/重生成，直到满足硬规则。

## 4. 存储策略（匿名 MVP）

### 4.1 结果缓存
- **localStorage**：保存最近 N 次（例如 N=10）生成记录（不含原图，仅含缩略图 dataURL 或 baseColor+intent+plans）。
- 为了隐私与体积，建议默认不持久化原图；仅持久化：
  - `baseColors.confirmed`
  - `intent`
  - `plans`

### 4.2 图片处理
MVP 推荐：
- 图片只在浏览器内处理（压缩/取色/候选色），**不上传长期存储**。
如必须上传（便于复用/分享）：
- 使用 **Vercel Blob** 存储短期 URL（设置过期/清理策略），同时在隐私声明中说明。

## 5. 可观测性与质量保障（轻量但有效）

### 5.1 错误监控
- **Sentry**：前端错误 + API 错误（可同项目接入）。

### 5.2 性能与流量
- **Vercel Analytics**：基础 PV/性能（TTFB、INP）即可满足 MVP。

### 5.3 测试
- **Playwright（Step 8 已关闭 · 轻量冒烟）**：`焕新盒子/e2e/smoke.spec.ts`，`npm run test:e2e`；首次 `npx playwright install chromium`。单 worker、无 testid、**非 CI 门禁**；验收与排错见 **`step8-e2e-archive.md`**。
- **PC 端补充点**（建议后续加）：窗口尺寸变化（响应式断点）、键盘可达性（Tab/Enter 触发复制）。
- **单元测试（可选）**：对规则引擎与校验器做最小覆盖（温区、预算、禁用词、insights≤2）。

## 6. 项目结构建议（Next.js App Router）
建议的高层目录（示意）：
- `app/`：页面与路由（Upload/BaseColorReview/IntentInput/Result）
- `app/api/generate/route.ts`：生成 API（规则引擎 + 校验器）
- `src/components/`：Uploader、ColorPicker、PlanCard、CopyButton
- `src/engine/`：规则引擎（templates + generators）
- `src/validators/`：约束校验器（Zod + 自定义规则）
- `src/lib/colors/`：取色、候选色提取、命名映射
- `src/lib/storage/`：localStorage 缓存封装

## 7. 部署（Vercel）
- **MVP 已闭环（2026-05-07）**：索引 **`memory-bank/mvp-complete-archive.md`**（生产验收、境内访问提示）。
- **逐步清单与排错**：**`memory-bank/step9-deploy-archive.md`**；本地变量范本：**`焕新盒子/.env.example`**。
- **代码托管（推荐）**：**GitHub** 存放源码（私有即可）；Vercel **连接 GitHub 仓库**后，**push** 即可触发构建部署。密钥（如 **`BLOB_READ_WRITE_TOKEN`**）只放在 Vercel Project → Environment Variables，**不要**写进仓库。
- **Monorepo**：若仓库根目录不是 Next 应用本身，在 Vercel 设置 **Root Directory** 指向实际应用目录（例如本仓库中的 **`焕新盒子`**）。
- **运行时**：默认 Node.js Serverless Functions（`/api/generate`、`/api/upload-image` 等）即可；不建议 MVP 一上来用 Edge（调试成本更高）。
- **环境变量**：Blob 上线必备 **`BLOB_READ_WRITE_TOKEN`**；预留：`LLM_PROVIDER`、`LLM_API_KEY`、`SENTRY_DSN`。

## 8. 从规则引擎平滑升级到大模型（不推翻架构）
当接入 LLM 时：
- 保持 `GenerateRequest/GenerateResponse` 与 `Plan` schema 不变（契约稳定）。
- 将 `RuleEngine.generate()` 替换为 `LLMGenerator.generate()`：
  - LLM 只负责“候选方案”，**Constraint Validator 仍然强制兜底**（必要时自动让 LLM 重新生成或走规则降级）。
- 保留模板库作为 LLM 的“检索/约束来源”（例如预算与物品白名单）。

