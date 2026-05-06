"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { CreateStepShell } from "@/components/create-step-shell"
import type { BaseColor, BaseColorCandidate } from "@/lib/draft"
import { loadDraft, patchDraft, subscribeDraftUpdated } from "@/lib/draft"

type CandidateColor = BaseColor & { source: "auto" | "pick" }

const TEXTURE_NAME_SEEDS: BaseColor[] = [
  { name: "奶油白", hex: "#EEE4D0" },
  { name: "雾灰白", hex: "#EEF2F6" },
  { name: "浅木色", hex: "#C8A47E" },
  { name: "红棕木色", hex: "#8B5A3C" },
  { name: "鼠尾草绿", hex: "#7A8C72" },
  { name: "雾橄榄绿", hex: "#6A7A58" },
  { name: "石墨灰", hex: "#4F4F55" },
]

function blobUrlToProxyPreviewUrl(url: string): string {
  if (!url.startsWith("http://") && !url.startsWith("https://")) return url
  return `/api/blob?url=${encodeURIComponent(url)}`
}

function withRetryParam(url: string, retryKey: number) {
  if (retryKey <= 0) return url
  return `${url}${url.includes("?") ? "&" : "?"}r=${retryKey}`
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function hexFromRgb(r: number, g: number, b: number) {
  const to = (x: number) => x.toString(16).padStart(2, "0")
  return `#${to(clamp(Math.round(r), 0, 255))}${to(clamp(Math.round(g), 0, 255))}${to(clamp(Math.round(b), 0, 255))}`.toUpperCase()
}

function rgbFromHex(hex: string) {
  const h = hex.replace("#", "").trim()
  const v = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16)
  return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 }
}

function dist2(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }) {
  const dr = a.r - b.r
  const dg = a.g - b.g
  const db = a.b - b.b
  return dr * dr + dg * dg + db * db
}

function suggestTextureName(hex: string) {
  const rgb = rgbFromHex(hex)
  let best = TEXTURE_NAME_SEEDS[0]
  let bestD = Number.POSITIVE_INFINITY
  for (const seed of TEXTURE_NAME_SEEDS) {
    const d = dist2(rgb, rgbFromHex(seed.hex))
    if (d < bestD) {
      best = seed
      bestD = d
    }
  }
  return best.name
}

// Note: we intentionally avoid a second fetch for extraction; we read pixels from the loaded <img>.

function pickTopColorsFromBitmap(bitmap: ImageBitmap, maxColors = 3): string[] {
  // Scheme A: k-means clusters + diversity constraints
  const target = 180
  const scale = Math.min(1, target / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) throw new Error("canvas_ctx_missing")

  ctx.drawImage(bitmap, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)

  const points: { r: number; g: number; b: number; weight: number }[] = []
  const step = 3
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4
      const a = data[i + 3]
      if (a < 200) continue
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]

      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      const sat = max === 0 ? 0 : (max - min) / max

      // keep most pixels; only drop extreme specular whites / crushed blacks
      if (lum > 0.99 && sat < 0.12) continue
      if (lum < 0.02 && sat < 0.25) continue

      // weight favors flatter regions (less likely to be highlights/shadows)
      const weight = 1 / (1 + sat * 2)
      points.push({ r, g, b, weight })
    }
  }

  if (points.length === 0) return []

  const k = Math.min(8, Math.max(4, Math.round(points.length / 1200)))
  const centers: { r: number; g: number; b: number }[] = []
  for (let i = 0; i < k; i++) {
    const p = points[Math.floor((i / k) * points.length)]
    centers.push({ r: p.r, g: p.g, b: p.b })
  }

  const assignments = new Array(points.length).fill(0)
  for (let iter = 0; iter < 10; iter++) {
    // assign
    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      let best = 0
      let bestD = Number.POSITIVE_INFINITY
      for (let c = 0; c < centers.length; c++) {
        const d = dist2(p, centers[c])
        if (d < bestD) {
          bestD = d
          best = c
        }
      }
      assignments[i] = best
    }

    // update
    const sum = centers.map(() => ({ r: 0, g: 0, b: 0, w: 0 }))
    for (let i = 0; i < points.length; i++) {
      const aIdx = assignments[i]
      const p = points[i]
      const wgt = p.weight
      sum[aIdx].r += p.r * wgt
      sum[aIdx].g += p.g * wgt
      sum[aIdx].b += p.b * wgt
      sum[aIdx].w += wgt
    }
    for (let c = 0; c < centers.length; c++) {
      if (sum[c].w <= 1e-6) continue
      centers[c] = {
        r: sum[c].r / sum[c].w,
        g: sum[c].g / sum[c].w,
        b: sum[c].b / sum[c].w,
      }
    }
  }

  // rank centers by cluster weight
  const clusterW = new Array(centers.length).fill(0)
  for (let i = 0; i < points.length; i++) clusterW[assignments[i]] += points[i].weight
  const ranked = centers
    .map((c, idx) => ({ c, w: clusterW[idx] }))
    .sort((a, b) => b.w - a.w)

  // pick diverse top-3: favor big clusters but enforce separation
  const picked: { r: number; g: number; b: number }[] = []
  const minDist = 40 * 40
  for (const item of ranked) {
    const rgb = { r: item.c.r, g: item.c.g, b: item.c.b }
    if (picked.some((p) => dist2(p, rgb) < minDist)) continue
    picked.push(rgb)
    if (picked.length >= maxColors) break
  }

  // if still not enough, relax distance a bit
  if (picked.length < maxColors) {
    for (const item of ranked) {
      const rgb = { r: item.c.r, g: item.c.g, b: item.c.b }
      if (picked.some((p) => dist2(p, rgb) < 26 * 26)) continue
      picked.push(rgb)
      if (picked.length >= maxColors) break
    }
  }

  return picked.map((p) => hexFromRgb(p.r, p.g, p.b))
}

