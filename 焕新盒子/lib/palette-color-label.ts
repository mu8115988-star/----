/**
 * 色卡展示名：用户选项 **B2** — `#HEX · HSL 规则中文描述**（无随机文艺词库）。
 * 可被客户端与服务端共用。
 */

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const t = hex.trim().replace(/^#/, "")
  if (!/^[0-9a-fA-F]{6}$/.test(t)) return null
  const n = parseInt(t, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (x: number) => Math.max(0, Math.min(255, Math.round(x)))
  return `#${[c(r), c(g), c(b)]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const R = r / 255
  const G = g / 255
  const B = b / 255
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const d = max - min
  let h = 0
  const l = (max + min) / 2
  let s = 0
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case R:
        h = ((G - B) / d + (G < B ? 6 : 0)) / 6
        break
      case G:
        h = ((B - R) / d + 2) / 6
        break
      default:
        h = ((R - G) / d + 4) / 6
    }
  }
  return { h: h * 360, s, l }
}

/** 由 HSL 生成的简短中文色相描述（稳定、可复现） */
export function describeHslChinese(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360

  if (s < 0.11) {
    if (l > 0.78) return "浅灰白"
    if (l < 0.26) return "深灰"
    return "中灰"
  }

  const hue =
    hh < 18 || hh >= 348
      ? "红"
      : hh < 45
        ? "橙"
        : hh < 78
          ? "黄"
          : hh < 115
            ? "黄绿"
            : hh < 155
              ? "绿"
              : hh < 200
                ? "青绿"
                : hh < 232
                  ? "青"
                  : hh < 268
                    ? "蓝"
                    : hh < 298
                      ? "蓝紫"
                      : hh < 322
                        ? "紫"
                        : hh < 348
                          ? "玫红"
                          : "红"

  const lit = l >= 0.66 ? "浅" : l <= 0.36 ? "深" : ""
  const mute = s < 0.22 ? "柔" : ""

  let temper = ""
  if (hh >= 195 && hh <= 268 && s >= 0.13) temper = "偏冷"
  else if ((hh <= 52 || hh >= 322) && s >= 0.13) temper = "偏暖"

  const core = `${lit}${mute}${hue}`
  if (temper) return `${temper}的${core}`
  return core
}

/** `#RRGGBB · 描述` */
export function formatPaletteColorLabel(hexInput: string): string {
  const raw = hexInput.trim().replace(/^#/, "")
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) {
    const up = hexInput.trim().toUpperCase()
    return up.startsWith("#") ? up : `#${up}`.slice(0, 8)
  }
  const rgb = hexToRgb(raw)!
  const hexUp = rgbToHex(rgb.r, rgb.g, rgb.b)
  const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b)
  return `${hexUp} · ${describeHslChinese(h, s, l)}`
}

/** 搜索词拼接用：去掉 HEX 段，避免关键词冗长（仍保留色相语感） */
export function keywordHueSnippetFromPaletteName(fullName: string): string {
  const t = fullName.trim()
  if (!t) return "柔和灰米"
  const sep = " · "
  const i = t.indexOf(sep)
  if (i >= 0) {
    const tail = t.slice(i + sep.length).trim()
    if (tail) return tail
  }
  return t
}
