"use client"

import { useEffect, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { PhotoUploader } from "@/components/photo-uploader"
import { loadDraft, patchDraft } from "@/lib/draft"

export default function UploadStepPage() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)

  useEffect(() => {
    const d = loadDraft()
    setPhotoUrl(d.photoBlobUrl ?? null)
  }, [])

  return (
    <CreateStepShell
      step="upload"
      title="Step 1 / 上传"
      nextHref="/create/base-colors"
      nextGuard={(d) => ({
        ok: Boolean(d.photoBlobUrl),
        missing: "请先上传一张照片。",
      })}
    >
      <PhotoUploader
        photoUrl={photoUrl}
        onChange={(url) => {
          setPhotoUrl(url)
          patchDraft({ photoBlobUrl: url })
        }}
        onUseSample={() => {
          setPhotoUrl("/sample-desk.jpg")
          patchDraft({ photoBlobUrl: "/sample-desk.jpg" })
        }}
      />
    </CreateStepShell>
  )
}

