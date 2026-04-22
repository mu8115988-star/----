export type BaseColor = {
  name: string
  hex: string
}

export type Draft = {
  photoBlobUrl: string | null
  confirmedBaseColors: BaseColor[]
  intentText: string
  intentMoodTag: string | null
  lastResults: unknown | null
  updatedAt: number
}

const STORAGE_KEY = "refresh-box:draft:v1"

const EMPTY_DRAFT: Draft = {
  photoBlobUrl: null,
  confirmedBaseColors: [],
  intentText: "",
  intentMoodTag: null,
  lastResults: null,
  updatedAt: Date.now(),
}

export function loadDraft(): Draft {
  if (typeof window === "undefined") return EMPTY_DRAFT
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_DRAFT
    const parsed = JSON.parse(raw) as Partial<Draft>
    return {
      ...EMPTY_DRAFT,
      ...parsed,
      confirmedBaseColors: Array.isArray(parsed.confirmedBaseColors)
        ? (parsed.confirmedBaseColors as BaseColor[])
        : [],
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
    }
  } catch {
    return EMPTY_DRAFT
  }
}

export function saveDraft(next: Draft) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...next,
      updatedAt: Date.now(),
    }),
  )
}

export function patchDraft(patch: Partial<Draft>) {
  const current = loadDraft()
  saveDraft({ ...current, ...patch })
}

export function clearDraft() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(STORAGE_KEY)
}

export type CreateStep = "upload" | "base-colors" | "intent" | "results"

export function canEnterStep(step: CreateStep, draft: Draft): { ok: boolean; missing?: string } {
  if (step === "upload") return { ok: true }
  if (step === "base-colors") {
    if (!draft.photoBlobUrl) return { ok: false, missing: "还没有图片。请先完成上传步骤。" }
    return { ok: true }
  }
  if (step === "intent") {
    if (!draft.photoBlobUrl) return { ok: false, missing: "还没有图片。请先完成上传步骤。" }
    if (!draft.confirmedBaseColors?.length)
      return { ok: false, missing: "还没有确认环境底色。请先完成底色校正步骤。" }
    return { ok: true }
  }
  // results
  if (!draft.photoBlobUrl) return { ok: false, missing: "还没有图片。请先完成上传步骤。" }
  if (!draft.confirmedBaseColors?.length)
    return { ok: false, missing: "还没有确认环境底色。请先完成底色校正步骤。" }
  if (!draft.intentText && !draft.intentMoodTag)
    return { ok: false, missing: "还没有意愿输入。请先完成意愿输入步骤。" }
  if (!draft.lastResults) return { ok: false, missing: "还没有生成结果。请先在结果页生成一次。" }
  return { ok: true }
}

