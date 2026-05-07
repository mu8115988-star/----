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

type Props = {
  /** 来自 `/api/generate`；为空且非 loading 时可回落示例数据（开发兜底） */
  recipes: RefreshRecipe[] | null
  loading?: boolean
  error?: string | null
  onRegenerate?: () => void
  /** 生成 / 再生成进行中时为 true，用于禁用「再生成」避免重复请求 */
  regenerateBusy?: boolean
  /** 草稿上传图 URL，用于结果卡实拍叠色示意 */
  scenePhotoBlobUrl?: string | null
  /** 清空草稿并回到上传（与「再生成」区分） */
  onStartOver?: () => void
}

export function PaletteShowcase({
  recipes,
  loading,
  error,
  onRegenerate,
  regenerateBusy = false,
  scenePhotoBlobUrl = null,
  onStartOver,
}: Props) {
  const [active, setActive] = useState<RefreshRecipe["id"]>("warm")
  const hasThree = recipes?.length === 3
  /** 首屏生成中或接口失败时不展示示例 RECIPES，避免误以为已是个人方案 */
  const list: RefreshRecipe[] | null = hasThree
    ? recipes!
    : loading || error
      ? null
      : RECIPES
  const current = list?.find((r) => r.id === active) ?? list?.[0]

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

      {loading && (
        <div className="mb-8 rounded-2xl border-2 border-primary bg-secondary/40 px-4 py-6 text-center text-sm text-primary/70">
          正在根据你的底色与意愿生成方案…
        </div>
      )}

      {error && (
        <div className="mb-8 flex flex-col items-center gap-3 rounded-2xl border-2 border-coral bg-card px-4 py-6 text-center text-sm text-primary">
          <p>生成失败（{error}），请检查网络后重试。</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
          {onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              className="rounded-full border-2 border-primary bg-primary px-4 py-2 text-sm font-semibold text-card shadow-[2px_2px_0_0_var(--primary)]"
            >
              重试
            </button>
          )}
            {onStartOver && (
              <button
                type="button"
                onClick={onStartOver}
                className="rounded-full border-2 border-primary bg-card px-4 py-2 text-sm font-semibold text-primary/80 shadow-[2px_2px_0_0_var(--primary)] hover:text-primary"
              >
                换一张照片重来
              </button>
            )}
          </div>
        </div>
      )}

      {!error && recipes && recipes.length === 3 && onRegenerate && (
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={regenerateBusy}
            onClick={onRegenerate}
            className="rounded-full border-2 border-primary bg-card px-5 py-2 text-sm font-semibold text-primary shadow-[3px_3px_0_0_var(--primary)] enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {regenerateBusy ? "正在换新一版…" : "再生成一版（尽量不同）"}
          </button>
          {onStartOver && (
            <button
              type="button"
              disabled={regenerateBusy}
              onClick={onStartOver}
              className="rounded-full border-2 border-dashed border-primary/70 bg-secondary/30 px-5 py-2 text-sm font-semibold text-primary/85 shadow-[2px_2px_0_0_var(--primary)] enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              换一张照片重来
            </button>
          )}
        </div>
      )}

      {list && current && (
        <>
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
            <PaletteCard recipe={current} scenePhotoBlobUrl={scenePhotoBlobUrl} />
          </div>

          {/* 方案比较栏 */}
          <div className="mx-auto mt-10 max-w-6xl">
            <div className="grid gap-3 sm:grid-cols-3">
              {list.map((r) => {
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
                    <p className="mt-0.5 text-[11px] text-primary/60">
                      {r.temperature} · {r.mood}
                    </p>
                    <p className="mt-2 font-mono text-xs font-semibold text-primary">{r.budget}</p>
                    {r.budgetTotal != null && (
                      <p className="mt-0.5 text-[10px] tabular-nums text-primary/55">
                        明细合计 ￥{r.budgetTotal}
                      </p>
                    )}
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
        </>
      )}
    </section>
  )
}
