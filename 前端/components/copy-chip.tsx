"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

interface CopyChipProps {
  label: string
  value: string
  tone?: "red" | "orange"
}

export function CopyChip({ label, value, tone = "orange" }: CopyChipProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      /* noop */
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const platformStyle =
    tone === "red"
      ? "border-coral bg-coral/10 text-coral"
      : "border-butter bg-butter/20 text-primary"

  return (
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
          copied ? "bg-mint text-primary" : "bg-primary text-card"
        }`}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </span>
      <span className="sr-only">复制 {label} 关键词</span>
    </button>
  )
}
