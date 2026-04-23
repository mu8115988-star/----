"use client"

import { useEffect, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { PhotoUploader } from "@/components/photo-uploader"
import { loadDraft, patchDraft, subscribeDraftUpdated } from "@/lib/draft"

function blobUrlToProxyPreviewUrl(url: string): string {
  // sample / public assets (like /sample-desk.jpg) should stay direct
  if (!url.startsWith("http://") && !url.startsWith("https://")) return url
  return `/api/blob?url=${encodeURIComponent(url)}`
}

export default function UploadStepPage() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const syncFromDraft = () => {
      const d = loadDraft()
      if (!d.photoBlobUrl) {
        setPhotoUrl(null)
        return
      }
      setPhotoUrl(blobUrlToProxyPreviewUrl(d.photoBlobUrl))
    }

    syncFromDraft()
    return subscribeDraftUpdated(syncFromDraft)
  }, [])

  return (
    <CreateStepShell
      step="upload"
      title="Step 1 / 上传"
      nextHref="/create/base-colors"
      nextGuard={(d) => ({
        ok: Boolean(d.photoBlobUrl),
        missing: uploading ? "正在上传中，请稍候…" : "请先上传一张照片。",
      })}
    >
      <div className="space-y-4">
        <PhotoUploader
          photoUrl={photoUrl}
          onChange={(url) => {
            // 仅用于本地预览；真正可跨刷新/跨路由的 URL 由上传接口返回后写入 draft
            setPhotoUrl(url)
          }}
          onFileSelected={async (file) => {
            setError(null)
            setUploading(true)
            try {
              const form = new FormData()
              form.append("file", file)
              const res = await fetch("/api/upload", { method: "POST", body: form })
              const data = (await res.json()) as { url?: string; error?: string; message?: string }
              if (!res.ok || !data.url) {
                throw new Error(data.message || data.error || "upload_failed")
              }
              patchDraft({ photoBlobUrl: data.url })
              setPhotoUrl(blobUrlToProxyPreviewUrl(data.url))
            } catch (e) {
              const msg = e instanceof Error ? e.message : "upload_failed"
              setError(`上传失败：${msg}`)
            } finally {
              setUploading(false)
            }
          }}
          onUseSample={() => {
            setError(null)
            setPhotoUrl("/sample-desk.jpg")
            patchDraft({ photoBlobUrl: "/sample-desk.jpg" })
          }}
        />

        {uploading && (
          <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
            正在上传中…上传完成后“下一步”会自动解锁。
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-coral/40 bg-coral/10 p-4 text-sm text-primary">
            {error}
            <div className="mt-2 text-xs text-primary/70">
              请检查是否已配置 Vercel Blob 的环境变量（`BLOB_READ_WRITE_TOKEN`），然后重试。
            </div>
          </div>
        )}
      </div>
    </CreateStepShell>
  )
}

