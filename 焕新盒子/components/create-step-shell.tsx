"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { CreateStep, Draft } from "@/lib/draft"
import { canEnterStep, clearDraft, loadDraft, subscribeDraftUpdated } from "@/lib/draft"

type Props = {
  step: CreateStep
  title: string
  /** 标题下的说明；省略则用简短默认文案（面向用户，非开发占位） */
  description?: string
  children: React.ReactNode
  prevHref?: string
  nextHref?: string
  nextGuard?: (draft: Draft) => { ok: boolean; missing?: string }
  hideReset?: boolean
}

const DEFAULT_SHELL_DESCRIPTION =
  "每一步的输入会保存在本机草稿里，刷新或稍后返回仍保留。请完成本页后进入下一步。"

export function CreateStepShell({
  step,
  title,
  description,
  children,
  prevHref,
  nextHref,
  nextGuard,
  hideReset,
}: Props) {
  const router = useRouter()
  const [draft, setDraft] = useState<Draft | null>(null)

  useEffect(() => {
    setDraft(loadDraft())
    return subscribeDraftUpdated(() => {
      setDraft(loadDraft())
    })
  }, [])

  const selfGuard = useMemo(() => {
    if (!draft) return { ok: true as const }
    return canEnterStep(step, draft)
  }, [draft, step])

  useEffect(() => {
    if (!draft) return
    if (selfGuard.ok) return
    // 根据缺失项把用户送回“最早缺失的那一步”
    if (!draft.photoBlobUrl) {
      router.replace("/create/upload")
      return
    }
    if (step === "intent" || step === "results") {
      if (!draft.confirmedBaseColors?.length) {
        router.replace("/create/base-colors")
        return
      }
    }
    if (step === "results") {
      if (!draft.intentText && (!draft.intentMoodTags || draft.intentMoodTags.length === 0)) {
        router.replace("/create/intent")
        return
      }
    }
    router.replace("/create/upload")
  }, [draft, router, selfGuard.ok, step])

  const nextStatus = useMemo(() => {
    if (!draft || !nextGuard) return { ok: true as const }
    return nextGuard(draft)
  }, [draft, nextGuard])

  return (
    <main className="mx-auto max-w-3xl px-6 py-10 md:px-12">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-primary/60">create</p>
          <h1 className="mt-2 font-display text-3xl text-primary">{title}</h1>
          <p className="mt-2 text-sm text-primary/60">{description ?? DEFAULT_SHELL_DESCRIPTION}</p>
        </div>
        <Link href="/history" className="text-sm underline text-primary/70 hover:text-primary">
          历史记录
        </Link>
      </div>

      {!selfGuard.ok && (
        <div className="mb-6 rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
          {selfGuard.missing ?? "缺少必要信息，正在带你回到前一步…"}
        </div>
      )}

      <section className="rounded-2xl border-2 border-primary bg-card p-6 shadow-[4px_4px_0_0_var(--primary)]">
        {children}
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {prevHref ? (
            <Link
              href={prevHref}
              className="rounded-full border-2 border-primary bg-card px-5 py-2 text-sm font-semibold text-primary shadow-[3px_3px_0_0_var(--primary)]"
            >
              上一步
            </Link>
          ) : (
            <span className="text-sm text-primary/40">已是第一步</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!hideReset && (
            <button
              type="button"
              onClick={() => {
                clearDraft()
                setDraft(loadDraft())
                router.replace("/create/upload")
              }}
              className="rounded-full border-2 border-primary bg-card px-5 py-2 text-sm font-semibold text-primary/70 shadow-[3px_3px_0_0_var(--primary)] hover:text-primary"
            >
              全部重置
            </button>
          )}

          {nextHref ? (
            <button
              type="button"
              onClick={() => router.push(nextHref)}
              disabled={!nextStatus.ok}
              className="rounded-full border-2 border-primary bg-primary px-5 py-2 text-sm font-semibold text-card shadow-[3px_3px_0_0_var(--primary)] disabled:opacity-40"
              title={
                !nextStatus.ok && "missing" in nextStatus && nextStatus.missing
                  ? nextStatus.missing
                  : undefined
              }
            >
              下一步
            </button>
          ) : (
            <span className="text-sm text-primary/40">已是最后一步</span>
          )}
        </div>
      </div>

      {!nextStatus.ok && (
        <p className="mt-3 text-sm text-primary/60">下一步不可用：{nextStatus.missing}</p>
      )}
    </main>
  )
}

