"use client"

import { useEffect, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { loadDraft, patchDraft } from "@/lib/draft"

export default function UploadStepPage() {
  const [photoUrl, setPhotoUrl] = useState("")

  useEffect(() => {
    const d = loadDraft()
    setPhotoUrl(d.photoBlobUrl ?? "")
  }, [])

  return (
    <CreateStepShell
      step="upload"
      title="Step 1 / 上传（占位）"
      nextHref="/create/base-colors"
      nextGuard={(d) => ({
        ok: Boolean(d.photoBlobUrl),
        missing: "请先填入一个图片 URL（第 2 步会替换成真实上传到 Vercel Blob）。",
      })}
    >
      <div className="space-y-4">
        <p className="text-sm text-primary/70">
          第 1 步先用“图片 URL 输入框”占位，验证：多路由 + 刷新不丢 + 不能跳过。后续会接入真实上传。
        </p>

        <label className="block text-sm font-semibold text-primary">图片 URL（临时）</label>
        <input
          value={photoUrl}
          onChange={(e) => {
            const v = e.target.value
            setPhotoUrl(v)
            patchDraft({ photoBlobUrl: v || null })
          }}
          placeholder="例如：https://... 或 /sample-desk.jpg"
          className="w-full rounded-xl border-2 border-primary bg-card px-4 py-3 text-sm text-primary shadow-[3px_3px_0_0_var(--primary)] outline-none"
        />

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setPhotoUrl("/sample-desk.jpg")
              patchDraft({ photoBlobUrl: "/sample-desk.jpg" })
            }}
            className="rounded-full border-2 border-primary bg-card px-5 py-2 text-sm font-semibold text-primary shadow-[3px_3px_0_0_var(--primary)]"
          >
            使用示例图（临时）
          </button>
        </div>

        <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
          验收点：刷新本页后，这个 URL 仍存在；直接打开下一步会被守门拦截（除非这里已填好 URL）。
        </div>
      </div>
    </CreateStepShell>
  )
}

