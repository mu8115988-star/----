/**
 * 服务端焕新方案生成 + 合规校验（Step 5）。
 * 仅应由 Route Handler 引用，勿打进客户端 bundle。
 */
import type { BaseColor } from "./draft"
import {
  formatPaletteColorLabel,
  keywordHueSnippetFromPaletteName,
} from "./palette-color-label"
import type { BudgetLineItem, PaletteColor, RefreshGuideStep, RefreshRecipe } from "./sample-data"
import { MOOD_TAGS } from "./sample-data"

export type GenerateBody = {
  confirmedBaseColors: BaseColor[]
  intentText: string
  intentMoodTags: string[]
  regenerateSeed?: number
}

const BANNED_REPLACEMENTS: [RegExp, string][] = [
  [/爆款/g, "经典款"],
  [/网红/g, "口碑款"],
  [/同款/g, "相近风格"],
  [/YYDS/gi, "耐看"],
  [/绝绝子/g, "很出彩"],
  [/全网最火/g, "常见好评"],
  [/闭眼入/g, "可先小样对比"],
  [/平替/g, "亲民价位替代"],
  [/极速发货/g, "现货可选"],
  [/工厂直供/g, "正规渠道"],
]

/** implementation-plan 物品白名单（用于模板点名） */
const WHITELIST_DISPLAY = [
  "棉麻桌布",
  "抱枕套",
  "收纳盒",
  "台灯",
  "挂画",
  "小地毯",
  "花瓶",
  "香薰",
  "金属托盘",
  "杂志架",
  "杯垫",
  "桌垫",
  "装饰画框",
  "干花",
  "桌布压条",
  "床品",
] as const

const BLACKLIST_RE = /墙漆|墙纸|穿孔板|实木大桌|大型绿植|地毯铺满/

function sanitizeText(s: string): string {
  let out = s
  for (const [re, rep] of BANNED_REPLACEMENTS) {
    out = out.replace(re, rep)
  }
  return out
}

function stripBlacklistInstruction(s: string): string {
  if (!BLACKLIST_RE.test(s)) return s
  return sanitizeText(
    "选用清单内软装：一件棉麻桌布理顺台面层次，再配一只桌面收纳盒收拢杂物，小成本完成焕新。",
  )
}

function stripBlacklistGuideField(s: string): string {
  if (!BLACKLIST_RE.test(s)) return sanitizeText(s)
  return sanitizeText("选用清单内软装小件，避免墙漆等大改动。")
}

function isCrudeColorName(name: string): boolean {
  const t = name.replace(/\s/g, "")
  if (t.length < 2) return true
  return /^(白|黑|红|绿|蓝|黄|灰|橙|紫|粉|棕|米|卡其)色?$/.test(t)
}

function fixPalette(pl: PaletteColor[], seed: number): PaletteColor[] {
  const fallbackHex = ["#E8D4B0", "#A8A39A", "#9CAF96", "#D6DEE0", "#C46B4B", "#D9B4A2"]
  return pl.map((p, i) => {
    if (!isCrudeColorName(p.name)) return { ...p, name: sanitizeText(p.name) }
    const fb = fallbackHex[(seed + i * 7) % fallbackHex.length]
    const hex = (p.hex && /^#[0-9a-fA-F]{6}$/.test(p.hex.trim()) ? p.hex.trim() : fb).toUpperCase()
    return { ...p, name: sanitizeText(formatPaletteColorLabel(hex)), hex }
  })
}

function numSeed(input: GenerateBody): number {
  /** `regenerateSeed === 0` 与旧版一致；递增时再生成时用大步长拉开 palette / 预算 / 文案取值（Step 6.3） */
  const reg = input.regenerateSeed ?? 0
  let s = reg === 0 ? 0 : reg * 1_000_003
  for (const c of input.confirmedBaseColors) {
    const h = c.hex.replace("#", "")
    for (let i = 0; i < h.length; i++) s += h.charCodeAt(i)
  }
  for (const ch of input.intentText) s += ch.charCodeAt(0)
  for (const t of input.intentMoodTags) for (const ch of t) s += ch.charCodeAt(0)
  return Math.abs(s)
}

function pick<T>(arr: readonly T[], seed: number, salt: number): T {
  return arr[(seed + salt * 31) % arr.length]
}

/* ---------- 方案 B：锚点来自确认底色，三套为同一空间的气质偏移 ---------- */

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

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  let H = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((H / 60) % 2) - 1))
  const m = l - c / 2
  let rp = 0
  let gp = 0
  let bp = 0
  if (H < 60) [rp, gp, bp] = [c, x, 0]
  else if (H < 120) [rp, gp, bp] = [x, c, 0]
  else if (H < 180) [rp, gp, bp] = [0, c, x]
  else if (H < 240) [rp, gp, bp] = [0, x, c]
  else if (H < 300) [rp, gp, bp] = [x, 0, c]
  else [rp, gp, bp] = [c, 0, x]
  return { r: (rp + m) * 255, g: (gp + m) * 255, b: (bp + m) * 255 }
}

