"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { loadDraft } from "@/lib/draft"

export default function HistoryPage() {
  const [draftSummary, setDraftSummary] = useState<string>("")

  useEffect(() => {
    const d = loadDraft()
    const summary = [
      d.photoBlobUrl ? "有图片" : "无图片",
      d.confirmedBaseColors.length ? `底色${d.confirmedBaseColors.length}个` : "无底色",
      d.intentText ? "有文字" : d.intentMoodTags?.length ? "有标签" : "无意愿",
      d.lastResults ? "有结果" : "无结果",
    ].join(" · ")
    setDraftSummary(summary)
  }, [])

  return (
    <main className="mx-auto max-w-3xl px-6 py-10 md:px-12">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.25em] text-primary/60">history</p>
        <h1 className="mt-2 font-display text-3xl text-primary">历史记录</h1>
        <p className="mt-2 text-sm text-primary/60">
          当前 MVP 为轻量化版本，不提供多快照历史；最近一次生成仍保存在本机草稿（结果页刷新可见）。后续如需「多条记录 / 一键恢复」再接回。
        </p>
      </div>

      <div className="rounded-2xl border-2 border-primary bg-card p-6 shadow-[4px_4px_0_0_var(--primary)]">
        <p className="text-sm text-primary/70">当前草稿概览：{draftSummary || "（加载中）"}</p>
      </div>

      <div className="mt-6">
        <Link href="/create/upload" className="text-sm underline text-primary/70 hover:text-primary">
          返回创建流程
        </Link>
      </div>
    </main>
  )
}
