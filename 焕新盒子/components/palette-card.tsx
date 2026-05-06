"use client"

import { useState } from "react"
import { BookOpen, Lightbulb, Scale, Sparkles, Wand2 } from "lucide-react"
import type { RefreshRecipe } from "@/lib/sample-data"
import { BulkKeywordCopyButton, CopyChip } from "./copy-chip"
import { RecipeScenePreview } from "./recipe-scene-preview"
import {
  Blob,
  DoodleDots,
  DoodleSpark,
  DoodleSquiggle,
  DoodleStar,
} from "./doodles"

interface Props {
  recipe: RefreshRecipe
  /** 草稿中的私有 Blob URL，经 `/api/blob` 展示实拍示意 */
  scenePhotoBlobUrl?: string | null
}

export function PaletteCard({ recipe, scenePhotoBlobUrl = null }: Props) {
  const [activeColor, setActiveColor] = useState(0)

  return (
    <article className="relative overflow-hidden rounded-[32px] border-2 border-primary bg-card shadow-[6px_6px_0_0_var(--primary)]">
      {/* 顶部：方案标题 + 色温徽章 + 大 Palette */}
      <header className="relative overflow-hidden border-b-2 border-primary px-8 pb-10 pt-8 md:px-12">
        <Blob
          className="absolute -right-10 -top-10 h-80 w-80"
          color={recipe.palette[0].hex}
          variant={1}
        />
        <Blob
          className="absolute -left-10 top-20 h-64 w-64 opacity-60"
          color={recipe.palette[1].hex}
          variant={3}
        />
        <DoodleDots className="absolute right-16 bottom-4 h-14 w-14 text-primary/30" />

        <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-primary bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: recipe.palette[2].hex }}
              />
              {recipe.temperature} · {recipe.mood}
            </span>
            <h3 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-none text-primary">
              {recipe.title}
            </h3>
            <p className="mt-1 font-serif text-lg italic text-primary/60">
              {recipe.subtitle}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-primary bg-card px-4 py-3 shadow-[3px_3px_0_0_var(--primary)]">
            <p className="font-serif text-[10px] uppercase tracking-[0.2em] text-primary/50">
              整套预算
            </p>
            <p className="font-display text-2xl text-primary">{recipe.budget}</p>
            {recipe.budgetBreakdown && recipe.budgetBreakdown.length > 0 && recipe.budgetTotal != null && (
              <div className="mt-3 space-y-1 border-t-2 border-primary/15 pt-3 text-left text-xs text-primary/80">
                {recipe.budgetBreakdown.map((line, i) => (
                  <div key={i} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate">
                      {line.itemName} × {line.qty}
                    </span>
                    <span className="shrink-0 font-mono">
                      ￥{line.unitPrice} · 小计 ￥{line.subtotal}
                    </span>
                  </div>
                ))}
                <p className="pt-1 font-semibold text-primary">明细合计 ￥{recipe.budgetTotal}</p>
              </div>
            )}
          </div>
        </div>

        <RecipeScenePreview
          photoBlobUrl={scenePhotoBlobUrl}
          recipeId={recipe.id}
          palette={recipe.palette}
        />

        {/* 大色块展示（可点击切换） */}
        <div className="relative mt-8 grid gap-4 sm:grid-cols-3">
          {recipe.palette.map((color, i) => {
            const active = activeColor === i
            return (
              <button
                key={i}
                type="button"
                onClick={() => setActiveColor(i)}
                className={`group relative overflow-hidden rounded-3xl border-2 border-primary text-left transition-all ${
                  active
                    ? "scale-[1.02] shadow-[5px_5px_0_0_var(--primary)]"
                    : "shadow-[3px_3px_0_0_var(--primary)] hover:-translate-y-0.5"
                }`}
              >
                <div
                  className="relative h-32 w-full md:h-40"
                  style={{ backgroundColor: color.hex }}
                >
                  <span className="absolute left-3 top-3 rounded-full border-2 border-primary bg-card px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                    {color.role}
                  </span>
                  {active && (
                    <DoodleStar className="absolute right-3 top-3 h-6 w-6 animate-wiggle text-primary" />
                  )}
                  <DoodleSquiggle className="absolute inset-x-3 bottom-2 h-4 w-[calc(100%-1.5rem)] text-primary/40" />
                </div>
                <div className="flex flex-col gap-1 bg-card px-3 py-2.5 text-left">
                  <p className="font-display text-sm leading-snug text-primary break-words md:text-[15px]">
                    {color.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-primary/55">{color.hex}</p>
                </div>
              </button>
            )
          })}
        </div>
      </header>

      {/* 主体：先全宽焕新指令（逐框列出），再美学原理；原理下两卡并排 */}
      <div className="flex flex-col">
        {/* 焕新指令 */}
        <section className="relative border-b-2 border-primary px-8 py-8 md:px-10 md:py-10">
          <div className="mb-5 flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-primary bg-coral text-card">
              <Wand2 className="h-4 w-4" />
            </span>
            <div>
              <h4 className="font-display text-xl text-primary">焕新指令</h4>
              <p className="text-xs text-primary/60">
                {recipe.guideSteps && recipe.guideSteps.length > 0
                  ? "按预算明细 · 每项依次列出"
                  : "≤ 2 条 · 换什么 / 为什么 · 与预算明细一致"}
              </p>
            </div>
          </div>

          {recipe.guideSteps && recipe.guideSteps.length > 0 ? (
            <div className="flex flex-col gap-3">
              {recipe.guideSteps.map((step, i) => (
                <div
                  key={`${step.itemName}-${i}`}
                  className="relative rounded-2xl border-2 border-primary bg-card p-4 shadow-[2px_2px_0_0_var(--primary)]"
                >
                  <div className="mb-3 flex items-center gap-2 border-b border-primary/10 pb-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary font-display text-sm text-card">
                      {i + 1}
                    </span>
                    <p className="font-display text-sm font-semibold leading-tight text-primary">
                      {step.itemName}
                      <span className="font-mono font-normal text-primary/65"> × {step.qty}</span>
                    </p>
                  </div>
                  <dl className="grid gap-4 text-sm text-primary md:grid-cols-2 md:gap-5">
                    <div className="min-w-0">
                      <dt className="mb-1 font-display text-[11px] uppercase tracking-wider text-primary/50">
                        加什么
                      </dt>
                      <dd className="leading-relaxed text-primary/85">{step.what}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="mb-1 font-display text-[11px] uppercase tracking-wider text-primary/50">
                        怎么放
                      </dt>
                      <dd className="leading-relaxed text-primary/85">{step.where}</dd>
                    </div>
                  </dl>
                  <DoodleSpark className="absolute -right-1.5 -top-1.5 h-4 w-4 text-butter opacity-90" />
                </div>
              ))}
            </div>
          ) : (
            <ol className="space-y-4">
              {recipe.instructions.map((text, i) => (
                <li
                  key={i}
                  className="relative flex gap-3 rounded-2xl border-2 border-primary bg-card p-4 shadow-[2px_2px_0_0_var(--primary)]"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary font-display text-sm text-card">
                    {i + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-primary">{text}</p>
                  <DoodleSpark className="absolute -right-2 -top-2 h-4 w-4 text-butter" />
                </li>
              ))}
            </ol>
          )}

          <p className="pt-6 flex items-center gap-2 font-serif text-xs italic text-primary/50">
            <Lightbulb className="h-3.5 w-3.5 shrink-0" />
            物品与上方预算明细一致；实拍图为示意叠点，非物体识别。
          </p>
        </section>

        {/* 美学原理 */}
        <section className="relative px-8 py-8 md:px-10 md:py-10">
          <div className="mb-5 flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-primary bg-mint text-primary">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h4 className="font-display text-xl text-primary">美学原理</h4>
              <p className="text-xs text-primary/60">为什么是这组色？</p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 md:items-stretch">
            <div className="flex min-h-0 flex-col rounded-2xl border-2 border-primary bg-card p-4 shadow-[2px_2px_0_0_var(--primary)]">
              <div className="mb-3 flex items-center gap-2 border-b border-primary/10 pb-3">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-coral" />
                <span className="font-display text-sm font-semibold text-primary">色彩心理</span>
              </div>
              <p className="text-sm leading-relaxed text-primary/85">{recipe.psychology}</p>
            </div>
            <div className="flex min-h-0 flex-col rounded-2xl border-2 border-primary bg-card p-4 shadow-[2px_2px_0_0_var(--primary)]">
              <div className="mb-3 flex items-center gap-2 border-b border-primary/10 pb-3">
                <Scale className="h-3.5 w-3.5 shrink-0 text-coral" />
                <span className="font-display text-sm font-semibold text-primary">空间平衡</span>
              </div>
              <p className="text-sm leading-relaxed text-primary/85">{recipe.balance}</p>
            </div>
          </div>
        </section>
      </div>

      {/* 底部：搜索钥匙 */}
      <footer className="relative border-t-2 border-primary bg-secondary/50 px-8 py-8 md:px-12">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h4 className="font-display text-xl text-primary">搜索钥匙</h4>
            <p className="text-xs text-primary/60">点词条复制单行；底部可一键复制该平台全部词（换行分隔）</p>
          </div>
          <span className="hidden rounded-full border-2 border-primary bg-card px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary sm:inline-block">
            一键复制
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-coral px-3 py-1 text-xs font-semibold text-card">
                <span className="h-1.5 w-1.5 rounded-full bg-card" />
                小红书 · 灵感词
              </span>
            </div>
            <div className="space-y-2">
              {recipe.keywords.xiaohongshu.map((kw, i) => (
                <CopyChip key={i} label="XHS" value={kw} tone="red" />
              ))}
              <BulkKeywordCopyButton
                platformLabel="一键复制全部小红书词"
                lines={recipe.keywords.xiaohongshu}
                tone="red"
              />
            </div>
          </div>
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-butter px-3 py-1 text-xs font-semibold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                淘宝 · 购物词
              </span>
            </div>
            <div className="space-y-2">
              {recipe.keywords.taobao.map((kw, i) => (
                <CopyChip key={i} label="TB" value={kw} />
              ))}
              <BulkKeywordCopyButton
                platformLabel="一键复制全部淘宝词"
                lines={recipe.keywords.taobao}
              />
            </div>
          </div>
        </div>
      </footer>
    </article>
  )
}