function hueToward(from: number, target: number, t: number): number {
  let d = target - from
  while (d > 180) d -= 360
  while (d < -180) d += 360
  return (((from + d * t) % 360) + 360) % 360
}

/** 色相环最短距离（度） */
function hueCircDist(a: number, b: number): number {
  let d = Math.abs(a - b) % 360
  if (d > 180) d = 360 - d
  return d
}

/** 主色与墙锚几乎同色相时，沿当前气质方向轻推一小步（不做大角度 escape） */
function nudgeMainIfNearlyWallHue(
  h: number,
  hA: number,
  variant: "warm" | "cool" | "neutral",
): number {
  if (hueCircDist(h, hA) >= 10) return h
  const pole = variant === "warm" ? 44 : variant === "cool" ? 210 : hueToward(hA, hA + 20, 0.5)
  return hueToward(h, pole, 0.34)
}

/** 防止相对锚点飘太远，拉回「同一房间色轴」 */
function capHueDeviationFromAnchor(h: number, hA: number, maxDeg: number): number {
  const d = hueCircDist(h, hA)
  if (d <= maxDeg) return h
  return hueToward(hA, h, maxDeg / d)
}

/** 环境锚点是否为低饱和浅墙/浅色地面——软装主色须加码饱和或压低明度，避免「换了个寂寞」 */
function isPaleLowChromaAnchor(sA: number, lA: number): boolean {
  return sA < 0.17 && lA > 0.68
}

/** 意愿文本 → 0–360，稳定哈希（参与偏好扇区） */
function hashIntentTextHue(text: string): number {
  let n = 2166136261
  for (let i = 0; i < text.length; i++) {
    n ^= text.charCodeAt(i)
    n = Math.imul(n, 16777619)
  }
  return Math.abs(n) % 360
}

/** 氛围标签对色相/饱和/明度的累计倾向（与 MOOD_TAGS.id 对齐） */
const TAG_PALETTE_BIAS: Record<string, { h?: number; s?: number; l?: number }> = {
  breath: { h: 5, s: -0.07, l: 0.05 },
  minimal: { h: -10, s: -0.14, l: 0.03 },
  retro: { h: 20, s: -0.06, l: -0.05 },
  lively: { h: 26, s: 0.22, l: 0.04 },
  quiet: { h: -20, s: -0.15, l: -0.03 },
  cozy: { h: 18, s: -0.05, l: 0.04 },
  clean: { h: -16, s: -0.09, l: 0.05 },
  warm: { h: 30, s: 0.07, l: 0.04 },
  cool: { h: -30, s: -0.06, l: -0.02 },
  natural: { h: 12, s: -0.1, l: 0.03 },
  zen: { h: -14, s: -0.2, l: 0.02 },
  playful: { h: 24, s: 0.2, l: 0.05 },
  vintage: { h: 16, s: -0.11, l: -0.06 },
}

type IntentPaletteBias = {
  /** 标签+keyword 合并后的色相偏移（度） */
  hueShift: number
  /** 加到饱和度公式上的增量（封顶约 ±0.52） */
  satDelta: number
  /** 明度微调权重源 */
  lightDelta: number
  textHue: number
  /**
   * 0–1：梦幻/少女/公主系等综合强度（**纯规则**，非 LLM）。
   * 用于略减弱贴锚、点睛粉轨；**MVP 不接入智能体** 时的意愿补偿。
   */
  dreamyPinkWeight: number
}

