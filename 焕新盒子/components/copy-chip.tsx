"use client"

import { useState } from "react"
import { AlertCircle, Check, Copy } from "lucide-react"
import { copyPlainText } from "@/lib/copy-text"

interface CopyChipProps {
  label: string
  value: string
  tone?: "red" | "orange"
}

export function CopyChip({ label, value, tone = "orange" }: CopyChipProps) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)

  const handleCopy = async () => {
    setFailed(false)
    const ok = await copyPlainText(value)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
      return
    }
    setFailed(true)
    setTimeout(() => setFailed(false), 5000)
  }

  const platformStyle =
    tone === "red"
      ? "border-coral bg-coral/10 text-coral"
      : "border-butter bg-butter/20 text-primary"

  return (
    <div className="w-full space-y-1.5">
      <button
        type="button"
        onClick={handleCopy}
        className="group flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-primary bg-card px-4 py-3 text-left shadow-[3px_3px_0_0_var(--primary)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--primary)]"
      >
        <div className="min-w-0 flex-1">
          <span
            className={`mb-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${platformStyle}`}
          >
            {label}
          </span>
          <p className="truncate font-serif text-sm text-primary">{value}</p>
        </div>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-primary transition ${
            copied ? "bg-mint text-primary" : failed ? "bg-coral/20 text-coral" : "bg-primary text-card"
          }`}
        >
          {copied ? <Check className="h-4 w-4" /> : failed ? <AlertCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </span>
        <span className="sr-only">复制 {label} 关键词</span>
      </button>
      {failed && (
        <p className="flex items-start gap-1.5 px-1 text-xs text-coral" role="status">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          无法写入剪贴板（常见于非 HTTPS 或浏览器权限）。请长按上方文字手动复制。
        </p>
      )}
    </div>
  )
}

/** 一键复制多行（换行分隔），与单行 Chip 一致的成功 / 失败反馈（Step 6.2） */
export function BulkKeywordCopyButton({
  platformLabel,
  lines,
  tone = "orange",
}: {
  platformLabel: string
  lines: string[]
  tone?: "red" | "orange"
}) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const text = lines.join("\n")

  const handleCopy = async () => {
    setFailed(false)
    const ok = await copyPlainText(text)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      return
    }
    setFailed(true)
    setTimeout(() => setFailed(false), 5000)
  }

  const platformStyle =
    tone === "red"
      ? "border-coral bg-coral/15 text-coral"
      : "border-butter bg-butter/25 text-primary"

  return (
    <div className="space-y-1.5 pt-1">
      <button
        type="button"
        onClick={handleCopy}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-semibold transition hover:-translate-y-0.5 ${platformStyle}`}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" />
            已全部复制
          </>
        ) : failed ? (
          <>
            <AlertCircle className="h-3.5 w-3.5" />
            复制失败 · 请手动选中上方词条
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            {platformLabel}
          </>
        )}
      </button>
      {failed && (
        <p className="text-[11px] leading-snug text-coral/90" role="status">
          浏览器未授权剪贴板或非 HTTPS 环境时可能失败；可复制单行词条。
        </p>
      )}
    </div>
  )
}
