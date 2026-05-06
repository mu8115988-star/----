"use client"

import { useCallback, useEffect, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { PaletteShowcase } from "@/components/palette-showcase"
import { buildGenerateInputHash } from "@/lib/generate-input-hash"
import { loadDraft, patchDraft } from "@/lib/draft"
import type { RefreshRecipe } from "@/lib/sample-data"

export default function ResultsStepPage() {
  const [recipes, setRecipes] = useState<RefreshRecipe[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [scenePhotoBlobUrl, setScenePhotoBlobUrl] = useState<string | null>(null)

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

  const handleRegenerate = () => {
    const d = loadDraft()
    const next = (d.lastRegenerateSeed ?? 0) + 1
    patchDraft({ lastRegenerateSeed: next })
    runGenerate(next)
  }

  return (
    <CreateStepShell
      step="results"
      title="Step 4 / 结果"
      description="以下为基于你的环境底色与意愿生成的 3 套方案（暖 / 冷 / 中性），数据来自服务端生成与合规校验。"
      prevHref="/create/intent"
      nextHref={undefined}
      hideReset
    >
      <PaletteShowcase
        recipes={recipes}
        loading={loading}
        error={error}
        onRegenerate={handleRegenerate}
        scenePhotoBlobUrl={scenePhotoBlobUrl}
      />
    </CreateStepShell>
  )
}