/** 意愿：标签 + 正文 keyword（可叠加）；全文哈希参与色轴；封顶放宽以利「intent 驱动」 */
function computeIntentPaletteBias(input: GenerateBody): IntentPaletteBias {
  let hueShift = 0
  let satDelta = 0
  let lightDelta = 0
  const tags = input.intentMoodTags
  for (const id of tags) {
    const b = TAG_PALETTE_BIAS[id]
    if (!b) continue
    hueShift += b.h ?? 0
    satDelta += b.s ?? 0
    lightDelta += b.l ?? 0
  }
  const tn = tags.length
  if (tn > 0) {
    hueShift /= tn
    satDelta /= tn
    lightDelta /= tn
  }

  const raw = input.intentText.trim()

  if (/活泼|跳脱|有趣|鲜亮|明亮|撞色/.test(raw)) {
    satDelta += 0.16
    hueShift += 16
  }
  if (/安静|静谧|沉静|安眠/.test(raw)) {
    satDelta -= 0.15
    hueShift -= 14
  }
  if (/暖|温馨|治愈|包裹/.test(raw)) {
    hueShift += 20
    satDelta += 0.06
  }
  if (/冷|清爽|利落|干练/.test(raw)) {
    hueShift -= 20
    satDelta -= 0.06
  }
  if (/极简|整洁|收纳|干净/.test(raw)) {
    satDelta -= 0.12
    lightDelta += 0.07
  }
  if (/复古|怀旧|岁月/.test(raw)) {
    hueShift += 18
    satDelta -= 0.08
    lightDelta -= 0.05
  }
  if (/自然|原木|棉麻/.test(raw)) {
    hueShift += 13
    satDelta -= 0.08
  }
  if (/高级|质感|轻奢|低调/.test(raw)) {
    hueShift -= 14
    satDelta -= 0.07
    lightDelta -= 0.05
  }
  if (/童|亲子|宝贝|童趣/.test(raw)) {
    satDelta += 0.14
    hueShift += 14
    lightDelta += 0.04
  }
  if (/书房|工作|办公|专注|效率/.test(raw)) {
    hueShift -= 20
    satDelta -= 0.08
  }
  if (/卧室|睡眠|休息|慵懒/.test(raw)) {
    hueShift -= 10
    satDelta -= 0.09
    lightDelta -= 0.05
  }
  if (/绿|绿植|植物|森系|氧气|森林/.test(raw)) hueShift += 26
  if (/蓝|海洋|海色|晴空|水色|天蓝/.test(raw)) hueShift -= 30
  if (/紫|薰衣草|香芋/.test(raw)) hueShift -= 22
  if (/黑|酷感|工业风/.test(raw)) {
    satDelta -= 0.11
    lightDelta -= 0.09
  }

  /** 梦幻/少女/公主：加重色相偏移 + 单独权重轨（不调用 LLM） */
  let dreamyPinkWeight = 0
  if (/粉|草莓|少女心|粉红|粉色|玫粉|蔷薇|芭比|蜜桃|樱花|腮红|奶油粉|雾粉|浅粉|粉嫩|豆沙/.test(raw)) {
    hueShift += 26
    satDelta += 0.07
    lightDelta += 0.03
    dreamyPinkWeight += 0.5
  }
  if (
    /公主|梦幻|童话|芭蕾|城堡|甜系|软糯|仙气|少女风|在逃公主|可爱|软萌|甜妹|甜甜|萌萌|元气少女|少女系|萝莉|甜美|萌萌哒|甜心/.test(
      raw,
    )
  ) {
    hueShift += 16
    satDelta += 0.08
    lightDelta += 0.04
    dreamyPinkWeight += 0.42
  }
  dreamyPinkWeight = Math.min(1, dreamyPinkWeight)
  if (/童|亲子|宝贝|童趣/.test(raw)) {
    dreamyPinkWeight = Math.min(1, dreamyPinkWeight + 0.12)
  }
  /** 「俏皮」标签常与可爱搭配；仅标签无法命中正文 keyword 时给小幅补偿（避免单靠标签大幅染粉） */
  if (tags.includes("playful")) {
    dreamyPinkWeight = Math.min(1, dreamyPinkWeight + 0.1)
  }

  const textHue = hashIntentTextHue(raw)

  return {
    hueShift: Math.max(-72, Math.min(72, hueShift)),
    satDelta: Math.max(-0.52, Math.min(0.52, satDelta)),
    lightDelta: Math.max(-0.28, Math.min(0.3, lightDelta)),
    textHue,
    dreamyPinkWeight,
  }
}

/**
 * 方案 B：**房间色轴**仍以锚点为根，但意愿（标签 + keyword + 全文哈希）显著参与色相与彩度。
 */
