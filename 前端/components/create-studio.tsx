"use client"

import { useState } from "react"
import { Sparkles } from "lucide-react"
import { DETECTED_COLORS, SAMPLE_INTENT } from "@/lib/sample-data"
import { PhotoUploader } from "./photo-uploader"
import { IntentComposer } from "./intent-composer"
import { BaseColorDetector, type BaseColor } from "./base-color-detector"
import { DoodleArrow, DoodleSpark, DoodleStar } from "./doodles"

interface Props {
  onGenerate: () => void
  hasResults: boolean
}

export function CreateStudio({ onGenerate, hasResults }: Props) {
  const [photo, setPhoto] = useState<string | null>(null)
  const [intent, setIntent] = useState("")
  const [mood, setMood] = useState<string | null>(null)
  const [baseColors, setBaseColors] = useState<BaseColor[]>(DETECTED_COLORS)
  const [generating, setGenerating] = useState(false)

  const handleUseSample = () => {
    setPhoto("/sample-desk.jpg")
    setIntent(SAMPLE_INTENT)
    setMood("quiet")
  }

  const canGenerate = photo !== null && (intent.length > 0 || mood !== null)

  const handleGenerate = () => {
    if (!canGenerate) return
    setGenerating(true)
    setTimeout(() => {
      setGenerating(false)
      onGenerate()
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth" })
    }, 1600)
  }

  return (
    <section id="studio" className="relative mx-auto px-6 py-12 md:px-12">
      <div className="relative mb-10 text-center">
        <p className="font-serif text-xs uppercase tracking-[0.35em] text-primary/60">
          step by step
        </p>
        <h2 className="mt-2 font-display text-[clamp(2rem,5vw,3.25rem)] text-primary">
          从一张照片
          <span className="relative inline-block">
            {" "}
            开始
            <DoodleStar className="absolute -right-6 -top-2 h-6 w-6 animate-wiggle text-coral" />
          </span>
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-primary/70">
          三步走完整流程，或者点"使用示例照片"立刻看完整效果。
        </p>
      </div>

      <div className="relative overflow-hidden rounded-[32px] border-2 border-primary bg-card p-6 shadow-[6px_6px_0_0_var(--primary)] md:p-10">
        {/* 装饰元素 */}
        <DoodleSpark className="pointer-events-none absolute right-10 top-8 h-6 w-6 text-coral" />
        <DoodleSpark className="pointer-events-none absolute left-8 bottom-24 h-5 w-5 text-butter" />

        <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <PhotoUploader
              photoUrl={photo}
              onChange={setPhoto}
              onUseSample={handleUseSample}
            />

            <div className="mt-8">
              <BaseColorDetector
                colors={baseColors}
                onChange={setBaseColors}
                photoReady={photo !== null}
              />
            </div>
          </div>

          <div className="relative">
            <IntentComposer
              text={intent}
              onTextChange={setIntent}
              mood={mood}
              onMoodChange={setMood}
            />

            {/* 生成按钮区 */}
            <div className="mt-10 rounded-3xl border-2 border-primary bg-secondary/50 p-6">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-xl text-primary">配方即将到位</p>
                  <p className="mt-1 text-xs text-primary/60">
                    一次输出 3 套：暖 / 冷 / 中性，预算 ≤ 200 元。
                  </p>
                </div>
                <DoodleArrow className="h-10 w-16 shrink-0 -rotate-12 text-primary/40" />
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={!canGenerate || generating}
                className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-primary bg-primary px-6 py-4 text-base font-semibold text-card shadow-[4px_4px_0_0_var(--primary)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--primary)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-[4px_4px_0_0_var(--primary)]"
              >
                {generating ? (
                  <>
                    <Sparkles className="h-5 w-5 animate-spin" />
                    正在搅拌 3 套配方...
                  </>
                ) : hasResults ? (
                  <>
                    <Sparkles className="h-5 w-5" />
                    重新生成 3 套配方
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    生成我的焕新配方
                  </>
                )}
              </button>

              {!canGenerate && (
                <p className="mt-3 text-center font-serif text-xs italic text-primary/50">
                  {!photo ? "· 先上传一张照片" : "· 写一句话或选一个情绪标签"}
                </p>
              )}

              {/* 前置预算与约束 */}
              <ul className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-primary/70">
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                  一个人可完成
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                  不需要工具
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-lilac" />
                  不买大件家具
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-butter" />
                  每套 ≤ 200 元
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