export default function BaseColorsStepPage() {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const candidatesRef = useRef<CandidateColor[]>([])
  const confirmedRef = useRef<BaseColor[]>([])

  // SSR 与客户端首帧必须一致：不在 useState  initializer 中读 localStorage（服务端会得到空 draft）。
  const [photoSrc, setPhotoSrc] = useState<string | null>(null)
  const [extractKey, setExtractKey] = useState(0)
  const [loading, setLoading] = useState(false)
  const [extractError, setExtractError] = useState<string | null>(null)
  const [candidates, setCandidates] = useState<CandidateColor[]>([])
  const [confirmed, setConfirmed] = useState<BaseColor[]>([])
  /** Avoid imgLoaded races: cached images can fire onLoad before a later effect sets "not loaded". */
  const imgRequestKey = photoSrc ? `${photoSrc}#${extractKey}` : ""
  const [imgDecodedKey, setImgDecodedKey] = useState("")
  const imgDecoded = imgRequestKey !== "" && imgDecodedKey === imgRequestKey

  useEffect(() => {
    if (!photoSrc) setImgDecodedKey("")
  }, [photoSrc])

  useEffect(() => {
    candidatesRef.current = candidates
  }, [candidates])

  useEffect(() => {
    confirmedRef.current = confirmed
  }, [confirmed])

  useEffect(() => {
    const syncFromDraft = () => {
      const d = loadDraft()
      setConfirmed(d.confirmedBaseColors ?? [])
      setPhotoSrc(d.photoBlobUrl ? blobUrlToProxyPreviewUrl(d.photoBlobUrl) : null)
      setCandidates(((d.baseColorCandidates ?? []) as CandidateColor[]).slice(0, 8))
    }
    syncFromDraft()
    return subscribeDraftUpdated(syncFromDraft)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function run() {
      if (!photoSrc) return
      // If the photo hasn't loaded yet, wait for onLoad.
      if (!imgDecoded) return
      const img = imgRef.current
      if (!img) return

      // Avoid overwriting persisted candidates on refresh.
      // We base this decision on the draft (not current state) to avoid effect timing issues.
      const draft = loadDraft()
      const persisted = (draft.baseColorCandidates ?? []) as CandidateColor[]
      if (extractKey === 0 && persisted.length > 0) return

      setLoading(true)
      setExtractError(null)
      try {
        // Use the already-loaded <img> to avoid a second network fetch.
        const bitmap = await createImageBitmap(img)
        if (cancelled) return

        const autoHexes = pickTopColorsFromBitmap(bitmap, 3)
        const autoCandidates: CandidateColor[] = autoHexes.map((hex) => ({
          hex,
          name: suggestTextureName(hex),
          source: "auto",
        }))
        // Keep user-picked colors; replace auto colors (read from draft to be refresh-safe).
        const keepPick = persisted.filter((p) => p && p.source === "pick")
        const next = [...autoCandidates, ...keepPick]
          .filter(
            (x, idx, arr) =>
              arr.findIndex((y) => y.hex.toUpperCase() === x.hex.toUpperCase()) === idx,
          )
          .slice(0, 8)
        setCandidates(next)
        patchDraft({ baseColorCandidates: next satisfies BaseColorCandidate[] })
      } catch (e) {
        const msg = e instanceof Error ? e.message : "extract_failed"
        setExtractError(msg)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [photoSrc, extractKey, imgDecoded])

  const toggleConfirm = (c: BaseColor) => {
    const exists = confirmed.some((x) => x.hex.toUpperCase() === c.hex.toUpperCase())
    const next = exists
      ? confirmed.filter((x) => x.hex.toUpperCase() !== c.hex.toUpperCase())
      : [...confirmed, c].slice(0, 3)
    setConfirmed(next)
    patchDraft({ confirmedBaseColors: next })
  }

  const canNext = useMemo(() => confirmed.length > 0 && confirmed.length <= 3, [confirmed.length])

  return (
    <CreateStepShell
      step="base-colors"
      title="Step 2 / 底色校正"
      prevHref="/create/upload"
      nextHref="/create/intent"
      hideReset
      nextGuard={() => ({
        ok: canNext,
        missing: "请先确认 1–3 个环境底色（不可移动色）。",
      })}
    >
      <div className="space-y-4">
        <p className="text-sm text-primary/70">
          我们会自动从照片里提取 1–3 个“不可移动底色”（墙面 / 地板 / 大柜等）。你也可以点击图片取色，或手动校正颜色与命名。
        </p>

        {!photoSrc ? (
          <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
            还没有图片。请回到上一步先上传一张照片。
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-2xl border-2 border-primary bg-card p-3 shadow-[3px_3px_0_0_var(--primary)]">
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="text-sm font-semibold text-primary">点击图片取色（吸管）</div>
                {loading ? (
                  <div className="text-xs text-primary/60">正在提取候选底色…</div>
                ) : extractError ? (
                  <div className="flex items-center gap-3 text-xs text-coral">
                    自动提取失败：{extractError}
                    <button
                      type="button"
                      onClick={() => setExtractKey((x) => x + 1)}
                      className="rounded-full border border-primary/30 bg-card px-2 py-0.5 text-[11px] text-primary/70 hover:text-primary"
                    >
                      重试
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-primary/60">已生成候选（可校正）</div>
                )}
              </div>
              <div className="overflow-hidden rounded-2xl border-2 border-primary bg-secondary/30 shadow-[2px_2px_0_0_var(--primary)]">
                <div className="relative flex min-h-[200px] items-center justify-center p-2 sm:p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={imgRequestKey}
                  ref={imgRef}
                  src={withRetryParam(photoSrc, extractKey)}
                  alt="用于底色提取的照片"
                  onLoad={() => {
                    const k = photoSrc ? `${photoSrc}#${extractKey}` : ""
                    setImgDecodedKey(k)
                  }}
                  onError={() => setImgDecodedKey("")}
                  className="max-h-[min(72vh,720px)] w-auto max-w-full cursor-crosshair object-contain"
                  onClick={(e) => {
                    const img = imgRef.current
                    if (!img || !imgDecoded) return
                    const rect = img.getBoundingClientRect()
                    const cx = clamp((e.clientX - rect.left) / rect.width, 0, 1)
                    const cy = clamp((e.clientY - rect.top) / rect.height, 0, 1)

                    const bw = img.naturalWidth
                    const bh = img.naturalHeight
                    if (!bw || !bh) return

                    const sx = Math.round(cx * (bw - 1))
                    const sy = Math.round(cy * (bh - 1))

                    const off = document.createElement("canvas")
                    off.width = 1
                    off.height = 1
                    const ctx = off.getContext("2d", { willReadFrequently: true })
                    if (!ctx) return
                    ctx.drawImage(img, sx, sy, 1, 1, 0, 0, 1, 1)
                    const { data } = ctx.getImageData(0, 0, 1, 1)
                    const hex = hexFromRgb(data[0], data[1], data[2])
                    const picked: CandidateColor = { hex, name: suggestTextureName(hex), source: "pick" }

                    const prev = candidatesRef.current
                    const exists = prev.some((p) => p.hex.toUpperCase() === picked.hex.toUpperCase())
                    const next = exists ? prev : [picked, ...prev].slice(0, 8)
                    setCandidates(next)
                    patchDraft({ baseColorCandidates: next satisfies BaseColorCandidate[] })
                  }}
                />

                {!imgDecoded && (
                  <div className="absolute inset-0 grid place-items-center bg-secondary/40 text-sm text-primary/60">
                    正在加载图片…（如卡住可点右上角“重试”）
                  </div>
                )}
                </div>
              </div>
              <div className="mt-2 text-xs text-primary/60">
                提示：尽量点击墙面 / 地板 / 大柜等“大面积区域”，避免小物件与高光反射点。
              </div>
            </div>

            <div className="rounded-2xl border-2 border-primary bg-card p-4 shadow-[3px_3px_0_0_var(--primary)]">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-semibold text-primary">候选底色（自动 + 你取色）</div>
                <div className="text-xs text-primary/60">点击卡片可加入/移除确认（最多 3 个）</div>
              </div>

              {candidates.length === 0 ? (
                <div className="rounded-xl border border-primary/20 bg-secondary/30 p-4 text-sm text-primary/70">
                  暂时没有自动候选色。你可以点击上方图片取色（吸管），再把取到的颜色加入确认。
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {candidates.map((c) => {
                    const active = confirmed.some((x) => x.hex.toUpperCase() === c.hex.toUpperCase())
                    return (
                      <div
                        key={`${c.hex}-${c.source}`}
                        className={`relative rounded-2xl border-2 border-primary p-4 text-left shadow-[3px_3px_0_0_var(--primary)] ${
                          active ? "bg-primary text-card" : "bg-card text-primary"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleConfirm({ name: c.name, hex: c.hex })}
                          className="block w-full text-left"
                        >
                          <div
                            className="mb-2 h-10 w-full rounded-lg border-2 border-primary"
                            style={{ background: c.hex }}
                          />
                          <div className="text-sm font-semibold">{c.name}</div>
                          <div
                            className={`text-xs font-mono ${active ? "text-card/80" : "text-primary/60"}`}
                          >
                            {c.hex}
                          </div>
                        </button>

                        <button
                          type="button"
                          aria-label="移除候选色"
                          title="移除候选色"
                          onClick={(e) => {
                            e.stopPropagation()
                            const prevCand = candidatesRef.current
                            const nextCand = prevCand.filter(
                              (x) => !(x.hex.toUpperCase() === c.hex.toUpperCase() && x.source === c.source),
                            )
                            setCandidates(nextCand)
                            patchDraft({ baseColorCandidates: nextCand satisfies BaseColorCandidate[] })

                            const prevConf = confirmedRef.current
                            const nextConf = prevConf.filter((x) => x.hex.toUpperCase() !== c.hex.toUpperCase())
                            setConfirmed(nextConf)
                            patchDraft({ confirmedBaseColors: nextConf })
                          }}
                          className={`absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full border-2 border-primary shadow-[2px_2px_0_0_var(--primary)] ${
                            active ? "bg-card text-primary" : "bg-primary text-card"
                          }`}
                        >
                          ×
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="rounded-2xl border-2 border-primary bg-card p-4 shadow-[3px_3px_0_0_var(--primary)]">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold text-primary">已确认（1–3 个）</div>
            <div className="text-xs text-primary/60">可手动改名/改色</div>
          </div>

          {confirmed.length === 0 ? (
            <div className="text-sm text-primary/60">还未确认底色。请从上面的候选中选择 1–3 个。</div>
          ) : (
            <div className="space-y-3">
              {confirmed.map((c, idx) => (
                <div
                  key={`${c.hex}-${idx}`}
                  className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-secondary/30 p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={c.hex}
                      onChange={(e) => {
                        const hex = e.target.value.toUpperCase()
                        const next = confirmed.map((x, i) => (i === idx ? { ...x, hex } : x))
                        setConfirmed(next)
                        patchDraft({ confirmedBaseColors: next })
                      }}
                      className="h-9 w-12 cursor-pointer rounded-md border-2 border-primary bg-card"
                      aria-label="选择颜色"
                    />
                    <div className="text-xs font-mono text-primary/70">{c.hex}</div>
                  </div>

                  <input
                    value={c.name}
                    onChange={(e) => {
                      const name = e.target.value
                      const next = confirmed.map((x, i) => (i === idx ? { ...x, name } : x))
                      setConfirmed(next)
                      patchDraft({ confirmedBaseColors: next })
                    }}
                    className="w-full rounded-lg border-2 border-primary bg-card px-3 py-2 text-sm text-primary shadow-[2px_2px_0_0_var(--primary)] outline-none"
                    placeholder="例如：奶油白 / 红棕木色 / 雾橄榄绿…"
                  />

                  <button
                    type="button"
                    onClick={() => toggleConfirm(c)}
                    className="rounded-full border-2 border-primary bg-card px-4 py-2 text-sm font-semibold text-primary shadow-[2px_2px_0_0_var(--primary)]"
                  >
                    移除
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-primary/20 bg-secondary/40 p-4 text-sm text-primary/70">
          当前已确认：{confirmed.length} / 3（刷新本页后应保持不变）
        </div>
      </div>
    </CreateStepShell>
  )
}

