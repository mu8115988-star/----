# 存档：图片上传改为服务端代传 Vercel Blob（同源）

**日期**：2026-05-06  
**背景**：浏览器使用 `@vercel/blob/client` 的 `upload()` 会直连 Blob 存储域名；在内地网络常出现 **CORS 预检失败 / 进度卡在 0%**，用户依赖 VPN。

---

## 决策与行为

- **主路径**：浏览器仅请求 **`POST /api/upload-image`**（与站点同源，`multipart/form-data`，字段 `file` + `pathname`）。
- **服务端**：`焕新盒子/app/api/upload-image/route.ts` 使用 **`@vercel/blob` 的 `put()`**，`access: "private"`，`runtime: "nodejs"`。
- **前端**：`焕新盒子/app/create/upload/page.tsx` 使用 **`XMLHttpRequest`** 上传以保留 **`xhr.upload.onprogress`** 百分比；成功后 `patchDraft({ photoBlobUrl })`。
- **旧路由**：`POST /api/upload`（`handleUpload` 客户端 token 流）保留但 **不再被上传页调用**。

---

## 约束（验收时注意）

| 项 | 说明 |
|----|------|
| **单张体积** | ≤ **4MB**（Serverless 请求体上限；文案与 `photo-uploader` 已对齐） |
| **类型** | `image/jpeg`、`image/png`、`image/webp` |
| **环境变量** | 部署与本机均需 **`BLOB_READ_WRITE_TOKEN`** |
| **本地 `npm run dev`** | `put()` 在 **本机 Node** 执行，仍可能受本机访问 Blob 的网络影响；**线上 Vercel** 部署对用户更代表真实可用性 |

---

## 文件映射

| 路径 | 职责 |
|------|------|
| `焕新盒子/app/api/upload-image/route.ts` | 校验类型与体积、`put`、返回 `{ url }` |
| `焕新盒子/app/create/upload/page.tsx` | `uploadImageViaApi`（XHR）→ `/api/upload-image` |
| `焕新盒子/components/photo-uploader.tsx` | 文案 ≤4MB、格式提示 |
| `焕新盒子/app/api/blob/route.ts` | 不变：私有图预览代理 |

---

## 人工验收清单

- [ ] Network 中 **成功请求为** `/api/upload-image`（同源），**不应再出现**浏览器直连 `blob.vercel-storage.com` 的大段红色预检失败（在无 VPN 的境内网络下对比最明显）。
- [ ] 上传成功后草稿 `photoBlobUrl` 有值，刷新后预览仍可通过 `/api/blob`。
- [ ] 超过 4MB 或错误 MIME → **413 / 400** 与页面可读错误提示。
- [ ] **Vercel 线上**：端到端上传可走通（主验收场景）。
