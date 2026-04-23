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
  { id: "cozy", label: "温柔" },
  { id: "clean", label: "清爽" },
  { id: "warm", label: "暖调" },
  { id: "cool", label: "冷调" },
  { id: "natural", label: "自然" },
  { id: "zen", label: "禅意" },
  { id: "playful", label: "俏皮" },
  { id: "vintage", label: "旧物感" },
] as const

export default function IntentStepPage() {
  const [text, setText] = useState("")
  const [moods, setMoods] = useState<string[]>([])

  useEffect(() => {
    const d = loadDraft()
    setText(d.intentText ?? "")
    setMoods(d.intentMoodTags ?? [])
  }, [])

  const canNext = useMemo(() => text.trim().length > 0 || moods.length > 0, [moods.length, text])

  return (
    <CreateStepShell
      step="intent"
      title="Step 3 / 意愿输入（占位）"
      prevHref="/create/base-colors"
      nextHref="/create/results"
      nextGuard={() => ({
        ok: canNext,
        missing: "请写一句话或选择至少 1 个标签。",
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
          <div className="mb-2 text-sm font-semibold text-primary">或者选标签（可多选）</div>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => {
              const active = moods.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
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
          验收点：刷新本页后，文本与标签仍然存在。
        </div>
      </div>
    </CreateStepShell>
  )
}

