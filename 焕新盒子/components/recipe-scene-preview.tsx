"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { PaletteColor, RefreshRecipe } from "@/lib/sample-data"

/** 百分比坐标相对于「照片实际绘制矩形」内部，避免落在 object-contain 留白区 */
const SPOTS: Record<
  RefreshRecipe["id"],
  readonly [readonly [number, number], readonly [number, number], readonly [number, number]]
> = {
  warm: [
    [22, 36],
    [54, 48],
    [78, 64],
  ],
  cool: [
    [26, 42],
    [56, 44],
    [74, 58],
  ],
  neutral: [
    [24, 50],
    [48, 38],
    [72, 52],
  ],
}

type FitRect = { left: number; top: number; width: number; height: number }

type Props = {
  photoBlobUrl: string | null
  recipeId: RefreshRecipe["id"]
  palette: PaletteColor[]
}

/**
 * 在用户实拍图上叠三色柔光圆点（坐标映射到 object-contain 内实际图像区域）。
 */
export function RecipeScenePreview({ photoBlobUrl, recipeId, palette }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [fitRect, setFitRect] = useState<FitRect | null>(null)

  const updateFit = useCallback(() => {
    const img = imgRef.current
    const box = boxRef.current
    if (!img || !box || !img.naturalWidth) {
      setFitRect(null)
      return
    }
    const nw = img.naturalWidth
    const nh = img.naturalHeight
    const cw = box.clientWidth
    const ch = box.clientHeight
    if (cw < 1 || ch < 1) return
    const scale = Math.min(cw / nw, ch / nh)
    const dw = nw * scale
    const dh = nh * scale
    const ox = (cw - dw) / 2
    const oy = (ch - dh) / 2
    setFitRect({ left: ox, top: oy, width: dw, height: dh })
  }, [])

  useEffect(() => {
    setFitRect(null)
    const box = boxRef.current
    if (!box) return
    const ro = new ResizeObserver(() => updateFit())
    ro.observe(box)
    return () => ro.disconnect()
  }, [updateFit, photoBlobUrl])

  if (!photoBlobUrl?.trim()) return null

  const src = `/api/blob?url=${encodeURIComponent(photoBlobUrl.trim())}`
  const coords = SPOTS[recipeId]

  return (
    <figure className="relative mb-6 overflow-hidden rounded-2xl bg-card/50">
      <div
        ref={boxRef}
        className="relative aspect-[4/3] max-h-[min(52vh,420px)] w-full md:aspect-video md:max-h-[360px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 私有 Blob 走代理 */}
        <img
          ref={imgRef}
          src={src}
          alt=""
          className="h-full w-full object-contain bg-card/80"
          onLoad={updateFit}
        />

        {fitRect &&
          palette.slice(0, 3).map((c, i) => {
            const [lx, ty] = coords[i] ?? [50, 50]
            return (
              <span
                key={i}
                className="pointer-events-none absolute"
                style={{
                  left: fitRect.left + (lx / 100) * fitRect.width,
                  top: fitRect.top + (ty / 100) * fitRect.height,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <span
                  className="block h-4 w-4 rounded-full border border-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.12)] ring-2 ring-primary/25 animate-scene-dot"
                  style={{
                    backgroundColor: c.hex,
                    animationDelay: `${i * 0.35}s`,
                  }}
                  title={`${c.role} · ${c.name}`}
                />
              </span>
            )
          })}
      </div>
      <figcaption className="border-t border-primary/10 bg-card/80 px-3 py-2 text-center text-[11px] text-primary/65">
        圆点为<strong className="text-primary">主色 / 辅色 / 点睛</strong>配色示意，带呼吸动效；并非识别图中具体物体。
      </figcaption>
    </figure>
  )
}
