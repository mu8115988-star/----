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

## 2026-04-23 — Step 2（图片上传：Vercel Blob 私有存储 + 代理预览）完成

- **完成内容**
  - 上传接口 `app/api/upload/route.ts` 改为 `access: "private"`，上传到私有 Blob Store。
  - 新增私有图片读取代理：`app/api/blob/route.ts`，使用 `@vercel/blob` 的 `get(..., { access: "private" })` 流式返回图片，供前端 `<img>` 预览。
  - 上传页 `app/create/upload/page.tsx`：保存的仍是 `draft.photoBlobUrl`（私有 Blob URL），但预览改为走 `/api/blob?...`，保证刷新后仍可显示。

- **验证结果（人工）**
  - 上传成功后：可预览，且“下一步”无需刷新即可解锁。
  - 刷新 `/create/upload`：仍可看到图片预览（通过 `/api/blob` 代理读取私有 Blob）。

