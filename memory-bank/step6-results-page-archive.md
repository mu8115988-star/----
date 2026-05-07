# Step 6 存档：`/create/results` 结果页（正式关闭）

**关闭日期**：2026-05-06  
**依据**：`implementation-plan.md` §6（Step 6.1–6.3）与当时人工验收记录。

---

## 1. 范围（对应实施计划）

| 子步 | 要求摘要 | 实现要点 |
|------|-----------|----------|
| **6.1** | Tab 展示 warm/cool/neutral；对比能看出 palette 与预算 | `palette-showcase.tsx`：Tab + 底部三卡对比条（色条、标题、温区/氛围、`budget`、`budgetTotal`）；主区域 `PaletteCard` |
| **6.2** | 小红书/淘宝复制 + 成功/失败反馈 | `copy-chip.tsx`：`CopyChip`、`BulkKeywordCopyButton`；`copy-text.ts`：`copyPlainText` |
| **6.3** | 再生成复用底色与意愿；整体替换；Palette 优先差异化 | `results/page.tsx`：`lastRegenerateSeed` 递增 → `POST /api/generate`；`refresh-generate.ts`：`numSeed` 在 `regenerateSeed > 0` 时用 `seed × 1_000_003`；进行中禁用「再生成」；成功后约 **3.2s** 横幅提示 |

**不在 Step 6**：生成算法与合规（属 Step 5）；多快照历史（原计划 Step 7，**当前 MVP 未包含**）。

---

## 2. 关键文件映射

| 路径 | 职责 |
|------|------|
| `焕新盒子/app/create/results/page.tsx` | 读 draft；`buildGenerateInputHash` 命中则直接用 `lastResults`；否则请求 API；写回 `lastResults` / `lastGenerateInputHash` / `lastRegenerateSeed`；再生成横幅 |
| `焕新盒子/components/palette-showcase.tsx` | 加载态文案；错误态 + 重试；再生成按钮与 `regenerateBusy`；Tab + 对比条 |
| `焕新盒子/components/palette-card.tsx` | 单套详情：`guideSteps` 全宽逐条 vs `instructions` 兜底；美学原理双列；关键词区 `CopyChip` / `BulkKeywordCopyButton` |
| `焕新盒子/lib/generate-input-hash.ts` | 输入指纹（含契约字段 `v`）；变更则强制重新请求 |
| `焕新盒子/lib/copy-text.ts` | 剪贴板统一封装 |

---

## 3. 数据与缓存行为（摘要）

- **首次进入**：`runGenerate(lastRegenerateSeed ?? 0)`；hash 与草稿一致且 `lastResults.length === 3` 时 **不重复请求**。
- **再生成**：`lastRegenerateSeed + 1`，patch draft 后 `runGenerate(next)`，成功后替换整套 `recipes`。
- **加载策略**：`loading || error` 时 **不**用静态 `RECIPES` 冒充个人方案（避免误解）。

---

## 4. 人工验收清单（关闭时核对）

- [ ] 三套 Tab 可切换，对比条可选中切换，结构与接口一致。
- [ ] 对比条展示预算文案与 `budgetTotal`（若有）。
- [ ] 复制单行关键词成功出现短时对勾；失败有说明并可手动复制。
- [ ] 小红书/淘宝「一键复制全部」内容与 UI 列表一致（换行分隔）。
- [ ] 再生成过程中按钮禁用；成功后结果整体更新，并出现短时横幅。
- [ ] 同一输入多次再生成时，palette 多数情况下与上一轮不同（种子扩散由 Step 5 生成器保证）。

---

## 5. 后续迭代说明

- **质感名词典**、配色规则细节：归 Step 5 / 产品迭代，**不**以此重新打开 Step 6，除非 PRD 对「结果页必选交互」有新硬需求。
- **多快照历史（原 Step 7）**：**未纳入当前 MVP**；`/history` 仅为说明页。若重启需求见 `implementation-plan.md` §7。
