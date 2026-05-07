"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { CreateStepShell } from "@/components/create-step-shell"
import { PaletteShowcase } from "@/components/palette-showcase"
import { buildGenerateInputHash } from "@/lib/generate-input-hash"
import { clearDraft, loadDraft, patchDraft } from "@/lib/draft"
import type { RefreshRecipe } from "@/lib/sample-data"

export default function ResultsStepPage() {
  const router = useRouter()
  const [recipes, setRecipes] = useState<RefreshRecipe[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [scenePhotoBlobUrl, setScenePhotoBlobUrl] = useState<string | null>(null)
  const [regenToast, setRegenToast] = useState(false)
  const regenPendingRef = useRef(false)

  const runGenerate = useCallback(async (seed: number) => {
    const d = loadDraft()
    const hash = buildGenerateInputHash({
      confirmedBaseColors: d.confirmedBaseColors,
      intentText: d.intentText,
      intentMoodTags: d.intentMoodTags,
      regenerateSeed: seed,
    })

    if (
      d.lastGenerateInputHash === hash &&
      Array.isArray(d.lastResults) &&
      (d.lastResults as RefreshRecipe[]).length === 3
    ) {
      setRecipes(d.lastResults as RefreshRecipe[])
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmedBaseColors: d.confirmedBaseColors,
          intentText: d.intentText,
          intentMoodTags: d.intentMoodTags,
          regenerateSeed: seed,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "request_failed")
        setRecipes(null)
        setLoading(false)
        return
      }
      const list = data.recipes as RefreshRecipe[]
      if (!Array.isArray(list) || list.length !== 3) {
        setError("invalid_response")
        setRecipes(null)
        setLoading(false)
        return
      }
      setRecipes(list)
      patchDraft({
        lastResults: list,
        lastGenerateInputHash: hash,
        lastRegenerateSeed: seed,
      })
    } catch {
      setError("network_error")
      setRecipes(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const d = loadDraft()
    setScenePhotoBlobUrl(d.photoBlobUrl)
    runGenerate(d.lastRegenerateSeed ?? 0)
  }, [runGenerate])

  useEffect(() => {
    if (loading || !regenPendingRef.current) return
    regenPendingRef.current = false
    if (recipes?.length === 3 && !error) {
      setRegenToast(true)
      const id = window.setTimeout(() => setRegenToast(false), 3200)
      return () => window.clearTimeout(id)
    }
    return undefined
  }, [loading, recipes, error])

  const handleRegenerate = () => {
    regenPendingRef.current = true
    const d = loadDraft()
    const next = (d.lastRegenerateSeed ?? 0) + 1
    patchDraft({ lastRegenerateSeed: next })
    runGenerate(next)
  }

  const handleStartOver = useCallback(() => {
    if (
      !window.confirm(
        "将清空当前草稿（照片、底色、意愿与方案），并回到上传步骤重新来过。确定吗？",
      )
    ) {
      return
    }
    clearDraft()
    router.replace("/create/upload")
  }, [router])

  return (
    <CreateStepShell
      step="results"
      title="Step 4 / 结果"
      description="以下为基于你的环境底色与意愿生成的 3 套方案（暖 / 冷 / 中性），数据来自服务端生成与合规校验。"
      prevHref="/create/intent"
      nextHref={undefined}
      hideReset
    >
      {regenToast && (
        <div
          className="mx-auto mb-4 max-w-6xl rounded-2xl border-2 border-primary bg-mint/90 px-4 py-3 text-center text-sm font-semibold text-primary shadow-[3px_3px_0_0_var(--primary)]"
          role="status"
        >
          已换新一版方案（palette / 清单 / 文案已按种子重算）
        </div>
      )}
      <PaletteShowcase
        recipes={recipes}
        loading={loading}
        error={error}
        onRegenerate={handleRegenerate}
        regenerateBusy={loading && recipes?.length === 3}
        scenePhotoBlobUrl={scenePhotoBlobUrl}
        onStartOver={handleStartOver}
      />
    </CreateStepShell>
  )
}