function computeRoomColorAxis(
  hA: number,
  sA: number,
  lA: number,
  bias: IntentPaletteBias,
  seed: number,
): { h: number; s: number; l: number } {
  const textSteer = ((bias.textHue - 180) / 180) * 26
  const intentDelta = Math.max(-42, Math.min(42, bias.hueShift * 0.58 + textSteer))
  const baseT = 0.54 + (seed % 5) * 0.01
  /** 梦幻/少女：略减贴锚比例，让意愿色相更能显现（仍非 LLM） */
  const t = Math.max(0.32, Math.min(0.58, baseT - bias.dreamyPinkWeight * 0.22))
  const h = hueToward(hA, hA + intentDelta, t)

  let s = Math.min(0.54, Math.max(0.12, sA * 0.78 + bias.satDelta * 0.58 + 0.03))
  if (bias.dreamyPinkWeight > 0.12) {
    s = Math.min(0.58, s + bias.dreamyPinkWeight * 0.1)
  }
  let l = Math.min(0.84, Math.max(0.34, lA * 0.88 + bias.lightDelta * 0.22 + ((seed % 7) - 3) * 0.006))

  if (bias.dreamyPinkWeight > 0.2) {
    l = Math.min(0.86, l + bias.dreamyPinkWeight * 0.04)
  }

  if (isPaleLowChromaAnchor(sA, lA)) {
    s = Math.max(s, Math.min(0.44, sA + 0.09))
    l = Math.min(lA - 0.04, l)
  }
  return { h, s, l }
}

/** 多色确认时取 RGB 平均作为环境锚点 */
function averageAnchorHex(colors: BaseColor[]): string {
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  for (const c of colors) {
    const rgb = hexToRgb(c.hex)
    if (!rgb) continue
    r += rgb.r
    g += rgb.g
    b += rgb.b
    n++
  }
  if (n === 0) return "#A89F94"
  return rgbToHex(r / n, g / n, b / n)
}

/**
 * 方案 B 三色盘：共享 **computeRoomColorAxis**；warm/cool/neutral 为 **同一色轴上的小气质偏移**；
 * 辅色相对主色略作色相分叉以免「同 h 只提亮」贴墙；点睛跟主色链式协调。
 */
