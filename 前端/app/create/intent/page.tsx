"use client"

import { useEffect, useMemo, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import { loadDraft, patchDraft } from "@/lib/draft"

const MOODS = [
  { id: "breath", label: "呼吸感" },
  { id: "minimal", label: "极简" },
  { id: "retro", label: "复古" },
  { id: "lively", label: "活泼" },
  { id: "quiet", label: "静谧" },
] as const

export default function IntentStepPage() {
  const [text, setText] = useState("")
  const [mood, setMood] = useState<string | null>(null)

  useEffect(() => {
    const d = loadDraft()
    setText(d.intentText ?? "")
    setMood(d.intentMoodTag ?? null)
  }, [])

  const canNext = useMemo(() => text.trim().length > 0 || Boolean(mood), [mood, text])

  return (
    <CreateStepShell
      step="intent"
      title="Step 3 / 意愿输入（占位）"
      prevHref="/create/base-colors"
      nextHref="/create/results"
      nextGuard={() => ({
        ok: canNext,
        missing: "请写一句话或选择一个标签（第 4 步会接入真实生成）。",
      })}
    >
      <div className="space-y-4">
        <p className="text-sm text-primary/70">
          第 1 步这里重点验证：输入内容写入 localStorage draft，刷新/跨路由不会丢。
        </p>

        <label className="block text-sm font-semibold text-primary">一句话（≤140 字）</label>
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
          <div className="mb-2 text-sm font-semibold text-primary">或者选一个标签</div>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => {
              const active = mood === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    const next = active ? null : m.id
                    setMood(next)
                    patchDraft({ intentMoodTag: next })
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
          验收点：刷新本页后，文本与标签仍然存在。
        </div>
      </div>
    </CreateStepShell>
  )
}

