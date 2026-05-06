"use client"

import { useEffect, useMemo, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { loadDraft, patchDraft, subscribeDraftUpdated } from "@/lib/draft"
import { MOOD_TAGS } from "@/lib/sample-data"

export default function IntentStepPage() {
  const [mounted, setMounted] = useState(false)
  const [text, setText] = useState("")
  const [moods, setMoods] = useState<string[]>([])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const sync = () => {
      const d = loadDraft()
      setText(d.intentText ?? "")
      setMoods(d.intentMoodTags ?? [])
    }
    sync()
    return subscribeDraftUpdated(sync)
  }, [])

  const canNext = useMemo(
    () => text.trim().length > 0 || moods.length > 0,
    [moods.length, text],
  )

  return (
    <CreateStepShell
      step="intent"
      title="Step 3 / 意愿输入"
      prevHref="/create/base-colors"
      nextHref="/create/results"
      hideReset
      nextGuard={() => ({
        ok: canNext,
        missing: "请写一句话或选择至少 1 个氛围标签。",
      })}
    >
      <div className="space-y-4">
        <p className="text-sm text-primary/70">
          用文字、用标签、或两者一起都可以。若同时填写，后续生成会以文字为主、标签为辅。
        </p>

        <label className="block text-sm font-semibold text-primary">一句话（≤140 字，可选）</label>
        <textarea
          value={text}
          maxLength={140}
          onChange={(e) => {
            const v = e.target.value
            setText(v)
            patchDraft({ intentText: v })
          }}
          className="min-h-[120px] w-full rounded-xl border-2 border-primary bg-card px-4 py-3 text-sm text-primary shadow-[3px_3px_0_0_var(--primary)] outline-none"
          placeholder="例如：想让书桌更利索一点，有点治愈感…"
        />
        <div className="text-xs text-primary/60">{text.length} / 140</div>

        <div>
          <div className="mb-2 text-sm font-semibold text-primary">氛围标签（可多选，可选）</div>
          <p className="mb-2 text-xs text-primary/55">
            标签在 PRD 核心五项基础上已扩展，便于细分表达；任选其一即可与文字组合。
          </p>
          <div className="flex min-h-[2.75rem] flex-wrap gap-2">
            {mounted &&
              MOOD_TAGS.map((m) => {
                const active = moods.includes(m.id)
                return (
                  <button
                    key={m.id}
                    type="button"
                    title={m.hint}
                    onClick={() => {
                      const next = active ? moods.filter((x) => x !== m.id) : [...moods, m.id]
                      setMoods(next)
                      patchDraft({ intentMoodTags: next })
                    }}
                    className={`rounded-full border-2 border-primary px-4 py-1.5 text-sm font-semibold shadow-[3px_3px_0_0_var(--primary)] ${
                      active ? "bg-primary text-card" : "bg-card text-primary"
                    }`}
                  >
                    {m.label}
                  </button>
                )
              })}
          </div>
        </div>

        <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
          提示：仅空格不算有效文字；至少填「有内容的文字」或「1 个标签」才能继续。
        </div>
      </div>
    </CreateStepShell>
  )
}
