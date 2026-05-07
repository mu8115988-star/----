# Step 9 存档：Vercel 部署（焕新盒子）

**存档日期**：2026-05-07  
**角色**：把 **`焕新盒子`** 推到 **公网 HTTPS**，他人与你的体验共用同一域名（区别于仅本机 `localhost`）。

**说明**：实际上线须在 **Vercel 账号** 内绑定 Git 并配置密钥；仓库内文档与 `.env.example` 为「可执行清单」，不包含任何密钥。

---

## 1. 前置条件

| 项 | 说明 |
|----|------|
| 代码托管 | 推荐 **GitHub**；仓库内需包含 **`焕新盒子/`** 目录（当前 Next 应用根目录）。 |
| Vercel | [vercel.com](https://vercel.com) 登录；与 GitHub 授权集成。 |
| Blob | 上传与 `/api/blob` 代理依赖 **Vercel Blob**；须有可用的 **`BLOB_READ_WRITE_TOKEN`**。 |

---

## 2. Vercel 控制台步骤（推荐路径）

1. **New Project** → **Import** 你的 Git 仓库。  
2. **Root Directory**：设为 **`焕新盒子`**（勿用仓库根 `vibecoding`，否则构建找不到 Next 应用）。  
3. **Framework Preset**：Next.js（通常自动识别）。  
4. **Environment Variables**（至少 Production，建议 Preview 同步）：  
   - **`BLOB_READ_WRITE_TOKEN`**：Vercel Dashboard → **Storage** → **Blob** → 创建 / 进入 Store → 复制 **Read/Write Token**（或按官方文档创建）。  
5. **Deploy**。首次成功后得到 **`https://<project>.vercel.app`**（或自定义域名）。  

---

## 3. 环境变量（代码依赖）

| 变量 | 必填 | 用途 |
|------|------|------|
| **`BLOB_READ_WRITE_TOKEN`** | **上线必填** | `@vercel/blob` 的 `put`（`POST /api/upload-image`）；`/api/blob` 代理读取私有 Blob（`Authorization: Bearer`）。缺省则上传或代理返回 500。 |

生成 API、页面静态资源 **不依赖** 额外 LLM key（当前规则引擎）。预留变量见 `tech-stack.md` §7。

本地开发：在 **`焕新盒子/.env.local`** 配置同名变量（已在 `.gitignore`，勿提交）。

---

## 4. 替代路径：Vercel CLI

在 **`焕新盒子/`** 目录：

```bash
npm i -g vercel   # 或 npx vercel
vercel login
vercel link       # 关联团队与项目
vercel env pull   # 可选：拉取远端 env 到 .env.local
vercel --prod     # 生产部署
```

仍需在 Dashboard 或通过 CLI 配置 **`BLOB_READ_WRITE_TOKEN`**。

---

## 5. 上线验收（Step 9.1）

在 **生产 URL（HTTPS）** 完整走一遍：

1. **示例照片** 或 **真实上传** → 底色 → 意愿 → 结果。  
2. **刷新** 后草稿与预览仍合理（localStorage + Blob URL + `/api/blob`）。  
3. **一键复制** 可用（HTTPS 下剪贴板权限正常）。  

---

## 6. 隐私与产品口径（对外说明）

- **图片**：经 Blob **短期存储**；策略与清理按 Vercel Blob 与你账号配置。  
- **草稿与最近一次方案**：浏览器 **localStorage**，非服务端账号体系；**无** MVP 多快照历史队列。  

---

## 7. 常见问题

| 现象 | 排查 |
|------|------|
| Build 找不到 `package.json` | Root Directory 未设为 **`焕新盒子`**。 |
| 上传 500 / `missing_blob_token` | 未配置 **`BLOB_READ_WRITE_TOKEN`** 或环境未应用到 Production。 |
| 仅本机能开 | 仍在使用 `localhost`；需使用 Vercel 提供的 **https 域名**。 |
| **`pnpm install` exited with 1** | 仓库内 **`pnpm-lock.yaml`** 与 Vercel 默认 pnpm 版本易冲突。本项目 **仅保留 `package-lock.json`**（已移除 `pnpm-lock.yaml`），由 Vercel 使用 **npm** 安装；推送后再 **Redeploy**。 |

---

## 8. 正式关闭（2026-05-07）

- **生产验收**：线上 **上传 → 生成 → 复制** 已通过；**`BLOB_READ_WRITE_TOKEN`** 已在项目 Environment 中配置并 **Redeploy** 生效。  
- **已知**：境内访问 `*.vercel.app` 可能不稳定，属网络环境而**非**部署配置错误。  
- **全案索引**：**`memory-bank/mvp-complete-archive.md`**。

**Step 9 文档与上线闭环已完成**：除非更换托管商或域名策略，不在 Step 9 下重复展开；具体绑定以 Vercel/Git 为准。