function paletteAnchoredVariant(
  anchorHex: string,
  variant: "warm" | "cool" | "neutral",
  seed: number,
  variantSalt: number,
  bias: IntentPaletteBias,
): PaletteColor[] {
  const rgb0 = hexToRgb(anchorHex)
  if (!rgb0) {
    const fb = ["#D6D0C8", "#E8E4DC", "#9A8F86"] as const
    return fixPalette(
      [
        { name: formatPaletteColorLabel(fb[0]), hex: fb[0], role: "主色" },
        { name: formatPaletteColorLabel(fb[1]), hex: fb[1], role: "辅助色" },
        { name: formatPaletteColorLabel(fb[2]), hex: fb[2], role: "点睛色" },
      ],
      seed,
    )
  }

  const jitter = ((seed % 19) - 9) * 0.34
  const salt = (variantSalt % 5) * 0.008
  const anchor = rgbToHsl(rgb0.r, rgb0.g, rgb0.b)
  const { h: hA, s: sA, l: lA } = anchor

  const axis = computeRoomColorAxis(hA, sA, lA, bias, seed)

  let hMain: number
  let sMain: number
  let lMain: number

  if (variant === "warm") {
    hMain = hueToward(axis.h, 46, 0.3 + salt)
    sMain = Math.min(0.54, Math.max(0.14, axis.s + 0.05 + jitter * 0.003))
    lMain = Math.min(0.82, Math.max(0.36, axis.l + 0.03 + jitter * 0.002))
  } else if (variant === "cool") {
    hMain = hueToward(axis.h, 210, 0.27 + salt)
    sMain = Math.min(0.5, Math.max(0.12, axis.s + 0.02 + jitter * 0.003))
    lMain = Math.min(0.83, Math.max(0.38, axis.l + 0.02 + jitter * 0.002))
  } else {
    const neuSteer = bias.hueShift * 0.5 + ((bias.textHue - 180) / 180) * 24
    hMain = hueToward(axis.h, axis.h + neuSteer, 0.45 + salt)
    sMain = Math.min(0.48, Math.max(0.13, axis.s * 0.84 + Math.max(0, bias.satDelta) * 0.34 + jitter * 0.003))
    lMain = Math.min(0.83, Math.max(0.38, axis.l + 0.03 + bias.lightDelta * 0.11 + jitter * 0.002))
  }

  hMain = nudgeMainIfNearlyWallHue(hMain, hA, variant)
  /** 用户选项 A2：略放宽相对锚点色相上限，三套更易区分 */
  hMain = capHueDeviationFromAnchor(hMain, hA, 62)

  if (Math.abs(lMain - lA) < 0.06) {
    lMain = Math.min(0.8, Math.max(0.36, lA > 0.58 ? lMain - 0.08 : lMain + 0.1))
  }

  const mainRgb = hslToRgb(hMain, sMain, lMain)

  const secBump = variant === "warm" ? 21 : variant === "cool" ? -18 : 23
  const secHueJ = (seed + variantSalt * 5) % 11 - 5
  let hSec = hueToward(hMain, hMain + secBump + secHueJ, 0.44)
  if (hueCircDist(hSec, hMain) < 10) {
    hSec = hueToward(hMain, hMain + secBump, 0.75)
  }
  const sSecMult = variant === "warm" ? 0.57 : variant === "cool" ? 0.49 : 0.53
  const sSec = Math.min(
    0.46,
    Math.max(0.08, sMain * sSecMult + 0.06 + ((seed + variantSalt) % 5) * 0.012),
  )
  const lSecOff = variant === "warm" ? 0.09 : variant === "cool" ? 0.15 : 0.11
  const lSec = Math.min(0.92, lMain + lSecOff + (variantSalt % 3) * 0.025)

  const secRgb = hslToRgb(hSec, sSec, lSec)

  let accHue = hueToward(hMain, hMain + 88 + (seed % 11) * 5 + variantSalt * 2, 1)
  let accS = Math.min(0.62, Math.max(0.22, sMain * 1.06 + 0.11 + Math.max(0, bias.satDelta) * 0.18))
  let accL = Math.max(0.22, Math.min(0.55, lMain - 0.09))

  if (bias.dreamyPinkWeight > 0.08) {
    const pinkHub = variant === "warm" ? 346 : variant === "cool" ? 310 : 328
    accHue = hueToward(accHue, pinkHub, 0.38 + bias.dreamyPinkWeight * 0.5)
    accS = Math.min(0.74, Math.max(0.3, accS + 0.1 + bias.dreamyPinkWeight * 0.16))
    accL = Math.max(0.36, Math.min(0.64, accL + 0.05 + bias.dreamyPinkWeight * 0.06))
  }

  /**
   * 梦幻/少女意愿：点睛色强制进入 **高明度、中低饱和** 浅粉带（避免仅色相靠近却仍呈芥末/深玫红）。
   * 阈值与 `dreamyPinkWeight` 一体：单关键词约 0.42 即可触发。
   */
  if (bias.dreamyPinkWeight >= 0.22) {
    const w = bias.dreamyPinkWeight
    const lightH = variant === "warm" ? 352 : variant === "cool" ? 336 : 344
    const pull = Math.min(0.96, 0.58 + w * 0.32)
    accHue = hueToward(accHue, lightH, pull)
    accS = Math.min(0.34, Math.max(0.11, 0.16 + w * 0.12 + ((seed + variantSalt) % 5) * 0.018))
    accL = Math.min(0.93, Math.max(0.78, 0.83 + w * 0.07 + (variantSalt % 4) * 0.022))
  }

  const accRgb = hslToRgb(accHue, accS, accL)

  const hexMain = rgbToHex(mainRgb.r, mainRgb.g, mainRgb.b)
  const hexSec = rgbToHex(secRgb.r, secRgb.g, secRgb.b)
  const hexAcc = rgbToHex(accRgb.r, accRgb.g, accRgb.b)
  return fixPalette(
    [
      {
        name: formatPaletteColorLabel(hexMain),
        hex: hexMain,
        role: "主色",
      },
      {
        name: formatPaletteColorLabel(hexSec),
        hex: hexSec,
        role: "辅助色",
      },
      {
        name: formatPaletteColorLabel(hexAcc),
        hex: hexAcc,
        role: "点睛色",
      },
    ],
    seed + variantSalt,
  )
}

function moodLabels(ids: string[]): string {
  return ids
    .map((id) => MOOD_TAGS.find((t) => t.id === id)?.label ?? id)
    .filter(Boolean)
    .join("、")
}

function baseSummary(colors: BaseColor[]): string {
  return colors.map((c) => sanitizeText(c.name)).join("、")
}

/** 预设多套预算明细，总价 ≤200 */
const BUDGET_PRESETS: BudgetLineItem[][] = [
  [
    { itemName: "棉麻桌布", unitPrice: 58, qty: 1, subtotal: 58 },
    { itemName: "抱枕套", unitPrice: 36, qty: 1, subtotal: 36 },
    { itemName: "收纳盒", unitPrice: 32, qty: 2, subtotal: 64 },
    { itemName: "杯垫", unitPrice: 18, qty: 2, subtotal: 36 },
  ],
  [
    { itemName: "桌垫", unitPrice: 45, qty: 1, subtotal: 45 },
    { itemName: "台灯", unitPrice: 79, qty: 1, subtotal: 79 },
    { itemName: "花瓶", unitPrice: 28, qty: 1, subtotal: 28 },
    { itemName: "干花", unitPrice: 22, qty: 1, subtotal: 22 },
  ],
  [
    { itemName: "挂画", unitPrice: 68, qty: 1, subtotal: 68 },
    { itemName: "金属托盘", unitPrice: 42, qty: 1, subtotal: 42 },
    { itemName: "香薰", unitPrice: 55, qty: 1, subtotal: 55 },
    { itemName: "杂志架", unitPrice: 35, qty: 1, subtotal: 35 },
  ],
]

