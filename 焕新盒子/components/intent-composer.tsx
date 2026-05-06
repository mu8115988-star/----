"use client"

import { MOOD_TAGS } from "@/lib/sample-data"
import { DoodleSpark, DoodleStar } from "./doodles"

interface IntentComposerProps {
  text: string
  onTextChange: (v: string) => void
  mood: string | null
  onMoodChange: (v: string | null) => void
}

const MOOD_COLORS: Record<string, string> = {
  breath: "var(--mint)",
  minimal: "var(--sky)",
  retro: "var(--coral)",
  lively: "var(--butter)",
  quiet: "var(--lilac)",
  cozy: "var(--lilac)",
  clean: "var(--mint)",
  warm: "var(--butter)",
  cool: "var(--sky)",
  natural: "var(--mint)",
  zen: "var(--sky)",
  playful: "var(--coral)",
  vintage: "var(--butter)",
}

export function IntentComposer({
  text,
  onTextChange,
  mood,
  onMoodChange,
}: IntentComposerProps) {
  const remaining = 140 - text.length

  return (
    <div className="relative">
      <label className="mb-3 flex items-center gap-2 font-display text-lg text-primary">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-coral text-card text-sm font-bold">
          2
        </span>
        说说你想要什么感觉
      </label>
      <p className="mb-4 text-sm text-primary/70">模糊表达也可以，像"更利索"、"治愈感"都行。</p>

      <div className="relative">
        <textarea
          maxLength={140}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="例如：希望角落更利索，下班回来坐下就想静静喝杯茶..."
          rows={3}
          className="w-full resize-none rounded-2xl border-2 border-primary bg-card px-4 py-3 font-sans text-sm text-primary shadow-[3px_3px_0_0_var(--primary)] outline-none placeholder:text-primary/40 focus:-translate-y-0.5 focus:shadow-[5px_5px_0_0_var(--primary)] transition"
        />
        <span
          className={`absolute bottom-3 right-4 rounded-full bg-card px-2 py-0.5 font-serif text-xs ${
            remaining < 20 ? "text-coral" : "text-primary/50"
          }`}
        >
          {text.length} / 140
        </span>
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary/60">
          <DoodleStar className="h-4 w-4 text-coral" />
          或选一个氛围标签
        </div>
        <div className="flex flex-wrap gap-3">
          {MOOD_TAGS.map((tag) => {
            const active = mood === tag.id
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onMoodChange(active ? null : tag.id)}
                className={`group relative rounded-full border-2 border-primary px-4 py-2 text-sm font-semibold transition-all ${
                  active
                    ? "-translate-y-0.5 text-primary shadow-[4px_4px_0_0_var(--primary)]"
                    : "bg-card text-primary/80 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--primary)]"
                }`}
                style={active ? { background: MOOD_COLORS[tag.id] ?? "var(--lilac)" } : undefined}
                title={tag.hint}
              >
                #{tag.label}
                {active && (
                  <DoodleSpark className="absolute -right-2 -top-3 h-5 w-5 animate-wiggle text-coral" />
                )}
              </button>
            )
          })}
        </div>
        {mood && (
          <p className="mt-3 font-serif text-xs italic text-primary/60">
            → {MOOD_TAGS.find((t) => t.id === mood)?.hint}
          </p>
        )}
      </div>
    </div>
  )
}
