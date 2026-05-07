"use client"

import { useEffect, useRef, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { PhotoUploader } from "@/components/photo-uploader"
import { loadDraft, patchDraft, subscribeDraftUpdated } from "@/lib/draft"

function blobUrlToProxyPreviewUrl(url: string): string {
  // sample / public assets (like /sample-desk.jpg) should stay direct
  if (!url.startsWith("http://") && !url.startsWith("https://")) return url
  return `/api/blob?url=${encodeURIComponent(url)}`
}

function makeUniqueUploadPathname(fileName: string) {
  const safeName = fileName.replace(/[^\w.\-()]+/g, "_")
  // Avoid collisions when users upload same-named files (e.g. IMG_0001.JPG)
  return `uploads/${crypto.randomUUID()}-${safeName}`
}

/** 同源上传到 /api/upload-image，避免浏览器直连境外 Blob（境内网络可用）；XHR 保留进度 */
function uploadImageViaApi(
  file: File,
  pathname: string,
  onProgress: (percent: number) => void,
): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) onProgress(Math.round((ev.loaded / ev.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const j = JSON.parse(xhr.responseText) as { url?: string; message?: string; error?: string }
          if (typeof j.url === "string") resolve({ url: j.url })
          else reject(new Error(j.message ?? j.error ?? "upload_failed"))
        } catch {
          reject(new Error("invalid_response"))
        }
      } else {
        try {
          const j = JSON.parse(xhr.responseText) as { message?: string; error?: string }
          reject(new Error(j.message ?? j.error ?? `HTTP ${xhr.status}`))
        } catch {
          reject(new Error(`HTTP ${xhr.status}`))
        }
      }
    }
    xhr.onerror = () => reject(new Error("network_error"))
    xhr.open("POST", "/api/upload-image")
    const fd = new FormData()
    fd.append("file", file)
    fd.append("pathname", pathname)
    xhr.send(fd)
  })
}

export default function UploadStepPage() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [previewMode, setPreviewMode] = useState<"remote" | "local">("remote")
  const [uploading, setUploading] = useState(false)
  const [uploadPercent, setUploadPercent] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const photoUrlRef = useRef<string | null>(null)
  const previewModeRef = useRef<"remote" | "local">("remote")

  useEffect(() => {
    photoUrlRef.current = photoUrl
  }, [photoUrl])

  useEffect(() => {
    previewModeRef.current = previewMode
  }, [previewMode])

  useEffect(() => {
    const syncFromDraft = () => {
      const d = loadDraft()
      if (!d.photoBlobUrl) {
        setPhotoUrl(null)
        setPreviewMode("remote")
        return
      }
      // Keep local objectURL preview (fast) during the same session.
      // After refresh/revisit, we fall back to remote proxy preview from draft.
      if (previewModeRef.current === "local" && photoUrlRef.current?.startsWith("blob:")) return
      setPreviewMode("remote")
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
            if (url?.startsWith("blob:")) setPreviewMode("local")
          }}
          onFileSelected={async (file) => {
            setError(null)
            setUploading(true)
            setUploadPercent(0)
            try {
              const pathname = makeUniqueUploadPathname(file.name)
              const { url } = await uploadImageViaApi(file, pathname, (p) => setUploadPercent(p))
              patchDraft({ photoBlobUrl: url })
              // Don't switch preview to remote proxy immediately; keep local preview fast.
            } catch (e) {
              const msg = e instanceof Error ? e.message : "upload_failed"
              setError(`上传失败：${msg}`)
            } finally {
              setUploading(false)
              setUploadPercent(null)
            }
          }}
          onUseSample={() => {
            setError(null)
            setPhotoUrl("/sample-desk.jpg")
            setPreviewMode("remote")
            patchDraft({ photoBlobUrl: "/sample-desk.jpg" })
          }}
        />

        {uploading && (
          <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
            正在经本站上传到云端…
            {typeof uploadPercent === "number" ? `${uploadPercent}% ` : ""}
            上传完成后“下一步”会自动解锁（无需 VPN；单张 ≤ 4MB）。
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-coral/40 bg-coral/10 p-4 text-sm text-primary">
            {error}
            <div className="mt-2 text-xs text-primary/70">
              服务端需配置 Vercel Blob（BLOB_READ_WRITE_TOKEN）；超过 4MB 请压缩图片或使用示例照片。
            </div>
          </div>
        )}
      </div>
    </CreateStepShell>
  )
}

