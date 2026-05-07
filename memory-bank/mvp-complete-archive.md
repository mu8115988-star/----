# 焕新盒子 PC Web MVP — 全案收尾存档

**关闭日期**：2026-05-07  
**依据**：`design-document.md` v1 · `implementation-plan.md` 路线 B（Step 1–6、8、9；**Step 7 多快照未纳入**）。

---

## 1. 交付范围（与计划对照）

| 块 | 状态 |
|----|------|
| 多路由 + draft + 上传 | **已交付**；同源 **`/api/upload-image`**、Vercel Blob、**`BLOB_READ_WRITE_TOKEN`** 线上已配置则上传可用 |
| 底色 / 意愿 / 生成 API / 结果页 | **已交付**；与 Step 5–6 文档一致 |
| 多快照历史 | **未做**（MVP 产品决策） |
| Step 8 轻量 E2E | **已关闭**；`e2e/smoke.spec.ts` |
| Step 9 部署 | **已关闭**；Vercel **Root = `焕新盒子`**、生产环境 **Visit 验收通过**（所有者确认） |
| 可选缺口 | `implementation-plan.md` §3.3 **预设色系**、计划内部分失败路径自动化未做 |

---

## 2. 线上与运维

- **托管**：Vercel；**生产域名**以 Dashboard **Domains** 为准（常见 `https://<project>.vercel.app`）。  
- **密钥**：`BLOB_READ_WRITE_TOKEN` **仅** Vercel / 本地 `.env.local`，**勿**提交仓库。  
- **后续迭代**：`git push` **main** 默认触发 Vercel 再部署（Git 集成前提下）。  
- **境内访问**：`*.vercel.app` 在部分网络下可能需 VPN 或换线路；**非应用缺陷**。若要大陆直连为主，需另行评估国内/香港托管（见过往讨论）。

---

## 3. 文档索引

| 文件 | 用途 |
|------|------|
| `implementation-plan.md` | 分 Step 清单与验收 |
| `step6-results-page-archive.md` | 结果页 |
| `step8-e2e-archive.md` | Playwright 冒烟 |
| `step9-deploy-archive.md` | Vercel / Blob / 排错 |
| `upload-server-proxy-archive.md` | 上传代传 |
| `architecture.md` / `tech-stack.md` | 架构与技术选型 |

**当前 MVP 在计划维度视为闭环；新产品需求另立里程碑，不复用本闭环 reopen 全套 Step。**