function scaleBudget(lines: BudgetLineItem[], maxTotal: number): { lines: BudgetLineItem[]; total: number } {
  let working = lines.map((x) => ({ ...x, subtotal: x.unitPrice * x.qty }))
  for (let iter = 0; iter < 48; iter++) {
    const total = working.reduce((a, x) => a + x.subtotal, 0)
    if (total <= maxTotal) return { lines: working, total }
    const factor = maxTotal / total
    working = working.map((x) => {
      const np = Math.max(8, Math.floor(x.unitPrice * factor))
      return { ...x, unitPrice: np, subtotal: np * x.qty }
    })
  }
  const total = working.reduce((a, x) => a + x.subtotal, 0)
  return { lines: working, total }
}

function pickBudget(seed: number, variant: number): { lines: BudgetLineItem[]; total: number } {
  const preset = pick(BUDGET_PRESETS, seed, variant + 3)
  const scaled = scaleBudget(preset, 200)
  return scaled
}

/** 预算明细与焕新指令共用数据源：清单中的每一项都会在指令中出现 */
function formatBudgetItemsPhrase(lines: BudgetLineItem[]): string {
  if (!lines.length) return "预算内的软装小件（见下方明细）"
  return lines
    .map((x) => (x.qty > 1 ? `${sanitizeText(x.itemName)}×${x.qty}` : sanitizeText(x.itemName)))
    .join("、")
}

function buildInstructionsFromBudget(
  lines: BudgetLineItem[],
  intentSnippet: string,
  baseHint: string,
  palette: PaletteColor[],
): string[] {
  const main = palette[0]
  const sec = palette[1]
  const acc = palette[2]
  const items = formatBudgetItemsPhrase(lines)
  const line1 = sanitizeText(
    `【换什么】与本方案预算明细一致，添置或替换：${items}。色彩用法：大件/台面铺陈贴近主色「${main?.name ?? "主色"}」；过渡层次用辅色「${sec?.name ?? "辅色"}」；小器物点睛用「${acc?.name ?? "点睛色"}」。实拍图上的柔光圆点仅为三色示意，并非精确物体识别。`,
  )
  const line2 = sanitizeText(
    `【为什么】呼应你想打造的「${intentSnippet.slice(0, 44) || "这一角"}」，并与已确认的环境底色（${baseHint}）衔接；物品均在白名单内、不做墙漆等大改动，用小预算完成层次与氛围升级。`,
  )
  return [stripBlacklistInstruction(line1), stripBlacklistInstruction(line2)].slice(0, 2)
}

/** 按预算行生成结构化指引（规则模板）；LLM 接入时可替换本函数产出，字段保持一致 */
function buildGuideStepsFromBudget(
  lines: BudgetLineItem[],
  intentSnippet: string,
  baseHint: string,
  palette: PaletteColor[],
): RefreshGuideStep[] {
  const main = palette[0]
  const sec = palette[1]
  const acc = palette[2]
  const intentShort = intentSnippet.slice(0, 44) || "这一角"
  const whereTemplates = [
    "落在视线最常停留的台面外侧或中层高度，留出打理缝隙，勿挡主光源。",
    "靠主力活动区一侧摆放，与相邻器物错开高度，避免三件挤在同一竖线上。",
    "放在构图三角区的次要锚点；大件贴近主色铺陈面，点睛只占小面积。",
  ]
  return lines.map((line, i) => {
    const name = sanitizeText(line.itemName)
    const qty = line.qty
    const label = qty > 1 ? `${name}×${qty}` : name
    const roleHint =
      i % 3 === 0
        ? `主色「${main?.name ?? "主色"}」铺陈面`
        : i % 3 === 1
          ? `辅色「${sec?.name ?? "辅色"}」做过渡`
          : `点睛色「${acc?.name ?? "点睛色"}」做小面积点缀`
    const what = sanitizeText(`添置或替换「${label}」，色彩与质感贴近${roleHint}；圆点示意仅表达三色角色，非物体识别。`)
    const why = sanitizeText(
      `呼应「${intentShort}」，并与已确认环境底色（${baseHint}）衔接；物品在白名单内，不做墙漆等大改动。`,
    )
    const where = sanitizeText(whereTemplates[i % whereTemplates.length])
    return {
      itemName: name,
      qty,
      what: stripBlacklistGuideField(what),
      why: stripBlacklistGuideField(why),
      where: stripBlacklistGuideField(where),
    }
  })
}

