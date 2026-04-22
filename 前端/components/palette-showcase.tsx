"use client"

import { useState } from "react"
import { RECIPES, type RefreshRecipe } from "@/lib/sample-data"
import { PaletteCard } from "./palette-card"
import { DoodleArrow, DoodleSpark, DoodleStar, DoodleUnderline } from "./doodles"

const TABS: { id: RefreshRecipe["id"]; label: string; hint: string; color: string }[] = [
  { id: "warm", label: "暖色", hint: "温度 · 包裹", color: "var(--coral)" },
  { id: "cool", label: "冷色", hint: "静谧 · 降噪", color: "var(--mint)" },
  { id: "neutral", label: "中性", hint: "利索 · 清理", color: "var(--lilac)" },
]

export function PaletteShowcase() {
  const [active, setActive] = useState<RefreshRecipe["id"]>("warm")
  const current = RECIPES.find((r) => r.id === active)!

  return (
    <section id="results" className="relative mx-auto px-6 py-12 md:px-12">
      <div className="relative mb-10 text-center">
        <p className="font-serif text-xs uppercase tracking-[0.35em] text-primary/60">
          your 3 recipes
        </p>
        <h2 className="mt-2 font-display text-[clamp(2rem,5vw,3.25rem)] text-primary">
          为你
          <span className="relative inline-block px-2">
            同时
            <DoodleUnderline className="absolute -bottom-2 left-0 right-0 h-3 w-full text-coral" />
          </span>
          准备了 3 套
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-primary/70">
          一冷一暖一中性，看完再决定——你永远有
          <span className="font-semibold text-primary">真实的选择</span>。
        </p>
      </div>

      {/* Tabs */}
      <div className="relative mb-8 flex flex-col items-center">
        <DoodleArrow className="mb-2 h-8 w-14 rotate-12 text-primary/40" />
        <div
          role="tablist"
          aria-label="3 套焕新方案"
          className="relative inline-flex items-center gap-1 rounded-full border-2 border-primary bg-card p-1.5 shadow-[4px_4px_0_0_var(--primary)]"
        >
          {TABS.map((tab) => {
            const isActive = active === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(tab.id)}
                className={`group relative rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  isActive ? "text-primary" : "text-primary/60 hover:text-primary"
                }`}
                style={
                  isActive
                    ? { background: tab.color, boxShadow: "inset 0 0 0 2px var(--primary)" }
                    : undefined
                }
              >
                <span className="flex items-center gap-2">
                  {tab.label}
                  <span className="font-serif text-[10px] italic opacity-70">{tab.hint}</span>
                </span>
                {isActive && (
                  <DoodleStar className="absolute -right-3 -top-3 h-5 w-5 animate-wiggle text-coral" />
                )}
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex items-center gap-2 font-serif text-xs italic text-primary/50">
          <DoodleSpark className="h-3 w-3 text-coral" />
          切换试试看 · 每套差异化生成 · 不会只是换颜色
        </div>
      </div>

      {/* 当前方案卡片 */}
      <div className="mx-auto max-w-6xl">
        <PaletteCard recipe={current} />
      </div>

      {/* 方案比较栏 */}
      <div className="mx-auto mt-10 max-w-6xl">
        <div className="grid gap-3 sm:grid-cols-3">
          {RECIPES.map((r) => {
            const isActive = r.id === active
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setActive(r.id)}
                className={`group relative overflow-hidden rounded-2xl border-2 border-primary bg-card p-4 text-left transition ${
                  isActive
                    ? "scale-[1.01] shadow-[5px_5px_0_0_var(--primary)]"
                    : "shadow-[3px_3px_0_0_var(--primary)] hover:-translate-y-0.5"
                }`}
              >
                <div className="mb-3 flex gap-1.5">
                  {r.palette.map((c, i) => (
                    <span
                      key={i}
                      className="h-6 flex-1 rounded-md border-2 border-primary"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
                <p className="font-display text-base text-primary">{r.title}</p>
                <p className="mt-0.5 text-[11px] text-primary/60">{r.temperature} · {r.mood}</p>
                {isActive && (
                  <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-card">
                    当前
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
