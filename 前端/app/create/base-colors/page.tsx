"use client"

import { useEffect, useMemo, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import type { BaseColor } from "@/lib/draft"
import { loadDraft, patchDraft } from "@/lib/draft"

const PLACEHOLDER_COLORS: BaseColor[] = [
  { name: "奶油墙白", hex: "#EEE4D0" },
  { name: "红棕木纹", hex: "#8B5A3C" },
  { name: "雾橄榄绿", hex: "#6A7A58" },
]

export default function BaseColorsStepPage() {
  const [confirmed, setConfirmed] = useState<BaseColor[]>([])

  useEffect(() => {
    const d = loadDraft()
    setConfirmed(d.confirmedBaseColors ?? [])
  }, [])

  const canNext = useMemo(() => confirmed.length > 0 && confirmed.length <= 3, [confirmed.length])

  return (
    <CreateStepShell
      step="base-colors"
      title="Step 2 / 底色校正（占位）"
      prevHref="/create/upload"
      nextHref="/create/intent"
      nextGuard={() => ({
        ok: canNext,
        missing: "请先确认 1–3 个底色（第 3 步会替换成从图片提取 Top3 + 可校正）。",
      })}
    >
      <div className="space-y-4">
        <p className="text-sm text-primary/70">
          第 1 步这里先用“占位底色”模拟确认底色，验证：守门 + 刷新不丢 + 上一步/下一步不可跳过。
        </p>

        <div className="grid gap-3 sm:grid-cols-3">
          {PLACEHOLDER_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                const exists = confirmed.some((x) => x.hex === c.hex)
                const next = exists ? confirmed.filter((x) => x.hex !== c.hex) : [...confirmed, c].slice(0, 3)
                setConfirmed(next)
                patchDraft({ confirmedBaseColors: next })
              }}
              className="rounded-2xl border-2 border-primary bg-card p-4 text-left shadow-[3px_3px_0_0_var(--primary)]"
            >
              <div className="mb-2 h-10 w-full rounded-lg border-2 border-primary" style={{ background: c.hex }} />
              <div className="text-sm font-semibold text-primary">{c.name}</div>
              <div className="text-xs font-mono text-primary/60">{c.hex}</div>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
          当前已确认：{confirmed.length} / 3（刷新本页后应保持不变）
        </div>
      </div>
    </CreateStepShell>
  )
}

