"use client"

import { CreateStepShell } from "@/components/create-step-shell"
import { PaletteShowcase } from "@/components/palette-showcase"

export default function ResultsStepPage() {
  return (
    <CreateStepShell
      step="results"
      title="Step 4 / 结果"
      prevHref="/create/intent"
      nextHref={undefined}
    >
      <PaletteShowcase />
    </CreateStepShell>
  )
}

