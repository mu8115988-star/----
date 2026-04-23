"use client"

import { useState } from "react"
import { Check, Pipette, Pencil } from "lucide-react"
import { DoodleSquiggle } from "./doodles"

export interface BaseColor {
  name: string
  hex: string
  role: string
}

interface Props {
  colors: BaseColor[]
  onChange: (next: BaseColor[]) => void
  photoReady: boolean
}

export function BaseColorDetector({ colors, onChange, photoReady }: Props) {
  const [editing, setEditing] = useState<number | null>(null)

  const update = (index: number, patch: Partial<BaseColor>) => {
    const next = colors.map((c, i) => (i === index ? { ...c, ...patch } : c))
    onChange(next)
  }

  if (!photoReady) {
    return (
      <div className="relative rounded-3xl border-2 border-dashed border-primary/40 bg-secondary/30 px-6 py-10 text-center">
        <p className="font-serif text-sm text-primary/50 italic">
          上传照片后，这里会识别出 1–3 种不可移动底色
          <br />
          （地板 / 墙面 / 大柜等）
        </p>
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="mb-3 flex items-center justify-between">
        <label className="flex items-center gap-2 font-display text-lg text-primary">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-coral text-card text-sm font-bold">
            3
          </span>
          校正一下环境底色
        </label>
        <span className="flex items-center gap-1.5 rounded-full border-2 border-primary bg-mint/50 px-3 py-1 text-[11px] font-semibold text-primary">
          <Pipette className="h-3 w-3" />
          识别置信度 92%
        </span>
      </div>
      <p className="mb-4 text-sm text-primary/70">
        这些是"搬不走的颜色"——新配方会避开和它们打架。不准就点开编辑。
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {colors.map((c, i) => {
          const isEditing = editing === i
          return (
            <div
              key={i}
              className={`group relative overflow-hidden rounded-2xl border-2 border-primary bg-card transition ${
                isEditing
                  ? "shadow-[5px_5px_0_0_var(--primary)]"
                  : "shadow-[3px_3px_0_0_var(--primary)] hover:-translate-y-0.5"
              }`}
            >
              <div
                className="relative h-20 w-full"
                style={{ backgroundColor: c.hex }}
                aria-label={`底色 ${c.name}`}
              >
                <DoodleSquiggle className="absolute inset-x-2 bottom-1 h-3 w-[calc(100%-1rem)] text-primary/30" />
              </div>
              <div className="flex items-start justify-between gap-2 p-3">
                <div className="min-w-0">
                  {isEditing ? (
                    <input
                      value={c.name}
                      onChange={(e) => update(i, { name: e.target.value })}
                      className="w-full rounded-md border border-primary/40 bg-secondary/50 px-2 py-1 font-display text-sm text-primary outline-none"
                      autoFocus
                    />
                  ) : (
                    <p className="truncate font-display text-base leading-tight text-primary">
                      {c.name}
                    </p>
                  )}
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-primary/50">
                    {c.hex} · {c.role}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(isEditing ? null : i)}
                  aria-label="编辑底色"
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-primary transition ${
                    isEditing ? "bg-mint text-primary" : "bg-card text-primary hover:bg-secondary"
                  }`}
                >
                  {isEditing ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
                </button>
              </div>
              {isEditing && (
                <div className="border-t-2 border-primary/20 bg-secondary/40 p-3">
                  <div className="flex items-center gap-2">
                    <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-primary">
                      <input
                        type="color"
                        value={c.hex}
                        onChange={(e) => update(i, { hex: e.target.value.toUpperCase() })}
                        className="h-16 w-16 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                    <div className="flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-primary/50">
                        吸管取色 / 或粘贴 HEX
                      </p>
                      <input
                        value={c.hex}
                        onChange={(e) => update(i, { hex: e.target.value.toUpperCase() })}
                        className="mt-1 w-full rounded-md border border-primary/40 bg-card px-2 py-1 font-mono text-xs uppercase text-primary outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
