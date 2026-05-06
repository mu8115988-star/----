export type BaseColor = {
  name: string
  hex: string
}

export type BaseColorCandidate = BaseColor & {
  source: "auto" | "pick"
}

export type Draft = {
  photoBlobUrl: string | null
  baseColorCandidates: BaseColorCandidate[]
  confirmedBaseColors: BaseColor[]
  intentText: string
  intentMoodTags: string[]
  lastResults: unknown | null
  /** 与生成输入 + regenerateSeed 对齐；一致时可复用 lastResults */
  lastGenerateInputHash: string
  /** 再生成递增值，参与 hash */
  lastRegenerateSeed: number
  updatedAt: number
}

const STORAGE_KEY = "refresh-box:draft:v1"

const EMPTY_DRAFT: Draft = {
  photoBlobUrl: null,
  baseColorCandidates: [],
  confirmedBaseColors: [],
  intentText: "",
  intentMoodTags: [],
  lastResults: null,
  lastGenerateInputHash: "",
  lastRegenerateSeed: 0,
  updatedAt: Date.now(),
}

const DRAFT_UPDATED_EVENT = "refresh-box:draft-updated"

export function loadDraft(): Draft {
  if (typeof window === "undefined") return EMPTY_DRAFT
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_DRAFT
    const parsed = JSON.parse(raw) as Partial<Draft>
    return {
      ...EMPTY_DRAFT,
      ...parsed,
      baseColorCandidates: Array.isArray((parsed as any).baseColorCandidates)
        ? (((parsed as any).baseColorCandidates as any[]).filter((x) => x && typeof x.hex === "string" && typeof x.name === "string") as BaseColorCandidate[])
        : [],
      confirmedBaseColors: Array.isArray(parsed.confirmedBaseColors)
        ? (parsed.confirmedBaseColors as BaseColor[])
        : [],
      intentMoodTags: Array.isArray((parsed as any).intentMoodTags)
        ? ((parsed as any).intentMoodTags as string[])
        : [],
      lastGenerateInputHash:
        typeof (parsed as any).lastGenerateInputHash === "string"
          ? ((parsed as any).lastGenerateInputHash as string)
          : "",
      lastRegenerateSeed:
        typeof (parsed as any).lastRegenerateSeed === "number"
          ? ((parsed as any).lastRegenerateSeed as number)
          : 0,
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
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DRAFT_UPDATED_EVENT))
  }
}

export function clearDraft() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(STORAGE_KEY)
  window.dispatchEvent(new CustomEvent(DRAFT_UPDATED_EVENT))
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
  if (!draft.intentText && (!draft.intentMoodTags || draft.intentMoodTags.length === 0))
    return { ok: false, missing: "还没有意愿输入。请先完成意愿输入步骤。" }
  return { ok: true }
}

export function subscribeDraftUpdated(handler: () => void) {
  if (typeof window === "undefined") return () => {}
  const fn = () => handler()
  window.addEventListener(DRAFT_UPDATED_EVENT, fn)
  // 同时监听其他 tab 写入同一个 localStorage key 的情况
  window.addEventListener("storage", fn)
  return () => {
    window.removeEventListener(DRAFT_UPDATED_EVENT, fn)
    window.removeEventListener("storage", fn)
  }
}

