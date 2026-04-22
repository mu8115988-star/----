"use client"

import { useState } from "react"
import { SiteHeader } from "@/components/site-header"
import { HeroCanvas } from "@/components/hero-canvas"
import { CreateStudio } from "@/components/create-studio"
import { PaletteShowcase } from "@/components/palette-showcase"
import {
  DoodleArrow,
  DoodleBrush,
  DoodleDots,
  DoodleSpark,
  DoodleStar,
  DoodleUnderline,
} from "@/components/doodles"

const PRINCIPLES = [
  {
    step: "01",
    title: "环境底色 · 识别",
    desc: "识别墙面、地板、大柜等不可移动色，作为配方的硬约束。",
    color: "var(--butter)",
  },
  {
    step: "02",
    title: "审美翻译 · 生成",
    desc: "把\u201c更利索\u201d\u201c治愈感\u201d翻译成具体的主色 / 辅助色 / 点睛色。",
    color: "var(--mint)",
  },
  {
    step: "03",
    title: "搜索钥匙 · 去买",
    desc: "一键复制小红书灵感词、淘宝购物词，立刻去搜。",
    color: "var(--coral)",
  },
]

export default function Page() {
  const [hasResults, setHasResults] = useState(true)

  return (
    <main className="relative min-h-screen">
      {/* 整屏背景手绘装饰 */}
      <DoodleDots className="pointer-events-none fixed left-6 top-32 h-16 w-16 text-primary/20" />
      <DoodleSpark className="pointer-events-none fixed right-10 top-40 h-6 w-6 text-coral/60 animate-wiggle" />

      <SiteHeader />
      <HeroCanvas />

      {/* 创作原理 strip */}
      <section id="principle" className="relative mx-auto px-6 py-16 md:px-12">
        <div className="relative">
          <div className="mb-12 flex flex-col items-center gap-3 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <p className="font-serif text-xs uppercase tracking-[0.35em] text-primary/60">
                how it works
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,4vw,2.75rem)] text-primary">
                三步，搞定
                <span className="relative inline-block">
                  {" "}
                  审美焦虑
                  <DoodleUnderline className="absolute -bottom-2 left-0 right-0 h-3 w-full text-coral" />
                </span>
              </h2>
            </div>
            <DoodleBrush className="h-16 w-28 text-primary" />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PRINCIPLES.map((p, i) => (
              <div
                key={p.step}
                className="relative rounded-3xl border-2 border-primary bg-card p-6 shadow-[4px_4px_0_0_var(--primary)]"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span
                    className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-primary font-display text-xl text-primary"
                    style={{ background: p.color }}
                  >
                    {p.step}
                  </span>
                  {i < PRINCIPLES.length - 1 && (
                    <DoodleArrow className="h-8 w-14 text-primary/40" />
                  )}
                  {i === PRINCIPLES.length - 1 && (
                    <DoodleStar className="h-7 w-7 animate-wiggle text-coral" />
                  )}
                </div>
                <h3 className="font-display text-xl text-primary">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-primary/70">{p.desc}</p>
              </div>
            ))}
          </div>

          {/* 约束公告栏 */}
          <div className="mt-10 overflow-hidden rounded-3xl border-2 border-primary bg-primary text-card">
            <div className="flex items-center gap-6 whitespace-nowrap px-6 py-4 font-display text-sm">
              <span className="flex items-center gap-2">
                <DoodleSpark className="h-4 w-4 text-butter" />
                最小变动原则
              </span>
              <span className="opacity-70">·</span>
              <span>一个人可完成</span>
              <span className="opacity-70">·</span>
              <span>不使用工具</span>
              <span className="opacity-70">·</span>
              <span>不买大件家具</span>
              <span className="opacity-70">·</span>
              <span>每套预算 ≤ 200 元</span>
              <span className="opacity-70">·</span>
              <span>3 套色温差异化</span>
              <span className="opacity-70">·</span>
              <span className="flex items-center gap-2">
                <DoodleSpark className="h-4 w-4 text-coral" />
                最小变动原则
              </span>
            </div>
          </div>
        </div>
      </section>

      <CreateStudio onGenerate={() => setHasResults(true)} hasResults={hasResults} />

      {hasResults && <PaletteShowcase />}

      {/* 新流程入口（路线 B 多路由） */}
      <section className="mx-auto px-6 pb-6 md:px-12">
        <div className="mx-auto max-w-6xl rounded-3xl border-2 border-primary bg-card p-6 text-center shadow-[4px_4px_0_0_var(--primary)]">
          <p className="text-sm text-primary/70">
            已开始切换到“多路由步骤”流程（严格一步步）。
          </p>
          <a
            href="/create/upload"
            className="mt-3 inline-flex rounded-full border-2 border-primary bg-primary px-6 py-3 text-sm font-semibold text-card shadow-[3px_3px_0_0_var(--primary)]"
          >
            进入创建流程
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer id="gallery" className="relative mx-auto mt-8 px-6 pb-12 md:px-12">
        <div className="relative overflow-hidden rounded-[32px] border-2 border-primary bg-card p-8 md:p-12">
          <DoodleDots className="pointer-events-none absolute right-8 top-8 h-14 w-14 text-primary/20" />

          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-coral text-card shadow-[3px_3px_0_0_var(--primary)]">
                  <svg viewBox="0 0 40 40" className="h-6 w-6" aria-hidden="true">
                    <path
                      d="M8 20 Q8 8 20 8 Q32 8 32 20 Q32 32 20 32 Q8 32 8 20 Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                    />
                    <path d="M14 20 L26 20" stroke="currentColor" strokeWidth="2.6" />
                    <path d="M20 14 L20 26" stroke="currentColor" strokeWidth="2.6" />
                  </svg>
                </span>
                <div className="leading-none">
                  <p className="font-display text-xl text-primary">焕新盒子</p>
                  <p className="font-serif text-[10px] uppercase tracking-[0.25em] text-primary/60">
                    Refresh Box · MVP v1
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary/70">
                一个把"审美直觉"翻译成"可执行配色 + 搜索钥匙"的小工具。
                不做装修，不做大件家具，只帮你把"想要"变成"下一步可以买什么"。
              </p>
            </div>

            <div>
              <p className="mb-3 font-display text-sm text-primary">产品</p>
              <ul className="space-y-2 text-sm text-primary/70">
                <li><a href="#studio" className="hover:text-primary">开始焕新</a></li>
                <li><a href="#results" className="hover:text-primary">查看示例</a></li>
                <li><a href="#principle" className="hover:text-primary">创作原理</a></li>
              </ul>
            </div>

            <div>
              <p className="mb-3 font-display text-sm text-primary">关于</p>
              <ul className="space-y-2 text-sm text-primary/70">
                <li><a href="#" className="hover:text-primary">团队理念</a></li>
                <li><a href="#" className="hover:text-primary">联系我们</a></li>
                <li><a href="#" className="hover:text-primary">更新日志</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t-2 border-dashed border-primary/30 pt-6 text-xs text-primary/50 md:flex-row">
            <p>© 2026 焕新盒子 · Refresh Box. 用一张照片焕新你的角落。</p>
            <p className="flex items-center gap-2 font-serif italic">
              made with
              <DoodleStar className="h-3 w-3 text-coral" />
              in a tiny room
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}
