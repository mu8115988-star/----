# Step 8 存档：Playwright 轻量冒烟（正式关闭）

**关闭日期**：2026-05-07  
**依据**：`implementation-plan.md` §8.1（轻量落地）；本地 **`npm run test:e2e`** 已通过验收。

---

## 1. 范围（与计划对齐）

| 计划原文 | 落地 |
|----------|------|
| 黄金路径 E2E | **有**：`焕新盒子/e2e/smoke.spec.ts` — 示例图 → 底色（首颗候选，`button` 内含 `.font-mono`）→ 意愿 → 生成 → 「一键复制全部小红书词」→ 再生成 → 「已换新一版方案」 |
| 失败路径（提取失败→预设色系） | **无**：§3.3 预设色系未实现；**不**做 generate mock |
| 专用 `data-testid` | **无**（刻意保持页面干净） |
| CI / 合并门禁 | **无**；可选人工 + 可选冒烟 |

---

## 2. 文件映射

| 路径 | 职责 |
|------|------|
| `焕新盒子/e2e/smoke.spec.ts` | 单条冒烟用例 |
| `焕新盒子/playwright.config.ts` | `localhost:3000`、`workers: 1`、`webServer` → `npm run dev` |
| `焕新盒子/package.json` | `test:e2e`、`test:e2e:ui`；devDependency `@playwright/test` |
| `焕新盒子/next.config.mjs` | **`turbopack.root`** 锚定本应用目录，减轻「用户目录另有 lockfile」时 Turbopack 误判根目录（影响 Playwright 子进程起 dev） |

---

## 3. 本地如何跑

1. `cd` 到 **`焕新盒子/`**（须含 `package.json`，勿在用户目录裸跑 npm）。
2. 首次：`npm install` → `npx playwright install chromium`。
3. **`npm run test:e2e`**（Playwright 会自动起 dev；若遇 **`webServer exited early`**，见 §4）。
4. `baseURL` 须为 **`http://localhost:3000`**（勿用 `127.0.0.1`，避免 Next 16 dev 跨源/HMR 异常）。

---

## 4. 排错备忘

| 现象 | 处理 |
|------|------|
| `Executable doesn't exist` | `npx playwright install chromium`；勿并行多个 install（`__dirlock`） |
| `Process from config.webServer exited early` | 终端一：`cd 焕新盒子 && npm run dev` 保持运行；终端二：同目录 `npm run test:e2e`（`reuseExistingServer` 会复用）；已配 **`turbopack.root`** 可减少因误判 workspace 导致的崩溃 |
| Turbopack「多个 lockfile」警告 | 尽量只保留一种包管理器 lockfile；勿在用户 home 误留无关 `package-lock.json`；仍报错则依赖本配置的 **`turbopack.root`** |

---

## 5. 后续迭代（非 MVP 义务）

- 窗口尺寸 / 键盘可达性补充用例  
- §3.3 预设色系上线后，再考虑「提取失败」失败路径 E2E  

**除非 PRD 要求加重测试门禁，Step 8 下不再 reopen。**