function recipeKeywords(
  palette: PaletteColor[],
  moodStr: string,
  seed: number,
): { xiaohongshu: string[]; taobao: string[] } {
  const main = keywordHueSnippetFromPaletteName(palette[0]?.name ?? "")
  const pop = keywordHueSnippetFromPaletteName(palette[2]?.name ?? "")
  const xhs = [
    sanitizeText(`${moodStr} 角落焕新 ${main}`),
    sanitizeText(`小户型 ${main} 桌面灵感`),
    sanitizeText(`${pop} 点缀 收纳美学`),
  ]
  const tb = [
    sanitizeText(`${main} 棉麻桌布 小号`),
    sanitizeText(`${pop} 花瓶 磨砂`),
    sanitizeText(`${pick(WHITELIST_DISPLAY, seed, 8)} 桌面 收纳`),
  ]
  return { xiaohongshu: xhs, taobao: tb }
}

export function generateRecipes(input: GenerateBody): RefreshRecipe[] {
  const seed = numSeed(input)
  const moodStr = moodLabels(input.intentMoodTags)
  const intentSnippet =
    sanitizeText(input.intentText.trim()) ||
    (moodStr ? `偏${moodStr}` : "更利落、更耐看的一角")
  const baseHint = baseSummary(input.confirmedBaseColors)
  const anchorHex = averageAnchorHex(input.confirmedBaseColors)
  const intentBias = computeIntentPaletteBias(input)

  const warmPal = paletteAnchoredVariant(anchorHex, "warm", seed, 0, intentBias)
  const coolPal = paletteAnchoredVariant(anchorHex, "cool", seed + 3, 3, intentBias)
  const neuPal = paletteAnchoredVariant(anchorHex, "neutral", seed + 5, 5, intentBias)

  const bWarm = pickBudget(seed, 0)
  const bCool = pickBudget(seed, 1)
  const bNeu = pickBudget(seed, 2)

  const recipes: RefreshRecipe[] = [
    {
      id: "warm",
      title: pick(["拿铁晨光", "烤奶小憩", "柿子与燕麦"], seed, 90),
      subtitle: "Warm Layer",
      temperature: "暖色调",
      mood: sanitizeText(`包裹感 · ${moodStr || "治愈"}`),
      palette: warmPal,
      instructions: buildInstructionsFromBudget(bWarm.lines, intentSnippet, baseHint, warmPal),
      psychology: sanitizeText(
        `暖套与冷、中性共享同一「房间色轴」（提取色为主、你的文字与标签轻推），再略向琥珀系偏一层；更贴「${intentSnippet.slice(0, 44)}」的包裹感，而不是另起一套无关色。`,
      ),
      balance: sanitizeText(
        `主色沿色轴微调，辅色略作色相分叉做层次，点睛小面积；若与墙面仍太近，会沿暖向轻推而非整体换房间。`,
      ),
      keywords: recipeKeywords(warmPal, moodStr || intentSnippet, seed),
      budget: `≤ ${bWarm.total} 元`,
      budgetBreakdown: bWarm.lines,
      budgetTotal: bWarm.total,
    },
    {
      id: "cool",
      title: pick(["鼠尾草露台", "冰川书房", "青瓷一杯"], seed, 91),
      subtitle: "Cool Mist",
      temperature: "冷色调",
      mood: sanitizeText(`静谧 · ${moodStr || "呼吸感"}`),
      palette: coolPal,
      instructions: buildInstructionsFromBudget(bCool.lines, intentSnippet, baseHint, coolPal),
      psychology: sanitizeText(
        `冷套在同一房间色轴上略推向灰绿月白向，承接「${intentSnippet.slice(0, 44)}」里想要的清爽与呼吸感；仍与提取底色同一脉络。`,
      ),
      balance: sanitizeText(
        `三色彼此衔接；若家具偏暖，可把冷色落在桌旗、杯器、画芯等小面积，避免整角发灰。`,
      ),
      keywords: recipeKeywords(coolPal, moodStr || intentSnippet, seed + 1),
      budget: `≤ ${bCool.total} 元`,
      budgetBreakdown: bCool.lines,
      budgetTotal: bCool.total,
    },
    {
      id: "neutral",
      title: pick(["奶盐燕麦", "沙砾秩序", "燕麦石墨"], seed, 92),
      subtitle: "Neutral Edit",
      temperature: "中性色",
      mood: sanitizeText(`利索 · ${moodStr || "极简"}`),
      palette: neuPal,
      instructions: buildInstructionsFromBudget(bNeu.lines, intentSnippet, baseHint, neuPal),
      psychology: sanitizeText(
        `中性套在同一色轴上压低饱和、整理明暗台阶，贴合「${intentSnippet.slice(0, 44)}」的秩序表达；不另起高饱和跳色。`,
      ),
      balance: sanitizeText(
        `辅色与点睛仍跟主色同一灰阶链条；点睛只落托盘、画芯或书脊一处，保持利索。`,
      ),
      keywords: recipeKeywords(neuPal, moodStr || intentSnippet, seed + 2),
      budget: `≤ ${bNeu.total} 元`,
      budgetBreakdown: bNeu.lines,
      budgetTotal: bNeu.total,
    },
  ]

  return recipes
}

