"use client"

import { useEffect, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { loadDraft, patchDraft } from "@/lib/draft"

export default function ResultsStepPage() {
  const [hasResults, setHasResults] = useState(false)

  useEffect(() => {
    const d = loadDraft()
    setHasResults(Boolean(d.lastResults))
  }, [])

  return (
    <CreateStepShell
      step="results"
      title="Step 4 / 结果（占位）"
      prevHref="/create/intent"
      nextHref={undefined}
    >
      <div className="space-y-4">
        <p className="text-sm text-primary/70">
          第 1 步这里只做“占位结果”，用来验证：不能跳过、刷新不丢、以及 results 作为最后一步可被 history 恢复。
        </p>

        <button
          type="button"
          onClick={() => {
            patchDraft({ lastResults: { placeholder: true, generatedAt: Date.now() } })
            setHasResults(true)
          }}
          className="rounded-full border-2 border-primary bg-primary px-5 py-2 text-sm font-semibold text-card shadow-[3px_3px_0_0_var(--primary)]"
        >
          生成一次占位结果
        </button>

        {hasResults ? (
          <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
            已有占位结果（刷新后仍应保持）。第 2 步会把这里替换为真实 `/api/generate` 返回的 3 套方案。
          </div>
        ) : (
          <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
            还没有结果：请点击上面的按钮生成一次占位结果。
          </div>
        )}
      </div>
    </CreateStepShell>
  )
}