function finalizeRecipe(r: RefreshRecipe, paletteSeed: number): RefreshRecipe {
  const instructions = r.instructions.slice(0, 2).map(stripBlacklistInstruction).map(sanitizeText)
  const bdIn = r.budgetBreakdown?.length ? r.budgetBreakdown : []
  const scaled = bdIn.length ? scaleBudget(bdIn, 200) : { lines: [] as BudgetLineItem[], total: 0 }
  const budgetBreakdown = scaled.lines
  const budgetTotal = scaled.total
  return {
    ...r,
    title: sanitizeText(r.title),
    subtitle: sanitizeText(r.subtitle),
    mood: sanitizeText(r.mood),
    psychology: sanitizeText(r.psychology),
    balance: sanitizeText(r.balance),
    palette: fixPalette(r.palette, paletteSeed),
    instructions,
    keywords: {
      xiaohongshu: r.keywords.xiaohongshu.map(sanitizeText).slice(0, 5),
      taobao: r.keywords.taobao.map(sanitizeText).slice(0, 5),
    },
    budget: sanitizeText(`≤ ${budgetTotal} 元`),
    budgetBreakdown,
    budgetTotal,
  }
}

export function generateRecipesValidated(input: GenerateBody): RefreshRecipe[] {
  const seed = numSeed(input)
  const moodStr = moodLabels(input.intentMoodTags)
  const intentSnippet =
    sanitizeText(input.intentText.trim()) ||
    (moodStr ? `偏${moodStr}` : "更利落、更耐看的一角")
  const baseHint = baseSummary(input.confirmedBaseColors)
  const rough = generateRecipes(input)
  return rough.map((r, i) => {
    const finalized = finalizeRecipe(r, seed + i * 17 + (r.id === "warm" ? 1 : r.id === "cool" ? 3 : 5))
    const bd = finalized.budgetBreakdown ?? []
    return {
      ...finalized,
      guideSteps: bd.length ? buildGuideStepsFromBudget(bd, intentSnippet, baseHint, finalized.palette) : undefined,
    }
  })
}

export function validateGenerateBody(body: unknown): { ok: true; data: GenerateBody } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "invalid_body" }
  const o = body as Record<string, unknown>
  const colors = o.confirmedBaseColors
  if (!Array.isArray(colors) || colors.length < 1 || colors.length > 3)
    return { ok: false, error: "invalid_colors" }
  for (const c of colors) {
    if (!c || typeof c !== "object") return { ok: false, error: "invalid_colors" }
    const x = c as Record<string, unknown>
    if (typeof x.name !== "string" || typeof x.hex !== "string") return { ok: false, error: "invalid_colors" }
  }
  const intentText = typeof o.intentText === "string" ? o.intentText : ""
  const tags = Array.isArray(o.intentMoodTags)
    ? (o.intentMoodTags as unknown[]).filter((x): x is string => typeof x === "string")
    : []
  if (!intentText.trim() && tags.length === 0) return { ok: false, error: "empty_intent" }
  const regenerateSeed = typeof o.regenerateSeed === "number" && Number.isFinite(o.regenerateSeed) ? Math.floor(o.regenerateSeed) : 0

  return {
    ok: true,
    data: {
      confirmedBaseColors: colors as BaseColor[],
      intentText,
      intentMoodTags: tags,
      regenerateSeed,
    },
  }
}
